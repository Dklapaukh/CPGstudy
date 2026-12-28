/*
 * Behaviour check of Jobs logged with a second person (feature 30, docs/skills-log.md, owner
 * 21 Dec 2026) in a simulated browser with a fake Supabase: a job someone offered is checked and
 * added (or turned down), the second person is found by name or whole email, saving offers them
 * their copy, and the sign-up link is shared with someone not on the app.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { DEBRIEF_TEMPLATE } from '../src/mentoring/items.js';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import {
  SIGNED_IN_BEFORE_KEY,
  CREW_TODAY_KEY,
  SKILL_LOG_ENTRY_PREFIX,
  SYNC_DELAY_AFTER_EDIT_MS,
} from '../src/constants.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'river-stone-path',
  userId: 'user-alex',
  name: 'Alex',
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const accounts = fakeAccountDatabase([ALEX]);
const stored = accounts.rowsOf(ALEX.userId);
stored.seed = { s: 'i', n: '', t: 1 }; // an account already set up

// The job Dana logged with Alex, as Alex's copy, waiting for Alex to add it.
const offers = [
  {
    id: 'offer-1',
    from_name: 'Dana',
    body: {
      v: 1,
      type: 'job',
      at: new Date('2026-12-20T09:00').getTime(),
      crew: 'oncare', // Alex's copy: Dana was the offsider, mentoring Alex
      supervised: true,
      skills: [{ id: 'ecg', attempts: 1, success: true, complication: '', level: 'supervised' }],
      meds: [],
      guidelines: [],
      partner: { id: 'user-dana', name: 'Dana', from: true },
    },
  },
];
const declinedOffers = []; // the ids of Alex's own offers that were turned down
let isSharingDown = false; // the shared-job functions out of reach, as with no signal
// The people Alex can find: Kim is on none, Rua on red, Gus on green; Rua and Gus only when their shift is working.
const PEOPLE = [
  { person: 'user-gus', name: 'Gus Green', shift: 'green' },
  { person: 'user-kim', name: 'Kim', shift: null },
  { person: 'user-rua', name: 'Rua Red', shift: 'red' },
];
let foundSam = false;
const crewFor = (colour) => [
  ...PEOPLE.filter(({ shift }) => !shift || shift === colour),
  ...(foundSam ? [{ person: 'user-sam', name: 'Sam', shift: 'blue' }] : []),
];
const calls = []; // every database function called: [name, arguments]

/** The fake Supabase: Alex's account, the people to find and the shared-job functions. */
function answer(path, options) {
  const name = path.startsWith('rest/v1/rpc/')
    ? path.slice('rest/v1/rpc/'.length).split('?')[0]
    : '';
  if (path.startsWith('rest/v1/shared_jobs')) {
    return reply(
      200,
      declinedOffers.map((entry) => ({ entry_id: entry })),
    );
  }
  if (!name) return accounts.answer(path, options);
  const args = options.body ? JSON.parse(options.body) : {};
  if (isSharingDown && /shared_job|share_job/.test(name)) throw new TypeError('Failed to fetch');
  calls.push([name, args]);
  if (name === 'crew_for_job') return reply(200, crewFor(args.colour));
  if (name === 'crew_person_by_email') {
    foundSam = foundSam || args.address === 'sam@example.nz';
    return reply(
      200,
      args.address === 'sam@example.nz' ? [{ person: 'user-sam', name: 'Sam' }] : [],
    );
  }
  if (name === 'shared_jobs_for_me') return reply(200, offers);
  if (name === 'linked_jobs') return reply(200, []);
  if (name === 'answer_shared_job' || name === 'keep_shared_job') {
    offers.splice(
      offers.findIndex((offer) => offer.id === args.job),
      1,
    );
    return reply(200, null);
  }
  if (name === 'my_mentor_links') return reply(200, []);
  return reply(200, null);
}

let $;
let click;
let dom;
const $$ = (selector) => [...dom.window.document.querySelectorAll(selector)];
const withText = (selector, text) =>
  $$(selector).find((element) => element.textContent.includes(text));
const callsOf = (name) => calls.filter(([called]) => called === name).map(([, args]) => args);

/** Clicks an element, then lets the app redraw (and read the fake database). */
async function tap(element, wait = 30) {
  assert.ok(element, 'the element to tap is on screen');
  click(element);
  await sleep(wait);
}

