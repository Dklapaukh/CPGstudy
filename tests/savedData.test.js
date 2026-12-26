/*
 * What the app saves is never lost, doubled or shown to the wrong person (plan 8.7, group 3), in a
 * simulated browser with the fake Supabase: two people on one phone (F29), an item the database
 * refuses (F37), a wrong clock (F36), two phones (F33), two windows (F13), a full phone (F31), an
 * entry too long (F32), half-written forms (F11) and patient details (F10).
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY, STORAGE_KEY, DRAFTS_KEY, SCREEN } from '../src/constants.js';

const HOUR = 60 * 60 * 1000;
const ALEX = { email: 'alex@x.test', password: 'kauri-fern', userId: 'alex', name: 'Alex' };
const KIM = { email: 'kim@x.test', password: 'rimu-moss', userId: 'kim', name: 'Kim' };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const database = fakeAccountDatabase([ALEX, KIM]);
let refused = () => false; // which entries the database will not take
let serverClock = 0; // how far the server's clock is ahead of this phone's; 0 says no time
let dom;
let $;
let click;
let submit;
let state;
let sync;
let store;
let navigation;
let skills;

/** The fake database, refusing a whole request with a bad entry in it, as Postgres does. */
async function answer(path, options) {
  if (path.startsWith('rest/v1/entries?on_conflict')) {
    if (JSON.parse(options.body).some(refused)) return reply(400, { code: '22P05' });
  }
  const answered = await database.answer(path, options);
  if (!serverClock) return answered;
  return { ...answered, headers: new Headers({ date: new Date(Date.now() + serverClock) }) };
}

let isFull = false;

before(async () => {
  [ALEX, KIM].forEach(({ userId }) => {
    database.rowsOf(userId).seed = { s: 'i', n: '', t: 1 };
  });
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer,
  }));
  const { Storage } = dom.window;
  const realSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function setItemUnlessFull(...args) {
    if (isFull) throw new Error('QuotaExceededError');
    return realSetItem.apply(this, args);
  };
  ({ state } = await import('../src/state.js'));
  await import('../src/main.js');
  sync = await import('../src/sync.js');
  store = await import('../src/entryStore.js');
  navigation = await import('../src/navigation.js');
  skills = await import('../src/skillsLogState.js');
});

/** Signs in on the sign-in screen, signing out whoever was there. */
async function signInAs(person) {
  refused = () => false;
  serverClock = 0;
  isFull = false;
  if (state.isAccount) {
    state.pendingChanges = {};
    await navigation.signOut();
  }
  $('#sign-in-email').value = person.email;
  $('#sign-in-password').value = person.password;
  submit($('#email-sign-in-form'));
  await sleep(60);
  assert.equal(state.trackerKey, person.userId);
}

/** Opens a screen by its address. */
async function open(hash) {
  dom.window.location.hash = hash;
  await sleep(30);
}

const queue = (...ids) => JSON.stringify(ids.map((id) => ({ id, done: false })));
const queuedIds = (note) => JSON.parse(note).map((item) => item.id);
const warning = () => ($('#save-warning').hidden ? '' : $('#save-warning').textContent);

beforeEach(() => signInAs(ALEX));

test('F29: nothing one person did is left for the next on the same phone', async () => {
  Object.assign(state, {
    myRunCode: { code: 'ABC234', until: Date.now() + HOUR },
    runCodeTyped: 'XYZ789',
    runCodeName: 'Saving to Sam.',
    customDraft: { title: 'Alex’s scenario' },
    pickerSearch: { 'skills-person': 'Sam' },
    searchText: 'seizure',
    practiceChoice: 'cpg-17-1',
    skillsMessage: 'Saved.',
  });
  skills.startDraft();
  state.skillDraft.notes = 'Alex’s notes';
  await signInAs(KIM);
  const left = JSON.stringify(state);
  ['ABC234', 'XYZ789', 'Sam', 'Alex', 'seizure', 'cpg-17-1'].forEach((text) =>
    assert.ok(!left.includes(text), `${text} is gone`),
  );
  assert.equal(state.screen, SCREEN.TRACKER);
  dom.window.localStorage.removeItem(DRAFTS_KEY); // Alex’s, kept for Alex: not for the tests below
});

