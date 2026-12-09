/*
 * Supabase sign-in for the manager and editor pages (feature 25, docs/supabase.md): the same
 * account as the study app (Google, or email and password), kept on this browser the same way,
 * so someone signed in to the app is already signed in here.
 * Depends on supabaseAuth.js, supabaseData.js, accountForms.js, staffPage.js, logic.js and
 * constants.js.
 */
import {
  savedAuthSession,
  signInWithPassword,
  goToProviderSignIn,
  takeSignInReturn,
  finishProviderSignIn,
  signOutOfSupabase,
} from './supabaseAuth.js';
import { callDatabaseFunction, SignedOutError, DatabaseRefusedError } from './supabaseData.js';
import { signInFormProblem, authErrorMessage } from './accountForms.js';
import { warningHtml } from './staffPage.js';
import { escapeHtml } from './logic.js';
import { MESSAGES, GOOGLE_ADDRESS_NOTE, OFFERS_MICROSOFT } from './constants.js';
import { googleButtonMarkup, microsoftButtonMarkup } from './providerButtons.js';

/**
 * The sign-in form for a staff page. `isLoading` greys the buttons while waiting; `emailValue`
 * refills the email box after a message.
 */
export function staffSignInHtml(message, isLoading, emailValue = '') {
  const disabled = isLoading ? ' disabled' : '';
  return `${warningHtml(message)}
    <h2 class="sign-in-heading">Sign in</h2>
    ${OFFERS_MICROSOFT ? microsoftButtonMarkup('staff-microsoft', isLoading) : ''}
    ${googleButtonMarkup('staff-google', isLoading)}
    <p class="settings-hint">${escapeHtml(GOOGLE_ADDRESS_NOTE)}</p>
    <p class="or-divider"><span>or with your study app email</span></p>
    <form class="sign-in-form" id="staff-sign-in-form" novalidate>
      <label class="signup-field" for="staff-email">Email</label>
      <input class="text-input" id="staff-email" type="email" autocomplete="email"
        autocapitalize="off" spellcheck="false" value="${escapeHtml(emailValue)}">
      <label class="signup-field" for="staff-password">Password</label>
      <input class="text-input" id="staff-password" type="password"
        autocomplete="current-password">
      <button class="button" type="submit"${disabled}>
        ${isLoading ? 'Signing in…' : 'Sign in'}</button>
    </form>`;
}

/** Off to Google or Microsoft (SIGN_IN_PROVIDER), which comes back to this page signed in. */
export function startStaffProviderSignIn(provider) {
  return goToProviderSignIn(provider, location.origin + location.pathname);
}

/**
 * Finishes the sign-in when Google or Microsoft has sent the person back to this page. Returns '' when there
 * was none or it worked, or a message when it did not finish.
 */
export async function takeProviderReturn() {
  const fromProvider = takeSignInReturn();
  if (!fromProvider) return '';
  return (await finishProviderSignIn(fromProvider)) ? '' : MESSAGES.PROVIDER_NOT_FINISHED;
}

/** What is typed in the email form: { email, password }. Read before the page redraws. */
export const readStaffForm = () => ({
  email: document.getElementById('staff-email').value.trim(),
  password: document.getElementById('staff-password').value,
});

/**
 * Signs in with an email and password from readStaffForm: { ok: true } or { ok: false, message,
 * email } with the message to show.
 */
export async function submitStaffSignIn({ email, password }) {
  const problem = signInFormProblem(email, password);
  if (problem) return { ok: false, message: problem, email };
  try {
    const result = await signInWithPassword(email, password);
    return result.ok ? { ok: true } : { ok: false, message: authErrorMessage(result.error), email };
  } catch {
    return { ok: false, message: MESSAGES.NO_SIGNAL, email };
  }
}

/** True when an account is signed in on this browser. */
export const isSignedIn = () => Boolean(savedAuthSession());

/** The signed-in account's id, or ''. */
export const signedInUserId = () => (savedAuthSession() || {}).userId || '';

/** Signs out of the account on this browser (the study app too, as it is the same account). */
export const staffSignOut = () => signOutOfSupabase();

/** The { ok: false, signedOut, message } for a failed database request. */
export function staffFailure(error) {
  if (error instanceof SignedOutError) {
    return { ok: false, signedOut: true, message: MESSAGES.SIGN_IN_AGAIN };
  }
  const refused = error instanceof DatabaseRefusedError;
  return {
    ok: false,
    signedOut: false,
    message: refused ? MESSAGES.GENERIC_ERROR : MESSAGES.NO_SIGNAL,
  };
}

/**
 * Runs `work` (async) for a staff page. Returns { ok: true, reply } or a staffFailure:
 * signedOut when the sign-in ended, so the page shows its sign-in form.
 */
export async function staffTry(work) {
  try {
    return { ok: true, reply: await work() };
  } catch (error) {
    return staffFailure(error);
  }
}

/** Calls a database function (see staffTry). */
export const staffCall = (name, args = {}) => staffTry(() => callDatabaseFunction(name, args));