/** Types into a search box and waits for the screen to redraw. */
async function search(selector, text) {
  const box = $(selector);
  box.value = text;
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(400);
}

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
  await sleep(120);
});

test('a job someone logged with you waits for you to check and add it', async () => {
  assert.ok(withText('.tab-bar__tab', 'Skills').querySelector('.tab-bar__dot'), 'a dot on Skills');
  location.hash = 'skills';
  await sleep(60);
  const ask = $('.skills-debrief-ask');
  assert.match(ask.textContent, /Dana logged a\s+job with you/);
  assert.match(ask.textContent, /12-lead ECG/);
  assert.equal($('.skills-entry'), null, 'nothing is in the log until it is added');
  await tap(withText('.skills-debrief-ask button', 'Check and add'), 60);
  assert.ok($('.skills-log-form'));
  assert.match($('.skills-basics-section').textContent, /Also\s+on this job\s*Dana/);
  assert.equal($('[data-action="skills-remove-person"]'), null, 'their job: no ×');
  assert.equal(
    $('[data-action="skills-crew"][aria-pressed="true"]').dataset.crew,
    'oncare',
    'Dana was the offsider, so Alex was on care',
  );
  assert.equal($('[data-skills-part="me"]').value, 'did:user-dana', 'Dana supervised Alex');
  await tap($('[data-action="skills-save"]'), 60);
  await tap($('[data-action="skills-saved-done"]'), 60);
  const [kept] = callsOf('keep_shared_job');
  assert.deepEqual(
    [kept.job, kept.is_change],
    ['offer-1', false],
    'added, nothing changed (SK-BX)',
  );
  assert.equal(kept.copy.skills[0].level, 'supervisor', 'as Dana would keep it');
  assert.deepEqual(callsOf('share_job'), [], 'never offered back to Dana');
  assert.match($('.skills-entry').textContent, /With Dana/);
  assert.equal($('.skills-debrief-ask'), null);
});

test('people are found by name or whole email, and saving offers each their own copy (SK-AW)', async () => {
  await tap($('[data-action="skills-log-new"]'));
  await tap($('[data-action="skills-picker"][data-picker="person"]'), 60);
  assert.match(
    $('.skills-picker-page h1').textContent,
    /^(Green|Red|Brown|Blue) shift · (Days|Nights)$/,
  );
  assert.ok(withText('[data-action="skills-pick-person"]', 'Kim'), 'linked people listed');
  await search('#skills-person-search', 'sam@example.nz');
  assert.equal($('[data-action="skills-pick-person"]'), null, 'no linked Sam');
  await tap($('[data-action="skills-find-email"]'), 60);
  const { crewPeople } = await import('../src/sharedJobsState.js');
  assert.deepEqual(
    crewPeople(callsOf('crew_for_job').at(-1).colour)
      .map(({ name }) => name)
      .filter((name) => ['Kim', 'Sam'].includes(name)),
    ['Kim', 'Sam'],
    'found once, in the list from then on (SK-CL)',
  );
  await tap(withText('[data-action="skills-pick-person"]', 'Sam'));
  assert.ok($('.skills-log-form'), 'back on the form');
  assert.match($('.skills-people').textContent, /Sam\s*Blue/, 'with their shift colour');
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="iv"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  await tap($('[data-action="skills-picker"][data-picker="person"]'), 60);
  await tap(withText('[data-action="skills-pick-person"]', 'Kim'));
  const mine = $('[data-skills-part="me"]');
  mine.value = 'did:user-sam';
  mine.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  await sleep(20);
  const choices = (who) =>
    [...$(`[data-skills-part="${who}"]`).options].map((option) => option.value);
  assert.ok(
    !choices('user-sam').includes('did:me'),
    'Sam supervises you, so not the reverse (SK-CG)',
  );
  assert.ok(choices('user-sam').includes('did:user-kim'), 'Sam’s own go can still be supervised');
  assert.ok(choices('user-kim').includes('did:me'), 'and you can still supervise Kim');
  await tap($('[data-action="skills-save"]'), 60);
  assert.match($('.log-saved').textContent, /Sam and Kim will be asked to add this to their log/);
  await tap($('[data-action="skills-saved-done"]'), 60);
  const shared = Object.fromEntries(callsOf('share_job').map((call) => [call.person, call]));
  assert.deepEqual(Object.keys(shared).sort(), ['user-kim', 'user-sam']);
  assert.notEqual(shared['user-kim'].entry, shared['user-sam'].entry, 'one offer each');
  const levelFor = (person) => shared[person].job.skills[0].level;
  assert.equal(levelFor('user-sam'), 'supervisor', 'Sam supervised Alex');
  assert.equal(levelFor('user-kim'), undefined, 'Kim had no part in it');
  assert.deepEqual(
    shared['user-kim'].job.people.map((person) => person.name),
    ['Alex', 'Sam'],
  );
  await sleep(SYNC_DELAY_AFTER_EDIT_MS + 150);
  const saved = Object.entries(stored)
    .filter(([key]) => key.startsWith(SKILL_LOG_ENTRY_PREFIX))
    .map(([, row]) => (row.n ? JSON.parse(row.n) : null))
    .filter(
      (record) => record && record.people && record.people.some(({ id }) => id === 'user-sam'),
    );
  assert.equal(saved.length, 1, 'Alex’s own entry names Sam');
});

