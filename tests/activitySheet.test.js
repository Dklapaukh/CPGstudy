/*
 * The settings sheet in every activity (feature 45, SR-I, SR-J, docs/list-and-settings.md): what it
 * holds, how it closes, and that nothing done in an activity is lost or changes level by using it.
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY } from '../src/constants.js';
import {
  ACTIVITY,
  ACTIVITY_SETTINGS,
  STUDY_SETTING,
  whenItAppliesText,
} from '../src/activitySettings.js';

const ALEX = { email: 'alex@x.test', password: 'kauri-fern', userId: 'alex', name: 'Alex' };
const database = fakeAccountDatabase([ALEX]);
const ADRENALINE = 'cpg-14-3';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let dom;
let $;
let $$;
let click;
let submit;
let state;
let quizState;
let rounds;

before(async () => {
  // An account with something in it is not asked the first sign-in's questions.
  database.rowsOf(ALEX.userId).seed = { s: 'i', n: '', t: 1 };
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer: database.answer,
  }));
  $$ = (selector) => [...dom.window.document.querySelectorAll(selector)];
  ({ state } = await import('../src/state.js'));
  await import('../src/main.js');
  quizState = await import('../src/quizState.js');
  rounds = await import('../src/keptRounds.js');
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(80);
});

const ROUND_FIELDS = ['quiz', 'medicineTest', 'drawUp', 'guidelineQuiz', 'sortQuiz'];

beforeEach(async () => {
  ROUND_FIELDS.forEach((field) => (state[field] = null));
  state.keptRounds = {};
  state.scenarioDebriefId = null;
  quizState.saveQuizSetting('practiceLevel', 'Paramedic');
  await open('#activities');
});

/** Opens a screen by its address. */
async function open(hash) {
  dom.window.location.hash = hash;
  await sleep(30);
}

const sheet = () => $('dialog.activity-sheet[open]');
const openSheet = () => click($('.activity-cog'));
const closeSheet = async () => {
  click($('[data-sheet-done]'));
  await sleep(40);
};
/** Chooses a value in one of the sheet's dropdowns. */
function choose(selector, value) {
  const select = sheet().querySelector(selector);
  select.value = value;
  assert.equal(select.value, value);
  select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
}
const chooseLevel = (level) => choose('[data-quiz-setting="practiceLevel"]', level);
/** Changes text size, theme and font, as someone trying them would. */
function changeLook() {
  ['large', 'dark'].forEach((value) => click(sheet().querySelector(`[data-value="${value}"]`)));
  choose('[data-appearance="font"]', 'easy');
}
const chosenLevel = () => quizState.getQuizSettings().practiceLevel;
/** A round as text to compare, its Sets as lists. */
const asText = (round) =>
  JSON.stringify(round, (key, value) => (value instanceof Set ? [...value] : value));

test('each activity has only the study settings it uses', () => {
  const { PRACTICE_LEVEL, ANSWER_BY, DAILY_AMOUNTS } = STUDY_SETTING;
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(ACTIVITY_SETTINGS).map(([name, own]) => [name, own.settings]),
    ),
    {
      [ACTIVITY.MEDICINES_QUIZ]: [PRACTICE_LEVEL, ANSWER_BY, DAILY_AMOUNTS],
      [ACTIVITY.MEDICINE_TEST]: [PRACTICE_LEVEL],
      [ACTIVITY.DRAW_UP]: [PRACTICE_LEVEL],
      [ACTIVITY.GUIDELINE_QUIZ]: [],
      [ACTIVITY.PICK_GUIDELINE]: [],
      [ACTIVITY.SCENARIOS]: [],
    },
  );
});

test('when a change takes effect is said only where it is not at once', () => {
  const { PRACTICE_LEVEL, ANSWER_BY, DAILY_AMOUNTS } = STUDY_SETTING;
  const say = (setting, isRunning, isAnswered = false) =>
    whenItAppliesText(ACTIVITY.MEDICINES_QUIZ, setting, { isRunning, isAnswered });
  assert.equal(say(PRACTICE_LEVEL, false), '');
  assert.equal(say(PRACTICE_LEVEL, true), 'Applies from your next session.');
  assert.equal(say(DAILY_AMOUNTS, true), 'Applies from your next session.');
  assert.equal(say(ANSWER_BY, true), '', 'a card not turned over changes at once');
  assert.equal(say(ANSWER_BY, true, true), 'Applies from the next card.');
  const running = { isRunning: true, isAnswered: false };
  assert.match(whenItAppliesText(ACTIVITY.MEDICINE_TEST, PRACTICE_LEVEL, running), /next test/);
  assert.match(whenItAppliesText(ACTIVITY.DRAW_UP, PRACTICE_LEVEL, running), /next round/);
});

