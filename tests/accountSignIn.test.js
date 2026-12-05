/*
 * Supabase sign-in (feature 25) in a simulated browser (jsdom) with a fake Supabase: the trial
 * link, Make an account with email (name, shift), the old passcode step, syncing entries,
 * signing out and a refused sign-in.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { SUPABASE_SESSION_KEY, SUPABASE_TRIAL_KEY, DAYS_OFF_ENTRY_ID } from '../src/constants.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const requests = [];
const savedRows = [];

const token = fakeToken({ sub: 'user-1', exp: 4000000000, user_metadata: { name: 'Alex' } });
const tokens = { access_token: token, refresh_token: 'r1', expires_in: 3600 };

/** The fake Supabase: sign-up, sign-in, entries, the profile and claim_old_passcode. */
function fakeSupabase(path, options) {
  const body = options.body ? JSON.parse(options.body) : null;
  requests.push({ path, method: options.method, body, headers: options.headers });
  if (path === 'auth/v1/signup') return reply(200, { ...tokens, user: { id: 'user-1' } });
  if (path.startsWith('auth/v1/token?grant_type=password')) {
    return body.password === 'right-password'
      ? reply(200, tokens)
      : reply(400, { error_code: 'invalid_credentials' });
  }
  if (path === 'auth/v1/logout') return reply(204, null);
  if (path.startsWith('rest/v1/entries?select')) return reply(200, savedRows);
  if (path.startsWith('rest/v1/entries?on_conflict')) {
    savedRows.push(...body);
    return reply(201, null);
  }
  if (path.startsWith('rest/v1/profiles')) return reply(200, [{ name: 'Alex' }]);
  if (path === 'rest/v1/rpc/claim_old_passcode') {
    return reply(
      200,
      body.passcode === 'river-moss'
        ? { ok: true, label: 'Alex’s tracker', copied: 12 }
        : { ok: false, error: 'not-found' },
    );
  }
  return reply(404, null);
}

let $;
let click;
let submit;

before(() => {
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/CPGstudy/?signin=supabase',
    answer: fakeSupabase,
  }));
});

test('the trial link turns Supabase sign-in on and the demo opens without any backend', async () => {
  await import('../src/main.js');
  await sleep(30);
  assert.equal(localStorage.getItem(SUPABASE_TRIAL_KEY), '1');
  assert.equal(location.search, '', 'the ?signin= is taken out of the address');
  assert.ok($('.guideline-row'), 'the demo’s guideline list is showing');
  assert.equal(requests.length, 0);
});

test('Make an account asks name, shift, email and password, then the old passcode', async () => {
  click($('.demo-banner [data-action="show-signup"]'));
  assert.ok($('[data-action="google-sign-in"]'), 'Google is offered');
  $('#signup-name').value = 'Alex';
  $('#signup-email').value = 'alex@example.com';
  $('#signup-password').value = 'long-password';
  submit($('#email-signup-form'));
  assert.match($('.warning-message').textContent, /choose your shift/);
  assert.equal($('#signup-email').value, 'alex@example.com', 'the email is kept');
  $('#signup-password').value = 'long-password';
  $('#signup-shift').value = '4:4:red';
  submit($('#email-signup-form'));
  await sleep(30);
  const signup = requests.find((request) => request.path === 'auth/v1/signup');
  assert.deepEqual(signup.body.data, { name: 'Alex' }, 'the name goes with the account');
  assert.ok(localStorage.getItem(SUPABASE_SESSION_KEY), 'the session is kept on the phone');
  assert.ok($('#old-passcode'), 'a new account is asked about an old passcode');
});

test('a wrong old passcode is refused; the right one brings its progress across', async () => {
  $('#old-passcode').value = 'wrong';
  submit($('#old-passcode-form'));
  await sleep(20);
  assert.match($('.warning-message').textContent, /wasn’t recognised/);
  $('#old-passcode').value = 'river-moss';
  submit($('#old-passcode-form'));
  await sleep(20);
  assert.match($('.success-box').textContent, /12 saved items from “Alex’s tracker”/);
});

test('Start studying opens the account and uploads the shift with the sign-in token', async () => {
  click($('[data-action="finish-account-setup"]'));
  await sleep(50);
  assert.ok($('.guideline-row'), 'the guideline list is showing');
  const save = requests.find((request) => request.path.startsWith('rest/v1/entries?on_conflict'));
  assert.ok(save, 'the waiting shift was saved');
  assert.equal(save.headers.Authorization, `Bearer ${token}`);
  assert.ok(save.body.some((entry) => entry.id === DAYS_OFF_ENTRY_ID));
  assert.match(savedRows[0].n, /"shift":"red"/);
});

test('Settings has Sign out, which goes back to the sign-in screen', async () => {
  location.hash = 'settings';
  await sleep(20);
  assert.ok($('[data-action="show-old-passcode"]'), 'the old passcode step is in Settings');
  click($('[data-action="account-sign-out"]'));
  await sleep(20);
  assert.ok($('#email-sign-in-form'), 'the sign-in screen shows');
  assert.equal(localStorage.getItem(SUPABASE_SESSION_KEY), null, 'the session is forgotten');
  assert.ok(requests.some((request) => request.path === 'auth/v1/logout'));
});

test('"Ask the owner to reset it" asks for the email first', async () => {
  $('#sign-in-email').value = '';
  click($('[data-action="ask-password-reset"]'));
  await sleep(20);
  assert.match($('.warning-message').textContent, /Type the email you sign in with/);
});

test('a wrong password is refused with a plain message; the right one opens the account', async () => {
  $('#sign-in-email').value = 'alex@example.com';
  $('#sign-in-password').value = 'wrong-password';
  submit($('#email-sign-in-form'));
  await sleep(20);
  assert.match($('.warning-message').textContent, /don’t match an account/);
  assert.equal($('#sign-in-email').value, 'alex@example.com');
  $('#sign-in-password').value = 'right-password';
  submit($('#email-sign-in-form'));
  await sleep(30);
  assert.ok($('.guideline-row'), 'an account with progress opens straight away');
});
