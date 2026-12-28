/*
 * Behaviour check of the Skills tab (feature 30, docs/skills-log.md) in a simulated browser
 * (jsdom) with a fake Supabase: the tab, the entry form (design A), saving to the database
 * without the patient (SK-K), and the tracker (design C).
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import {
  UNFINISHED_ENTRY_QUESTION,
  SIGNED_IN_BEFORE_KEY,
  SKILL_LOG_ENTRY_PREFIX,
  CREW_TODAY_KEY,
  SKILL_PATIENTS_KEY,
  SYNC_DELAY_AFTER_EDIT_MS,
} from '../src/constants.js';
import { skillsList, reviewIntervals } from '../content/skills-log.js';
import { state } from '../src/state.js';

const published = JSON.parse(readFileSync('version.json', 'utf8'));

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

/** Goes to an address, as a link would. */
async function open(address) {
  location.hash = address;
  await sleep(30);
}

/** The phone's Back button. */
async function back() {
  dom.window.history.back();
  await sleep(40);
}

/** Types in the entries' search box and waits for the list. */
async function searchEntries(text) {
  const box = $('#skills-entries-search');
  box.value = text;
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(400);
}

/** Types in the tracker's table search and waits for the rows. */
async function searchTable(text) {
  const box = $('#skills-practice-search');
  box.value = text;
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(400);
}

/** Clicks an element, then lets the app redraw. */
async function tap(element) {
  assert.ok(element, 'the element to tap is on screen');
  click(element);
  await sleep(20);
  // These tests leave entries half written; what is asked then is tested in edgeCases.test.js.
  const question = $('.ask-first__question');
  if (question && question.textContent === UNFINISHED_ENTRY_QUESTION.question) {
    click($('.ask-first__go'));
    await sleep(40);
  }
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
  assert.deepEqual(crew, ['On care', 'Offsider']);
  assert.equal($('[data-action="skills-mentor"]'), null);
  assert.ok($('.skills-form'));
  assert.equal($('.skills-type[aria-pressed="true"]').textContent.trim(), 'Job');
  assert.match($('.skills-patient').textContent, /stays on this phone/);
  assert.match($('.skills-notice').textContent, /No names, NHI/);
  assert.equal($('#skills-role'), null, 'no job titles (AC-J)');
  assert.equal($('[data-action="skills-supervised"]'), null, 'said for each skill (SK-AW)');
  assert.match($('[data-picker="person"]').textContent, /Add people on this job/);
  assert.equal(
    $('.log-header').firstElementChild.textContent,
    'Close',
    'Close comes first (SK-CB)',
  );
  const rows = $$('.log-kind .skills-label').map((name) => name.textContent.trim());
  assert.deepEqual(
    rows,
    ['Skills and techniques', 'Medicines', 'Guidelines used', 'Learn next'],
    'a section for each kind of thing done (SK-CJ)',
  );
  const buttons = $$('.log-add-grid').map((grid) =>
    [...grid.children].map((button) => button.textContent.trim()),
  );
  assert.deepEqual(
    buttons,
    [['+ Debrief', '+ Memorable quote', '+ Note', '+ Team lesson', '+ Private note']],
    'buttons in place of the rows (SK-CB)',
  );
});

test('a Job puts the patient first, each patient field on one row (SK-AF)', async () => {
  const sections = $$('.skills-form > section, .skills-form > .skills-section');
  assert.equal(sections[0].id, '', 'the job (when, role) comes first');
  assert.ok(sections[0].querySelector('#skills-date'));
  assert.match(
    $('.log-when__pills').textContent,
    /\d{4}.*\d:\d\d/,
    'its date and time as pills (SK-CE)',
  );
  assert.ok(sections[1].classList.contains('skills-patient'), 'then the patient (SK-AF, SK-AO)');
  const ages = $$('[data-field="ageBand"]');
  assert.equal(ages.length, 5);
  assert.ok(
    ages.every((age) => age.closest('.skills-segments')),
    'one switch, one row',
  );
  assert.equal($('[data-field="childBand"]'), null, 'child years only after Child');
});

test('saving with nothing chosen asks for a skill, medicine or guideline first', async () => {
  assert.match($('.skills-save-status').textContent, /To save, add a skill/);
  await tap($('[data-action="skills-save"]'));
  assert.match($('.skills-message--error').textContent, /Add a skill/);
});