test('F37: an item the database refuses is named, and the rest still upload', async () => {
  refused = ({ n }) => n.includes('bad');
  store.saveEntry('cpg-1-2', 'bad', 'c');
  store.saveEntry('review-queue', queue('cpg-1-3'));
  await sync.syncNow();
  assert.deepEqual(queuedIds(database.rowsOf('alex')['review-queue'].n), ['cpg-1-3']);
  assert.deepEqual(Object.keys(state.pendingChanges), ['cpg-1-2'], 'kept, not dropped');
  assert.match(warning(), /Not saved online: your notes on/);
  const sentBefore = database.requests.length;
  await sync.syncNow();
  const again = database.requests.slice(sentBefore).filter(({ method }) => method === 'POST');
  assert.equal(again.length, 0, 'not sent again until it is changed');
  store.saveEntry('cpg-1-2', 'good', 'c');
  await sync.syncNow();
  assert.equal(database.rowsOf('alex')['cpg-1-2'].n, 'good');
  assert.equal(warning(), '');
});

test('F36: a phone a day fast stamps by the server, and lets go of its old future dates', async () => {
  const rows = database.rowsOf('alex');
  // Sent by this phone before the fix: dated tomorrow here, cut back by the database.
  state.entries['cpg-2-1'] = { s: 'c', n: 'old', t: Date.now() };
  rows['cpg-2-1'] = { s: 'c', n: 'newer, from another phone', t: Date.now() - 23 * HOUR };
  store.saveEntry('cpg-2-2', 'mine');
  serverClock = -24 * HOUR;
  await sync.syncNow();
  assert.ok(Math.abs(rows['cpg-2-2'].t - (Date.now() - 24 * HOUR)) < 5000, 'by the server’s clock');
  await sync.syncNow();
  assert.equal(state.entries['cpg-2-1'].n, 'newer, from another phone');
  serverClock = 1;
  await sync.syncNow(); // the clock is put right again for the tests that follow
  const { clockDifference } = await import('../src/clock.js');
  assert.equal(clockDifference(), 0);
});

test('F33: Learn next changed on two phones, or by a mentor, keeps both changes', async () => {
  const rows = database.rowsOf('alex');
  store.saveEntry('review-queue', queue('cpg-1-3'));
  await sync.syncNow();
  store.saveEntry('review-queue', queue('cpg-1-3', 'cpg-1-4'));
  // Another phone's change, made earlier but sent since: older than what this phone asks for.
  rows['review-queue'] = { s: 'i', n: queue('cpg-1-3', 'cpg-1-5'), t: rows['review-queue'].t + 1 };
  await sync.syncNow();
  assert.deepEqual(queuedIds(rows['review-queue'].n), ['cpg-1-3', 'cpg-1-4', 'cpg-1-5']);
  assert.deepEqual(state.pendingChanges, {});
});

test('F33: a job changed elsewhere since its form was opened asks before replacing it', async () => {
  skills.startDraft();
  skills.addSkill({ name: 'Splinting' });
  skills.saveDraft();
  const { entryId } = skills.lastSavedEntry();
  skills.editEntry(entryId);
  assert.equal(skills.changedSinceOpened(state.skillDraft), null);
  const changed = { ...JSON.parse(state.entries[entryId].n), notes: 'from the other phone' };
  state.entries[entryId] = { s: 'i', n: JSON.stringify(changed), t: Date.now() + 5 };
  assert.deepEqual(skills.changedSinceOpened(state.skillDraft), { wasDeleted: false });
  await open('skills-log');
  click($('[data-action="skills-save"]'));
  await sleep(20);
  assert.match($('.ask-first').textContent, /This entry has changed/);
  click($('.ask-first__keep'));
  await sleep(300);
  assert.match(state.entries[entryId].n, /from the other phone/);
});

