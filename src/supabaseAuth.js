/*
 * Sign-in through Supabase Auth (feature 25, docs/supabase.md): Google, or email and password.
 * Keeps the signed-in session (its tokens) on this phone and renews it before it runs out.
 * Talks to Supabase's sign-in service with plain fetch, so the app loads no extra library.
 * Depends on constants.js, clock.js, phoneStorage.js, pushSetup.js and fetchWithTimeout.js.
 */
import { endPushAtSignOut } from './pushSetup.js';
import { fetchWithTimeout } from './fetchWithTimeout.js';
import { serverNow, noteServerTime } from './clock.js';
import { keepOnPhone, keptObject } from './phoneStorage.js';
import {
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_SESSION_KEY,
  SESSION_RENEW_MARGIN_MS,
  SESSION_ENDED_STATUSES,
  PKCE_VERIFIER_KEY,
  PKCE_VERIFIER_BYTES,
} from './constants.js';

/* ---------- Pure helpers ---------- */

/** The claims inside a sign-in token (a JWT): its middle part, base64url-encoded JSON. */
export function tokenClaims(accessToken) {
  try {
    const middle = String(accessToken).split('.')[1];
    const base64 = middle.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const text = new TextDecoder().decode(Uint8Array.from(atob(padded), (c) => c.charCodeAt(0)));
    return JSON.parse(text);
  } catch {
    return null; // not a token: the caller treats it as no session
  }
}

/** The name Supabase holds for an account: typed at sign-up, or Google's. '' when none. */
function nameOfClaims(claims) {
  const metadata = claims.user_metadata || {};
  return String(metadata.name || metadata.full_name || '').trim();
}

/**
 * The session to keep from sign-in tokens { access_token, refresh_token }:
 * { accessToken, refreshToken, expiresAt (ms), userId, email, name }, or null when they are not
 * usable. Who it is and when it runs out are read from the token itself.
 */
export function sessionFromTokens(tokens) {
  if (!tokens || !tokens.access_token || !tokens.refresh_token) return null;
  const claims = tokenClaims(tokens.access_token);
  if (!claims || !claims.sub || !claims.exp) return null;
  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: claims.exp * 1000,
    userId: claims.sub,
    email: String(claims.email || ''),
    name: nameOfClaims(claims),
  };
}

/**
 * What Google sign-in left in the address when it sent the person back: { code } on success,
 * { error } when it was cancelled or refused, or null for any other address. Tokens in an
 * address are never read, or a link could sign someone in to its sender's account.
 */
export function signInReturnFromAddress(search, hash) {
  const query = new URLSearchParams(search);
  if (query.get('code')) return { code: query.get('code') };
  const fragment = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  for (const parameters of [query, fragment]) {
    const error = parameters.get('error_code') || parameters.get('error');
    if (error) return { error };
  }
  return null;
}

/* ---------- PKCE (RFC 7636) ---------- */

/** Bytes as base64url without padding. */
const base64Url = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

/** The S256 challenge sent to the sign-in service for a verifier. */
export async function pkceChallenge(verifier) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return base64Url(new Uint8Array(digest));
}

/** True when the session runs out within the renewal margin, so it must be renewed first. */
export const needsRenewal = (session, now) => session.expiresAt - now < SESSION_RENEW_MARGIN_MS;

/** The error code of a refused Supabase Auth reply (for example 'invalid_credentials'). */
export function authErrorCode(status, reply) {
  if (status === 429) return 'over_request_rate_limit';
  return String((reply && (reply.error_code || reply.error)) || 'unknown');
}

/* ---------- The session kept on this phone ---------- */

// The session when the phone is too full to keep it (F31): it then lasts until the app is closed.
let unkeptSession = null;

/** The saved session, or null. */
export function savedAuthSession() {
  const session = unkeptSession || keptObject(SUPABASE_SESSION_KEY);
  return session.accessToken && session.userId ? session : null;
}

/** Keeps the session on this phone, making room by dropping the one it replaces when full. */
export function saveAuthSession(session) {
  const before = savedAuthSession();
  // Someone else signs in, here or on a staff page: the first person's notifications end (NT-E).
  if (before && before.userId !== session.userId) endPushAtSignOut();
  const text = JSON.stringify(session);
  const keep = () => keepOnPhone(SUPABASE_SESSION_KEY, text);
  const isKept = keep() || (keepOnPhone(SUPABASE_SESSION_KEY, null) && keep());
  unkeptSession = isKept ? null : session;
}