test('skills are chosen on a page of cards by group, then stepped (SK-T)', async () => {
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  assert.ok($('.skills-skill-page'), 'the skills page replaces the form');
  assert.deepEqual(
    $$('.skills-group > summary').map((name) => name.firstChild.textContent),
    [
      'Airway and breathing',
      'Circulation and access',
      'Cardiac',
      'Trauma',
      'Pain and sedation',
      'Birth and newborn',
      'Medical and assessment',
    ],
  );
  assert.equal($$('.skills-group[open]').length, 0, 'the groups start folded (SK-AJ)');
  assert.equal($$('.skills-cards svg').length, 0, 'the cards have no line icons (SK-AU)');
  const pictured = skillsList.filter((skill) => skill.picture);
  assert.deepEqual(
    $$('.skills-card-picture')
      .map((picture) => picture.getAttribute('src'))
      .sort(),
    pictured.map((skill) => `icons/skills/${skill.id}.png`).sort(),
    'a picture for each skill that has one (SK-AX)',
  );
  pictured.forEach((skill) => {
    const file = `icons/skills/${skill.id}.png`;
    assert.ok(existsSync(file), `${file} exists`);
    assert.ok(published.files.includes(file), `${file} is kept for offline use`);
  });
  const cardName = (id) => $(`[data-skill="${id}"] > span`).textContent;
  assert.equal(cardName('cric'), 'Crico\u00adthyroid\u00adotomy', 'long words can break (SK-AZ)');
  skillsList.forEach((skill) =>
    assert.equal(cardName(skill.id).replaceAll('\u00ad', ''), skill.name, 'the name is unchanged'),
  );
  assert.equal($('.skills-form__title').textContent, 'Choose skills and techniques');
  assert.match($('[data-skill="valsalva"]').textContent, /Valsalva manoeuvre/);
  await tap($('[data-action="skills-toggle-skill"][data-skill="io"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="bvm"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="bvm"]'));
  assert.equal($('[data-skill="io"]').getAttribute('aria-pressed'), 'true');
  assert.equal($('[data-skill="bvm"]').getAttribute('aria-pressed'), 'false', 'tapped again: out');
  assert.match($('.skills-done-bar').textContent, /1 chosen/);
  assert.match(
    withText('.skills-group > summary', 'Circulation').textContent,
    /1 of 4/,
    'a folded group says how many are chosen',
  );
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  assert.ok($('.skills-form'), 'Done goes back to the form');
  assert.match($('.skills-items').textContent, /IO access/);
  await tap($('[data-action="skills-attempts"][data-step="1"]'));
  assert.match($('.skills-stepper').textContent, /2 attempts/);
});

test('the guidelines start open with their count, and every section folds (SK-CJ)', async () => {
  const added = $('.skills-items');
  assert.ok(
    added.closest('.log-kind').querySelector('[data-picker="skill"]'),
    'the skills added are in the Skills section',
  );
  const fold = () => $('[data-action="skills-fold"][data-part="guideline"]');
  assert.equal(fold().getAttribute('aria-expanded'), 'true');
  assert.match(fold().textContent, /Guidelines used\D*1/);
  assert.ok(withText('.skills-guideline-link', 'Cardiac Arrest'), 'IO links to 3.14');
  await tap(fold());
  assert.equal(fold().getAttribute('aria-expanded'), 'false');
  assert.equal($('.skills-guideline-link'), null, 'folded');
  assert.match(fold().textContent, /Guidelines used\D*1/, 'still says how many');
  await tap(fold());
  const parts = $$('[data-action="skills-fold"]').map((button) => button.dataset.part);
  assert.deepEqual(parts, ['job', 'patient', 'skill', 'guideline', 'written']);
  // Any can be taken off, and put back by hand (SK-BO).
  await tap($('[data-action="skills-remove-guideline"]'));
  assert.equal($('.skills-guideline-link'), null);
  assert.equal($('[data-part="guideline"]'), null, 'nothing to list');
  const { savedGuidelines } = await import('../src/skillsLogState.js');
  assert.deepEqual(savedGuidelines(state.skillDraft), []);
  await tap($('[data-action="skills-picker"][data-picker="guideline"]'));
  await tap($('[data-action="skills-add-guideline"][data-guideline="cpg-3-14"]'));
});

test('guidelines to learn: a used one with Add to learn, or any one on its own (SK-AL)', async () => {
  assert.equal($('#skills-form-learn-body'), null, 'none yet');
  await tap($('[data-action="skills-learn-toggle"][data-guideline="cpg-3-14"]'));
  assert.match($('#skills-form-learn-body').textContent, /Cardiac Arrest\s*Used/);
  const usedItem = withText('#skills-form-guideline-body .skills-item', 'Cardiac Arrest');
  assert.match(usedItem.textContent, /Add to learn/, 'worded as the Guidelines section is');
  assert.doesNotMatch(usedItem.textContent, /Deviated/, 'a note in place of Deviated?');
  assert.equal(usedItem.querySelector('[data-skills-text="why"]').placeholder, 'Add note');
  await tap($('[data-action="skills-picker"][data-picker="learn"]'));
  assert.ok($('.skills-picker-page'), 'Add a guideline to learn opens a page, as Choose skills');
  assert.equal($('.skills-log-form'), null);
  await tap($('[data-action="skills-add-learn"][data-guideline="cpg-1-9"]'));
  assert.equal($$('#skills-form-learn-body .skills-item').length, 2);
  assert.match($('[data-part="guideline"]').textContent, /Guidelines used\D*1/, 'to learn only');
});

