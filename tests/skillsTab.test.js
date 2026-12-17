/*
 * Behaviour check of the Skills tab (feature 30, docs/skills-log.md) in a simulated browser
 * (jsdom) with a fake Supabase: the tab, the entry form (design A), saving to the database
 * without the patient (SK-K), and the tracker (design C).
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import {
  SIGNED_IN_BEFORE_KEY,
  SKILL_LOG_ENTRY_PREFIX,
  SKILL_PATIENTS_KEY,
  SYNC_DELAY_AFTER_EDIT_MS,
} from '../src/constants.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'river-stone-path',
  userId: 'user-alex',
  name: 'Alex',
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const database = fakeAccountDatabase([ALEX]);
const stored = database.rowsOf(ALEX.userId);
stored.seed = { s: 'i', n: '', t: 1 };
let $;
let click;
let dom;
const $$ = (selector) => [...dom.window.document.querySelectorAll(selector)];

/** The first element matching `selector` whose text includes `text`. */
const withText = (selector, text) =>
  $$(selector).find((element) => element.textContent.includes(text));

/** Clicks an element, then lets the app redraw. */
async function tap(element) {
  assert.ok(element, 'the element to tap is on screen');
  click(element);
  await sleep(20);
}

/** Types into a box and fires input and change, as a person finishing typing would. */
function typeInto(element, value) {
  element.value = value;
  element.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  element.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
}

before(async () => {
  let submit;
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer: database.answer,
  }));
  await import('../src/main.js');
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(80);
});

test('the tab bar has Skills, which opens an empty tracker with + Log (NV-A, NV-D)', async () => {
  const tabs = $$('.tab-bar__tab').map((tab) => tab.textContent.trim());
  assert.deepEqual(tabs, ['Guidelines', 'Activities', 'Skills', 'Mentoring']);
  location.hash = 'skills';
  await sleep(30);
  assert.ok($('.skills-screen'));
  assert.equal($('.tab-bar__tab[aria-current="page"]').textContent.trim(), 'Skills');
  assert.match($('.skills-empty').textContent, /manikin/);
});

test('the form starts on a Job with the patient box and the no-patient-details notice', async () => {
  await tap($('[data-action="skills-log-new"]'));
  const crew = $$('[data-action="skills-crew"]').map((chip) => chip.textContent.trim());
  assert.deepEqual(crew, ['On care', 'Offsider (mentoring)'], 'the offsider is the mentor (SK-E)');
  assert.equal($('[data-action="skills-mentor"]'), null);
  assert.ok($('.skills-form'));
  assert.equal($('.skills-type[aria-pressed="true"]').textContent.trim(), 'Job');
  assert.match($('.skills-patient').textContent, /stays on this phone/);
  assert.match($('.skills-notice').textContent, /No names, NHI/);
  assert.equal($('#skills-role').value, 'paramedic');
});

test('saving with nothing chosen asks for a skill, medicine or guideline first', async () => {
  await tap($('[data-action="skills-save"]'));
  assert.match($('.skills-message--error').textContent, /Add a skill/);
});

test('skills are chosen on a page of cards by group, then stepped (SK-T)', async () => {
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  assert.ok($('.skills-skill-page'), 'the skills page replaces the form');
  assert.deepEqual(
    $$('.skills-skill-page h2').map((heading) => heading.textContent),
    [
      'Airway and breathing',
      'Circulation and access',
      'Cardiac',
      'Trauma',
      'Pain and sedation',
      'Birth and newborn',
    ],
  );
  assert.ok($('[data-skill="io"] .skills-card-icon'), 'each card has its icon');
  await tap($('[data-action="skills-toggle-skill"][data-skill="io"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="bvm"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="bvm"]'));
  assert.equal($('[data-skill="io"]').getAttribute('aria-pressed'), 'true');
  assert.equal($('[data-skill="bvm"]').getAttribute('aria-pressed'), 'false', 'tapped again: out');
  assert.match($('.skills-done-bar').textContent, /1 skill chosen/);
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  assert.ok($('.skills-form'), 'Done goes back to the form');
  assert.match($('.skills-items').textContent, /IO access/);
  await tap($('[data-action="skills-attempts"][data-step="1"]'));
  assert.match($('.skills-stepper').textContent, /2 attempts/);
});

test('the guidelines start folded with their count, and open (SK-V)', async () => {
  const fold = $('[data-action="skills-guidelines-open"]');
  assert.equal(fold.getAttribute('aria-expanded'), 'false');
  assert.match(fold.textContent, /Guidelines · 1 linked/);
  assert.equal($('.skills-guideline-link'), null, 'folded');
  await tap(fold);
  assert.ok(withText('.skills-guideline-link', 'Cardiac Arrest'), 'IO links to 3.14');
});

test('a medicine fills the adult CPG dose; a child band refills it from 7.2 (SK-G)', async () => {
  await tap($('[data-action="skills-picker"][data-picker="medicine"]'));
  const searchBox = $('#skills-medicine-search');
  searchBox.value = 'adren';
  searchBox.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(400);
  const drugs = $$('.skills-picker .picker-row__title').map((title) => title.textContent);
  assert.deepEqual(drugs, ['Adrenaline'], 'drug first: one row per medicine (SK-U)');
  await tap($('[data-action="skills-pick-drug"]'));
  assert.match($('.skills-picker-drug').textContent, /Adrenaline: pick the indication/);
  await tap(withText('[data-action="skills-add-medicine"]', 'Anaphylaxis'));
  const dose = $('[data-skills-text="dose"]');
  assert.match(dose.value, /mg/);
  assert.match($('.skills-item--medicine').textContent, /the CPG for Paramedic, adult/);
  await tap($('[data-action="skills-patient"][data-field="ageBand"][data-value="child"]'));
  assert.match($('.skills-item--medicine').textContent, /Pick the child’s age/);
  await tap($('[data-action="skills-patient"][data-field="childBand"][data-value="1"]'));
  assert.match($('[data-skills-text="dose"]').value, /^Adrenaline/);
  assert.match($('.skills-item--medicine').textContent, /10 kg \/ 1 year/);
  typeInto($('[data-skills-text="dose"]'), '0.3 mg IM');
  await sleep(20);
  assert.match($('.skills-deviation').textContent, /deviation/);
});

