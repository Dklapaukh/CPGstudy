/*
 * Behaviour check of entries locking 24 hours after they are first saved (feature 51, docs/skills-log.md) in a
 * simulated browser with a fake Supabase: until when an entry can be changed, the page a locked one opens,
 * a form left open past the lock, changes not saved in time, a shared job's late change, a job added
 * after it locked, and a debrief whose own part is still open.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY, SKILL_PATIENTS_KEY, OLD_ENTRIES_LOCK_AT } from '../src/constants.js';
import { copyFor, versionFor } from '../src/sharedJobs.js';
import { debriefEntryId } from '../src/debriefLog.js';
import { state } from '../src/state.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'river-stone',
  userId: 'user-alex',
  name: 'Alex',
};
const DANA = { id: 'user-dana', name: 'Dana' };
const ME = { id: ALEX.userId, name: ALEX.name };
const HOUR = 60 * 60 * 1000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let skew = 0; // how far the clock has been moved on
// The clock starts at least 5 days after entries from before the feature locked, whatever day it is.
const phoneNow = Date.now;
const START_SKEW = Math.max(0, Date.parse(OLD_ENTRIES_LOCK_AT) + 5 * 24 * HOUR - phoneNow());
const realNow = () => phoneNow() + START_SKEW;
Date.now = () => realNow() + skew;

const accounts = fakeAccountDatabase([ALEX]);
const stored = accounts.rowsOf(ALEX.userId);
const job = (changes = {}) => ({
  v: 1,
  type: 'job',
  at: realNow() - HOUR,
  savedAt: realNow(),
  crew: 'oncare',
  people: [{ ...DANA, first: true }],
  skills: [{ id: 'iv', attempts: 1, success: true, complication: '', doers: [[0, -1, 1, 1]] }],
  meds: [],
  guidelines: [],
  ...changes,
});
stored['skill-log-a1'] = { s: 'i', n: JSON.stringify(job()), t: 1 };
stored['skill-log-old'] = {
  s: 'i',
  n: JSON.stringify(job({ savedAt: undefined, people: [], notes: 'Before the update' })),
  t: 1,
};
const link = {
  id: 'link-1',
  entry_id: 'skill-log-a1',
  other_id: DANA.id,
  other_name: 'Dana',
  their_body: versionFor(copyFor(job(), ME, DANA), DANA, ME),
  their_version: 1,
  seen: 0,
  updated_at: '2026-12-25T00:00:00Z',
};
const offers = [];
const DEBRIEF_ID = '0a1b2c3d-1111-4222-8333-444455556666';
const items = [];
const calls = [];

/** The fake Supabase: Alex's account, a job linked with Dana, her offers and her debriefs. */
function answer(path, options) {
  if (path.startsWith('rest/v1/rpc/my_mentor_links')) {
    return reply(200, [{ person: DANA.id, name: 'Dana', relation: 'mentor' }]);
  }
  if (path.startsWith('rest/v1/mentoring_items')) {
    calls.push([`items ${options.method || 'GET'}`, path]);
    return reply(200, /offset=[1-9]/.test(path) || !path.includes('debrief') ? [] : items);
  }
  if (path.startsWith('rest/v1/kept_debriefs') || path.startsWith('rest/v1/shared_jobs')) {
    return reply(200, []);
  }
  if (!path.startsWith('rest/v1/rpc/')) return accounts.answer(path, options);
  const name = path.slice('rest/v1/rpc/'.length).split('?')[0];
  const args = options.body ? JSON.parse(options.body) : {};
  calls.push([name, args]);
  if (name === 'linked_jobs') return reply(200, [{ ...link }]);
  if (name === 'shared_jobs_for_me') return reply(200, [...offers]);
  if (name === 'keep_shared_job') offers.length = 0;
  return reply(200, []);
}

let $;
let click;
let dom;
const callsOf = (name) => calls.filter(([called]) => called === name).map(([, args]) => args);
const withText = (selector, text) =>
  [...dom.window.document.querySelectorAll(selector)].find((element) =>
    element.textContent.includes(text),
  );
