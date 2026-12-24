// Tests for an old Mentoring link opened signed out (feature 31, MS-AH, docs/mentoring.md): the
// app's own sign-in, by email or Google, then the section the link named.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY, AFTER_SIGN_IN_KEY, PKCE_VERIFIER_KEY } from '../src/constants.js';

const kim = { email: 'kim@example.test', password: 'long-enough', userId: 'user-kim', name: 'Kim' };
const database = fakeAccountDatabase([kim]);
database.rowsOf(kim.userId)['cpg-1-1'] = { s: 'c', n: '', t: 1797000000000 };

/** The account database, with one mentor and a Google sign-in that opens the same account. */
function answer(path, options) {
  if (path.startsWith('auth/v1/token?grant_type=pkce')) {
    const body = JSON.stringify({ email: kim.email, password: kim.password });
    return database.answer('auth/v1/token?grant_type=password', { ...options, body });
  }
  if (path.startsWith('rest/v1/rpc/my_mentor_links')) {
    return reply(200, [{ person: 'user-dana', name: 'Dana', relation: 'mentor' }]);
  }
  if (path.startsWith('rest/v1/mentoring_items')) return reply(200, []);
  return database.answer(path, options);
}

let $;
let click;
let submit;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

before(() => {
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/#mentoring/goals',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer,
  }));
});

test('email: the app’s sign-in, then the section the link named', async () => {
  await import('../src/main.js');
  await sleep(30);
  $('#sign-in-email').value = kim.email;
  $('#sign-in-password').value = kim.password;
  submit($('#email-sign-in-form'));
  await sleep(120);
  assert.equal(location.hash, '#mentoring/goals');
  assert.match($('.ms-list').textContent, /No goals yet/);
  assert.equal($('.ms-pair').textContent, 'Mentor: Dana');
});

test('Google drops the address, so it is kept for the tab and put back', async () => {
  const { signOut } = await import('../src/navigation.js');
  const { startWithSupabase } = await import('../src/accountEvents.js');
  await signOut();
  history.replaceState(null, '', '#mentoring/timeline');
  click($('[data-action="google-sign-in"]'));
  await sleep(30);
  assert.equal(sessionStorage.getItem(AFTER_SIGN_IN_KEY), '#mentoring/timeline');
  assert.ok(localStorage.getItem(PKCE_VERIFIER_KEY), 'off to Google');
  history.replaceState(null, '', '/?code=from-google'); // Google’s way back
  assert.equal(startWithSupabase(), true);
  await sleep(120);
  assert.equal(location.hash, '#mentoring/timeline');
  assert.ok($('.ms-page'), 'the Timeline is open');
  assert.equal(sessionStorage.getItem(AFTER_SIGN_IN_KEY), null, 'used once');
});