test('F13: work saved in another window joins this one, and sent work never comes back', async () => {
  store.saveEntry('review-queue', queue('cpg-1-3'));
  await sync.syncNow();
  const saved = JSON.parse(dom.window.localStorage.getItem(STORAGE_KEY));
  const base = { s: 'i', n: saved.s['review-queue'].n };
  const theirs = { s: 'i', n: queue('cpg-1-3', 'cpg-1-9'), t: Date.now() + 5 };
  const text = JSON.stringify({
    ...saved,
    s: { ...saved.s, 'review-queue': theirs, 'cpg-1-9': { s: 'c', n: 'window two', t: 9 } },
    p: { 'review-queue': { ...theirs, base }, 'cpg-1-9': { s: 'c', n: 'window two', t: 9 } },
  });
  dom.window.localStorage.setItem(STORAGE_KEY, text);
  store.saveEntry('cpg-1-3', 'window one', 'c');
  assert.equal(state.entries['cpg-1-9'].n, 'window two');
  await sync.syncNow();
  const rows = database.rowsOf('alex');
  assert.equal(rows['cpg-1-9'].n, 'window two');
  assert.equal(rows['cpg-1-3'].n, 'window one');
  assert.deepEqual(queuedIds(rows['review-queue'].n), ['cpg-1-3', 'cpg-1-9']);
  dom.window.localStorage.setItem(STORAGE_KEY, `${text} `); // the other window saves its old copy
  store.saveEntry('cpg-1-4', 'x', 'c');
  assert.deepEqual(Object.keys(state.pendingChanges), ['cpg-1-4']);
});

test('F13: another account’s unsent work is set aside, not saved over', async () => {
  const kims = { c: 'kim', l: 'Kim', a: 1, s: {}, p: { 'cpg-3-1': { s: 'c', n: 'Kim’s', t: 5 } } };
  dom.window.localStorage.setItem(STORAGE_KEY, JSON.stringify(kims));
  store.saveEntry('cpg-1-3', 'Alex’s', 'c');
  await signInAs(KIM);
  await sync.syncNow();
  assert.equal(database.rowsOf('kim')['cpg-3-1'].n, 'Kim’s');
  assert.equal(database.rowsOf('kim')['cpg-1-3'], undefined);
});

test('F31: a full phone says so on every screen and never says a job was kept', async () => {
  await open('skills-log');
  skills.startDraft();
  skills.addSkill({ name: 'Splinting' });
  isFull = true;
  click($('[data-action="skills-save"]'));
  await sleep(300);
  assert.match(warning(), /storage is full/);
  assert.match($('.log-saved h1').textContent, /Not kept on this phone/);
  isFull = false;
  store.saveEntry('cpg-1-3', 'x', 'c');
  skills.savePatient('skill-log-x', null);
  assert.equal(warning(), '', 'gone once everything is kept again');
});

test('F31: a sign-in renewed on a full phone lasts until the app is closed', async () => {
  const auth = await import('../src/supabaseAuth.js');
  const session = auth.savedAuthSession();
  isFull = true;
  auth.saveAuthSession({ ...session, refreshToken: 'renewed' });
  assert.equal(auth.savedAuthSession().refreshToken, 'renewed');
  isFull = false;
  auth.saveAuthSession(session);
  assert.equal(auth.savedAuthSession().refreshToken, session.refreshToken);
});

test('F32: an entry too long for the database is not saved, and says what to shorten', async () => {
  await open('skills-log');
  skills.startDraft();
  skills.addSkill({ name: 'Splinting' });
  const draft = state.skillDraft;
  draft.notes = 'n'.repeat(1000);
  draft.lesson = 'l'.repeat(900);
  draft.debriefNotes = Array.from({ length: 5 }, (_, index) => ({
    heading: `Heading ${index}`,
    text: '"'.repeat(500), // a quote takes two characters once saved
  }));
  const before = Object.keys(state.entries).length;
  click($('[data-action="skills-save"]'));
  await sleep(50);
  assert.match($('.skills-message--error').textContent, /too long to save.*Additional notes/);
  assert.equal(Object.keys(state.entries).length, before);
  assert.equal(state.skillDraft, draft, 'nothing typed is lost');
});