const words = (selector) => $(selector).textContent.replace(/\s+/g, ' ');
async function tap(element, wait = 60) {
  assert.ok(element, 'the element to tap is on screen');
  click(element);
  await sleep(wait);
}
function type(field, text) {
  const box = $(`[data-skills-text="${field}"]`);
  box.value = text;
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
}
/** Leaves the Skills home and comes back `later` on, so everything is read again. */
async function comeBack(later = 20000) {
  skew += later;
  location.hash = 'activities';
  await sleep(30);
  location.hash = 'skills';
  await sleep(90);
}
const openEntry = (entryId) => tap($(`[data-action="skills-edit"][data-entry="${entryId}"]`), 60);

before(async () => {
  let submit;
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer,
  }));
  await import('../src/main.js');
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(150);
  location.hash = 'skills';
  await sleep(80);
});

test('a new entry notes when it was first saved, and says until when it can be changed', async () => {
  await tap($('[data-action="skills-log-new"]'));
  assert.equal($('.log-lock'), null, 'nothing to say of one not saved yet');
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="ecg"]'));
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-save"]'));
  const { entryId } = state.savedEntry;
  const { savedAt } = JSON.parse(state.entries[entryId].n);
  assert.ok(Math.abs(savedAt - Date.now()) < 5000);
  assert.match(words('.log-saved__body'), /You can change this until .* (tomorrow|on \d)/);
  await tap(withText('.log-saved__change', 'Change this entry'));
  assert.match(words('.log-lock'), /You can change this until/);
  await tap($('[data-action="skills-save"]'));
  assert.equal(JSON.parse(state.entries[entryId].n).savedAt, savedAt, 'not started afresh');
  await tap($('[data-action="skills-saved-done"]'));
});

test('a list shows which entries are locked, and until when the others can be changed', () => {
  const row = (entryId) => $(`.skills-entry[data-entry="${entryId}"]`);
  assert.match(row('skill-log-old').textContent, /Locked/);
  assert.ok(row('skill-log-old').querySelector('.skills-entry__locked svg'), 'in the tick’s place');
  assert.equal(row('skill-log-old').querySelectorAll('svg').length, 1);
  assert.doesNotMatch(row('skill-log-old').textContent, /Can be changed/);
  assert.match(row('skill-log-a1').textContent, /Can be changed until .* (today|tomorrow)/);
  assert.equal(row('skill-log-a1').querySelector('.skills-entry__locked'), null);
});

test('an entry from before the feature is locked: read, never changed', async () => {
  await openEntry('skill-log-old');
  assert.equal(location.hash, '#skills-entry/skill-log-old');
  assert.match(words('.log-lock'), /Locked: entries can’t be changed after 24 hours/);
  assert.match(words('.log-saved__summary'), /IV cannulation.*Before the update/);
  assert.equal($('.log-entry input, .log-entry textarea'), null);
  assert.equal($('[data-action="skills-check"]'), null, 'too late to ask a mentor');
  assert.equal($('[data-action="skills-saved-change"]'), null);
  await tap($('[data-action="skills-entry-done"]'));
  assert.equal(location.hash, '#skills');
});

test('a form open when its entry locks can be saved once, up to an hour late', async () => {
  await openEntry('skill-log-a1');
  await tap($('[data-action="skills-note-open"][data-field="notes"]'));
  type('notes', 'Saved a little late');
  skew += 24 * HOUR;
  await tap($('[data-action="skills-save"]'));
  assert.match(state.entries['skill-log-a1'].n, /Saved a little late/);
  assert.match(words('.log-saved__body'), /has locked, so what you changed is only in your copy/);
  assert.doesNotMatch(words('.log-saved__body'), /offered your change/);
  assert.equal($('.log-saved__change'), null, 'once only');
  await tap($('[data-action="skills-saved-done"]'));
  await openEntry('skill-log-a1');
  assert.match(words('.log-lock'), /^Locked/);
  await tap($('[data-action="skills-entry-done"]'));
});

