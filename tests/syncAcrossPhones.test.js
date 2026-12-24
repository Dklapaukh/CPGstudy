/*
 * Two phones on one account, and changes made offline, in a simulated browser (jsdom) with the
 * fake Supabase (tests/fakeSupabaseBrowser.js). Mirrors two items of docs/behaviour-checklist.md:
 * "Two phones on one account show the same data after a sync" and "Offline: changes are kept and
 * sent when signal returns". One page plays each phone in turn: its saved data on the phone
 * (localStorage) is swapped and the app reopened, as when a phone opens the app again.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { guidelineOfDayNumber } from '../src/guidelineOfDay.js';
import {
  SIGNED_IN_BEFORE_KEY,
  INSTALL_RECORD_KEY,
  SYNC_DELAY_AFTER_EDIT_MS,
  STORAGE_KEY,
  SCREEN,
} from '../src/constants.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'kauri-fern-tide',
  userId: 'user-alex',
  name: 'Alex',
};
const GUIDELINE_ID = 'cpg-1-2';
const AFTER_SYNC_MS = SYNC_DELAY_AFTER_EDIT_MS + 300;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const database = fakeAccountDatabase([ALEX]);
const stored = database.rowsOf(ALEX.userId); // Alex's saved entries, as the database holds them
stored.seed = { s: 'i', n: '', t: 1 }; // so signing in opens the list, not the setup steps
// Today's Guideline of the day done, so the Guidelines tab shows its ring (GD-38).
const today = { [guidelineOfDayNumber(Date.now())]: { id: 'cpg-1-1', done: true } };
stored['guideline-of-day'] = { s: 'i', n: JSON.stringify({ days: today }), t: 1 };

let online = true;
const phones = {}; // phone name -> its saved data (localStorage), while another phone is in use
let phoneInUse = '';
let dom;
let $;
let click;
let submit;
let state;
let freshState;
let restoreSession;
let route;
let showLogin;
let syncNow;

/** The fake Supabase, out of reach while there is no signal (as fetch fails on a phone). */
function answerWhenOnline(path, options) {
  if (!online) throw new TypeError('Failed to fetch');
  return database.answer(path, options);
}

/** Turns the signal off or on, as the phone reports it; coming back fires `online`. */
function setSignal(isOnline) {
  online = isOnline;
  dom.window.dispatchEvent(new dom.window.Event(isOnline ? 'online' : 'offline'));
}

before(async () => {
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer: answerWhenOnline,
  }));
  Object.defineProperty(dom.window.navigator, 'onLine', { get: () => online, configurable: true });
  ({ state } = await import('../src/state.js'));
  freshState = structuredClone(state); // the state of a page that has just opened
  await import('../src/main.js');
  ({ restoreSession } = await import('../src/state.js'));
  ({ route, showLogin } = await import('../src/navigation.js'));
  ({ syncNow } = await import('../src/sync.js'));
  phoneInUse = 'A';
});

/**
 * Puts this phone down and picks up `name`: keeps this phone's saved data, loads the other's
 * (nothing for a phone not used yet, which has signed in before) and opens the app as start-up
 * does. Anything not yet sent stays waiting on the phone put down.
 */
async function usePhone(name) {
  clearTimeout(state.syncTimer);
  phones[phoneInUse] = { ...dom.window.localStorage };
  dom.window.localStorage.clear();
  const saved = phones[name] || {
    [SIGNED_IN_BEFORE_KEY]: '1',
    [INSTALL_RECORD_KEY]: '{"shown":true}', // Get the app has had its one showing
  };
  Object.entries(saved).forEach(([key, value]) => dom.window.localStorage.setItem(key, value));
  Object.keys(state).forEach((key) => delete state[key]);
  Object.assign(state, structuredClone(freshState));
  phoneInUse = name;
  dom.window.location.hash = '';
  restoreSession();
  if (state.screen === SCREEN.TRACKER) {
    route();
    await syncNow();
  } else {
    showLogin();
  }
  await sleep(30);
}

/** Signs in to Alex's account on the sign-in screen. */
async function signIn() {
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(60);
}

