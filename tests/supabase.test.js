// Tests for the pure parts of Supabase sign-in and syncing (feature 25).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  tokenClaims,
  sessionFromTokens,
  signInReturnFromAddress,
  pkceChallenge,
  needsRenewal,
  authErrorCode,
  googleSignInAddress,
} from '../src/supabaseAuth.js';
import { isStorableChange, entriesFromRows, entriesPageAddress } from '../src/supabaseData.js';
import {
  signInFormProblem,
  signupFormProblem,
  practiceLevelFromChoice,
  authErrorMessage,
  resetRequestProblem,
} from '../src/accountForms.js';
import { passwordResetRequest } from '../src/logic.js';
import { MESSAGES, ENTRIES_PAGE_SIZE } from '../src/constants.js';
import { fakeToken } from './fakeToken.js';

const claims = {
  sub: 'user-1',
  exp: 2000000000,
  email: 'alex@example.com',
  user_metadata: { full_name: 'Alex Tāne' },
};

test('a token’s claims are read, names with macrons included; a non-token gives null', () => {
  assert.deepEqual(tokenClaims(fakeToken(claims)), claims);
  assert.equal(tokenClaims('not a token'), null);
});

test('a session is made from tokens, with who it is and when it runs out', () => {
  const session = sessionFromTokens({ access_token: fakeToken(claims), refresh_token: 'r1' });
  assert.deepEqual(session, {
    accessToken: fakeToken(claims),
    refreshToken: 'r1',
    expiresAt: 2000000000 * 1000,
    userId: 'user-1',
    email: 'alex@example.com',
    name: 'Alex Tāne',
  });
  assert.equal(sessionFromTokens({ access_token: fakeToken(claims) }), null, 'no refresh token');
  assert.equal(sessionFromTokens({ access_token: 'x', refresh_token: 'r' }), null);
  const typed = sessionFromTokens({
    access_token: fakeToken({ ...claims, user_metadata: { name: 'Sam' } }),
    refresh_token: 'r',
  });
  assert.equal(typed.name, 'Sam', 'the name typed at sign-up comes first');
});

test('Google’s return is a one-time code or an error; tokens in the address are ignored', () => {
  assert.deepEqual(signInReturnFromAddress('?code=abc', ''), { code: 'abc' });
  assert.deepEqual(signInReturnFromAddress('?error=access_denied', ''), { error: 'access_denied' });
  assert.deepEqual(signInReturnFromAddress('', '#error=access_denied&error_description=No'), {
    error: 'access_denied',
  });
  // A link carrying someone else's tokens must not sign this phone in to their account.
  assert.equal(signInReturnFromAddress('', '#access_token=a.b.c&refresh_token=r'), null);
  assert.equal(signInReturnFromAddress('', '#settings'), null);
  assert.equal(signInReturnFromAddress('', ''), null);
});

test('the PKCE challenge is the base64url SHA-256 of the verifier (RFC 7636, appendix B)', async () => {
  assert.equal(
    await pkceChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'),
    'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
  );
});

test('a session is renewed in its last minute, and refusals are named', () => {
  assert.equal(needsRenewal({ expiresAt: 100000 }, 30000), false);
  assert.equal(needsRenewal({ expiresAt: 100000 }, 50000), true);
  assert.equal(authErrorCode(400, { error_code: 'invalid_credentials' }), 'invalid_credentials');
  assert.equal(authErrorCode(429, null), 'over_request_rate_limit');
  assert.equal(authErrorCode(500, null), 'unknown');
  const address = googleSignInAddress('https://uptoscratch.org.nz/', 'abc');
  assert.match(address, /\/auth\/v1\/authorize\?provider=google&redirect_to=https%3A%2F%2F/);
  assert.match(address, /&code_challenge=abc&code_challenge_method=s256$/);
});