test('a late change to a shared job is not offered once it has locked', async () => {
  Object.assign(link, {
    their_body: versionFor(copyFor(job({ notes: 'Dana: later' }), ME, DANA), DANA, ME),
    their_version: 2,
    updated_at: '2026-12-25T00:00:09Z',
  });
  await comeBack();
  assert.equal($('[data-action="skills-linked-open"]'), null);
  assert.doesNotMatch(state.entries['skill-log-a1'].n, /Dana: later/);
});

test('changes put away when the entry locked can’t be saved, but can be copied', async () => {
  const entryId = Object.keys(state.entries).find((id) => /ecg/.test(state.entries[id].n));
  const note = JSON.parse(state.entries[entryId].n);
  state.entries[entryId].n = JSON.stringify({ ...note, savedAt: Date.now() - 23 * HOUR });
  await openEntry(entryId);
  await tap($('[data-action="skills-note-open"][data-field="lesson"]'));
  type('lesson', 'Check the dots first');
  location.hash = 'activities'; // gone on to another screen: kept as a draft
  await sleep(40);
  await comeBack(2 * HOUR);
  const link = withText('.skills-continue', 'weren’t saved in time');
  location.hash = link.getAttribute('href').slice(1); // as tapping it does
  await sleep(60);
  assert.equal(location.hash, `#skills-entry/${entryId}`);
  assert.match(words('.log-late'), /weren’t saved in time.*the team lesson.*Check the dots first/);
  assert.doesNotMatch(state.entries[entryId].n, /dots first/);
  let copied = '';
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async (text) => (copied = text) },
  });
  await tap($('[data-action="skills-late-copy"]'));
  assert.match(copied, /Check the dots first/);
  assert.match(words('.log-late'), /Copied/);
  await tap($('[data-action="skills-late-drop"]'));
  assert.equal($('.log-late'), null);
  await tap($('[data-action="skills-entry-done"]'));
  assert.equal($('.skills-continue'), null);
});

test('a form left open for over an hour past the lock is too late as well', async () => {
  const entryId = Object.keys(state.entries).find((id) => /ecg/.test(state.entries[id].n));
  const note = JSON.parse(state.entries[entryId].n);
  state.entries[entryId].n = JSON.stringify({ ...note, savedAt: Date.now() - 23 * HOUR });
  await openEntry(entryId);
  await tap($('[data-action="skills-note-open"][data-field="notes"]'));
  type('notes', 'Far too late');
  skew += 3 * HOUR;
  await tap($('[data-action="skills-save"]'));
  assert.match(words('.log-late'), /Far too late/);
  assert.doesNotMatch(state.entries[entryId].n, /Far too late/);
  await tap($('[data-action="skills-late-drop"]'));
  await tap($('[data-action="skills-entry-done"]'));
});

test('a job added after it locked is corrected once, then only your own part', async () => {
  const savedAt = Date.now() - 3 * 24 * HOUR;
  const theirs = job({ savedAt, people: [{ ...ME, first: true }] });
  offers.push({ id: 'late-offer', from_name: 'Dana', body: copyFor(theirs, DANA, ME) });
  await comeBack();
  await tap($('[data-action="skills-offer-open"]'));
  assert.match(words('.log-lock'), /has locked\. You can correct it once, as you add it/);
  await tap($('[data-action="skills-note-open"][data-field="notes"]'));
  type('notes', 'I held the arm');
  await tap($('[data-action="skills-save"]'));
  const { entryId } = state.savedEntry;
  const record = JSON.parse(state.entries[entryId].n);
  assert.equal(record.savedAt, savedAt, 'the job’s own time');
  assert.ok(Math.abs(record.addedAt - Date.now()) < 5000);
  assert.equal(callsOf('keep_shared_job').at(-1).is_change, false, 'not offered to Dana');
  assert.match(
    words('.log-saved__body'),
    /only in your copy.*own patient details or private notes/,
  );
  await tap(withText('.log-saved__change', 'Change my patient details'));
  assert.equal($('.skills-form__title').textContent, 'Your own part');
  assert.equal($('[data-skills-text="notes"], [data-action="skills-picker"]'), null);
  await tap($('[data-action="skills-patient"][data-field="sex"][data-value="f"]'));
  type('privateNotes', 'Ask Dana about the splint');
  await tap($('[data-action="skills-save"]'));
  assert.equal(location.hash, `#skills-entry/${entryId}`);
  assert.match(words('.log-entry'), /Saved\..*Female.*I held the arm.*Ask Dana about the splint/);
  const after = JSON.parse(state.entries[entryId].n);
  assert.deepEqual({ ...after, privateNotes: undefined }, { ...record, privateNotes: undefined });
  assert.equal(JSON.parse(localStorage.getItem(SKILL_PATIENTS_KEY))[ME.id][entryId].sex, 'f');
  skew += 25 * HOUR;
  await tap($('[data-action="skills-entry-done"]'));
  await openEntry(entryId);
  assert.doesNotMatch(words('.log-entry'), /You can still add/);
  assert.equal($('[data-action="skills-saved-change"]'), null);
  await tap($('[data-action="skills-entry-done"]'));
});

