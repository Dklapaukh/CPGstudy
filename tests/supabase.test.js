// Tests for the pure parts of Supabase sign-in and syncing (feature 25) and the Sheet copy script.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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
import { trialChoiceFromSearch, usesSupabase } from '../src/signInMode.js';
import {
  signInFormProblem,
  signupFormProblem,
  authErrorMessage,
  oldPasscodeErrorMessage,
  resetRequestProblem,
} from '../src/accountForms.js';
import { passwordResetRequest } from '../src/logic.js';
import {
  MESSAGES,
  ENTRIES_PAGE_SIZE,
  SUPABASE_SIGN_IN_FOR_EVERYONE,
  SUPABASE_TRIAL_KEY,
} from '../src/constants.js';
import { fakeToken } from './fakeToken.js';
import { parseCsv, passcodeHash, legacyRows, sqlFiles } from '../scripts/sheet-to-supabase.js';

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
  const address = googleSignInAddress('https://dklapaukh.github.io/CPGstudy/', 'abc');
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

test('?signin= turns the Supabase trial on or off', () => {
  assert.equal(trialChoiceFromSearch('?signin=supabase'), 'on');
  assert.equal(trialChoiceFromSearch('?a=1&signin=passcode'), 'off');
  assert.equal(trialChoiceFromSearch('?signin=other'), null);
  assert.equal(trialChoiceFromSearch(''), null);
});

test('after the switch-over every phone uses Supabase unless ?signin=passcode chose passcodes', () => {
  const stored = new Map();
  globalThis.localStorage = {
    getItem: (key) => (stored.has(key) ? stored.get(key) : null),
  };
  try {
    assert.equal(usesSupabase(), SUPABASE_SIGN_IN_FOR_EVERYONE); // a phone that never chose
    stored.set(SUPABASE_TRIAL_KEY, '1');
    assert.equal(usesSupabase(), true); // ?signin=supabase
    stored.set(SUPABASE_TRIAL_KEY, '0');
    assert.equal(usesSupabase(), false); // ?signin=passcode, the way back (SB-L)
  } finally {
    delete globalThis.localStorage;
  }
});

test('the sign-in forms say what is missing, in order', () => {
  assert.equal(signInFormProblem('', 'pw'), MESSAGES.EMAIL_NEEDED);
  assert.equal(signInFormProblem('alex@ example.com', 'pw'), MESSAGES.EMAIL_INVALID);
  assert.equal(signInFormProblem('alex@example.com', ''), MESSAGES.PASSWORD_NEEDED);
  assert.equal(signInFormProblem('alex@example.com', 'pw'), '');
  const form = { name: 'Alex', shift: { roster: null }, email: 'a@b.nz', password: '12345678' };
  assert.equal(signupFormProblem(form), '');
  assert.equal(signupFormProblem({ ...form, name: '' }), MESSAGES.NAME_NEEDED);
  assert.equal(signupFormProblem({ ...form, shift: null }), MESSAGES.SHIFT_NEEDED);
  assert.equal(signupFormProblem({ ...form, password: '1234567' }), MESSAGES.PASSWORD_TOO_SHORT);
});

test('asking the owner for a password reset needs a proper email first', () => {
  assert.equal(resetRequestProblem(''), MESSAGES.RESET_EMAIL_NEEDED);
  assert.equal(resetRequestProblem('alex@ example.com'), MESSAGES.EMAIL_INVALID);
  assert.equal(resetRequestProblem('alex@example.com'), '');
});

test('the reset request names the account and gives the owner the steps', () => {
  const managerUrl = 'https://dklapaukh.github.io/CPGstudy/manager.html';
  const { subject, body } = passwordResetRequest('alex@example.com', managerUrl);
  assert.equal(subject, 'NZCPG study app: password reset for alex@example.com');
  assert.match(body, /My account email is alex@example\.com/);
  assert.match(body, /should come from alex@example\.com/, 'the owner checks who sent it');
  assert.ok(body.includes(managerUrl), 'the manager page is linked');
  assert.match(body, /"Reset a password"/);
  assert.match(body, /Continue with Google/, 'Google accounts need no reset');
});

