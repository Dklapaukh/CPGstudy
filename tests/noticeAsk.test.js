/*
 * The screen that offers notifications once on the installed app (NT-H, docs/notifications.md): when it is
 * due, after a sign-in, and what each answer does. Runs the whole app in jsdom with a fake Supabase and push.
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { IPHONE_SAFARI } from './phones.js';
import { SIGNED_IN_BEFORE_KEY, PUSH_USES_KEY } from '../src/constants.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'river-stone',
  userId: 'user-alex',
  name: 'Alex Example',
};
const BEN = { ...ALEX, email: 'ben@example.test', userId: 'user-ben', name: 'Ben Example' };
const ENDPOINT = 'https://push.example.test/phone-1';
const ALL_KINDS = ['jobs', 'debriefs', 'declined', 'runs'];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const accounts = fakeAccountDatabase([ALEX, BEN]);
// The reminder is on for another phone: turning these on must not bring it to this one.
[ALEX, BEN].forEach(({ userId }) => {
  accounts.rowsOf(userId)['guideline-of-day-reminder'] = {
    s: 'i',
    n: JSON.stringify({ on: true }),
    t: 1,
  };
});

let subscribed = null;
let canSubscribe = true;
let wants = null; // the kinds the database has for this phone
let phoneAnswer = 'granted'; // what the person answers the phone's own question
let asks = 0;
const subscription = {
  endpoint: ENDPOINT,
  toJSON: () => ({ endpoint: ENDPOINT, keys: { p256dh: 'p', auth: 'a' } }),
  unsubscribe: async () => (subscribed = null),
};
const registration = {
  pushManager: {
    getSubscription: async () => subscribed,
    subscribe: async () => {
      if (!canSubscribe) throw new Error('No signal');
      return (subscribed = subscription);
    },
  },
};

function answer(path, options) {
  if (path.startsWith('rest/v1/rpc/set_notice_phone')) {
    wants = JSON.parse(options.body).kinds;
    return reply(204, null);
  }
  if (path.startsWith('rest/v1/notice_phones') && options.method === 'DELETE') {
    wants = null;
    return reply(204, null);
  }
  return accounts.answer(path, options);
}

let $;
let click;
let submit;
let dom;
const app = {};
const isAsking = () => Boolean($('.notice-ask'));
const words = () => $('#app').textContent.replace(/\s+/g, ' ');
const uses = () => JSON.parse(localStorage.getItem(PUSH_USES_KEY) || '{}');

async function signIn({ email, password } = ALEX) {
  $('#sign-in-email').value = email;
  $('#sign-in-password').value = password;
  submit($('#email-sign-in-form'));
  await sleep(120);
}

async function press(action) {
  click($(`[data-action="${action}"]`));
  await sleep(80);
}

before(async () => {
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/#activities',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer,
    installRecord: {},
    phone: { userAgent: IPHONE_SAFARI(27), maxTouchPoints: 5, standalone: true },
  }));
  dom.window.PushManager = function PushManager() {};
  dom.window.Notification = {
    permission: 'default',
    requestPermission: () => {
      if (dom.window.Notification.permission === 'default') {
        asks += 1;
        dom.window.Notification.permission = phoneAnswer;
      }
      return Promise.resolve(dom.window.Notification.permission);
    },
  };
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
  await sleep(60);
  Object.assign(app, await import('../src/navigation.js'), await import('../src/noticeAsk.js'));
  Object.assign(app, await import('../src/noticeState.js'), await import('../src/state.js'));
  Object.assign(app, await import('../src/pushUses.js'));
});

// Each test starts signed out, on a phone that has asked nothing.
beforeEach(async () => {
  if (!$('#sign-in-email')) await app.signOut('Signed out.');
  await sleep(30);
  localStorage.removeItem(PUSH_USES_KEY);
  app.noteNoticesOn(false); // the page would have been opened afresh
  dom.window.Notification.permission = 'default';
  Object.defineProperty(dom.window.navigator, 'standalone', { value: true, configurable: true });
  subscribed = null;
  canSubscribe = true;
  wants = null;
  phoneAnswer = 'granted';
  asks = 0;
});

test('due only in the installed app, signed in, undecided, not turned off, once, on an opening screen', () => {
  const due = {
    isAccount: true,
    isInstalled: true,
    canPush: true,
    permission: 'default',
    isTurnedOff: false,
    isAsked: false,
    address: '',
    isBusy: false,
  };
  assert.equal(app.isNoticeAskDue(due), true);
  assert.equal(app.isNoticeAskDue({ ...due, address: 'activities' }), true, 'where the icon opens');
  const not = [
    { isAccount: false },
    { isInstalled: false },
    { canPush: false },
    { permission: 'granted' },
    { permission: 'denied' },
    { isTurnedOff: true },
    { isAsked: true },
    { address: 'skills' },
    { address: 'guideline-quiz' },
    { address: '1.1' },
    { isBusy: true },
  ];
  not.forEach((change) =>
    assert.equal(app.isNoticeAskDue({ ...due, ...change }), false, JSON.stringify(change)),
  );
});

test('Turn on asks the phone straight from the tap, turns every kind on, and goes into the app', async () => {
  await signIn();
  assert.ok(isAsking());
  assert.equal($('h1').textContent, 'Turn on notifications?');
  assert.doesNotMatch(words(), /reminder|guideline/i);
  click($('[data-action="notices-turn-on"]'));
  assert.equal(asks, 1, 'before anything is waited for');
  assert.ok($('.notice-ask [aria-busy="true"]'));
  await sleep(100);
  assert.equal(isAsking(), false);
  assert.ok($('.home-header'));
  assert.deepEqual(wants, ALL_KINDS);
  assert.equal(accounts.pushSubscriptions[ENDPOINT], undefined, 'not the reminder');
  const { checkThisPhone } = await import('../src/reminderState.js');
  await checkThisPhone(() => {});
  assert.equal(accounts.pushSubscriptions[ENDPOINT], undefined, 'nor at the next opening');
});

test('Not now goes into the app and is never asked again, for that account only', async () => {
  await signIn();
  await press('notices-not-now');
  assert.ok($('.home-header'));
  assert.equal(asks, 0);
  app.askNoticesWhenDue();
  assert.equal(isAsking(), false);
  await app.signOut('Signed out.');
  await signIn();
  assert.equal(isAsking(), false, 'after signing in again');
  await app.signOut('Signed out.');
  await signIn(BEN);
  assert.ok(isAsking(), 'someone else on the phone');
});

test('the phone’s Back is Not now, also after signing in from the demo', async () => {
  app.openDemo();
  await sleep(30);
  app.showOverTracker(app.showLogin);
  await signIn();
  history.back();
  await sleep(80);
  assert.equal(isAsking(), false);
  assert.ok($('.home-header'));
  assert.equal(app.state.screen, 'tracker');
  app.askNoticesWhenDue();
  assert.equal(isAsking(), false);
});

test('blocked, or closed without an answer: says so once, with the way in Settings', async () => {
  for (const [permission, title] of [
    ['denied', /blocked/],
    ['default', /still off/],
  ]) {
    phoneAnswer = permission;
    localStorage.removeItem(PUSH_USES_KEY);
    dom.window.Notification.permission = 'default';
    await signIn();
    await press('notices-turn-on');
    assert.equal(asks, 1, 'the phone asks once');
    asks = 0;
    assert.match($('h1').textContent, title);
    assert.match(words(), /Settings, under Notifications and roster/);
    await press('notices-not-now');
    assert.ok($('.home-header'));
    app.askNoticesWhenDue();
    assert.equal(isAsking(), false);
    await app.signOut('Signed out.');
  }
});

test('a yes with no signal is kept, and finished at the next opening', async () => {
  await signIn();
  canSubscribe = false;
  await press('notices-turn-on');
  assert.match(words(), /You’ve allowed notifications/);
  await press('notices-not-now');
  assert.ok($('.home-header'));
  assert.equal(wants, null);
  canSubscribe = true;
  await app.checkNoticePhone();
  assert.deepEqual(wants, ALL_KINDS);
  assert.equal(uses()[ALEX.userId].noticesWaiting, false);
  assert.equal(uses()[ALEX.userId].reminder, false);
});

test('a kept yes ends when they are turned off in Settings', async () => {
  await signIn();
  canSubscribe = false;
  await press('notices-turn-on');
  await press('notices-not-now');
  await app.switchNoticeKind('jobs', false);
  canSubscribe = true;
  await app.checkNoticePhone();
  assert.equal(wants, null);
});

test('waits for a later opening where something else shows, and then still asks', async () => {
  Object.defineProperty(dom.window.navigator, 'standalone', { value: false, configurable: true });
  await signIn();
  $('[data-action="app-not-now"]') && (await press('app-not-now'));
  Object.defineProperty(dom.window.navigator, 'standalone', { value: true, configurable: true });
  location.hash = 'skills';
  await sleep(40);
  app.askNoticesWhenDue();
  assert.equal(isAsking(), false);
  assert.equal(uses()[ALEX.userId]?.noticesAsked, undefined, 'not counted as asked');
  location.hash = 'activities';
  await sleep(40);
  app.askNoticesWhenDue();
  assert.ok(isAsking());
  location.hash = 'skills'; // a link opened over it
  await sleep(40);
  assert.equal(isAsking(), false);
  assert.ok($('.skills-home'));
});

test('never asked where the answer could not be kept', async () => {
  await signIn();
  await press('notices-not-now');
  localStorage.removeItem(PUSH_USES_KEY);
  const { setItem } = dom.window.Storage.prototype;
  dom.window.Storage.prototype.setItem = () => {
    throw new Error('blocked');
  };
  app.askNoticesWhenDue();
  dom.window.Storage.prototype.setItem = setItem;
  assert.equal(isAsking(), false);
});
