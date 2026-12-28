/*
 * A first visit opens the demo tracker, whose Get the app button makes a new account and
 * opens it. Runs the whole app in a simulated browser (jsdom) with a fake Supabase.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY } from '../src/constants.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const database = fakeAccountDatabase([]);
let $;
let click;
let submit;

before(() => {
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    answer: database.answer,
  }));
});

test('a first visit opens the demo tracker with a Get the app button', async () => {
  await import('../src/main.js');
  await sleep(50);
  assert.equal(database.requests.length, 0, 'the demo needs no backend');
  assert.ok($('.guideline-row'), 'the guideline list of the demo is showing');
  assert.ok($('.demo-banner [data-action="get-the-app"]'));
  assert.equal(localStorage.getItem(SIGNED_IN_BEFORE_KEY), null);
});

test('Make an account asks for a name, an optional shift, then opens the new account', async () => {
  click($('.demo-banner [data-action="get-the-app"]'));
  assert.ok($('#signup-first-name'));
  assert.equal($('.cover h1').textContent, 'Make an account');
  assert.match($('.address-note summary').textContent, /supabase\.co address\.\s+Why\?/);
  assert.match($('.address-note p').textContent, /sign-in service/, 'Why? opens the rest');
  const toggle = $('#signup-password + .password-field__toggle');
  click(toggle);
  assert.equal($('#signup-password').type, 'text', 'Show shows the password (UR-P)');
  assert.equal(toggle.textContent, 'Hide');
  click(toggle);
  assert.equal($('#signup-password').type, 'password');
  $('#signup-email').value = 'alex@example.test';
  $('#signup-password').value = 'long-password';

  submit($('#email-signup-form'));
  assert.match($('.warning-message').textContent, /type your first name/);
  assert.equal($('#signup-email').value, 'alex@example.test', 'the email is kept');

  $('#signup-first-name').value = 'Alex';
  $('#signup-last-name').value = 'Example';
  $('#signup-password').value = 'long-password';
  $('#signup-shift').value = '4:4:red';
  submit($('#email-signup-form'));
  assert.match(
    $('.warning-message').textContent,
    /ATP you’re studying to/,
    'the level is asked for',
  );
  assert.equal($('#signup-first-name').value, 'Alex', 'the name is kept');
  assert.equal($('#signup-shift').value, '4:4:red', 'the shift is kept');
  assert.match($('#signup-level').nextElementSibling.textContent, /medicines and doses/);
  $('#signup-password').value = 'long-password';
  $('#signup-level').value = 'Paramedic';
  submit($('#email-signup-form'));
  await sleep(50);
  const signup = database.requests.find((request) => request.path === 'auth/v1/signup');
  assert.deepEqual(signup.body.data, { name: 'Alex Example' });
  assert.equal(localStorage.getItem(SIGNED_IN_BEFORE_KEY), '1');

  assert.ok($('.guideline-row'), 'the new account opens');
  assert.equal($('.demo-banner'), null, 'the banner is only on the demo');
  const { state } = await import('../src/state.js');
  assert.match(state.label, /Alex/, 'the new account is open (its name shows on Settings)');
  const session = JSON.parse(localStorage.getItem('eas-cpg-tracker-v2'));
  const daysOff = JSON.parse(session.s['study-days-off'].n);
  assert.deepEqual(daysOff.roster, { pattern: '4:4', shift: 'red' }, 'the shift is saved');
  const settings = JSON.parse(session.s['quiz-settings'].n);
  assert.equal(settings.practiceLevel, 'Paramedic', 'the practice level is saved');
  assert.equal(settings.practiceLevelChosen, true, 'so Test this medicine does not ask again');
});