test('the first person on a job is filled in for the rest of the shift (SK-BS)', async () => {
  await tap($('[data-action="skills-log-new"]'));
  assert.match($('.skills-people').textContent, /Sam\s*Blue/, 'with their shift colour');
  assert.doesNotMatch($('.skills-people').textContent, /Kim/, 'extra people are not');
  assert.match($('.skills-basics-section').textContent, /Filled in from your last job/);
  assert.equal($('[data-action="skills-crew-three"]'), null, 'only once there are three of you');
  await tap($('[data-action="skills-picker"][data-picker="person"]'), 60);
  await tap(withText('[data-action="skills-pick-person"]', 'Kim'));
  await tap($('[data-action="skills-crew-three"]'));
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="bvm"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  await tap($('[data-action="skills-save"]'), 60);
  await tap($('[data-action="skills-saved-done"]'), 60);
  await tap($('[data-action="skills-log-new"]'));
  assert.match($('.skills-people').textContent, /Sam[\s\S]*Kim/, 'three of us today: both');
  dom.window.localStorage.removeItem(CREW_TODAY_KEY);
  (await import('../src/state.js')).state.skillDraft = null;
  location.hash = 'skills';
  await sleep(40);
});

test('someone who says a job wasn’t theirs is named until it is looked at (SK-BR)', async () => {
  const offer = callsOf('share_job').findLast((call) => call.person === 'user-kim');
  declinedOffers.push(offer.entry);
  await readOffersAgain();
  const notice = $('.skills-debrief-ask');
  assert.match(notice.textContent, /Kim said they\s+weren’t on your job/);
  await tap(withText('.skills-debrief-ask button', 'Open the job'));
  assert.match($('.skills-people').textContent, /Kim/, 'their name can be taken off here');
  location.hash = 'skills';
  await sleep(40);
  await tap(withText('.skills-debrief-ask button', 'Leave as it is'));
  assert.equal($('.skills-debrief-ask'), null);
  // Out of the way of the tests after this one.
  declinedOffers.length = 0;
  await tap(withText('.skills-entry', 'BVM') || $('.skills-entry'));
  dom.window.confirm = () => true;
  const { state } = await import('../src/state.js');
  const { deleteEntry } = await import('../src/skillsLogState.js');
  deleteEntry(state.skillDraft.entryId);
  location.hash = 'skills';
  await sleep(40);
});

test('taking the person off takes the offer back; someone not on the app gets the sign-up link', async () => {
  await tap(withText('.skills-entry', 'With Sam, Kim'));
  await tap($('[data-action="skills-remove-person"][data-person="user-sam"]'));
  await tap($('[data-action="skills-save"]'), 60);
  await tap($('[data-action="skills-saved-done"]'), 60);
  const samsOffer = callsOf('share_job').find((call) => call.person === 'user-sam').entry;
  assert.deepEqual(callsOf('unshare_job'), [{ entry: samsOffer }], 'only Sam’s goes');
  await tap($('[data-action="skills-log-new"]'));
  await tap($('[data-action="skills-picker"][data-picker="person"]'), 60);
  await tap($('[data-action="skills-invite"]'), 60);
  assert.match($('.skills-invite').textContent, /\?signup/, 'the link to make an account');
});