test('Supabase’s and claim_old_passcode’s refusals have plain messages', () => {
  assert.equal(authErrorMessage('invalid_credentials'), MESSAGES.SIGN_IN_REFUSED);
  assert.equal(authErrorMessage('user_already_exists'), MESSAGES.ACCOUNT_EXISTS);
  assert.equal(authErrorMessage('something_new'), `${MESSAGES.AUTH_REFUSED} (something_new)`);
  assert.equal(authErrorMessage('weak_password'), MESSAGES.PASSWORD_WEAK);
  assert.equal(oldPasscodeErrorMessage({ error: 'busy' }), MESSAGES.OLD_PASSCODE_BUSY);
  assert.equal(oldPasscodeErrorMessage({ error: 'not-found' }), MESSAGES.OLD_PASSCODE_NOT_FOUND);
  assert.equal(oldPasscodeErrorMessage(null), MESSAGES.GENERIC_ERROR);
});

/* ---------- The Sheet copy script ---------- */

test('CSV is read with quotes, commas and line breaks inside fields', () => {
  const text = 'a,b\r\n"x, y","say ""hi""\nthere"\n1,\n';
  assert.deepEqual(parseCsv(text), [
    ['a', 'b'],
    ['x, y', 'say "hi"\nthere'],
    ['1', ''],
  ]);
});

test('passcodes are hashed as the database does: SHA-256 of the trimmed lower case', () => {
  const expected = createHash('sha256').update('river-moss').digest('hex');
  assert.equal(passcodeHash('  River-Moss '), expected);
});

test('the legacy rows keep known trackers only, leaving out the demo', () => {
  const tables = legacyRows({
    trackerRows: [
      ['Label', 'Passcode'],
      ['Alex', 'River-Moss'],
      ['demo', 'demo'],
      ['Blank', ''],
    ],
    dataRows: [
      ['Key', 'Tracker passcode', 'Guideline', 'Status', 'Note', 'Updated (ms)'],
      ['k', 'river-moss', '1.1', 'c', 'it\'s "fine"', '1,732,000,000,000'],
      ['k', 'river-moss', '1.2', 'x', '', '1.73E+12'],
      ['k', 'demo', '1.1', 'c', '', '5'],
      ['k', 'unknown', '1.1', 'c', '', '5'],
    ],
    historyRows: [
      ['Tracker passcode', 'Entry', 'Value', 'Time (ms)', 'Source'],
      ['river-moss', 'quiz-order-1.1', '80', '1732000000000', ''],
      ['demo', '1.1', 'c', '5', ''],
    ],
  });
  const hash = passcodeHash('river-moss');
  assert.deepEqual(tables.trackers, [[hash, 'Alex']]);
  assert.deepEqual(tables.entries, [
    [hash, '1.1', 'c', 'it\'s "fine"', 1732000000000],
    [hash, '1.2', 'i', '', 1730000000000],
  ]);
  assert.deepEqual(tables.history, [[hash, 'quiz-order-1.1', '80', 1732000000000, '']]);
  assert.equal(tables.rounded, 1, 'the E-notation time is counted for a warning');
});

test('the SQL clears the tables first, escapes quotes and splits into small files', () => {
  const tables = {
    trackers: [['h', "O'Neil"]],
    entries: Array.from({ length: 3 }, (_, index) => ['h', `id${index}`, 'c', 'x'.repeat(200), 1]),
    history: [],
  };
  const [first] = sqlFiles(tables);
  assert.match(first, /^delete from public\.legacy_history;/);
  assert.match(first, /values\n\('h', 'O''Neil'\)\non conflict do nothing;/);
  assert.match(first, /\('h', 'id2', 'c', 'x+', 1\)/);
  assert.equal(
    sqlFiles(tables, 400).length,
    2,
    'a statement too big for the file starts a new one',
  );
});