test('only changes the database accepts are sent', () => {
  assert.equal(isStorableChange({ id: 'scenario-run-remutaka-motorbike', n: '{}' }), true);
  assert.equal(isStorableChange({ id: 'has space', n: '' }), false);
  assert.equal(isStorableChange({ id: 'x'.repeat(41), n: '' }), false);
  assert.equal(isStorableChange({ id: 'ok', n: 'x'.repeat(5001) }), false);
});

test('database rows become entries, fetched page by page after `since`', () => {
  assert.deepEqual(entriesFromRows([{ id: '1.1', s: 'c', n: 'hi', t: '12' }]), {
    1.1: { s: 'c', n: 'hi', t: 12 },
  });
  assert.equal(
    entriesPageAddress(0, 0),
    `entries?select=id%2Cs%2Cn%2Ct&order=id&limit=${ENTRIES_PAGE_SIZE}&offset=0`,
  );
  assert.match(entriesPageAddress(55, 1000), /&t=gt.55&limit=1000&offset=1000$/);
});

test('the sign-in forms say what is missing, in order', () => {
  assert.equal(signInFormProblem('', 'pw'), MESSAGES.EMAIL_NEEDED);
  assert.equal(signInFormProblem('alex@ example.com', 'pw'), MESSAGES.EMAIL_INVALID);
  assert.equal(signInFormProblem('alex@example.com', ''), MESSAGES.PASSWORD_NEEDED);
  assert.equal(signInFormProblem('alex@example.com', 'pw'), '');
  const form = {
    name: { first: 'Alex', last: 'Example' },
    shift: { roster: null },
    level: '',
    email: 'a@b.nz',
    password: '12345678',
  };
  assert.equal(signupFormProblem(form), '');
  const [noName, onlyFirst] = ['', 'Alex'].map((first) => ({ ...form, name: { first, last: '' } }));
  assert.equal(signupFormProblem(noName), MESSAGES.NAME_NEEDED);
  assert.equal(signupFormProblem(onlyFirst), MESSAGES.LAST_NAME_NEEDED);
  assert.equal(signupFormProblem({ ...form, shift: null }), MESSAGES.SHIFT_NEEDED);
  assert.equal(signupFormProblem({ ...form, level: null }), MESSAGES.LEVEL_NEEDED);
  assert.equal(practiceLevelFromChoice(''), null, 'not chosen');
  assert.equal(practiceLevelFromChoice('all'), '', 'All levels');
  assert.equal(practiceLevelFromChoice('EMT'), 'EMT');
  assert.equal(signupFormProblem({ ...form, password: '1234567' }), MESSAGES.PASSWORD_TOO_SHORT);
});

test('asking the owner for a password reset needs a proper email first', () => {
  assert.equal(resetRequestProblem(''), MESSAGES.RESET_EMAIL_NEEDED);
  assert.equal(resetRequestProblem('alex@ example.com'), MESSAGES.EMAIL_INVALID);
  assert.equal(resetRequestProblem('alex@example.com'), '');
});

test('the reset request names the account and gives the owner the steps', () => {
  const managerUrl = 'https://uptoscratch.org.nz/manager.html';
  const { subject, body } = passwordResetRequest('alex@example.com', managerUrl);
  assert.equal(subject, 'Up to Scratch: password reset for alex@example.com');
  assert.match(body, /My account email is alex@example\.com/);
  assert.match(body, /should come from alex@example\.com/, 'the owner checks who sent it');
  assert.ok(body.includes(managerUrl), 'the manager page is linked');
  assert.match(body, /"Reset a password"/);
  assert.match(body, /Continue with Google/, 'Google accounts need no reset');
});

test('Supabase’s refusals have plain messages', () => {
  assert.equal(authErrorMessage('invalid_credentials'), MESSAGES.SIGN_IN_REFUSED);
  assert.equal(authErrorMessage('user_already_exists'), MESSAGES.ACCOUNT_EXISTS);
  assert.equal(authErrorMessage('something_new'), `${MESSAGES.AUTH_REFUSED} (something_new)`);
  assert.equal(authErrorMessage('weak_password'), MESSAGES.PASSWORD_WEAK);
});
