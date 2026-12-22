/*
 * Behaviour check of Jobs logged with a second person (feature 30, docs/skills-log.md, owner
 * 21 Dec 2026) in a simulated browser with a fake Supabase: a job someone offered is checked and
 * added (or turned down), the second person is found by name or whole email, saving offers them
 * their copy, and the sign-up link is shared with someone not on the app.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import {
  SIGNED_IN_BEFORE_KEY,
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
const calls = []; // every database function called: [name, arguments]

/** The fake Supabase: Alex's account, the people to find and the shared-job functions. */
function answer(path, options) {
  const name = path.startsWith('rest/v1/rpc/')
    ? path.slice('rest/v1/rpc/'.length).split('?')[0]
    : '';
  if (!name) return accounts.answer(path, options);
  const args = options.body ? JSON.parse(options.body) : {};
  calls.push([name, args]);
  if (name === 'crew_people') return reply(200, [{ person: 'user-kim', name: 'Kim' }]);
  if (name === 'crew_person_by_email') {
    return reply(
      200,
      args.address === 'sam@example.nz' ? [{ person: 'user-sam', name: 'Sam' }] : [],
    );
  }
  if (name === 'shared_jobs_for_me') return reply(200, offers);
  if (name === 'answer_shared_job') {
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
  assert.match(ask.textContent, /Dana logged a job\s+with you/);
  assert.match(ask.textContent, /12-lead ECG/);
  assert.equal($('.skills-entry'), null, 'nothing is in the log until it is added');
  await tap(withText('.skills-debrief-ask button', 'Check and add'), 60);
  assert.ok($('.skills-log-form'));
  assert.match($('.skills-basics-section').textContent, /Also on this\s+job\s*Dana/);
  assert.equal($('[data-action="skills-remove-person"]'), null, 'their job: no ×');
  assert.equal(
    $('[data-action="skills-crew"][aria-pressed="true"]').dataset.crew,
    'oncare',
    'Dana was the offsider, so Alex was on care',
  );
  assert.equal($('[data-skills-part="me"]').value, 'did:user-dana', 'Dana supervised Alex');
  await tap($('[data-action="skills-save"]'), 60);
  assert.deepEqual(callsOf('answer_shared_job'), [{ job: 'offer-1', answer: 'added' }]);
  assert.deepEqual(callsOf('share_job'), [], 'never offered back to Dana');
  assert.match($('.skills-entry').textContent, /With Dana/);
  assert.equal($('.skills-debrief-ask'), null);
});

test('people are found by name or whole email, and saving offers each their own copy (SK-AW)', async () => {
  await tap($('[data-action="skills-log-new"]'));
  await tap($('[data-action="skills-picker"][data-picker="person"]'), 60);
  assert.match($('.skills-picker-page h1').textContent, /Add someone on this job/);
  assert.ok(withText('[data-action="skills-pick-person"]', 'Kim'), 'linked people listed');
  await search('#skills-person-search', 'sam@example.nz');
  assert.equal($('[data-action="skills-pick-person"]'), null, 'no linked Sam');
  await tap($('[data-action="skills-find-email"]'), 60);
  await tap(withText('[data-action="skills-pick-person"]', 'Sam'));
  assert.ok($('.skills-log-form'), 'back on the form');
  assert.match($('.skills-people').textContent, /Sam/);
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="iv"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  await tap($('[data-action="skills-picker"][data-picker="person"]'), 60);
  await tap(withText('[data-action="skills-pick-person"]', 'Kim'));
  const mine = $('[data-skills-part="me"]');
  mine.value = 'did:user-sam';
  mine.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  await sleep(20);
  await tap($('[data-action="skills-save"]'), 60);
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

test('taking the person off takes the offer back; someone not on the app gets the sign-up link', async () => {
  await tap(withText('.skills-entry', 'With Sam, Kim'));
  await tap($('[data-action="skills-remove-person"][data-person="user-sam"]'));
  await tap($('[data-action="skills-save"]'), 60);
  const samsOffer = callsOf('share_job').find((call) => call.person === 'user-sam').entry;
  assert.deepEqual(callsOf('unshare_job'), [{ entry: samsOffer }], 'only Sam’s goes');
  await tap($('[data-action="skills-log-new"]'));
  await tap($('[data-action="skills-picker"][data-picker="person"]'), 60);
  await tap($('[data-action="skills-invite"]'), 60);
  assert.match($('.skills-invite').textContent, /\?signup/, 'the link to make an account');
});

test('a debrief with someone who isn’t a mentor or mentee travels with the job (SK-AS)', async () => {
  // The last test left the second-person search open on a new entry.
  await tap($('[data-action="skills-pick-person"]'));
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="iv"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  await tap($('[data-action="skills-debrief-open"]'));
  await tap($('[data-action="skills-debriefing"]'), 60);
  assert.equal($$('[data-skills-text="debrief-note"]').length, 3, 'the usual three headings');
  assert.ok($('[data-action="skills-crew"]'), 'still the Job form');
  const box = $('[data-skills-text="debrief-note"]');
  box.value = 'Long carry out';
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await tap($('[data-action="skills-save"]'), 60);
  const shared = callsOf('share_job').at(-1);
  assert.equal(shared.person, 'user-kim');
  const notes = [{ heading: 'What happened', text: 'Long carry out' }];
  assert.deepEqual(shared.job.debriefNotes, notes);
  await tap(withText('.skills-entry', 'Debrief with Kim'));
  assert.equal($('[data-action="skills-debriefing"]').getAttribute('aria-checked'), 'true');
  assert.equal($('[data-skills-text="debrief-note"]').value, 'Long carry out');
  await tap($('[data-action="skills-debriefing"]'), 60);
  await tap($('[data-action="skills-save"]'), 60);
  const resent = callsOf('share_job').at(-1).job;
  assert.equal(resent.debriefNotes, undefined, 'not shared: gone from their copy');
  assert.equal(resent.debriefPrivate, undefined);
  await tap(withText('.skills-entry', 'With Kim'));
  assert.equal($('[data-action="skills-debriefing"]').getAttribute('aria-checked'), 'false');
  assert.equal($('[data-skills-text="debrief-note"]').value, 'Long carry out', 'kept in my log');
});

test('a debrief of your own, with nobody else on it, is enough to save a Job (SK-AT)', async () => {
  location.hash = 'skills';
  await new Promise((done) => setTimeout(done, 40));
  await tap($('[data-action="skills-log-new"]'));
  await tap($('[data-action="skills-debrief-open"]'));
  assert.equal($('.skills-save').getAttribute('aria-disabled'), 'true');
  const box = $('[data-skills-text="debrief-note"]');
  box.value = 'Slow handover';
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  assert.equal($('.skills-save').getAttribute('aria-disabled'), null);
  const offers = callsOf('share_job').length;
  await tap($('[data-action="skills-save"]'), 60);
  assert.equal(callsOf('share_job').length, offers, 'offered to nobody');
  await tap(withText('.skills-entry', 'Debrief notes only'));
  assert.equal(
    $('[data-skills-text="debrief-note"]').value,
    'Slow handover',
    'open, as it has notes',
  );
  assert.equal($$('[data-skills-text="debrief-note"]').length, 3);
});