test('a medicine is its name and indication, with an optional note and no dose (SK-AN)', async () => {
  await tap($('[data-action="skills-picker"][data-picker="medicine"]'));
  assert.match($('.skills-picker-page h1').textContent, /Find a medicine/, 'a page of its own');
  const searchBox = $('#skills-medicine-search');
  searchBox.value = 'adren';
  searchBox.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(400);
  const drugs = $$('.skills-picker .picker-row__title').map((title) => title.textContent);
  assert.deepEqual(drugs, ['Adrenaline'], 'drug first: one row per medicine (SK-U)');
  assert.equal($('.skills-picker .picker-row__detail'), null, 'names only (SK-AG)');
  await tap($('[data-action="skills-pick-drug"]'));
  assert.match($('.skills-picker-drug').textContent, /Adrenaline: pick the indication/);
  await tap(withText('[data-action="skills-add-medicine"]', 'Anaphylaxis'));
  const item = $('.skills-item--medicine');
  assert.match(
    item.textContent,
    /Adrenaline›for Anaphylaxis/,
    'the indication under the name, with the arrow',
  );
  assert.equal($('[data-skills-text="dose"]'), null, 'no dose (SK-AN)');
  assert.doesNotMatch(item.textContent, /Repeated|Authorisation|Improved|deviation/);
  await tap($('[data-action="skills-picker"][data-picker="medicine"]'));
  const search = $('#skills-medicine-search');
  search.value = 'aspirin';
  search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(400);
  await tap($('[data-action="skills-pick-drug"]'));
  assert.deepEqual(
    $$('.skills-picker .skills-indication > span').map((title) =>
      title.textContent.replace('for ', ''),
    ),
    ['Myocardial ischaemia', 'STEMI'],
    'indications from the drug’s own guideline (SK-AG)',
  );
  await tap($('[data-action="skills-picker"][data-picker="medicine"]'));
  typeInto($('[data-skills-text="medicine-note"]'), 'Second dose at 5 min');
  await sleep(20);
  await tap($('[data-action="skills-patient"][data-field="ageBand"][data-value="child"]'));
  await tap($('[data-action="skills-patient"][data-field="childBand"][data-value="1"]'));
  assert.equal(
    $('[data-skills-text="medicine-note"]').value,
    'Second dose at 5 min',
    'the note survives a redraw',
  );
});

test('the patient details: complaint, status, outcome, then status at hospital (SK-F)', async () => {
  assert.doesNotMatch($('.skills-patient').textContent, /Clinical desk/, 'removed (SK-AJ)');
  const complaint = $('[data-skills-text="complaint"]');
  assert.equal(complaint.placeholder, 'Working impression', 'named inside its box');
  typeInto(complaint, 'Bee sting');
  await tap($('[data-action="skills-patient"][data-field="statusScene"][data-value="2"]'));
  assert.equal($('[data-field="statusHospital"]'), null, 'not asked before the outcome');
  assert.equal($('#skills-outcomes select'), null, 'no pop-up list');
  assert.equal($('[data-action="skills-outcome"]'), null, 'Outcome starts folded (SK-CA)');
  await tap($('[data-action="skills-outcome-open"]'));
  assert.equal($$('[data-action="skills-outcome"]').length, 6);
  await tap($('[data-action="skills-outcome"][data-value="ed"]'));
  assert.equal($('[data-action="skills-outcome"]'), null, 'picking one folds it');
  assert.match($('[data-action="skills-outcome-open"]').textContent, /Transported to ED/);
  await tap($('[data-action="skills-patient"][data-field="statusHospital"][data-value="3"]'));
  assert.equal(
    $('[data-field="statusHospital"][aria-pressed="true"]').dataset.value,
    '3',
    'status at hospital chosen',
  );
});