/** Opens the guideline and returns its status and notes as shown. */
async function openGuideline() {
  dom.window.location.hash = `#${GUIDELINE_ID}`;
  await sleep(30);
  const pressed = $('.status-button[aria-pressed="true"]');
  return { status: pressed ? pressed.dataset.status : '', notes: $('#notes-input').value };
}

/** Types notes for the open guideline, as the learner does. */
function typeNotes(text) {
  const notes = $('#notes-input');
  notes.value = text;
  notes.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
}

test('phone A marks a guideline and adds notes; they reach the database', async () => {
  await sleep(30);
  await signIn();
  assert.ok($('.guideline-row'), 'phone A shows the list');
  await openGuideline();
  click($('.status-button--complete'));
  typeNotes('from phone A');
  await sleep(AFTER_SYNC_MS);
  assert.equal($('.sync-status').textContent, 'Saved');
  assert.deepEqual(
    { s: stored[GUIDELINE_ID].s, n: stored[GUIDELINE_ID].n },
    { s: 'c', n: 'from phone A' },
  );
});

test('phone B, signed in to the same account, shows what phone A saved', async () => {
  await usePhone('B');
  assert.ok($('#email-sign-in-form'), 'a phone not used before starts at the sign-in screen');
  await signIn();
  assert.match($('.progress-legend').textContent, /1 of 180 done/);
  assert.deepEqual(await openGuideline(), { status: 'c', notes: 'from phone A' });
});

test('a change on phone B shows on phone A at its next sync', async () => {
  typeNotes('from phone B');
  await sleep(AFTER_SYNC_MS);
  assert.equal(stored[GUIDELINE_ID].n, 'from phone B');
  await usePhone('A');
  assert.deepEqual(await openGuideline(), { status: 'c', notes: 'from phone B' });
});

test('when both phones change the same guideline, the newest change wins on both', async () => {
  typeNotes('older, on phone A'); // put down before it is sent
  await usePhone('B');
  await openGuideline();
  await sleep(5); // so phone B's change is the newer one
  typeNotes('newer, on phone B');
  await sleep(AFTER_SYNC_MS);
  await usePhone('A'); // phone A now sends its older change and gets phone B's back
  await sleep(AFTER_SYNC_MS);
  assert.equal(stored[GUIDELINE_ID].n, 'newer, on phone B', 'the database keeps the newest');
  assert.deepEqual(await openGuideline(), { status: 'c', notes: 'newer, on phone B' });
  assert.deepEqual(state.pendingChanges, {}, 'nothing older is left waiting');
});

test('offline: a change is kept on the phone and says it is waiting for signal', async () => {
  setSignal(false);
  click($('.status-button--review'));
  typeNotes('written with no signal');
  await sleep(AFTER_SYNC_MS);
  assert.equal($('.sync-status').textContent, 'Waiting for signal');
  assert.equal(stored[GUIDELINE_ID].n, 'newer, on phone B', 'nothing reached the database');
  const saved = JSON.parse(dom.window.localStorage.getItem(STORAGE_KEY));
  assert.deepEqual(
    { s: saved.p[GUIDELINE_ID].s, n: saved.p[GUIDELINE_ID].n },
    { s: 'v', n: 'written with no signal' },
    'the change waits in the phone’s saved data',
  );
});

test('offline: the waiting change survives closing and reopening the app', async () => {
  await usePhone('B');
  await usePhone('A'); // reopened with still no signal
  assert.deepEqual(await openGuideline(), { status: 'v', notes: 'written with no signal' });
  assert.equal($('.sync-status').textContent, 'Waiting for signal');
  assert.ok(state.pendingChanges[GUIDELINE_ID], 'still waiting to be sent');
});

test('when signal returns the waiting change is sent and the screen says Saved', async () => {
  setSignal(true);
  await sleep(60);
  assert.deepEqual(
    { s: stored[GUIDELINE_ID].s, n: stored[GUIDELINE_ID].n },
    { s: 'v', n: 'written with no signal' },
  );
  assert.deepEqual(state.pendingChanges, {});
  assert.equal($('.sync-status').textContent, 'Saved');
  await usePhone('B');
  assert.deepEqual(
    await openGuideline(),
    { status: 'v', notes: 'written with no signal' },
    'and phone B gets it',
  );
});
