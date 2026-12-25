/*
 * Behaviour check that a phone's own notifications end at every sign-out (NT-E, docs/notifications.md) in a
 * simulated browser with a fake Supabase and push: with no signal, by force, from a staff page and when
 * the sign-in went while the app was closed; and that they come back at the next sign-in.
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY } from '../src/constants.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'river-stone',
  userId: 'user-alex',
  name: 'Alex',
};
const BEN = { email: 'ben@example.test', password: 'maple-oak', userId: 'user-ben', name: 'Ben' };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const accounts = fakeAccountDatabase([ALEX, BEN]);
[ALEX, BEN].forEach(({ userId }) => {
  accounts.rowsOf(userId).seed = { s: 'i', n: '', t: 1 };
});
const reminderOn = { s: 'i', n: JSON.stringify({ on: true }), t: 1 };
accounts.rowsOf(ALEX.userId)['guideline-of-day-reminder'] = reminderOn;

let made = 0; // subscriptions made so far, each with its own address
let subscribed = null;
let noticePhone = '';
let isDown = false;
const endpointOf = (number) => `https://fcm.googleapis.com/fcm/send/${number}`;
const registration = {
  pushManager: {
    getSubscription: async () => subscribed,
    subscribe: async () => {
      made += 1;
      const endpoint = endpointOf(made);
      subscribed = {
        endpoint,
        toJSON: () => ({ endpoint, keys: { p256dh: 'p', auth: 'a' } }),
        unsubscribe: async () => {
          subscribed = null;
          return true;
        },
      };
      return subscribed;
    },
  },
};

/** The fake Supabase: the accounts and this phone's row for notifications. */
function answer(path, options) {
  if (isDown) throw new TypeError('Failed to fetch');
  if (path.startsWith('rest/v1/rpc/set_notice_phone')) {
    noticePhone = JSON.parse(options.body).address;
    return reply(204, null);
  }
  if (path.startsWith('rest/v1/notice_phones') && options.method === 'DELETE') {
    noticePhone = '';
    return reply(204, null);
  }
  return accounts.answer(path, options);
}

let $;
let submit;
let dom;
const app = {}; // the app's own files, once it has started

async function signIn({ email, password }) {
  $('#sign-in-email').value = email;
  $('#sign-in-password').value = password;
  submit($('#email-sign-in-form'));
  await sleep(150);
}

before(async () => {
  ({ dom, $, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer,
  }));
  dom.window.PushManager = function PushManager() {};
  dom.window.Notification = { permission: 'granted', requestPermission: async () => 'granted' };
  Object.defineProperty(dom.window.navigator, 'serviceWorker', {
    configurable: true,
    value: {
      register: async () => registration,
      ready: Promise.resolve(registration),
      getRegistration: async () => registration,
      addEventListener() {},
    },
  });
  await registration.pushManager.subscribe(); // the phone already has the app's notifications
  await import('../src/main.js');
  await sleep(30);
  Object.assign(app, await import('../src/navigation.js'), await import('../src/supabaseAuth.js'));
  Object.assign(app, await import('../src/staffSupabase.js'), await import('../src/pushSetup.js'));
});

// Each test starts with Alex signed in on a phone that gets notifications and the reminder.
beforeEach(async () => {
  isDown = false;
  if (!$('#sign-in-email')) await app.signOut('Signed out.');
  if (!subscribed) await app.subscribeThisBrowser();
  await signIn(ALEX);
  assert.equal(noticePhone, subscribed.endpoint, 'set up to start with');
});

test('signing out with no signal ends them on the phone itself', async () => {
  isDown = true;
  await app.signOut('Signed out.');
  await sleep(30);
  assert.equal(subscribed, null);
});

test('a forced sign-out, with the sign-in already gone, ends them', async () => {
  app.forgetAuthSession(); // as when Supabase refuses to renew it
  await app.signOut('Please sign in again.');
  await sleep(30);
  assert.equal(subscribed, null);
});

test('signing out of the manager or editor page, the same sign-in, ends them', async () => {
  app.staffSignOut();
  await sleep(30);
  assert.equal(subscribed, null);
});

test('someone else signing in on a staff page ends the first person’s', async () => {
  await app.signInWithPassword(BEN.email, BEN.password);
  await sleep(30);
  assert.equal(subscribed, null);
});

test('opening the app with nobody signed in ends any left', async () => {
  app.forgetAuthSession();
  await sleep(30);
  await registration.pushManager.subscribe(); // as if the phone had not managed to end it
  await app.endPushIfSignedOut();
  assert.equal(subscribed, null);
});

test('signing out takes both of the phone’s addresses out of the database', async () => {
  const { endpoint } = subscribed;
  assert.ok(accounts.pushSubscriptions[endpoint], 'the reminder’s');
  await app.signOut('Signed out.');
  assert.equal(noticePhone, '');
  assert.equal(accounts.pushSubscriptions[endpoint], undefined);
});

test('they come back at the next sign-in, the reminder too, under a new address', async () => {
  const before = subscribed.endpoint;
  await app.signOut('Signed out.');
  await signIn(ALEX);
  assert.ok(subscribed);
  assert.notEqual(subscribed.endpoint, before);
  assert.equal(noticePhone, subscribed.endpoint);
  assert.ok(accounts.pushSubscriptions[subscribed.endpoint], 'the reminder');
});

test('a phone that had none on is not given any by signing in again', async () => {
  await app.unsubscribeThisBrowser(); // turned off in Settings
  await app.signOut('Signed out.');
  await signIn(ALEX);
  assert.equal(subscribed, null);
  await registration.pushManager.subscribe();
  noticePhone = subscribed.endpoint;
});
