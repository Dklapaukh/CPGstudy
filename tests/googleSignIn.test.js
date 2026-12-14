/*
 * Coming back from Google sign-in (feature 25) in a simulated browser with a fake Supabase: a
 * new account is asked its name and shift, then offered the passcode that was open on the phone.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { STORAGE_KEY, OLD_PASSCODE_KEY, PKCE_VERIFIER_KEY } from '../src/constants.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const requests = [];
const token = fakeToken({ sub: 'user-2', exp: 4000000000, user_metadata: { full_name: 'Sam G' } });

/** The fake Supabase: a new account with no entries yet, and its profile. */
function fakeSupabase(path, options) {
  const body = options.body ? JSON.parse(options.body) : null;
  requests.push({ path, method: options.method, body });
  if (path === 'auth/v1/token?grant_type=pkce') {
    return body.auth_code === 'one-time' && body.code_verifier === 'kept-verifier'
      ? reply(200, { access_token: token, refresh_token: 'r2' })
      : reply(400, { error_code: 'bad_code_verifier' });
  }
  if (path.startsWith('rest/v1/entries?select')) return reply(200, []);
  if (path.startsWith('rest/v1/entries?on_conflict')) return reply(201, null);
  if (path.startsWith('rest/v1/profiles')) {
    return options.method === 'PATCH' ? reply(204, null) : reply(200, [{ name: 'Sam G' }]);
  }
  return reply(404, null);
}

let $;
let click;
let submit;

before(() => {
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/CPGstudy/?code=one-time',
    storage: {
      [PKCE_VERIFIER_KEY]: 'kept-verifier',
      [STORAGE_KEY]: JSON.stringify({ c: 'river-moss', l: 'Sam', s: {}, p: {} }),
    },
    answer: fakeSupabase,
  }));
});

test('back from Google, a new account is asked its name (Google’s to start) and shift', async () => {
  await import('../src/main.js');
  await sleep(30);
  assert.equal(location.search, '', 'the code is taken out of the address');
  assert.equal(localStorage.getItem(PKCE_VERIFIER_KEY), null, 'the verifier is used once');
  assert.equal($('#account-name').value, 'Sam G');
  assert.equal(localStorage.getItem(OLD_PASSCODE_KEY), 'river-moss', 'the passcode is set aside');
  $('#account-name').value = 'Sam Green';
  submit($('#account-details-form'));
  await sleep(20);
  assert.match($('.warning-message').textContent, /practice level/, 'the shift may be skipped');
  assert.equal($('#account-name').value, 'Sam Green', 'the typed name is kept');
});

test('Continue saves the name, then offers the passcode that was open on this phone', async () => {
  $('#signup-shift').value = '3:3:2';
  submit($('#account-details-form'));
  await sleep(20);
  assert.match($('.warning-message').textContent, /practice level/, 'the level is asked for');
  assert.equal($('#signup-shift').value, '3:3:2', 'the shift is kept');
  $('#signup-level').value = 'ICP';
  submit($('#account-details-form'));
  await sleep(20);
  const patch = requests.find((request) => request.method === 'PATCH');
  assert.deepEqual(patch.body, { name: 'Sam Green' });
  assert.equal($('#old-passcode').value, 'river-moss');
});

test('"I don’t have one" opens the account and uploads the shift', async () => {
  click($('[data-action="finish-account-setup"]'));
  await sleep(40);
  assert.ok($('.guideline-row'));
  assert.ok(requests.some((request) => request.path.startsWith('rest/v1/entries?on_conflict')));
});
