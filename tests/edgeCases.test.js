/*
 * The faults the edge-case tester found (plan 8.7, T11, 23 Dec 2026), in a simulated browser with a
 * fake Supabase that keeps a mentor link and its items: one bad share, unfinished entries, slow and
 * lost replies, removed guidelines, a second phone's notes, clocks, updates and a full phone.
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY, STORAGE_KEY, UNSENT_BY_ACCOUNT_KEY } from '../src/constants.js';

const ALEX = { email: 'alex@x.test', password: 'kauri-fern', userId: 'alex', name: 'Alex' };
const DANA = 'dana'; // Alex's mentor
const BEN = 'ben'; // whose account has gone
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const database = fakeAccountDatabase([ALEX]);
database.rowsOf(ALEX.userId).seed = { s: 'i', n: '', t: 1 };
const items = [];
const calls = []; // database functions called, [name, args]
let isReplyLost = false; // the change is made, but the phone never hears so
let isLinked = true;
let itemsWait = null; // a promise the reading of items waits for

/** Answers for the pair's items, as the database does. */
async function answerItems(path, options) {
  const { method = 'GET' } = options;
  const body = options.body ? JSON.parse(options.body) : null;
  if (method === 'GET') {
    if (itemsWait) await itemsWait;
    const isFirstPage = !/offset=[1-9]/.test(path);
    return reply(200, isFirstPage ? items : []);
  }
  if (method === 'POST') {
    if (!isLinked) return reply(409, {});
    if (items.some(({ id }) => id === body.id)) return reply(409, {});
    items.push({ id: `made-${items.length}`, updated_at: '1', done: false, ...body });
  } else {
    const id = new URLSearchParams(path.split('?')[1]).get('id').slice(3);
    const found = items.find((item) => item.id === id);
    if (found) Object.assign(found, body);
    if (!isReplyLost) return reply(200, found ? [{ id }] : []);
  }
  if (isReplyLost) throw new TypeError('Failed to fetch');
  return reply(201, null);
}

function answer(path, options) {
  if (path.startsWith('rest/v1/mentoring_items')) return answerItems(path, options);
  if (path.startsWith('rest/v1/rpc/my_mentor_links')) {
    return reply(200, isLinked ? [{ person: DANA, name: 'Dana', relation: 'mentor' }] : []);
  }
  if (path.startsWith('rest/v1/rpc/')) {
    const name = path.slice('rest/v1/rpc/'.length).split('?')[0];
    const args = options.body ? JSON.parse(options.body) : {};
    calls.push([name, args]);
    // Postgres's "not allowed" (42501), as when the other person's account has gone.
    if (args.person === BEN) return reply(403, { code: '42501' });
    return reply(200, []);
  }
  return database.answer(path, options);
}

let $;
let click;
let submit;
let dom;
let state;
let skills;

/** Types into a text box. */
function typeInto(box, text) {
  box.value = text;
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
}

/** Goes to an address and lets the screen draw. */
async function open(hash) {
  location.hash = hash;
  await sleep(60);
}

before(async () => {
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer,
  }));
  ({ state } = await import('../src/state.js'));
  await import('../src/main.js');
  skills = await import('../src/skillsLogState.js');
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(100);
});

beforeEach(async () => {
  Object.assign(state, { skillDraft: null, skillsMessage: '' });
  isReplyLost = false;
  isLinked = true;
  itemsWait = null;
  document.querySelector('dialog')?.remove();
  await open('skills');
});

/** Saves a Job with one skill, and returns its entry's id. */
function savedJob(changes = {}) {
  skills.startDraft({ skillIds: ['iv'] });
  Object.assign(state.skillDraft, changes);
  skills.saveDraft();
  return skills.lastSavedEntry().entryId;
}

test('a share the database refuses is dropped and said, and the others still go', async () => {
  const { offerSavedJob } = await import('../src/sharedJobsState.js');
  const people = [
    { id: BEN, name: 'Ben' },
    { id: 'eve', name: 'Eve' },
  ];
  skills.startDraft({ skillIds: ['iv'] });
  state.skillDraft.people = people;
  skills.saveDraft();
  const said = await offerSavedJob(skills.lastSavedEntry());
  assert.match(said, /couldn’t be shared with Ben/);
  assert.doesNotMatch(said, /Eve/);
  const shared = calls.filter(([name]) => name === 'share_job').map(([, args]) => args.person);
  assert.deepEqual(shared, [BEN, 'eve']);
  assert.equal(localStorage.getItem('cpg-shared-outbox-v1'), null, 'nothing is left waiting');
});