for (const [hash, title, studyRows] of [
  ['#quiz', 'Medicines quiz', 4],
  ['#medicine-test', 'Medicine test', 1],
  ['#draw-up', 'Draw up the dose', 1],
  ['#guideline-quiz', null, 0],
  ['#pick-guideline', null, 0],
  ['#scenarios', null, 0],
  ['#scenario-long-lie', null, 0],
  ['#write-scenario', null, 0],
]) {
  test(`${hash}: the cog opens the sheet; Back closes it and stays on the screen`, async () => {
    await open(hash);
    assert.equal($$('.activity-cog').length, 1);
    assert.equal($('.activity-cog').getAttribute('aria-label'), 'Settings for this activity');
    openSheet();
    const titles = [...sheet().querySelectorAll('h2')].map((heading) => heading.textContent);
    assert.deepEqual(titles, ['Settings', 'Appearance', title].filter(Boolean));
    assert.equal(
      sheet().querySelectorAll('.activity-sheet__setting .settings-row').length,
      studyRows,
    );
    assert.equal(sheet().querySelector('.activity-sheet__when'), null, 'nothing is running');
    assert.equal(dom.window.document.activeElement.textContent, 'Settings', 'the focus is in it');
    const ids = $$('[id]').map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length, 'no id is on the page twice');
    dom.window.history.back();
    await sleep(60);
    assert.equal(sheet(), null);
    assert.equal(dom.window.location.hash, hash);
    assert.equal(dom.window.document.activeElement, $('.activity-cog'), 'the focus is on the cog');
  });
}

test('Activities home has the full Settings cog only', () => {
  assert.equal($('.activity-cog'), null);
  assert.ok($('.settings-button'));
});

test('Done, a tap outside and Escape close it; the look changes at once and Settings shows it', async () => {
  await open('#guideline-quiz');
  openSheet();
  changeLook();
  const { dataset } = dom.window.document.documentElement;
  assert.deepEqual([dataset.textSize, dataset.theme, dataset.font], ['large', 'dark', 'easy']);
  assert.equal(sheet().querySelector('[data-value="dark"]').getAttribute('aria-pressed'), 'true');
  await closeSheet();
  assert.equal(sheet(), null);
  openSheet();
  click(sheet());
  await sleep(40);
  assert.equal(sheet(), null, 'a tap on the dimmed part');
  openSheet();
  sheet().dispatchEvent(new dom.window.Event('cancel', { cancelable: true }));
  await sleep(40);
  assert.equal(sheet(), null, 'Escape');
  await open('#settings');
  assert.equal($('[data-value="dark"]').getAttribute('aria-pressed'), 'true');
  assert.equal($('[data-appearance="font"]').value, 'easy');
});

test('a start screen shows the ATP chosen in the sheet', async () => {
  for (const hash of ['#quiz', '#medicine-test', '#draw-up']) {
    await open(hash);
    openSheet();
    chooseLevel('EMT');
    assert.ok(sheet(), 'drawing the screen again leaves the sheet open');
    assert.equal($('#quiz-practice-level').value, 'EMT', hash);
    chooseLevel('Paramedic');
    await closeSheet();
    assert.equal(dom.window.document.activeElement, $('.activity-cog'));
  }
});

/* ---------- During a round ---------- */

// By screen: how to begin and answer something, and whether an ATP has anything to do with it.
const ROUND_SCREENS = {
  'medicine-test': {
    field: 'medicineTest',
    begin() {
      state.medicineTestChoice = ADRENALINE;
      click($('[data-action="test-start"]'));
      click($('[data-action="test-tick"]') || $('[data-action="test-pick"]'));
    },
    hasLevel: true,
  },
  'draw-up': {
    field: 'drawUp',
    begin() {
      click($('[data-action="draw-up-mixed"]'));
      click($('[data-action="draw-up-prepare"]'));
      click($('[data-action="draw-up-syringe"]'));
      for (let mark = 0; mark < 3; mark += 1) click($('[data-action="draw-up-more"]'));
      assert.equal(state.drawUp.marks, 3);
    },
    hasLevel: true,
  },
  'guideline-quiz': {
    field: 'guidelineQuiz',
    begin() {
      click($('[data-action="guideline-quiz-random"]'));
      const move = $('[data-action="guideline-quiz-down"]:not(:disabled)');
      click(move || $('[data-action="guideline-quiz-pick"]'));
    },
  },
  'pick-guideline': {
    field: 'sortQuiz',
    begin() {
      click($('[data-action="sort-start"]'));
      click($('[data-action="sort-place"]'));
    },
  },
};