test('F11: a half-written job is there after a sign-out, for that person only', async () => {
  await open('skills-log');
  skills.startDraft();
  skills.addSkill({ name: 'Splinting' });
  state.skillDraft.patient.complaint = 'Sore wrist';
  await signInAs(KIM);
  assert.equal(state.skillDraft, null);
  await signInAs(ALEX);
  assert.equal(state.skillDraft.patient.complaint, 'Sore wrist');
  await open('skills-log');
  click($('[data-action="skills-save"]'));
  await sleep(500);
  assert.equal(dom.window.localStorage.getItem(DRAFTS_KEY), null, 'forgotten once saved');
});

test('F11: a half-written Finish form comes back as it was', async () => {
  await open('skills');
  const { scenarios } = await import('../content/scenarios.js');
  const [scenario] = scenarios;
  await open(`scenario-${scenario.id}`);
  click($('[data-action="scenario-finish"]'));
  $('#scenario-debrief-plus').value = 'Calm and clear';
  $('input[name="rating-1"][value="2"]').checked = true;
  $('input[name="struggled"]').checked = true;
  $('#scenario-debrief-plus').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await signInAs(KIM);
  await open(`scenario-${scenario.id}`);
  assert.equal($('#scenario-debrief-plus'), null);
  await signInAs(ALEX);
  await open(`scenario-${scenario.id}`);
  assert.equal($('#scenario-debrief-plus').value, 'Calm and clear');
  assert.equal($('input[name="rating-1"]:checked').value, '2');
  assert.equal($('input[name="struggled"]').checked, true);
  // Cancel asks first now something is on it (NV-Z).
  click($('[data-action="scenario-finish-cancel"]'));
  click($('.ask-first__keep'));
  await sleep(50);
  assert.equal($('#scenario-debrief-plus').value, 'Calm and clear', 'kept');
  click($('[data-action="scenario-finish-cancel"]'));
  click($('.ask-first__go'));
  await sleep(50);
  assert.equal(state.scenarioDraft, null);
  assert.equal($('#scenario-debrief-plus'), null, 'closed');
  click($('[data-action="scenario-finish"]'));
  click($('[data-action="scenario-finish-cancel"]'));
  assert.equal($('.ask-first'), null, 'nothing on it: closes at once');
  assert.equal($('#scenario-debrief-plus'), null);
});

test('F10: patient details go with an entry deleted elsewhere, never with one only missing', async () => {
  const patient = { ...skills.emptyPatient(), complaint: 'Chest pain' };
  ['skill-log-gone', 'skill-log-unsent'].forEach((id) => skills.savePatient(id, patient));
  database.rowsOf('alex')['skill-log-gone'] = { s: 'i', n: '', t: Date.now() + 1000 };
  await sync.syncNow();
  assert.equal(skills.patientOf('skill-log-gone'), null);
  assert.equal(skills.patientOf('skill-log-unsent').complaint, 'Chest pain');
  await open('skills'); // at the foot of the Skill tracker, only while there are some (SR-L)
  assert.match($('.skills-patients').textContent, /details of \d jobs?/);
  click($('[data-action="patients-clear"]'));
  await sleep(20);
  click($('.ask-first__go'));
  await sleep(300);
  assert.equal(skills.patientCount(), 0);
  assert.equal($('.skills-patients'), null);
});

test('F12: the phone is asked to protect what is saved when an account opens', async () => {
  let asked = 0;
  Object.defineProperty(dom.window.navigator, 'storage', {
    value: { persisted: async () => false, persist: async () => (asked += 1) },
    configurable: true,
  });
  await signInAs(KIM);
  assert.equal(asked, 1);
});