/**
 * Forgets the session on this phone, and ends the phone's notifications with it: every sign-out, asked for
 * or forced, on any page, comes through here (NT-E).
 */
export function forgetAuthSession() {
  unkeptSession = null;
  keepOnPhone(SUPABASE_SESSION_KEY, null);
  endPushAtSignOut();
}

/** As a page opens: ends notifications left on a phone nobody is signed in on. */
export const endPushIfSignedOut = () =>
  savedAuthSession() ? Promise.resolve() : endPushAtSignOut();

/* ---------- Requests to Supabase Auth ---------- */

/** POSTs to Supabase Auth: { status, reply }. Throws when offline. */
async function authRequest(path, body, accessToken, options = {}) {
  const headers = { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  const response = await fetchWithTimeout(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    ...options,
  });
  const reply = await response.json().catch(() => null);
  return { status: response.status, reply };
}

/** Turns a sign-in reply into { ok: true, session } (saved) or { ok: false, error }. */
function sessionResult({ status, reply }) {
  const session = status === 200 ? sessionFromTokens(reply) : null;
  // A 200 without tokens means Supabase wants the email confirmed first ("Confirm email" on).
  if (!session)
    return { ok: false, error: status === 200 ? 'no_session' : authErrorCode(status, reply) };
  noteServerTime(tokenClaims(session.accessToken).iat * 1000); // made this moment
  saveAuthSession(session);
  return { ok: true, session };
}

/** Signs in with email and password. Throws when offline. */
export async function signInWithPassword(email, password) {
  return sessionResult(await authRequest('token?grant_type=password', { email, password }));
}

/**
 * Makes an email and password account. The name goes with it, and the database copies it into the
 * account's profile. With "Confirm email" on in Supabase (F7) the error is 'no_session' and a code
 * is on its way to the email; with it off, the person is signed in at once.
 */
export async function signUpWithPassword(email, password, name) {
  const result = await authRequest('signup', { email, password, data: { name } });
  // An email that already has an account is answered like a new one, but with no way of signing in.
  const identities = result.reply && result.reply.identities;
  if (Array.isArray(identities) && identities.length === 0) {
    return { ok: false, error: 'user_already_exists' };
  }
  return sessionResult(result);
}

/** Confirms a new account's email with the code sent to it, and signs in. Throws when offline. */
export async function confirmEmail(email, code) {
  return sessionResult(await authRequest('verify', { type: 'signup', email, token: code }));
}

/** Sends a new account's code again: { ok } or { ok: false, error }. Throws when offline. */
export async function sendCodeAgain(email) {
  const { status, reply } = await authRequest('resend', { type: 'signup', email });
  return status === 200 ? { ok: true } : { ok: false, error: authErrorCode(status, reply) };
}

/** Gives the account signed in with `accessToken` a password. Throws when no answer comes. */
export async function setPassword(password, accessToken) {
  const { status, reply } = await authRequest('user', { password }, accessToken, { method: 'PUT' });
  return status === 200 ? { ok: true } : { ok: false, error: authErrorCode(status, reply) };
}

/** After a change whose answer was lost: whether the new password works, or 'unsure' (T11). */
async function passwordNowWorks(email, password) {
  const unsure = { ok: false, error: 'unsure' };
  const signedIn = await signInWithPassword(email, password).catch(() => unsure);
  return signedIn.ok ? signedIn : unsure;
}

/**
 * Changes the password of the account signed in with `email`, once `current` is checked by signing
 * in with it. Its other sign-ins end. Returns { ok } or { ok: false, error }. Throws when offline.
 */
export async function changePassword(email, current, next) {
  const signedIn = await signInWithPassword(email, current);
  if (!signedIn.ok) return signedIn;
  const { accessToken } = signedIn.session;
  const changed = await setPassword(next, accessToken).catch(() => passwordNowWorks(email, next));
  if (!changed.ok) return changed;
  await authRequest('logout?scope=others', {}, accessToken).catch(() => {
    // Offline just now: the other phones stay signed in, and the password is changed all the same.
  });
  return { ok: true };
}

/** False for someone who only signs in with Google, and so has no password here. */
export function hasPassword() {
  const claims = tokenClaims(savedAuthSession()?.accessToken);
  const providers = claims?.app_metadata?.providers;
  return !Array.isArray(providers) || providers.includes('email');
}