test('opening another entry asks before an unfinished one is lost', async () => {
  const entryId = savedJob();
  await open('skills/entries');
  skills.startDraft({ skillIds: ['io'] });
  state.skillDraft.notes = 'Half written';
  const entry = $(`[data-action="skills-edit"][data-entry="${entryId}"]`);
  click(entry);
  await sleep(30);
  assert.match($('.ask-first').textContent, /unfinished entry/);
  click($('.ask-first__keep'));
  await sleep(60);
  assert.equal(state.skillDraft.notes, 'Half written');
  assert.ok($('.skills-log-form'), 'back on it');
  await open('skills/entries');
  click($(`[data-action="skills-edit"][data-entry="${entryId}"]`));
  await sleep(30);
  click($('.ask-first__go'));
  await sleep(60);
  assert.equal(state.skillDraft.entryId, entryId);
  await open('skills/entries');
  click($(`[data-action="skills-edit"][data-entry="${entryId}"]`));
  await sleep(30);
  assert.equal($('.ask-first'), null, 'nothing is asked when the open one was not changed');
});

test('a debrief that opens late never takes over from what the person went on to', async () => {
  let arrive;
  itemsWait = new Promise((resolve) => (arrive = resolve));
  await open(`skills-debrief/new/${DANA}:${ALEX.userId}`);
  await open('skills');
  skills.startDraft({ skillIds: ['iv'] });
  state.skillDraft.notes = 'Another job';
  arrive();
  await sleep(80);
  assert.equal(location.hash, '#skills');
  assert.equal(state.skillDraft.notes, 'Another job');
});

test('a debrief saved slowly leaves the entry opened meanwhile alone', async () => {
  const { openDebrief, saveDebrief } = await import('../src/debriefState.js');
  await openDebrief(`skills-debrief/new/${DANA}:${ALEX.userId}`);
  state.skillDraft.debriefNotes[0].text = 'Good teamwork';
  const saving = saveDebrief();
  skills.startDraft({ skillIds: ['iv'] });
  state.skillDraft.notes = 'Another job';
  await saving;
  assert.equal(state.skillDraft.notes, 'Another job');
});

test('a mentoring item and a skill check sent again after a lost reply are one', async () => {
  items.length = 0;
  await open('mentoring/goals');
  await sleep(100);
  click($('[data-action="add"]') || $('[data-action*="add"]'));
  await sleep(30);
  const form = $('form[data-form="goal"]');
  const [first] = [...form.elements].filter((element) => /text|title/.test(element.name));
  typeInto(first, 'Lead an arrest');
  isReplyLost = true;
  submit(form);
  await sleep(60);
  assert.match(form.textContent, /Couldn’t reach the server/);
  isReplyLost = false;
  submit(form);
  await sleep(80);
  assert.equal(items.filter(({ kind }) => kind === 'goal').length, 1);

  const { sendSkillCheck } = await import('../src/mentorEvents.js');
  isReplyLost = true;
  await assert.rejects(sendSkillCheck(DANA, { skills: [] }, 'check-1'));
  isReplyLost = false;
  await sendSkillCheck(DANA, { skills: [] }, 'check-1');
  assert.equal(items.filter(({ kind }) => kind === 'skill_check').length, 1);
});

test('typing in the mentoring space after the other person has left says so', async () => {
  await open('mentoring/goals');
  await sleep(100);
  click($('[data-action="add"]') || $('[data-action*="add"]'));
  await sleep(30);
  const form = $('form[data-form="goal"]');
  const [first] = [...form.elements].filter((element) => /text|title/.test(element.name));
  typeInto(first, 'Lead an arrest');
  isLinked = false;
  submit(form);
  await sleep(80);
  assert.match(form.textContent, /You and Dana are no longer linked/);
  assert.equal(first.value, 'Lead an arrest');
  first.value = first.defaultValue;
});

