/*
 * The installed app's first opening on an iPhone (feature 40): the demo with Make an account, and
 * nothing about getting the app, even after signing in. Runs the whole app in jsdom.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { IPHONE_SAFARI } from './phones.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const KIM = {
  email: 'kim@example.test',
  password: 'long-password',
  userId: 'user-kim',
  name: 'Kim',
};
const { answer } = fakeAccountDatabase([KIM]);
const text = (selector) => ($(selector)?.textContent || '').replace(/\s+/g, ' ');
let $;
let click;
let submit;

before(async () => {
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/#activities',
    answer,
    installRecord: {},
    phone: { userAgent: IPHONE_SAFARI(27), maxTouchPoints: 5, standalone: true },
  }));
  await import('../src/main.js');
  await sleep(50);
});

test('the demo asks for the second half: an account', () => {
  assert.match(text('.demo-banner'), /Step 2 of 2 ?You’ve got the app\. Now make your account/);
  click($('.demo-banner [data-action="show-signup"]'));
  assert.match(text('.cover'), /Step 2 of 2 ?Make an account/);
});

test('signing in never offers the app', async () => {
  click($('[data-action="signup-back"]'));
  await sleep(30);
  click($('[data-action="switch-tracker"]'));
  assert.equal(text('.new-here button'), 'Make an account');
  $('#sign-in-email').value = KIM.email;
  $('#sign-in-password').value = KIM.password;
  submit($('#email-sign-in-form'));
  await sleep(50);
  $('#account-last-name').value = 'Example'; // Kim has one name (SK-CX)
  $('#signup-level').value = 'Paramedic';
  submit($('#account-details-form'));
  await sleep(50);
  assert.ok($('.home-header'));
  location.hash = '#settings';
  await sleep(30);
  assert.equal($('.settings-install'), null);
});