test('a debrief with someone who isn’t a mentor or mentee travels with the job (SK-AS)', async () => {
  // The last test left the second-person search open on a new entry.
  await tap(withText('[data-action="skills-pick-person"]', 'Kim'));
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="iv"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  await tap($('[data-action="skills-note-open"][data-field="debrief"]'));
  await tap($('[data-action="skills-debriefing"]'), 60);
  assert.equal(
    $$('[data-skills-text="debrief-note"]').length,
    DEBRIEF_TEMPLATE.length,
    'the default questions',
  );
  assert.ok($('[data-action="skills-crew"]'), 'still the Job form');
  const box = $('[data-skills-text="debrief-note"]');
  box.value = 'Long carry out';
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await tap($('[data-action="skills-save"]'), 60);
  await tap($('[data-action="skills-saved-done"]'), 60);
  const shared = callsOf('share_job').at(-1);
  assert.equal(shared.person, 'user-kim');
  const notes = [{ heading: DEBRIEF_TEMPLATE[0], text: 'Long carry out' }];
  assert.deepEqual(shared.job.debriefNotes, notes);
  await tap(withText('.skills-entry', 'Debrief with Kim'));
  assert.equal($('[data-action="skills-debriefing"]').getAttribute('aria-checked'), 'true');
  assert.equal($('[data-skills-text="debrief-note"]').value, 'Long carry out');
  await tap($('[data-action="skills-debriefing"]'), 60);
  await tap($('[data-action="skills-save"]'), 60);
  await tap($('[data-action="skills-saved-done"]'), 60);
  const resent = callsOf('share_job').at(-1).job;
  assert.equal(resent.debriefNotes, undefined, 'not shared: gone from their copy');
  assert.equal(resent.debriefPrivate, undefined);
  await tap(withText('.skills-entry', 'With Kim'));
  assert.equal($('[data-action="skills-debriefing"]').getAttribute('aria-checked'), 'false');
  assert.equal($('[data-skills-text="debrief-note"]').value, 'Long carry out', 'kept in my log');
});

test('a debrief of your own, with nobody else on it, is enough to save a Job (SK-AT)', async () => {
  location.hash = 'skills';
  dom.window.localStorage.removeItem(CREW_TODAY_KEY);
  await new Promise((done) => setTimeout(done, 40));
  await tap($('[data-action="skills-log-new"]'));
  await tap($('[data-action="skills-note-open"][data-field="debrief"]'));
  assert.equal($('.skills-save').getAttribute('aria-disabled'), 'true');
  const box = $('[data-skills-text="debrief-note"]');
  box.value = 'Slow handover';
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  assert.equal($('.skills-save').getAttribute('aria-disabled'), null);
  const offers = callsOf('share_job').length;
  await tap($('[data-action="skills-save"]'), 60);
  await tap($('[data-action="skills-saved-done"]'), 60);
  assert.equal(callsOf('share_job').length, offers, 'offered to nobody');
  await tap(withText('.skills-entry', 'Debrief notes only'));
  assert.equal(
    $('[data-skills-text="debrief-note"]').value,
    'Slow handover',
    'open, as it has notes',
  );
  assert.equal($$('[data-skills-text="debrief-note"]').length, DEBRIEF_TEMPLATE.length);
});

/** An offer from someone whose name holds markup, as a changed app could send. */
const hostileOffer = (id) => ({
  id,
  from_name: '<img src=x class=bad>',
  body: {
    v: 1,
    type: 'job',
    at: Date.now(),
    crew: 'oncare',
    skills: [null, { id: 'iv', attempts: 1, success: true }],
    meds: [{ medicine: '<img src=x class=bad>' }],
    guidelines: 'none',
    people: [{ id: 'user-x', name: '<img src=x class=bad>', from: true }],
  },
});

let minutesOn = 0; // each reading is later than the last
/** Reads the offers again, as coming back to the app a minute later does. */
async function readOffersAgain() {
  const { syncSharedJobs } = await import('../src/sharedJobsState.js');
  const realNow = Date.now;
  minutesOn += 2;
  const later = minutesOn * 60 * 1000;
  Date.now = () => realNow() + later;
  await syncSharedJobs(() => {});
  Date.now = realNow;
  location.hash = 'settings';
  await sleep(40);
  location.hash = 'skills';
  await sleep(60);
}

