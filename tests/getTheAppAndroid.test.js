/*
 * Get the app on Android (feature 40): the account first, then one Install button, shown once; it
 * hides everywhere once installed. Runs the whole app in a simulated browser (jsdom), with the
 * browser's own offer to install played by the test.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { INSTALL_RECORD_KEY } from '../src/constants.js';
import { ANDROID_CHROME } from './phones.js';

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

/** The browser offers to install the app; `outcome` is what the person answers it. */
function offerInstall(outcome) {
  const event = new window.Event('beforeinstallprompt', { cancelable: true });
  let asked = 0;
  event.prompt = () => (asked += 1);
  event.userChoice = Promise.resolve({ outcome });
  window.dispatchEvent(event);
  return { event, timesAsked: () => asked };
}

before(async () => {
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    answer,
    installRecord: {},
    phone: { userAgent: ANDROID_CHROME, maxTouchPoints: 5 },
  }));
  await import('../src/main.js');
  await sleep(50);
});

test('Get the app makes the account first', () => {
  click($('.demo-banner [data-action="get-the-app"]'));
  assert.equal(text('h1'), 'Make an account');
  assert.match(text('.cover'), /Step 1 of 2.*Next, install the app/);
});

test('then the Install screen shows, with the menu steps until the browser is ready', async () => {
  $('#signup-first-name').value = 'Alex';
  $('#signup-last-name').value = 'Example';
  $('#signup-shift').value = '4:4:red';
  $('#signup-level').value = 'Paramedic';
  $('#signup-email').value = 'alex@example.test';
  $('#signup-password').value = 'long-password';
  submit($('#email-signup-form'));
  await sleep(50);
  assert.match(
    text('.cover'),
    /Step 2 of 2.*Your account is ready\. Install from your browser’s menu/,
  );
  const { event } = offerInstall('dismissed');
  assert.equal(event.defaultPrevented, true, 'no banner of the browser’s own');
  assert.equal(text('[data-action="app-install"]').trim(), 'Install');
  assert.match(text('.install-note'), /tap Install again/);
});

test('refusing the browser’s question leaves the menu steps', async () => {
  click($('[data-action="app-install"]'));
  await sleep(20);
  assert.equal($('[data-action="app-install"]'), null);
  assert.match(text('.install-step'), /browser’s menu/);
});

test('agreeing asks once, waits, then says Installed', async () => {
  const { timesAsked } = offerInstall('accepted');
  click($('[data-action="app-install"]'));
  await sleep(20);
  assert.equal(timesAsked(), 1);
  assert.equal($('.install-button').disabled, true);
  assert.match(text('.install-button'), /Installing/);
  window.dispatchEvent(new window.Event('appinstalled'));
  assert.equal(text('h1'), 'Installed');
  assert.equal(record().installed, true);
  click($('[data-action="app-carry-on"]'));
  await sleep(30);
  assert.ok($('.home-header'), 'on to the new account');
});

test('Settings has the button only until the app is installed', async () => {
  location.hash = '#settings';
  await sleep(30);
  assert.equal($('.settings-install'), null);
  offerInstall('dismissed'); // the browser offers again: the app was removed
  location.hash = '';
  await sleep(30);
  location.hash = '#settings';
  await sleep(30);
  assert.equal(text('.settings-install [data-action="get-the-app"]').trim(), 'Install');
});
