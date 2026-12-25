/*
 * Behaviour check of the notifications about jobs and debriefs on a phone (feature 41,
 * docs/notifications.md) in a simulated browser with a fake Supabase and push: on by themselves
 * where the reminder already is, their own switch in Settings, each switch leaving the other
 * alone, and signing out taking the phone off.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { PUSH_PUBLIC_KEY, SIGNED_IN_BEFORE_KEY } from '../src/constants.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'river-stone',
  userId: 'user-alex',
  name: 'Alex',
};
const ENDPOINT = 'https://push.example.test/phone-1';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const accounts = fakeAccountDatabase([ALEX]);
const stored = accounts.rowsOf(ALEX.userId);
const roster = { roster: { pattern: '4:4', shift: 'green' }, extraDays: [] };
stored['study-days-off'] = { s: 'i', n: JSON.stringify(roster), t: 1 };
stored['guideline-of-day-reminder'] = { s: 'i', n: JSON.stringify({ on: true }), t: 1 };

let subscribed = null; // the browser's one subscription
let noticePhone = null; // the database's row for it
const subscription = {
  endpoint: ENDPOINT,
  toJSON: () => ({ endpoint: ENDPOINT, keys: { p256dh: 'p', auth: 'a' } }),
  unsubscribe: async () => (subscribed = null),
};
const registration = {
  pushManager: {
    subscribe: async () => (subscribed = subscription),
    getSubscription: async () => subscribed,
  },
};

/** The fake Supabase: Alex's account and this phone's row for notifications. */
function answer(path, options) {
  if (path.startsWith('rest/v1/rpc/set_notice_phone')) {
    noticePhone = JSON.parse(options.body).address;
    return reply(204, null);
  }
  if (path.startsWith('rest/v1/notice_phones') && options.method === 'DELETE') {
    noticePhone = null;
    return reply(204, null);
  }
  return accounts.answer(path, options);
}

let $;
let click;
let dom;
const press = async (selector) => {
  click($(selector));
  await sleep(60);
};
const reminderPhone = () => accounts.pushSubscriptions[ENDPOINT];

before(async () => {
  let submit;
  ({ dom, $, click, submit } = startFakeBrowser({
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
  await import('../src/main.js');
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(150);
  location.hash = 'settings';
  await sleep(60);
});

test('a phone with no notifications gets these from their own switch, not the reminder', async () => {
  assert.equal(noticePhone, null);
  assert.match($('.notices-group').textContent, /never what the\s+job was/);
  assert.match($('#notice-switch').textContent, /Turn on/);
  await press('#notice-switch');
  assert.equal(noticePhone, ENDPOINT);
  assert.match($('#notice-switch').textContent, /Turn off/);
  const { checkThisPhone } = await import('../src/reminderState.js');
  await checkThisPhone(() => {});
  assert.equal(
    reminderPhone(),
    undefined,
    'the reminder, on for another phone, does not come here',
  );
  assert.match($('#reminder-switch').textContent, /Turn on/);
});

test('each switch leaves the other on', async () => {
  await press('#reminder-switch');
  assert.ok(reminderPhone());
  await press('#notice-switch');
  assert.equal(noticePhone, null);
  assert.ok(subscribed, 'the reminder still needs it');
  assert.ok(reminderPhone());
  const { checkNoticePhone } = await import('../src/noticeState.js');
  await checkNoticePhone();
  assert.equal(noticePhone, null, 'off until turned on again');
  await press('#notice-switch');
  await press('#reminder-switch');
  assert.equal(reminderPhone(), undefined);
  assert.equal(noticePhone, ENDPOINT);
  await press('#notice-switch');
  assert.equal(subscribed, null, 'neither left: the subscription ends');
});

test('a phone signed up under an earlier key is signed up again, once, as the app opens', async () => {
  const { keyBytes } = await import('../src/pushSetup.js');
  const { checkNoticePhone } = await import('../src/noticeState.js');
  const { checkThisPhone } = await import('../src/reminderState.js');
  await press('#notice-switch');
  let ended = 0;
  const madeWith = (key, endpoint) => ({
    ...subscription,
    endpoint,
    toJSON: () => ({ ...subscription.toJSON(), endpoint }),
    options: { applicationServerKey: key.buffer },
    unsubscribe: async () => {
      ended += 1;
      subscribed = null;
    },
  });
  const { subscribe } = registration.pushManager;
  registration.pushManager.subscribe = async ({ applicationServerKey }) =>
    (subscribed = madeWith(applicationServerKey, `${ENDPOINT}-new`));
  subscribed = madeWith(new Uint8Array(65), ENDPOINT);
  await Promise.all([checkNoticePhone(), checkThisPhone(() => {}), checkNoticePhone()]);
  assert.equal(noticePhone, `${ENDPOINT}-new`);
  assert.deepEqual(
    new Uint8Array(subscribed.options.applicationServerKey),
    keyBytes(PUSH_PUBLIC_KEY),
  );
  await checkNoticePhone();
  assert.equal(ended, 1, 'left alone once it is right');
  registration.pushManager.subscribe = subscribe;
});

test('where the reminder is on, these are on by themselves; signing out takes the phone off', async () => {
  dom.window.localStorage.removeItem(
    Object.keys(dom.window.localStorage).find((key) => key.includes('push-uses')),
  );
  subscribed = subscription;
  const { checkNoticePhone } = await import('../src/noticeState.js');
  await checkNoticePhone();
  assert.equal(noticePhone, ENDPOINT);
  const { signOut } = await import('../src/navigation.js');
  await signOut('Signed out.'); // with a message, unsent changes are set aside and not asked about
  assert.equal(noticePhone, null, 'nothing about Alex on a phone Alex has left');
});
