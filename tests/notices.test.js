/*
 * Behaviour check of the notifications about jobs and debriefs on a phone (feature 41,
 * docs/notifications.md) in a simulated browser with a fake Supabase and push: on by themselves
 * where the reminder already is, a switch for each kind in Settings (NT-D), each switch leaving the other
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
let wants = null; // and the kinds it wants
let isDown = false; // the database can't be reached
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
    if (isDown) throw new TypeError('Failed to fetch');
    ({ address: noticePhone, kinds: wants } = JSON.parse(options.body));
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
  await sleep(320); // the switch slides, then the screen is drawn again
};
const isOn = (id) => $(id).getAttribute('aria-checked') === 'true';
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
  location.hash = 'settings/notifications';
  await sleep(60);
});

test('a phone with no notifications gets these from their own switch, not the reminder', async () => {
  assert.equal(noticePhone, null);
  assert.match($('.settings-notify').textContent, /never what the\s+job was/);
  assert.equal(isOn('#notice-jobs'), false);
  await press('#notice-jobs');
  assert.equal(noticePhone, ENDPOINT);
  assert.deepEqual(wants, ['jobs'], 'only the one turned on');
  assert.equal(isOn('#notice-jobs'), true);
  assert.equal(isOn('#notice-debriefs'), false);
  const { checkThisPhone } = await import('../src/reminderState.js');
  await checkThisPhone(() => {});
  assert.equal(
    reminderPhone(),
    undefined,
    'the reminder, on for another phone, does not come here',
  );
  assert.equal(isOn('#reminder-switch'), false);
});

test('each kind has its own switch, and the main screen counts what is on (NT-D)', async () => {
  await press('#notice-declined');
  assert.deepEqual(wants, ['jobs', 'declined']);
  location.hash = 'settings';
  await sleep(60);
  assert.equal($('[data-settings-value="notifications"]').textContent, '2 on');
  location.hash = 'settings/notifications';
  await sleep(60);
  await press('#notice-declined');
  assert.deepEqual(wants, ['jobs']);
  assert.equal(noticePhone, ENDPOINT, 'jobs still come');
});

test('a switch moves at once, others can be moved meanwhile, and it goes back if saving fails (SR-M)', async () => {
  click($('#notice-debriefs'));
  click($('#notice-declined'));
  assert.equal(isOn('#notice-debriefs'), true, 'before anything is saved');
  assert.equal(isOn('#notice-declined'), true);
  await sleep(400);
  assert.deepEqual(wants, ['jobs', 'debriefs', 'declined'], 'both are saved, in turn');
  isDown = true;
  click($('#notice-declined'));
  assert.equal(isOn('#notice-declined'), false);
  await sleep(700);
  assert.equal(isOn('#notice-declined'), true, 'back where it was');
  assert.match($('.settings-notify [role="status"]').textContent, /couldn’t be changed/);
  isDown = false;
  await press('#notice-declined');
  await press('#notice-debriefs');
  assert.deepEqual(wants, ['jobs']);
});

test('the reminder and the notifications leave each other on', async () => {
  await press('#reminder-switch');
  assert.ok(reminderPhone());
  await press('#notice-jobs');
  assert.equal(noticePhone, null);
  assert.ok(subscribed, 'the reminder still needs it');
  assert.ok(reminderPhone());
  const { checkNoticePhone } = await import('../src/noticeState.js');
  await checkNoticePhone();
  assert.equal(noticePhone, null, 'off until turned on again');
  await press('#notice-jobs');
  await press('#reminder-switch');
  assert.equal(reminderPhone(), undefined);
  assert.equal(noticePhone, ENDPOINT);
  await press('#notice-jobs');
  assert.equal(subscribed, null, 'neither left: the subscription ends');
});

test('a phone signed up under an earlier key is signed up again, once, as the app opens', async () => {
  const { keyBytes } = await import('../src/pushSetup.js');
  const { checkNoticePhone } = await import('../src/noticeState.js');
  const { checkThisPhone } = await import('../src/reminderState.js');
  await press('#notice-jobs');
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

test('a phone whose switches were set before scenario runs came gets those too, until turned off (CS-J)', async () => {
  const { checkNoticePhone, switchNoticeKind } = await import('../src/noticeState.js');
  const key = Object.keys(dom.window.localStorage).find((name) => name.includes('push-uses'));
  const uses = JSON.parse(dom.window.localStorage.getItem(key));
  const setBefore = (more) =>
    dom.window.localStorage.setItem(
      key,
      JSON.stringify({ ...uses, [ALEX.userId]: { notices: true, noticeKinds: ['jobs'], ...more } }),
    );
  subscribed = subscription;
  setBefore({});
  await checkNoticePhone();
  assert.deepEqual(wants, ['jobs', 'runs'], 'only what it was never asked about is added');
  assert.equal(await switchNoticeKind('runs', false), '');
  assert.deepEqual(wants, ['jobs']);
  await checkNoticePhone();
  assert.deepEqual(wants, ['jobs'], 'off stays off');
  setBefore({ notices: false });
  wants = null;
  await checkNoticePhone();
  assert.equal(wants, null, 'nothing on a phone where they are all off');
  dom.window.localStorage.setItem(key, JSON.stringify(uses));
});

test('where the reminder is on, these are on by themselves; signing out takes the phone off', async () => {
  dom.window.localStorage.removeItem(
    Object.keys(dom.window.localStorage).find((key) => key.includes('push-uses')),
  );
  subscribed = subscription;
  const { checkNoticePhone } = await import('../src/noticeState.js');
  await checkNoticePhone();
  assert.equal(noticePhone, ENDPOINT);
  assert.deepEqual(wants, ['jobs', 'debriefs', 'declined', 'runs'], 'all, until one is turned off');
  const { signOut } = await import('../src/navigation.js');
  await signOut('Signed out.'); // with a message, unsent changes are set aside and not asked about
  assert.equal(noticePhone, null, 'nothing about Alex on a phone Alex has left');
});
