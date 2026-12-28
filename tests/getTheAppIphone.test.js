/*
 * Get the app on an iPhone (feature 40): a crewmate's sign-up link opens the guide, "Not now" goes on
 * to Make an account and is never asked again; Settings still has the guide. Runs the whole app in a
 * simulated browser (jsdom).
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { INSTALL_RECORD_KEY } from '../src/constants.js';
import { IPHONE_SAFARI } from './phones.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const KIM = {
  email: 'kim@example.test',
  password: 'long-password',
  userId: 'user-kim',
  name: 'Kim',
};
const { answer } = fakeAccountDatabase([KIM]);
const record = () => JSON.parse(localStorage.getItem(INSTALL_RECORD_KEY));
const text = (selector) => ($(selector)?.textContent || '').replace(/\s+/g, ' ');
let $;
let click;
let submit;

before(async () => {
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/?signup',
    answer,
    installRecord: {},
    phone: { userAgent: IPHONE_SAFARI(27), maxTouchPoints: 5 },
  }));
  await import('../src/main.js');
  await sleep(50);
});

test('a crewmate’s sign-up link opens the picture guide first', () => {
  assert.equal(text('h1'), 'Get the app');
  assert.match(text('.install-steps'), /Step 1 of 2/);
  assert.equal(document.querySelectorAll('.install-step').length, 5);
  assert.match(text('.install-step'), /three lines beside the address/);
  assert.match(text('.get-the-app'), /Make your account there: the app and Safari don’t share/);
  assert.doesNotMatch(text('#app'), /remind|download/i, 'no reminders, and never "Download"');
});

test('Back leads to the demo, whose banner opens the guide again', async () => {
  click($('[data-action="app-back"]'));
  await sleep(30);
  assert.match(text('.demo-banner h2'), /Get the app, free/);
  assert.match(text('.demo-notice'), /nothing you mark is kept/);
  assert.equal(location.search, '', 'the link is not followed again on the next opening');
  click($('.demo-banner [data-action="get-the-app"]'));
  assert.equal(text('h1'), 'Get the app');
});

test('after Not now the demo offers an account in Safari instead', async () => {
  click($('[data-action="app-not-now"]'));
  await sleep(30);
  assert.equal(record().notNow, true);
  assert.match(text('.demo-banner h2'), /Make your account, free/);
  click($('.demo-banner [data-action="show-signup"]'));
  assert.equal(text('h1'), 'Make an account');
  assert.equal($('.install-steps'), null, 'nothing about installing');
  const { openSignupLink } = await import('../src/getTheApp.js');
  openSignupLink();
  assert.equal(text('h1'), 'Make an account', 'nor from another sign-up link');
});

test('signing in goes straight to the account, and Settings keeps the guide', async () => {
  click($('[data-action="signup-back"]'));
  await sleep(30);
  click($('[data-action="switch-tracker"]'));
  $('#sign-in-email').value = KIM.email;
  $('#sign-in-password').value = KIM.password;
  submit($('#email-sign-in-form'));
  await sleep(50);
  // A new account's name and shift come first when it has no entries.
  if ($('#account-details-form')) {
    $('#account-last-name').value = 'Example';
    $('#signup-level').value = 'Paramedic';
    submit($('#account-details-form'));
    await sleep(50);
  }
  assert.ok($('.home-header'), 'not asked again');
  location.hash = '#settings';
  await sleep(30);
  click($('.settings-install [data-action="get-the-app"]'));
  assert.match(text('.cover'), /sign in there/);
  assert.equal($('.install-steps'), null);
  click($('[data-action="app-back"]'));
  await sleep(30);
  assert.ok($('.settings-screen'), 'back on Settings');
});