test('saving uploads the skills and medicines but keeps the patient on the phone (SK-K)', async () => {
  assert.equal($('[data-skills-text="notes"]'), null, 'a button until tapped (SK-CB)');
  const { focus } = dom.window.HTMLElement.prototype;
  const focusOptions = [];
  dom.window.HTMLElement.prototype.focus = function (options) {
    focusOptions.push(options);
    focus.call(this, options);
  };
  await tap($('[data-action="skills-note-open"][data-field="notes"]'));
  dom.window.HTMLElement.prototype.focus = focus;
  assert.equal(dom.window.document.activeElement.dataset.skillsText, 'notes', 'ready to type in');
  assert.deepEqual(focusOptions, [undefined], 'the phone may slide it above the keyboard (SK-CC)');
  assert.equal($('[data-action="skills-note-open"][data-field="notes"]'), null, 'its button goes');
  await tap($('[data-action="skills-note-close"][data-field="notes"]'));
  assert.equal($('[data-skills-text="notes"]'), null, 'an empty one can be put away');
  await tap($('[data-action="skills-note-open"][data-field="notes"]'));
  typeInto($('[data-skills-text="notes"]'), 'Crew swap halfway');
  await tap($('[data-action="skills-note-open"][data-field="lesson"]'));
  assert.equal($('[data-skills-text="notes"]').value, 'Crew swap halfway', 'stays open');
  assert.equal($('[data-action="skills-note-close"][data-field="notes"]'), null, 'and stays');
  assert.match($('#skills-form-lesson').textContent, /Lesson for the team\?/);
  assert.match(
    $('[data-skills-text="lesson"]').placeholder,
    /worth sharing with your clinical leaders.*share this yourself/,
    'said in the box itself (SK-AS)',
  );
  typeInto($('[data-skills-text="lesson"]'), 'Pre-draw the adrenaline');
  // Memorable quotes (SK-BW): a button until tapped, then a first box (SK-CB).
  assert.equal($('[data-skills-text="quote"]'), null, 'none at first');
  await tap($('[data-action="skills-note-open"][data-field="quotes"]'));
  await tap($('[data-action="skills-quote-remove"]'));
  assert.equal($('[data-skills-text="quote"]'), null, 'its only quote taken off');
  await tap($('[data-action="skills-note-open"][data-field="quotes"]'));
  typeInto($('[data-skills-text="quote"]'), 'The bee started it');
  await tap($('[data-action="skills-quote-add"]'));
  const quoteBoxes = $$('[data-skills-text="quote"]');
  assert.equal(quoteBoxes.length, 2);
  assert.equal(quoteBoxes[0].value, 'The bee started it', 'kept when another is added');
  assert.equal(dom.window.document.activeElement, quoteBoxes[1], 'ready to type');
  await tap($('[data-action="skills-save"]'));
  const savedScreen = $('.log-saved').textContent;
  assert.match(savedScreen, /Entry saved\s*Job, .*It’s in your Skills\./, 'said in full (SK-BV)');
  assert.match(savedScreen, /IO accessYou did it \(2 attempts/);
  assert.match(savedScreen, /Anaphylaxis/);
  assert.match(savedScreen, /1 memorable quote/, 'the empty box is left out');
  assert.match(savedScreen, /2 for Learn next/);
  assert.ok($('[data-action="skills-check"]'), 'a mentor can be asked straight away');
  await tap($('[data-action="skills-saved-change"]'));
  assert.match($('.log-header h1').textContent, /Edit entry · Job/);
  assert.equal($('.skills-save-status').textContent, 'No changes yet');
  const lesson = $('[data-skills-text="lesson"]');
  typeInto(lesson, 'Pre-draw');
  assert.equal($('.skills-save-status').textContent, 'Your changes are not saved yet');
  typeInto(lesson, 'Pre-draw the adrenaline');
  await tap($('[data-action="skills-save"]'));
  await tap($('[data-action="skills-saved-done"]'), 60);
  assert.ok($('.skills-home'), 'Done goes to the Skills home, not back to the form');
  await sleep(SYNC_DELAY_AFTER_EDIT_MS + 150);
  const [id] = Object.keys(stored).filter((key) => key.startsWith(SKILL_LOG_ENTRY_PREFIX));
  assert.ok(id, 'the entry reached the database');
  const record = JSON.parse(stored[id].n);
  assert.equal(record.type, 'job');
  assert.equal(record.skills[0].id, 'io');
  assert.equal(record.skills[0].attempts, 2);
  assert.equal(record.meds[0].indication, 'Anaphylaxis');
  assert.equal(record.meds[0].note, 'Second dose at 5 min', 'a medicine’s note syncs (SK-AN)');
  assert.equal(record.meds[0].dose, undefined, 'no dose (SK-AN)');
  assert.equal(record.notes, 'Crew swap halfway', 'Additional notes sync (SK-AJ)');
  assert.equal(record.lesson, 'Pre-draw the adrenaline', 'the lesson for the team syncs');
  assert.deepEqual(record.quotes, [{ text: 'The bee started it' }]);
  assert.doesNotMatch(stored[id].n, /Bee sting|statusScene|child/);
  const onPhone = JSON.parse(localStorage.getItem(SKILL_PATIENTS_KEY));
  assert.equal(onPhone[ALEX.userId][id].complaint, 'Bee sting');
  assert.deepEqual(record.learn, ['cpg-3-14', 'cpg-1-9'], 'guidelines to learn kept (SK-AL)');
  assert.ok(
    !record.guidelines.some(({ id }) => id === 'cpg-1-9'),
    'a guideline to learn only is not used',
  );
  const queue = stored['review-queue'] && stored['review-queue'].n;
  assert.ok(queue.includes('cpg-3-14') && queue.includes('cpg-1-9'), 'both go to Learn next');
});

test('the Memorable quotes page lists every quote and opens its entry (SK-BW)', async () => {
  const row = $('.skills-menu-row[href="#skills/quotes"]');
  assert.match(row.textContent, /Memorable quotes\s*1 quote/);
  location.hash = 'skills/quotes';
  await sleep(40);
  assert.match($('.skills-list').textContent, /“The bee started it”\d.* · Job/);
  await tap($('.skills-list .skills-entry'));
  await sleep(40);
  assert.equal($('[data-skills-text="quote"]').value, 'The bee started it', 'open, as it has one');
  location.hash = 'skills';
  await sleep(40);
});

test('the Skills home: next up, recent entries and the menu, no totals (SK-AI, SK-AJ)', async () => {
  assert.equal($('.skills-tile'), null, 'no done, practised and talked through totals (SK-AJ)');
  assert.equal($('.skills-layouts'), null, 'no layout switch: Focus only');
  assert.ok($('.skills-next'), 'next up first');
  assert.equal($$('#skills-recent-title + .skills-list .skills-entry').length, 1);
  assert.equal($('.skills-header h1').textContent, 'Skill tracker', 'its own header (SK-AW)');
  assert.equal($('.streak-button'), null, 'no streak, as Mentoring');
  assert.ok($('.skills-header .settings-button'));
  assert.equal(withText('button', 'Repeat last'), undefined);
  assert.equal(withText('.skills-menu-row', 'Learning log'), undefined);
  await tap(withText('.skills-segment', 'Skills'));
  assert.equal($$('.skills-table--when tbody tr').length, 1, 'only what is logged at first');
  await tap(withText('button', 'Show all'));
  const rows = $$('.skills-table--when tbody tr');
  assert.equal(rows.length, skillsList.length, 'every skill, logged or not');
  assert.match(rows[0].textContent, /IO access1.*today.*–/s, 'one job: used, not simulated');
  assert.equal($('.skills-table--when svg'), null, 'no icons');
  await tap(withText('button', 'Show fewer'));
  await open('skills/skill/io');
  assert.equal($('.skills-form__title').textContent, 'IO access');
  assert.match($('.skills-facts').textContent, /last 12 months1.*all time1.*today/s);
  assert.equal($$('.skills-entry').length, 1, 'the job behind it');
  await back();
  assert.ok($('.skills-home'), 'back on the Skills home');
  await open('skills/entries');
  assert.equal($('.skills-form__title').textContent, 'All entries');
  assert.equal($$('.skills-entry').length, 1);
  const today = new Date().toLocaleDateString('en-NZ', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  assert.equal(
    $('.skills-days .skills-label').textContent,
    today,
    'a heading for each day (SK-CS)',
  );
  assert.equal($('.skills-entry b').textContent, 'Job', 'so the row has no date');
  await tap(withText('.skills-segment', 'Calendar'));
  assert.equal($$('button.skills-month__day').length, 1, 'only a day with entries can be tapped');
  assert.match($('button.skills-month__day').getAttribute('aria-label'), /, 1 entry$/);
  assert.equal($('button.skills-month__day').getAttribute('aria-pressed'), 'true');
  assert.equal($$('.skills-month__arrow:disabled').length, 2, 'nothing earlier, and no future');
  assert.equal($$('.skills-entry').length, 1, 'its entries are below');
  await searchEntries('nobody');
  assert.equal($('.skills-month'), null);
  await searchEntries('');
  state.entriesMonth = '2020-01';
  await searchEntries('io');
  assert.equal($$('.skills-entry').length, 1, 'a search opens the month of what it finds');
  await searchEntries('');
  await tap($('.skills-entry'));
  await back();
  assert.ok($('.skills-month'), 'back from an entry to the calendar');
  await tap(withText('.skills-segment', 'List'));
  assert.equal($('.skills-month'), null);
  await searchEntries('io access');
  assert.equal($$('.skills-entry').length, 1, 'found by its skill');
  await searchEntries('nobody');
  assert.equal($$('.skills-entry').length, 0);
  assert.match($('.skills-subpage').textContent, /No entries match/);
  await searchEntries('');
  await back();
});

test('an entry opens for editing with its patient details, and can be deleted', async () => {
  await tap($('.skills-entry'));
  assert.match($('.skills-form__title').textContent, /Edit entry/);
  assert.equal($('[data-skills-text="complaint"]').value, 'Bee sting');
  assert.equal($('[data-skills-text="notes"]').value, 'Crew swap halfway');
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
  $('input[name="struggled"][value="cpg-1-17"]').checked = true;
  await tap($('[data-action="scenario-finish-save"]'));
  const celebration = $('.streak-celebration__button');
  if (celebration) await tap(celebration);
  await tap($('#scenario-what-next [data-action="skills-from-scenario"]'));
  assert.ok($('.skills-form'));
  assert.equal($('.skills-type[aria-pressed="true"]').textContent.trim(), 'Verbal scenario');
  assert.equal(
    $$('#skills-form-learn-body .skills-item').length,
    1,
    'what the learner struggled with is to learn (SK-AL)',
  );
  assert.match($('.skills-from-scenario').textContent, /talked through/);
  assert.match($('.skills-items').textContent, /Splinting\s*Talked\s+through/);
  const linked = $$('#skills-form-guideline-body .skills-guideline-link').map((link) =>
    link.getAttribute('href'),
  );
  assert.deepEqual(linked, ['#cpg-4-11', '#cpg-1-17', '#cpg-1-9']);
  assert.equal($('.skills-patient'), null, 'no patient for a scenario');
  await tap($('[data-action="skills-save"]'));
  assert.match($('.log-saved').textContent, /SplintingTalked through/);
  await tap($('[data-action="skills-saved-done"]'), 60);
  assert.ok($('#scenario-what-next'), 'back on the scenario’s What next (SK-AF)');
  assert.match($('.scenario-logged').textContent, /Logged in Skills/);
  assert.equal($('[data-action="skills-from-scenario"]'), null, 'logged once');
  assert.match($('#scenario-queue-message').textContent, /skills log/);
  await open('skills');
  await searchTable('splinting');
  assert.match(
    withText('.skills-table--when tr', 'Splinting').textContent,
    /0–.*today/s,
    'talked through counts as simulated (SK-AW)',
  );
  await searchTable('');
  await open('skills');
  assert.match($('#skills-recent-title').parentElement.textContent, /No jobs logged/, 'jobs only');
});

/* ---------- Levels, targets, stats, gaps (SK-W to SK-AE) ---------- */

/** Sets a select or box and fires change, as a person choosing would. */
function choose(element, value) {
  element.value = value;
  element.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
}

/** Adds someone to the job by name only. */
async function addByName(name) {
  await tap($('[data-action="skills-picker"][data-picker="person"]'));
  const box = $('#skills-person-search');
  box.value = name;
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(400);
  await tap($('[data-action="skills-name-person"]'));
}

/** The select of a person's part in the skill at `index`. */
const part = (index, who) => $(`[data-skills-part="${who}"][data-index="${index}"]`);

test('several people on a job: who did each skill, their one supervisor, witnesses (SK-AW)', async () => {
  await tap($('[data-action="skills-log-new"]'));
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="iv"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  assert.equal($('[data-skills-part]'), null, 'on your own there is nothing to ask');
  await addByName('Sam');
  await addByName('Priya');
  assert.match($('.skills-people').textContent, /Sam[\s\S]*Priya/);
  assert.deepEqual(
    [...part(0, 'me').options].map((option) => option.textContent),
    [
      'Not involved',
      'Did it',
      'Did it, supervised by Sam',
      'Did it, supervised by Priya',
      'Witnessed it',
    ],
  );
  choose(part(0, 'me'), 'did:name:sam');
  choose(part(0, 'name:priya'), 'did:me');
  await sleep(20);
  assert.match(part(0, 'name:sam').selectedOptions[0].textContent, /Supervising/);
  assert.equal($$('.skills-stepper').length, 2, 'attempts for each who did it');
  await tap($('[data-action="skills-attempts"][data-who="name:priya"][data-step="1"]'));
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="bvm"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  assert.equal(
    part(1, 'me').value,
    'did:name:sam',
    'a new skill starts with the last one’s people',
  );
  choose(part(1, 'me'), 'witnessed');
  await tap($('[data-action="skills-save"]'));
  await tap($('[data-action="skills-saved-done"]'), 60);
  await sleep(SYNC_DELAY_AFTER_EDIT_MS + 150);
  const saved = Object.entries(stored)
    .filter(([key, row]) => key.startsWith(SKILL_LOG_ENTRY_PREFIX) && row.n.includes('Priya'))
    .map(([, row]) => JSON.parse(row.n))[0];
  assert.deepEqual(saved.skills[0].doers, [
    [0, 1, 1, 1],
    [2, 0, 2, 1],
  ]);
  assert.equal(saved.skills[0].level, 'supervised', 'yours, supervised');
  assert.equal(saved.skills[1].level, 'observed', 'witnessed');
  assert.match($('.skills-entry').textContent, /With Sam, Priya/);
  await open('skills/entries');
  await searchEntries('priya iv');
  assert.equal($$('.skills-entry').length, 1, 'found by a person and a skill together');
  await searchEntries('');
  await open('skills');
  await searchTable('bvm');
  const bvm = withText('.skills-table--when tr', 'BVM');
  assert.doesNotMatch(bvm.textContent, /today/, 'witnessing is not using it');
  await searchTable('');
  await open('skills');
});

test('taking someone off a job takes them off its skills', async () => {
  await tap($('.skills-entry'));
  assert.equal(part(0, 'me').value, 'did:name:sam', 'read back as saved');
  await tap($('[data-action="skills-remove-person"][data-person="name:sam"]'));
  assert.equal(part(0, 'me').value, 'did', 'no supervisor any more');
  await tap($('[data-action="skills-remove-person"]'));
  assert.equal($('[data-skills-part]'), null);
  assert.equal($$('.skills-stepper').length, 2, 'both skills are yours, once each');
  await back();
  await sleep(40);
  await tap($('.ask-first button[value="drop"]')); // Undo my changes (SK-CJ)
  await sleep(40);
  assert.ok($('.skills-home'), 'Back leaves the form');
});

test('Back closes a search page, then the form (NV-R)', async () => {
  await tap($('[data-action="skills-log-new"]'));
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  assert.ok($('.skills-skill-page'));
  await back();
  assert.ok($('.skills-log-form'), 'back on the form');
  await tap($('.log-header__close'));
  await sleep(40);
  assert.ok($('.skills-home'), 'Close goes back too');
});

test('text that may identify someone is asked about before saving (SK-AD)', async () => {
  await tap($('[data-action="skills-log-new"]'));
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="iv"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  typeInto($('[data-skills-text="complication"]'), 'Mrs Smith bled');
  const saving = tap($('[data-action="skills-save"]'));
  await sleep(20);
  assert.match($('.ask-first__form').textContent, /may identify someone/);
  click(withText('.ask-first__form button', 'Go back'));
  await saving;
  assert.ok($('.skills-form'), 'still on the form to change it');
  location.hash = 'skills';
  await sleep(30);
});

test('skills to keep up are set on their page of the tracker and show when due (SK-Z, SK-AW, SR-L)', async () => {
  await open('skills/targets');
  const select = $('[data-skills-target="ett"]');
  assert.equal(select.value, '0', 'off until chosen');
  assert.match(select.textContent, /Every 3 months \(suggested\)/);
  choose(select, '3');
  await sleep(20);
  await open('skills');
  assert.match(withText('.skills-menu-row', 'Skills to keep up').textContent, /1 set/);
  await open('skills/refresh');
  const nudge =
    withText('.skills-nudge', 'Endotracheal intubation') || withText('.skills-nudge', 'ntubation');
  assert.match(nudge.textContent, /Your target: every 3 months · not practised yet/);
});

test('your numbers, and the guidelines in the table with when each was reviewed (SK-AA, SK-BF)', async () => {
  await open('skills/stats');
  assert.equal($('.skills-form__title').textContent, 'Your numbers');
  assert.match(withText('.skills-table tr', 'IV cannulation').textContent, /1\s*100%\s*100%/);
  assert.equal($$('.skills-bars li').length, 6);
  await open('skills');
  assert.equal(withText('.skills-menu-row', 'Guidelines'), undefined, 'in the table instead');
  await tap(withText('.skills-segment', 'Guidelines'));
  assert.match(withText('button', 'Show all').textContent, /Show all 180/);
  const [first] = $$('.skills-table--when tbody tr');
  assert.match(first.textContent, /today.*–/s, 'used, not reviewed');
  const id = first.querySelector('a').getAttribute('href').split('/').pop();
  const now = String(Date.now());
  state.entries[id] = { s: 'v', n: '', t: 5 };
  state.entries[`marked-${id}`] = { s: 'i', n: now, t: 5 };
  await tap(withText('.skills-segment', 'Most used'));
  assert.match(
    $('.skills-table--when tbody tr').textContent,
    /–/,
    'To revisit is not a review (SK-BD)',
  );
  state.entries[`done-${id}`] = { s: 'i', n: now, t: 5 };
  await tap(withText('.skills-segment', 'Most used'));
  assert.doesNotMatch($('.skills-table--when tbody tr').textContent, /–/, 'Done is');
  [id, `marked-${id}`, `done-${id}`].forEach((key) => delete state.entries[key]);
});

test('the table searches every kind, and a medicine’s page says what it was given for', async () => {
  await searchTable('zzzz');
  assert.match($('.skills-practice').textContent, /Nothing by that name/);
  await searchTable('');
  const given = [{ medicineId: 'cpg-4-11', medicine: 'Fentanyl', indication: 'Pain', card: '' }];
  const seeded = { v: 1, type: 'job', at: Date.now(), skills: [], guidelines: [], meds: given };
  const seedId = `${SKILL_LOG_ENTRY_PREFIX}seeded`;
  state.entries[seedId] = { s: 'i', n: JSON.stringify(seeded), t: 5 };
  await tap(withText('.skills-segment', 'Medicines'));
  const [first] = $$('.skills-table--when tbody tr');
  assert.match(first.textContent, /[1-9]/);
  await open(first.querySelector('a').getAttribute('href').slice(1));
  assert.match($('.skills-subpage').textContent, /Given for.*Pain.*1 job/s);
  delete state.entries[seedId];
  await back();
  await tap(withText('.skills-practice__range button', 'All time'));
  assert.match($('.skills-practice__range').textContent, /Jobs of all time/);
  await tap(withText('.skills-practice__range button', 'Last 12 months'));
});

test('review intervals show nothing until switched on, then a due guideline (SK-BH)', async () => {
  reviewIntervals.guidelines = { 'cpg-1-1': 6 };
  await open('skills/refresh');
  assert.equal(withText('.skills-nudge', '1.1 '), undefined);
  reviewIntervals.isOn = true;
  await open('skills');
  assert.match($('.skills-next').textContent, /Not reviewed yet · every 6 months/);
  Object.assign(reviewIntervals, { isOn: false, guidelines: {} });
  await open('skills/refresh');
  await open('skills');
});

test('the medicines follow the ATP being studied to, set in Settings (AC-J)', async () => {
  location.hash = 'settings';
  await sleep(30);
  choose($('#settings-practice-level'), 'EMT');
  location.hash = 'skills';
  await sleep(30);
  await tap($('[data-action="skills-log-new"]'));
  await tap($('[data-action="skills-picker"][data-picker="medicine"]'));
  const search = $('#skills-medicine-search');
  search.value = 'adren';
  search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(400);
  await tap($('[data-action="skills-pick-drug"]'));
  await tap(withText('[data-action="skills-add-medicine"]', 'Anaphylaxis'));
  assert.match($('.skills-item--medicine').textContent, /Adrenaline›for Anaphylaxis/);
  // Above the level, folded under it: given under supervision (SK-BP).
  await tap($('[data-action="skills-picker"][data-picker="medicine"]'));
  assert.equal($('#skills-medicine-search').value, '', 'the last search is not remembered');
  const others = $('[data-picker-group="skills-medicine:other-levels"]');
  assert.equal(others.open, false);
  const rocuronium = [...others.querySelectorAll('[data-action="skills-pick-drug"]')].find((row) =>
    /Rocuronium|Ketamine/.test(row.textContent),
  );
  await tap(rocuronium);
  await tap($('[data-action="skills-add-medicine"]'));
  assert.equal($$('.skills-item--medicine').length, 2, 'logged like any other');
  location.hash = 'settings';
  await sleep(30);
  choose($('#settings-practice-level'), '');
  location.hash = 'skills';
  await sleep(30);
});

test('a scenario leaves out techniques its guidelines only sometimes need (SK-AU)', async () => {
  location.hash = 'scenario-birth-in-the-bathroom';
  await sleep(30);
  await tap($('[data-action="scenario-finish"]'));
  await tap($('[data-action="scenario-finish-save"]'));
  const celebration = $('.streak-celebration__button');
  if (celebration) await tap(celebration);
  await tap($('#scenario-what-next [data-action="skills-from-scenario"]'));
  const names = $('.skills-items').textContent;
  assert.match(names, /Assisting a birth/);
  assert.match(names, /Newborn resuscitation/);
  assert.doesNotMatch(names, /dystocia|Breech|prolapse/, 'the learner adds one if it came up');
});

/** Puts `count` Jobs, each with one skill and one medicine, in the tracker. */
function addJobs(count, skill, medicineId, medicine) {
  for (let index = 0; index < count; index += 1) {
    const record = {
      type: 'job',
      at: Date.now() - index,
      skills: [{ id: skill, attempts: 1, success: true }],
      meds: [{ card: '', medicineId, medicine, indication: 'Anaphylaxis' }],
    };
    const id = `${SKILL_LOG_ENTRY_PREFIX}favourite-${skill}-${index}`;
    state.entries[id] = { s: '', n: JSON.stringify(record), t: 1 };
  }
}

test('five jobs in, the three most used lead Choose skills and Find a medicine (SK-AY)', async () => {
  const entriesBefore = state.entries;
  state.entries = {};
  const names = (selector) =>
    $$(selector).map((item) => item.textContent.replaceAll('\u00ad', '').trim());
  const favourites = '.skills-favourites button';
  try {
    addJobs(4, 'io', 'cpg-14-3', 'Adrenaline');
    location.hash = 'skills';
    await sleep(30);
    await tap($('[data-action="skills-log-new"]'));
    assert.doesNotMatch($('.skills-log-form').textContent, /Recent|Adrenaline/);
    await tap($('[data-action="skills-picker"][data-picker="skill"]'));
    assert.equal($('.skills-favourites'), null, 'none after four jobs');

    addJobs(1, 'iv', 'cpg-14-2', 'Adenosine');
    await tap($('.skills-done-bar [data-action="skills-picker"]'));
    await tap($('[data-action="skills-picker"][data-picker="skill"]'));
    const nameOf = (id) => skillsList.find((skill) => skill.id === id).name;
    assert.deepEqual(names(favourites), [nameOf('io'), nameOf('iv')]);
    await tap($(favourites));
    assert.equal($(favourites).getAttribute('aria-pressed'), 'true', 'a tap chooses it');
    await tap($('.skills-done-bar [data-action="skills-picker"]'));

    await tap($('[data-action="skills-picker"][data-picker="medicine"]'));
    assert.deepEqual(names(favourites), ['Adrenaline', 'Adenosine']);
    const search = $('#skills-medicine-search');
    search.value = 'adren';
    search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    await sleep(400);
    assert.equal($('.skills-favourites'), null, 'a search shows only its matches');
  } finally {
    state.entries = entriesBefore;
  }
});

test('a Simulation can say who supervised each skill (SK-BI)', async () => {
  state.skillDraft = null; // left open by the test before
  dom.window.localStorage.removeItem(CREW_TODAY_KEY);
  await open('skills');
  await tap($('[data-action="skills-log-new"]'));
  await tap($('.skills-type[data-type="sim"]'));
  assert.match($('[data-picker="person"]').textContent, /Add who supervised or took part/);
  await tap($('[data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"]'));
  await back();
  await tap($('[data-picker="person"]'));
  $('#skills-person-search').value = 'Kim';
  $('#skills-person-search').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(400);
  await tap($('[data-action="skills-name-person"]'));
  const mine = $('[data-skills-part="me"]');
  mine.value = 'did:name:kim';
  mine.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  await sleep(30);
  assert.equal(withText('option[selected]', 'Supervising').textContent, 'Supervising');
  await tap($('[data-action="skills-save"]'));
  await tap($('[data-action="skills-saved-done"]'), 60);
  const [saved] = Object.entries(state.entries)
    .filter(([id]) => id.startsWith(SKILL_LOG_ENTRY_PREFIX))
    .map(([, entry]) => (entry.n ? JSON.parse(entry.n) : {}))
    .filter((record) => record.type === 'sim' && record.people);
  assert.deepEqual(saved.people, [{ id: 'name:kim', name: 'Kim' }]);
  assert.equal(saved.skills[0].level, 'supervised');
  assert.deepEqual(saved.skills[0].doers, [[0, 1, 1, 1]]);
});

test('the table’s order is a two-way sliding bar, Most used or Least used (SK-BJ)', async () => {
  await open('skills');
  const bar = () => $('[data-bar="Order"]');
  assert.equal(bar().children.length, 2);
  assert.equal(bar().style.getPropertyValue('--chosen'), '0');
  await tap(withText('.skills-segment', 'Least used'));
  assert.equal(bar().style.getPropertyValue('--chosen'), '1', 'the raised part slides across');
  assert.equal(state.practiceSort, 'least');
  await tap(withText('.skills-segment', 'Most used'));
});