test('the patient details: complaint, status, outcome, then status at hospital (SK-F)', async () => {
  typeInto($('[data-skills-text="complaint"]'), 'Bee sting');
  await tap($('[data-action="skills-patient"][data-field="statusScene"][data-value="2"]'));
  assert.equal($('[data-field="statusHospital"]'), null, 'not asked before the outcome');
  typeInto($('#skills-outcome'), 'ed');
  await sleep(20);
  await tap($('[data-action="skills-patient"][data-field="statusHospital"][data-value="3"]'));
  assert.equal(
    $('[data-field="statusHospital"][aria-pressed="true"]').dataset.value,
    '3',
    'status at hospital chosen',
  );
});

test('saving uploads the skills and medicines but keeps the patient on the phone (SK-K)', async () => {
  const learnNext = $('[data-action="skills-guideline-flag"][data-flag="learn"]');
  await tap(learnNext);
  await tap($('[data-action="skills-save"]'));
  assert.ok($('.skills-screen'));
  assert.match($('.skills-message').textContent, /Saved/);
  await sleep(SYNC_DELAY_AFTER_EDIT_MS + 150);
  const [id] = Object.keys(stored).filter((key) => key.startsWith(SKILL_LOG_ENTRY_PREFIX));
  assert.ok(id, 'the entry reached the database');
  const record = JSON.parse(stored[id].n);
  assert.equal(record.type, 'job');
  assert.equal(record.skills[0].id, 'io');
  assert.equal(record.skills[0].attempts, 2);
  assert.equal(record.meds[0].deviation, true);
  assert.doesNotMatch(stored[id].n, /Bee sting|statusScene|child/);
  const onPhone = JSON.parse(localStorage.getItem(SKILL_PATIENTS_KEY));
  assert.equal(onPhone[ALEX.userId][id].complaint, 'Bee sting');
  assert.ok(stored['review-queue'] && stored['review-queue'].n.includes('cpg-3-14'), 'Learn next');
});

test('the tracker shows the tiles, the split per skill and the entry (SK-J)', async () => {
  const tiles = $$('.skills-tile').map(
    (tile) => `${tile.querySelector('b').textContent} ${tile.querySelector('span').textContent}`,
  );
  assert.deepEqual(tiles, ['1 Done', '0 Practised', '0 Talked through']);
  const row = withText('.skills-row', 'IO access');
  assert.match(row.textContent, /1 done/);
  assert.match(row.textContent, /today/);
  assert.equal($$('.skills-entry').length, 1);
  await tap(withText('.skills-chip', 'Practised'));
  assert.match($('.skills-list').textContent, /Nothing of this type/);
  await tap(withText('.skills-chip', 'All'));
});

test('an entry opens for editing with its patient details, and can be deleted', async () => {
  await tap($('.skills-entry'));
  assert.match($('.skills-form__title').textContent, /Edit entry/);
  assert.equal($('[data-skills-text="complaint"]').value, 'Bee sting');
  const deleting = tap($('[data-action="skills-delete"]'));
  await sleep(20);
  click(withText('.ask-first__form button', 'Delete'));
  await deleting;
  await sleep(40);
  assert.ok($('.skills-empty'), 'back to the empty tracker');
  await sleep(SYNC_DELAY_AFTER_EDIT_MS + 150);
  const [id] = Object.keys(stored).filter((key) => key.startsWith(SKILL_LOG_ENTRY_PREFIX));
  assert.equal(stored[id].n, '', 'the deletion reached the database');
  assert.deepEqual(JSON.parse(localStorage.getItem(SKILL_PATIENTS_KEY))[ALEX.userId], {});
});

test('a finished scenario offers a prefilled Scenario entry, talked through (SK-B)', async () => {
  location.hash = 'scenario-netball-ankle';
  await sleep(30);
  await tap($('[data-action="scenario-finish"]'));
  await tap($('[data-action="scenario-finish-save"]'));
  const celebration = $('.streak-celebration__button');
  if (celebration) await tap(celebration);
  await tap($('#scenario-what-next [data-action="skills-from-scenario"]'));
  assert.ok($('.skills-form'));
  assert.equal($('.skills-type[aria-pressed="true"]').textContent.trim(), 'Scenario');
  assert.match($('.skills-from-scenario').textContent, /talked through/);
  assert.match($('.skills-items').textContent, /Splinting\s*Talked\s+through/);
  await tap($('[data-action="skills-guidelines-open"]'));
  const linked = $$('.skills-guideline-link').map((link) => link.getAttribute('href'));
  assert.deepEqual(linked, ['#cpg-4-11', '#cpg-1-17', '#cpg-1-9']);
  assert.equal($('.skills-patient'), null, 'no patient for a scenario');
  await tap($('[data-action="skills-save"]'));
  const tiles = $$('.skills-tile b').map((tile) => tile.textContent);
  assert.deepEqual(tiles, ['0', '0', '1'], 'one skill talked through');
});