test('names and texts from another person are never read as markup, and a bad part is left out (F5)', async () => {
  offers.push(hostileOffer('offer-bad'));
  await readOffersAgain();
  assert.match($('.skills-debrief-ask').textContent, /<img src=x class=bad> logged a/);
  await tap(withText('.skills-debrief-ask button', 'Check and add'), 60);
  assert.equal($('.bad'), null, 'the form shows the name as text');
  assert.match(
    $('.skills-people').parentElement.textContent,
    /class=bad> logged this job with you/,
  );
  await tap($('[data-action="skills-note-open"][data-field="debrief"]'));
  assert.equal($('.bad'), null);
  const { state } = await import('../src/state.js');
  // The same name on a job of your own, where the debrief can be shared with them.
  state.skillDraft.people = [{ id: 'user-x', name: '<img src=x class=bad>' }];
  await tap($('[data-action="skills-note-close"][data-field="debrief"]'));
  await tap($('[data-action="skills-note-open"][data-field="debrief"]'));
  assert.match($('[data-action="skills-debriefing"]').textContent, /Share with <img/);
  assert.equal($('.bad'), null);
});

test('no signal: an answer and an offer wait on the phone, and are sent once each (F35)', async () => {
  const { state } = await import('../src/state.js');
  state.skillDraft = null;
  await readOffersAgain();
  isSharingDown = true;
  const answered = callsOf('keep_shared_job').length;
  await tap(withText('.skills-debrief-ask button', 'Check and add'), 60);
  await tap($('[data-action="skills-save"]'), 80);
  await tap($('[data-action="skills-saved-done"]'), 60);
  const { offerSavedJob, waitingJobs } = await import('../src/sharedJobsState.js');
  const { lastSavedEntry } = await import('../src/skillsLogState.js');
  const { entryId } = lastSavedEntry();
  assert.match(entryId, /^skill-log-oofferbad$/, 'its id comes from the offer');
  assert.deepEqual(waitingJobs(), [], 'not offered again meanwhile');
  const record = { v: 1, type: 'job', at: 5, skills: [], meds: [], guidelines: [] };
  const people = [{ id: 'user-kim', name: 'Kim' }];
  const problem = await offerSavedJob({
    entryId: 'skill-log-own',
    record: { ...record, people },
    before: [],
  });
  assert.match(problem, /couldn’t reach Kim yet: it goes to them once there is signal/);
  const offered = callsOf('share_job').length;
  isSharingDown = false;
  await readOffersAgain();
  await readOffersAgain();
  assert.equal(callsOf('keep_shared_job').length, answered + 1);
  assert.equal(callsOf('share_job').length, offered + 1);
  assert.equal(callsOf('share_job').at(-1).person, 'user-kim');
});

/** A job from Dana with one ECG, as Alex's copy; `doers` as an entry keeps them (skillPeople.js). */
const offerWith = (id, doers) => ({
  id,
  from_name: 'Dana',
  body: {
    v: 1,
    shared: 2,
    type: 'job',
    at: Date.now() - 60_000,
    savedAt: Date.now() - 60_000,
    crew: 'offsider',
    people: [{ id: 'user-dana', name: 'Dana', from: true }],
    skills: [{ id: 'ecg', complication: '', doers }],
    meds: [],
    guidelines: [],
  },
});
const DANA_DID_IT = [[1, -1, 1, 1]];
const ALEX_SUPERVISED = [[1, 0, 1, 1]];

test('a job can be added as it is, in one tap, leaving an unfinished entry alone (SK-CT)', async () => {
  const { state } = await import('../src/state.js');
  const { startDraft } = await import('../src/skillsLogState.js');
  offers.splice(0, offers.length, offerWith('offer-tap', ALEX_SUPERVISED));
  await readOffersAgain();
  startDraft();
  state.skillDraft.notes = 'half written';
  const card = $('.skills-debrief-ask');
  assert.match(card.textContent, /You’re down as supervising: 12-lead ECG/);
  await tap(withText('.skills-debrief-ask button', 'Add to my log'), 60);
  assert.equal($('.skills-log-form'), null, 'no form to go through');
  assert.match($('.skills-message').textContent, /Dana’s job added to your log/);
  assert.equal(state.skillDraft.notes, 'half written');
  const kept = callsOf('keep_shared_job').at(-1);
  assert.deepEqual([kept.job, kept.is_change], ['offer-tap', false]);
  assert.ok(state.entries['skill-log-oofferta'] || state.entries['skill-log-ooffertap'], 'saved');
  state.skillDraft = null;
});