for (const [hash, { field, begin, hasLevel }] of Object.entries(ROUND_SCREENS)) {
  test(`${hash}: nothing in a round changes, nor is its screen drawn again`, async () => {
    await open(`#${hash}`);
    begin();
    const [round, page] = [asText(state[field]), $('.quiz-screen')];
    const html = page.innerHTML;
    openSheet();
    changeLook();
    if (hasLevel) {
      assert.match($('.activity-sheet__when').textContent, /^Applies from your next/);
      chooseLevel('EMT');
      assert.equal(chosenLevel(), 'EMT', 'saved at once');
    }
    dom.window.history.back();
    await sleep(60);
    assert.equal(sheet(), null);
    assert.equal(asText(state[field]), round);
    assert.equal($('.quiz-screen'), page);
    assert.equal(page.innerHTML, html);
    assert.equal($('.end-question'), null, 'Back only closed the sheet');
  });
}

test('End’s question stays as it was behind the sheet', async () => {
  await open('#draw-up');
  ROUND_SCREENS['draw-up'].begin();
  click($('[data-action="draw-up-end"]:not(.back-link)'));
  assert.ok($('.end-question'));
  openSheet();
  await closeSheet();
  assert.ok($('.end-question'));
  assert.equal(state.drawUp.endAsked, true);
});

/** Answers a Medicine test to its end, however well. */
function finishTest() {
  while (!state.medicineTest.finished) {
    click($('[data-action="test-check"]') || $('[data-action="test-pick"]'));
    click($('[data-action="test-next"]'));
  }
}

test('Medicine test: the finish keeps its level’s title and best; Test again is at the new ATP', async () => {
  await open('#medicine-test');
  ROUND_SCREENS['medicine-test'].begin();
  openSheet();
  chooseLevel('EMT');
  await closeSheet();
  assert.match($('.quiz-left').textContent, /^\s*Adrenaline ·/, 'no level in its title');
  finishTest();
  const result = $('.quiz-finished').textContent;
  assert.match(result, /^Adrenaline: /);
  const saved = JSON.parse(state.entries[`medicine-test-${ADRENALINE}`].n).levels;
  assert.deepEqual(Object.keys(saved), ['Paramedic'], 'its best is the Paramedic one');
  assert.match($('.quiz-totals').textContent, /^Best: .* · new best$/);
  assert.match($('.test-option.quiz-start-button').textContent, /EMT.*\(your ATP\)/);
  openSheet();
  chooseLevel('ICP');
  await closeSheet();
  assert.equal($('.quiz-finished').textContent, result);
  assert.match($('.quiz-totals').textContent, /new best$/);
  click($('[data-action="test-again"]:not([data-level])'));
  assert.equal(state.medicineTest.level, 'ICP');
});

test('Medicine test: a kept test carried on after a change of ATP is at its own level', async () => {
  await open('#medicine-test');
  ROUND_SCREENS['medicine-test'].begin();
  const { questions } = state.medicineTest;
  rounds.putRoundAway('medicine-test');
  state.medicineTest = null;
  quizState.saveQuizSetting('practiceLevel', 'EMT');
  await open('#activities');
  await open('#medicine-test');
  click($('[data-action="round-carry-on"]'));
  assert.equal(asText(state.medicineTest.questions), asText(questions));
  assert.match($('.quiz-left').textContent, /^\s*Adrenaline ·/);
  finishTest();
  const saved = JSON.parse(state.entries[`medicine-test-${ADRENALINE}`].n).levels;
  assert.equal(saved.EMT, undefined);
});