test('a debrief that arrives after it locked asks for your own part, for a day', async () => {
  items.push({
    id: DEBRIEF_ID,
    kind: 'debrief',
    mentor_id: DANA.id,
    mentee_id: ME.id,
    body: {
      date: '2026-12-20',
      notes: [{ heading: 'What happened', text: 'Long extrication' }],
      guidelines: [],
      log: {
        at: Date.now() - 3 * 24 * HOUR,
        savedAt: Date.now() - 2 * 24 * HOUR,
        onCare: 'mentee',
        skills: [
          {
            id: 'iv',
            complication: '',
            doers: [{ who: 'mentee', by: 'mentor', attempts: 1, success: true }],
            witnesses: [],
          },
        ],
        meds: [],
        guidelines: [],
      },
    },
    done: true,
    created_by: DANA.id,
    updated_by: DANA.id,
  });
  await comeBack();
  assert.match(words('.skills-debrief-ask'), /Dana logged a debrief with you.*locked.*add yours\?/);
  await tap(withText('.skills-debrief-ask button', 'Add patient details'));
  assert.equal(location.hash, `#skills-entry/${debriefEntryId(DEBRIEF_ID)}`);
  assert.match(words('.log-entry'), /Debrief with Dana.*still add your own.*Long extrication/);
  assert.match(words('.log-entry'), /Confirmed by your mentor/);
  await tap(withText('.log-entry button', 'Add my patient details'));
  await tap($('[data-action="skills-patient"][data-field="sex"][data-value="m"]'));
  await tap($('[data-action="skills-save"]'));
  assert.equal(callsOf('items PATCH').length, 0, 'nothing shared is touched');
  await tap($('[data-action="skills-entry-done"]'));
  assert.equal($('.skills-debrief-ask'), null, 'asked no more');
  location.hash = `skills-debrief/${DEBRIEF_ID}/${DANA.id}:${ME.id}`; // Open, on its Mentoring card
  await sleep(80);
  assert.match(words('.log-lock'), /^Locked/);
  await tap($('[data-action="skills-entry-delete"]'));
  assert.match(words('dialog.ask-first'), /goes for both of you/);
  await tap(withText('.ask-first__form button', 'Delete'), 80);
  assert.equal(callsOf('items DELETE').length, 1);
  assert.equal(state.entries[debriefEntryId(DEBRIEF_ID)].n, '');
});

test('a locked entry can be deleted from its page', async () => {
  location.hash = 'skills';
  await sleep(60);
  location.hash = 'skills/entries';
  await sleep(60);
  await openEntry('skill-log-old');
  await tap($('[data-action="skills-entry-delete"]'));
  await tap(withText('.ask-first__form button', 'Delete'), 80);
  assert.equal(state.entries['skill-log-old'].n, '');
  assert.match(words('.skills-screen'), /Entry deleted\./);
});