test('jobs accepted on their notification are added as the app reads them (NT-G)', async () => {
  const { state } = await import('../src/state.js');
  const notes = new Map();
  const accept = (job, isToldSupervising, at = Date.now()) =>
    notes.set(`https://example.test/accepted-${job}`, { job, isToldSupervising, at });
  dom.window.caches = globalThis.caches = {
    has: async (name) => name === 'cpg-accepted https://example.test/',
    open: async () => ({
      keys: async () => [...notes.keys()],
      match: async (key) => new Response(JSON.stringify(notes.get(key))),
      delete: async (key) => notes.delete(key),
    }),
  };
  offers.splice(
    0,
    offers.length,
    offerWith('offer-plain', DANA_DID_IT),
    offerWith('offer-untold', ALEX_SUPERVISED),
    offerWith('offer-told', ALEX_SUPERVISED),
  );
  accept('offer-plain', false);
  accept('offer-untold', false); // it came to say Alex supervised after the notification
  accept('offer-told', true);
  accept('someone-elses', false);
  accept('long-ago', false, 0);
  const before = callsOf('keep_shared_job').length;
  await readOffersAgain();
  await sleep(60);
  const added = callsOf('keep_shared_job').slice(before);
  assert.deepEqual(added.map(({ job }) => job).sort(), ['offer-plain', 'offer-told']);
  assert.match($('.skills-message').textContent, /2 entries added to your log/);
  assert.match($('.skills-debrief-ask').textContent, /You’re down as supervising/, 'still asked');
  assert.deepEqual(
    [...notes.values()].map(({ job }) => job),
    ['someone-elses'],
  );
  await readOffersAgain();
  assert.equal(callsOf('keep_shared_job').length, before + 2, 'added once');
  assert.ok(state.isAccount);
  delete globalThis.caches;
  delete dom.window.caches;
});

test('the search lists the shift working at the job’s own time first, and the button stands out (SK-CW)', async () => {
  const setWhen = async (time) => {
    $('#skills-date').value = time;
    $('#skills-date').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    await sleep(60);
  };
  const addPeople = '[data-action="skills-picker"][data-picker="person"]';
  const { state } = await import('../src/state.js');
  await tap($('[data-action="skills-saved-done"]') || $('[data-action="skills-log-new"]'), 60);
  if (!$('.skills-log-form')) await tap($('[data-action="skills-log-new"]'), 60);
  while ($('[data-action="skills-remove-person"]')) {
    await tap($('[data-action="skills-remove-person"]'));
  }
  assert.ok($(addPeople).classList.contains('log-add--strong'));
  assert.equal($(addPeople).textContent.trim(), 'Add people on this job');

  await setWhen('2026-12-28T10:20');
  await tap($(addPeople), 60);
  assert.equal($('.skills-picker-page h1').textContent, 'Red shift · Days');
  const first = $('.crew-list > .crew-cards');
  assert.match(first.textContent, /^\s*Rua Red\s*Red\s*$/, 'who is on, with the colour as a word');
  assert.deepEqual(
    $$('.crew-list details').map((group) => [
      group.open,
      group.querySelector('summary').textContent,
    ]),
    [
      [false, 'Blue shift1'],
      [false, 'Not on a shift colour1'],
    ],
    'the others folded; Green is not working',
  );
  await search('#skills-person-search', 'sam');
  assert.match($('.crew-list').textContent, /Sam\s*Blue/, 'searching looks through everyone');
  await search('#skills-person-search', '');
  await tap(withText('[data-action="skills-pick-person"]', 'Rua'));
  assert.match($('.skills-people').textContent, /Rua Red\s*Red/);
  assert.ok(!$(addPeople).classList.contains('log-add--strong'), 'pale once someone is added');

  await setWhen('2026-12-28T21:00');
  await tap($(addPeople), 60);
  assert.equal($('.skills-picker-page h1').textContent, 'Green shift · Nights', 'the time decides');
  assert.match($('.crew-list > .crew-cards').textContent, /Gus Green\s*Green/);
  await tap($('.back-link'));
  await setWhen('2026-12-24T10:20'); // Green on days: nobody missing; then Brown, with nobody to show
  await setWhen('2026-12-22T10:20');
  await tap($(addPeople), 60);
  assert.match($('.crew-list').textContent, /No names to show for \w+ shift/);
  await tap($('.back-link'));
  await setWhen('');
  await tap($(addPeople), 60);
  assert.equal($('.skills-picker-page h1').textContent, 'Add someone', 'no time, no shift');
  state.skillDraft = null;
});