test('Draw up: the finish keeps its best; no Another round when the new ATP has none of its doses', async () => {
  const { startDrawUp, drawUpMedicines, checkDrawUp, nextDrawUp } =
    await import('../src/drawUpState.js');
  quizState.saveQuizSetting('practiceLevel', 'EMT');
  const emt = drawUpMedicines().map(({ id }) => id);
  quizState.saveQuizSetting('practiceLevel', 'ICP');
  const { id } = drawUpMedicines().find((medicine) => !emt.includes(medicine.id));
  startDrawUp(id);
  while (!state.drawUp.finished) {
    Object.assign(state.drawUp, { picked: 0, isPrepared: true, marks: 1 });
    checkDrawUp();
    nextDrawUp();
  }
  await open('#draw-up');
  const best = $('.quiz-totals').textContent;
  assert.match(best, /new best$/);
  assert.ok($('[data-action="draw-up-again"]'));
  openSheet();
  chooseLevel('EMT');
  assert.equal($('.quiz-totals').textContent, best);
  assert.equal($('[data-action="draw-up-again"]'), null);
  await closeSheet();
});

/* ---------- Medicines quiz ---------- */

test('Medicines quiz: a session keeps its cards and level, and a change of ATP starts with the next', async () => {
  await open('#quiz');
  quizState.saveQuizSetting('practiceLevel', 'ICP');
  click($('[data-action="quiz-start"]'));
  const card = quizState.currentCard();
  const { size, masteryAtStart } = state.quiz;
  openSheet();
  assert.equal(sheet().querySelectorAll('.activity-sheet__when').length, 2, 'ATP and amounts');
  chooseLevel('EMT');
  choose('[data-quiz-setting="newMedicinesPerDay"]', '5');
  changeLook();
  await closeSheet();
  assert.deepEqual(quizState.currentCard(), card, 'the card as that level sees it');
  assert.equal(state.quiz.size, size);
  while (state.quiz.queue.length) {
    click($('[data-action="quiz-sure"]'));
    click($('[data-action="quiz-rate"]:not([data-rating="again"])'));
  }
  assert.ok($('.quiz-finish'));
  const { newlyMastered } = quizState.finishedSession();
  assert.equal(newlyMastered, 0, 'mastery is compared at one level');
  assert.ok(masteryAtStart.length > quizState.currentMastery().length);
  click($('[data-action="quiz-finish-done"]'));
  assert.equal($('#quiz-practice-level').value, 'EMT');
});

test('Medicines quiz: Answer by changes an unanswered card, but never one already turned over', async () => {
  await open('#quiz');
  click($('[data-action="quiz-start"]'));
  assert.ok($('[data-push]'));
  openSheet();
  click(sheet().querySelector('[data-answer-by="tapping"]'));
  assert.ok($('#app .sure-button'), 'the same card, answered by tapping');
  assert.equal($('[data-push]'), null);
  await closeSheet();
  click($('#app .sure-button'));
  const ratings = $('.rating-buttons').outerHTML;
  openSheet();
  assert.ok(sheet().textContent.includes('Applies from the next card.'));
  click(sheet().querySelector('[data-answer-by="moving"]'));
  await closeSheet();
  assert.equal($('.rating-buttons').outerHTML, ratings, 'the ratings it was turned over with');
  click($('[data-action="quiz-rate"]'));
  assert.ok($('[data-push]'), 'the next card is by moving');
});

/* ---------- Verbal scenarios ---------- */

test('Verbal scenario: a revealed part, the ratings and typing in the Finish form are kept', async () => {
  await open('#scenario-long-lie');
  const fold = $('.scenario-screen details');
  fold.open = true;
  openSheet();
  changeLook();
  await closeSheet();
  assert.equal($('.scenario-screen details'), fold);
  assert.ok(fold.open);
  click($('[data-action="scenario-finish"]'));
  const box = $('.scenario-debrief textarea');
  box.value = 'Went well';
  const rating = $('.scenario-debrief input[type="radio"]');
  rating.checked = true;
  openSheet();
  changeLook();
  dom.window.history.back();
  await sleep(60);
  assert.equal($('.scenario-debrief textarea'), box, 'not drawn again');
  assert.equal(box.value, 'Went well');
  assert.ok(rating.checked);
  assert.equal(dom.window.location.hash, '#scenario-long-lie');
});

test('Write your own: what is typed is kept', async () => {
  await open('#write-scenario');
  const box = $('.scenario-screen textarea, .scenario-screen input[type="text"]');
  box.value = 'A fall';
  openSheet();
  changeLook();
  await closeSheet();
  assert.ok(box.isConnected);
  assert.equal(box.value, 'A fall');
});
