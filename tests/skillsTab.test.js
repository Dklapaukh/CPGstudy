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
  assert.deepEqual(crew, ['On care', 'Offsider']);
  assert.equal($('[data-action="skills-mentor"]'), null);
  assert.ok($('.skills-form'));
  assert.equal($('.skills-type[aria-pressed="true"]').textContent.trim(), 'Job');
  assert.match($('.skills-patient').textContent, /stays on this phone/);
  assert.match($('.skills-notice').textContent, /No names, NHI/);
  assert.equal($('#skills-role'), null, 'no job titles (AC-J)');
  assert.equal(
    $('[data-action="skills-supervised"]').getAttribute('aria-checked'),
    'false',
    'on care opens Supervised, off at first',
  );
  assert.equal($('[data-action="skills-mentoring"]'), null, 'Mentoring is the offsider’s');
});

test('a Job puts the patient first, each patient field on one row (SK-AF)', async () => {
  const sections = $$('.skills-form > section, .skills-form > .skills-section');
  assert.equal(sections[0].id, '', 'the job (when, role) comes first');
  assert.ok(sections[0].querySelector('#skills-date'));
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
  assert.equal($$('.skills-cards svg').length, 0, 'the cards have no icons (SK-AU)');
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

test('the guidelines start folded with their count, and open (SK-V)', async () => {
  const fold = $('[data-action="skills-guidelines-open"]');
  assert.equal(fold.getAttribute('aria-expanded'), 'false');
  assert.match(fold.textContent, /Guidelines used\D*1/);
  assert.equal($('.skills-guideline-link'), null, 'folded');
  await tap(fold);
  assert.ok(withText('.skills-guideline-link', 'Cardiac Arrest'), 'IO links to 3.14');
});

test('guidelines to learn: a used one with Add to learn, or any one on its own (SK-AL)', async () => {
  const fold = $('[data-action="skills-learn-open"]');
  assert.match(fold.textContent, /Guidelines to learn\D*0/);
  await tap($('[data-action="skills-learn-toggle"][data-guideline="cpg-3-14"]'));
  await tap($('[data-action="skills-learn-open"]'));
  assert.match($('#skills-learn-body').textContent, /Cardiac Arrest\s*Used/);
  const usedItem = withText('#skills-guidelines-body .skills-item', 'Cardiac Arrest');
  assert.match(usedItem.textContent, /Add to learn/, 'worded as the Guidelines section is');
  assert.doesNotMatch(usedItem.textContent, /Deviated/, 'a note in place of Deviated?');
  assert.equal(usedItem.querySelector('[data-skills-text="why"]').placeholder, 'Add note');
  await tap($('[data-action="skills-picker"][data-picker="learn"]'));
  assert.ok($('.skills-picker-page'), 'Add a guideline to learn opens a page, as Choose skills');
  assert.equal($('.skills-log-form'), null);
  await tap($('[data-action="skills-add-learn"][data-guideline="cpg-1-9"]'));
  assert.match($('[data-action="skills-learn-open"]').textContent, /Guidelines to learn\D*2/);
  assert.match(
    $('[data-action="skills-guidelines-open"]').textContent,
    /Guidelines used\D*1/,
    'to learn only',
  );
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
  assert.equal(complaint.placeholder, 'Working impression');
  assert.ok(complaint.classList.contains('skills-field'), 'one outlined text box');
  typeInto(complaint, 'Bee sting');
  await tap($('[data-action="skills-patient"][data-field="statusScene"][data-value="2"]'));
  assert.equal($('[data-field="statusHospital"]'), null, 'not asked before the outcome');
  assert.equal($('#skills-outcomes select'), null, 'no pop-up list');
  assert.equal($$('[data-action="skills-outcome"]').length, 6, 'Outcome starts open (SK-AS)');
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
  typeInto($('[data-skills-text="notes"]'), 'Crew swap halfway');
  assert.match($('#skills-form-lesson').textContent, /Lesson for the team\?/);
  assert.match(
    $('[data-skills-text="lesson"]').placeholder,
    /worth sharing with your clinical leaders.*share this yourself/,
    'said in the box itself (SK-AS)',
  );
  typeInto($('[data-skills-text="lesson"]'), 'Pre-draw the adrenaline');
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
  assert.equal(record.meds[0].indication, 'Anaphylaxis');
  assert.equal(record.meds[0].note, 'Second dose at 5 min', 'a medicine’s note syncs (SK-AN)');
  assert.equal(record.meds[0].dose, undefined, 'no dose (SK-AN)');
  assert.equal(record.notes, 'Crew swap halfway', 'Additional notes sync (SK-AJ)');
  assert.equal(record.lesson, 'Pre-draw the adrenaline', 'the lesson for the team syncs');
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

test('the Skills home: next up, recent entries and the menu, no totals (SK-AI, SK-AJ)', async () => {
  assert.equal($('.skills-tile'), null, 'no done, practised and talked through totals (SK-AJ)');
  assert.equal($('.skills-layouts'), null, 'no layout switch: Focus only');
  assert.ok($('.skills-next'), 'next up first');
  assert.equal($$('#skills-recent-title + .skills-list .skills-entry').length, 1);
  await tap(withText('.skills-menu-row', 'All skills and techniques'));
  const row = withText('.skills-row', 'IO access');
  assert.match(row.textContent, /1 done/);
  assert.match(row.textContent, /today/);
  await tap(withText('.skills-chip', 'Practised'));
  assert.match($('.skills-list').textContent, /Nothing of this type/);
  await tap(withText('.skills-chip', 'All'));
  await tap($('[data-action="skills-page"][data-page=""]'));
  await tap(withText('.skills-menu-row', 'All entries'));
  assert.equal($('.skills-form__title').textContent, 'Your entries');
  assert.equal($$('.skills-entry').length, 1);
  await tap($('[data-action="skills-page"][data-page=""]'));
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
  assert.match(
    $('[data-action="skills-learn-open"]').textContent,
    /Guidelines to learn\D*1/,
    'what the learner struggled with is to learn (SK-AL)',
  );
  assert.match($('.skills-from-scenario').textContent, /talked through/);
  assert.match($('.skills-items').textContent, /Splinting\s*Talked\s+through/);
  await tap($('[data-action="skills-guidelines-open"]'));
  const linked = $$('.skills-guideline-link').map((link) => link.getAttribute('href'));
  assert.deepEqual(linked, ['#cpg-4-11', '#cpg-1-17', '#cpg-1-9']);
  assert.equal($('.skills-patient'), null, 'no patient for a scenario');
  await tap($('[data-action="skills-save"]'));
  await sleep(30);
  assert.ok($('#scenario-what-next'), 'back on the scenario’s What next (SK-AF)');
  assert.match($('.scenario-logged').textContent, /Logged in Skills/);
  assert.equal($('[data-action="skills-from-scenario"]'), null, 'logged once');
  assert.match($('#scenario-queue-message').textContent, /skills log/);
  location.hash = 'skills';
  await sleep(30);
  await tap(withText('.skills-menu-row', 'All skills and techniques'));
  assert.match(withText('.skills-row', 'Splinting').textContent, /1 talked through/);
  await tap($('[data-action="skills-page"][data-page=""]'));
});

/* ---------- Learning log, levels, targets, stats, gaps (SK-W to SK-AE) ---------- */

/** Sets a select or box and fires change, as a person choosing would. */
function choose(element, value) {
  element.value = value;
  element.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
}

test('a logged scenario offers the learning log, which needs a time (SK-AB)', async () => {
  location.hash = 'scenario-netball-ankle';
  await sleep(30);
  await tap($('[data-action="scenario-finish"]'));
  await tap($('[data-action="scenario-finish-save"]'));
  const celebration = $('.streak-celebration__button');
  if (celebration) await tap(celebration);
  await tap($('#scenario-what-next [data-action="learning-from-scenario"]'));
  assert.ok($('.learning-form'));
  assert.match($('[data-learning-text="title"]').value, /^Verbal scenario:/);
  assert.equal(
    $('[data-action="learning-domain"][aria-pressed="true"]').dataset.domain,
    'clinical',
  );
  await tap($('[data-action="learning-domain"][data-domain="safety"]'));
  assert.equal($$('[data-action="learning-domain"][aria-pressed="true"]').length, 2, 'SK-AH');
  assert.match($('.learning-form').textContent, /Te Kaunihera decides what counts/);
  await tap($('[data-action="learning-save"]'));
  assert.match($('.skills-message--error').textContent, /time it took/);
  choose($('#learning-hours'), '1');
  choose($('#learning-minutes'), '30');
  typeInto($('[data-learning-text="reflection.learned"]'), 'Splint before moving');
  await tap($('[data-action="learning-learn"]'));
  await tap($('[data-action="learning-save"]'));
  assert.ok($('.learning-screen'));
  assert.match($('.skills-tiles--two').textContent, /1 h 30 min/);
  assert.ok($('[data-action="learning-csv"]') && $('[data-action="learning-print"]'));
  assert.match($('.learning-print').textContent, /Splint before moving/);
  location.hash = 'skills';
  await sleep(30);
  assert.match(withText('.skills-menu-row', 'Learning log').textContent, /1 h 30 min/);
});

test('who did each skill; on care opens Supervised, offsider opens Mentoring (owner, 21 Dec 2026)', async () => {
  await tap($('[data-action="skills-log-new"]'));
  assert.equal($('[data-action="skills-add-skill"]'), null, 'no recent chips on the form (SK-AF)');
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  assert.equal($('#skills-group-recent'), null, 'no Recent group (SK-AN)');
  assert.ok($('.skills-skill-page details.skills-group'), 'the groups come straight after search');
  await tap($('[data-action="skills-toggle-skill"][data-skill="iv"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  const doneBy = $$('[data-action="skills-done-by"]').map((part) => part.textContent.trim());
  assert.deepEqual(doneBy, ['Me', 'Crewmate'], 'every Job skill says who did it');
  assert.equal($('[data-action="skills-done-by"][aria-pressed="true"]').dataset.by, 'me');
  assert.equal($('[data-action="skills-how"]'), null, 'not supervised: nothing to ask');
  await tap($('[data-action="skills-supervised"]'));
  assert.equal(
    $('[data-action="skills-how"]').getAttribute('aria-expanded'),
    'true',
    'How starts open until a step is picked (SK-AS)',
  );
  assert.deepEqual(
    $$('[data-action="skills-level"]').map((chip) => chip.textContent.trim()),
    ['Did it with direct help', 'Did it, supervised', 'Did it on my own'],
  );
  await tap(withText('[data-action="skills-level"]', 'Did it, supervised'));
  assert.equal($('[data-action="skills-level"]'), null, 'picking a step folds the list');
  await tap($('[data-action="skills-crew"][data-crew="offsider"]'));
  assert.equal($('[data-action="skills-supervised"]'), null, 'Supervised is on care’s');
  await tap($('[data-action="skills-mentoring"]'));
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="bvm"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  const pressed = $$('[data-action="skills-how"] .skills-line__value').map((value) =>
    value.textContent.trim(),
  );
  assert.deepEqual(pressed, ['Did it, supervised', 'I supervised it'], 'mentoring: they did it');
  await tap($$('[data-action="skills-how"]')[1]);
  assert.deepEqual(
    $$('[data-action="skills-level"]').map((chip) => chip.textContent.trim()),
    ['I supervised it', 'Witnessed'],
  );
  await tap($$('[data-action="skills-how"]')[1]);
  await tap($('[data-action="skills-save"]'));
  await sleep(SYNC_DELAY_AFTER_EDIT_MS + 150);
  const records = Object.entries(stored)
    .filter(([key, row]) => key.startsWith(SKILL_LOG_ENTRY_PREFIX) && row.n.includes('"job"'))
    .map(([, row]) => JSON.parse(row.n));
  const saved = records.at(-1);
  assert.deepEqual(
    saved.skills.map((skill) => [skill.level, skill.by]),
    [
      ['supervised', undefined],
      ['supervisor', 'other'],
    ],
  );
  assert.equal(saved.mentoring, true);
  await tap(withText('.skills-menu-row', 'All skills and techniques'));
  await tap($('[data-action="skills-filter"][data-type="job"]'));
  const bvm = withText('.skills-row', 'BVM');
  assert.ok(bvm, 'supervising counts as done on a patient');
  assert.match(bvm.textContent, /1 supervised/);
  await tap($('[data-action="skills-filter"][data-type=""]'));
  await tap($('[data-action="skills-page"][data-page=""]'));
});

test('text that may identify someone is asked about before saving (SK-AD)', async () => {
  await tap($('[data-action="skills-repeat"]'));
  assert.ok($('.skills-form'), 'Repeat last opens a new entry like the last');
  assert.match($('.skills-items').textContent, /IV cannulation[\s\S]*BVM/);
  assert.match($('.skills-form__title').textContent, /Log an entry/);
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

test('practice targets are opt-in and show under Worth a refresh when due (SK-Z)', async () => {
  await tap(withText('.skills-menu-row', 'Practice targets'));
  const select = $('[data-skills-target="ett"]');
  assert.equal(select.value, '0', 'off until chosen');
  assert.match(select.textContent, /Every 3 months \(suggested\)/);
  choose(select, '3');
  await sleep(20);
  await tap($('[data-action="skills-page"][data-page=""]'));
  assert.match(withText('.skills-menu-row', 'Practice targets').textContent, /1 set/);
  const more = $('[data-action="skills-page"][data-page="refresh"]');
  if (more) await tap(more);
  const nudge = withText('.skills-nudge', 'Endotracheal intubation');
  assert.match(nudge.textContent, /Your target: every 3 months · not practised yet/);
  if (more) await tap($('[data-action="skills-page"][data-page=""]'));
});

test('your numbers and the guidelines not met yet open from the Skills home (SK-AA, SK-AC)', async () => {
  await tap(withText('.skills-menu-row', 'Your numbers'));
  assert.equal($('.skills-form__title').textContent, 'Your numbers');
  assert.match(withText('.skills-table tr', 'IV cannulation').textContent, /1\s*100%\s*100%/);
  assert.equal($$('.skills-bars li').length, 6);
  await tap($('[data-action="skills-page"][data-page=""]'));
  await tap(withText('.skills-menu-row', 'Not met yet'));
  assert.equal($$('.skills-gap').length, 5);
  await tap($('.skills-gap [data-action="skills-gap-learn"]'));
  assert.match($('.skills-message').textContent, /Learn next/);
});

test('the medicines follow the ATP being studied to, set in Settings (AC-J)', async () => {
  location.hash = 'settings';
  await sleep(30);
  choose($('#settings-practice-level'), 'EMT');
  location.hash = 'skills';
  await sleep(30);
  const back = $('[data-action="skills-page"][data-page=""]');
  if (back) await tap(back);
  await tap($('[data-action="skills-log-new"]'));
  await tap($('[data-action="skills-picker"][data-picker="medicine"]'));
  const search = $('#skills-medicine-search');
  search.value = 'adren';
  search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(400);
  await tap($('[data-action="skills-pick-drug"]'));
  await tap(withText('[data-action="skills-add-medicine"]', 'Anaphylaxis'));
  assert.match($('.skills-item--medicine').textContent, /Adrenaline›for Anaphylaxis/);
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
