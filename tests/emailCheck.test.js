// Confirming a new account's email with a code (F7, src/emailCheck.js), with "Confirm email" on in a
// fake Supabase: the code screen, a wrong code, the app closed while waiting, and signing in early.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { SIGNUP_WAITING_KEY } from '../src/constants.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const database = fakeAccountDatabase(
  [{ email: 'old@example.test', password: 'long-password', userId: 'user-1', name: 'Old' }],
  { emailCode: '123456' },
);
let $;
let click;
let submit;

/** Fills in and sends the Make an account form. */
async function makeAccount(email) {
  $('#signup-first-name').value = 'Alex';
  $('#signup-last-name').value = 'Example';
  $('#signup-shift').value = '4:4:red';
  $('#signup-level').value = 'Paramedic';
  $('#signup-email').value = email;
  $('#signup-password').value = 'long-password';
  submit($('#email-signup-form'));
  await sleep(30);
}

/** Types a code and sends it. */
async function typeCode(code) {
  $('#email-code').value = code;
  submit($('#email-code-form'));
  await sleep(50);
}

before(async () => {
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/?signup',
    answer: database.answer,
  }));
  await import('../src/main.js');
  await sleep(50);
});

test('an email that already has an account is said to have one', async () => {
  await makeAccount('old@example.test');
  assert.match($('.warning-message').textContent, /already an account with that email/);
});

test('a new account waits for the code sent to its email', async () => {
  await makeAccount('alex@example.test');
  assert.match($('#app').textContent, /Check your email/);
  assert.match($('#app').textContent, /alex@example\.test/);
  const kept = localStorage.getItem(SIGNUP_WAITING_KEY);
  assert.ok(!kept.includes('long-password'), 'the password is never kept');
  await typeCode('12');
  assert.match($('.warning-message').textContent, /numbers only/);
  await typeCode('999999');
  assert.match($('.warning-message').textContent, /code didn’t work/);
  assert.equal($('#email-code').value, '999999', 'what was typed stays');
  click($('[data-action="send-new-code"]'));
  await sleep(30);
  assert.match($('#app').textContent, /new code is on its way/);
});

test('signing in before confirming asks for the code too', async () => {
  click($('[data-action="code-to-sign-in"]'));
  assert.equal(localStorage.getItem(SIGNUP_WAITING_KEY), null);
  $('#sign-in-password').value = 'long-password';
  submit($('#email-sign-in-form'));
  await sleep(30);
  assert.match($('.warning-message').textContent, /isn’t confirmed yet/);
  assert.ok($('#email-code'));
});

test('the app closed while looking up the code comes back to it, and opens the account', async () => {
  const { resumeWaitingSignup, askForCode } = await import('../src/emailCheck.js');
  const roster = { pattern: '4:4', shift: 'red' };
  askForCode('alex@example.test', { roster, level: 'Paramedic' });
  $('#app').innerHTML = '';
  assert.equal(resumeWaitingSignup(), true);
  await typeCode('123 456');
  assert.ok($('.guideline-row'), 'the tracker opens');
  const saved = JSON.parse(localStorage.getItem('eas-cpg-tracker-v2'));
  assert.deepEqual(JSON.parse(saved.s['study-days-off'].n).roster, roster, 'the shift is kept');
  assert.equal(localStorage.getItem(SIGNUP_WAITING_KEY), null);
  assert.equal(resumeWaitingSignup(), false);
});