/** The address that starts Google sign-in and comes back to `returnAddress` afterwards. */
export function googleSignInAddress(returnAddress, challenge) {
  const query = new URLSearchParams({
    provider: 'google',
    redirect_to: returnAddress,
    code_challenge: challenge,
    code_challenge_method: 's256',
  });
  return `${SUPABASE_URL}/auth/v1/authorize?${query}`;
}

/** Makes and keeps a new verifier, then leaves for Google. */
export async function goToGoogleSignIn(returnAddress) {
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(PKCE_VERIFIER_BYTES)));
  try {
    localStorage.setItem(PKCE_VERIFIER_KEY, verifier);
  } catch {
    // Blocked storage: the return cannot be finished, and the person is told so then.
  }
  location.assign(googleSignInAddress(returnAddress, await pkceChallenge(verifier)));
}

/** The kept verifier, forgotten as it is read (each is used once); '' when there is none. */
function takeVerifier() {
  try {
    const verifier = localStorage.getItem(PKCE_VERIFIER_KEY) || '';
    localStorage.removeItem(PKCE_VERIFIER_KEY);
    return verifier;
  } catch {
    return ''; // blocked storage: the sign-in cannot be finished
  }
}

/**
 * Reads a Google return from the address and takes it out of the address, so a code is not
 * reused or shared. Returns as signInReturnFromAddress.
 */
export function takeSignInReturn() {
  const result = signInReturnFromAddress(location.search, location.hash);
  if (!result) return null;
  const query = new URLSearchParams(location.search);
  ['code', 'error', 'error_code', 'error_description'].forEach((name) => query.delete(name));
  const rest = query.toString();
  history.replaceState(history.state, '', location.pathname + (rest ? `?${rest}` : ''));
  return result;
}

/**
 * Exchanges a returned code for a session (saved), or null when this browser did not start that
 * sign-in, it was refused or there is no signal.
 */
export async function finishGoogleSignIn({ code }) {
  const verifier = code ? takeVerifier() : '';
  if (!verifier) return null;
  try {
    const result = await authRequest('token?grant_type=pkce', {
      auth_code: code,
      code_verifier: verifier,
    });
    return sessionResult(result).session || null;
  } catch {
    return null; // offline: they press the Google button again
  }
}

let renewal = null; // the renewal in progress, shared so a renewal token is used only once

/** True when a renewal reply is the sign-in service refusing the token itself. */
const isSessionEnded = ({ status, reply }) =>
  SESSION_ENDED_STATUSES.includes(status) && Boolean(reply && (reply.error_code || reply.error));

/**
 * Renews the session. Returns the new one, or null when it can no longer be renewed. Throws on
 * a temporary failure, like being offline, so the session is kept and tried again.
 */
async function renewSession(session) {
  const result = await authRequest('token?grant_type=refresh_token', {
    refresh_token: session.refreshToken,
  });
  const renewed = sessionResult(result).session;
  if (renewed) return renewed;
  if (!isSessionEnded(result)) throw new Error(`Sign-in not renewed (${result.status})`);
  // Another tab may have renewed first, which uses up our token: take its session.
  const saved = savedAuthSession();
  return saved && saved.refreshToken !== session.refreshToken ? saved : null;
}

/**
 * A sign-in token that is still good for at least the renewal margin, renewing it if needed.
 * Null when nobody is signed in or the session ended. Throws when it cannot be renewed just now.
 */
export async function currentAccessToken() {
  const session = savedAuthSession();
  if (!session) return null;
  if (!needsRenewal(session, serverNow())) return session.accessToken;
  renewal = renewal || renewSession(session).finally(() => (renewal = null));
  const renewed = await renewal;
  if (!renewed) forgetAuthSession();
  return renewed ? renewed.accessToken : null;
}

/** Renews the session now (after the database refused its token). Null when it ended. */
export async function renewNow() {
  const session = savedAuthSession();
  if (!session) return null;
  saveAuthSession({ ...session, expiresAt: 0 });
  return currentAccessToken();
}

/** Signs out: forgets the session here and ends it on Supabase when there is a signal. */
export function signOutOfSupabase() {
  const session = savedAuthSession();
  forgetAuthSession();
  if (!session) return;
  // `keepalive` lets it finish although the page is opened afresh straight after (F29).
  authRequest('logout', {}, session.accessToken, { keepalive: true }).catch(() => {
    // Offline: the session simply runs out on its own within the hour.
  });
}