test('changing an old job keeps guidelines an update has removed; Learn next drops them', async () => {
  const gone = 'cpg-99-9';
  const entryId = savedJob({ extraGuidelines: [gone], learnGuidelines: [gone] });
  skills.editEntry(entryId);
  assert.ok(!skills.linkedGuidelineIds(state.skillDraft).includes(gone), 'not shown');
  state.skillDraft.notes = 'Changed';
  skills.saveDraft();
  const record = JSON.parse(state.entries[entryId].n);
  assert.ok(record.guidelines.some(({ id }) => id === gone));
  assert.deepEqual(record.learn, [gone]);
  const { getQueue, saveQueue } = await import('../src/queueState.js');
  saveQueue([
    { id: gone, done: false },
    { id: 'cpg-1-1', done: false },
  ]);
  assert.deepEqual(
    getQueue().map(({ id }) => id),
    ['cpg-1-1'],
  );
});

test('the same unfinished entry saved in two windows is one entry', () => {
  skills.startDraft({ skillIds: ['iv'] });
  const inOtherWindow = structuredClone(state.skillDraft);
  skills.saveDraft();
  const first = skills.lastSavedEntry().entryId;
  state.skillDraft = inOtherWindow;
  skills.saveDraft();
  assert.equal(skills.lastSavedEntry().entryId, first);
});

test('notes from another phone show in the open box, so the next letter keeps them', async () => {
  await open('cpg-1-2');
  const notes = $('#notes-input');
  click($('[data-action="add-note"]') || $('#note-prompt button') || $('#note-prompt'));
  notes.focus();
  typeInto(notes, 'Mine');
  state.entries['cpg-1-2'] = { ...state.entries['cpg-1-2'], n: 'Mine\nFrom the other phone' };
  const { refreshDetailFromState } = await import('../src/views/detailView.js');
  refreshDetailFromState();
  assert.equal(notes.value, 'Mine\nFrom the other phone');
  assert.equal(document.activeElement, notes, 'the cursor stays');
});

test('a phone clock put back does not stop the update check', async () => {
  const { checkForUpdate } = await import('../src/updateState.js');
  state.lastUpdateCheckAt = Date.now() + 1e9;
  await checkForUpdate();
  assert.ok(state.lastUpdateCheckAt <= Date.now());
});

test('the full-phone warning goes once there is room again', async () => {
  const { keepOnPhone, isPhoneFull, tryKeepingAgain } = await import('../src/phoneStorage.js');
  const { Storage } = dom.window;
  const { setItem } = Storage.prototype;
  Storage.prototype.setItem = () => {
    throw new Error('QuotaExceededError');
  };
  keepOnPhone('test-kept', 'text');
  assert.equal(isPhoneFull(), true);
  Storage.prototype.setItem = setItem;
  tryKeepingAgain();
  assert.equal(isPhoneFull(), false);
  assert.equal(localStorage.getItem('test-kept'), 'text');
});

test('a password change whose reply is lost says what is known', async () => {
  const { changePassword } = await import('../src/supabaseAuth.js');
  const realFetch = globalThis.fetch;
  const realAnswer = (address, options) => realFetch(address, options);
  globalThis.fetch = (address, options) => {
    if (options.method === 'PUT') throw new TypeError('Failed to fetch');
    return realAnswer(address, options);
  };
  try {
    const result = await changePassword(ALEX.email, ALEX.password, 'a-new-password');
    assert.deepEqual(result, { ok: false, error: 'unsure' }, 'the new one does not work yet');
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('signing in from an old window sets another window’s unsent work aside', async () => {
  const { leaveOpenTracker } = await import('../src/navigation.js');
  state.pendingChanges = {};
  const unsent = { 'cpg-1-3': { s: 'v', n: 'Kim’s note', t: 5 } };
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ c: 'kim', l: 'Kim', s: {}, p: unsent, a: 1 }));
  await leaveOpenTracker();
  const kept = JSON.parse(localStorage.getItem(UNSENT_BY_ACCOUNT_KEY));
  assert.deepEqual(kept.kim, unsent);
});
