/*
 * A round keeps the ATP it began with (SR-J), and an activity's settings are on its start screen, with
 * no cog in any activity (SR-K, docs/list-and-settings.md).
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY } from '../src/constants.js';

const ALEX = { email: 'alex@x.test', password: 'kauri-fern', userId: 'alex', name: 'Alex' };
const database = fakeAccountDatabase([ALEX]);
const ADRENALINE = 'cpg-14-3';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let dom;
let $;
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

const chooseLevel = (level) => quizState.saveQuizSetting('practiceLevel', level);
/** A round as text to compare, its Sets as lists. */
const asText = (round) =>
  JSON.stringify(round, (key, value) => (value instanceof Set ? [...value] : value));

for (const [hash, settings] of [
  ['#quiz', ['#quiz-practice-level', '.quiz-settings [data-answer-by]', '#settings-reviews']],
  ['#medicine-test', ['#quiz-practice-level']],
  ['#draw-up', ['#quiz-practice-level']],
  ['#guideline-quiz', []],
  ['#pick-guideline', []],
  ['#scenarios', []],
  ['#scenario-long-lie', []],
  ['#write-scenario', []],
]) {
  test(`${hash}: no cog; the settings it uses are on it (SR-K)`, async () => {
    await open(hash);
    assert.ok($('.activity-bar .back-link'));
    assert.equal($('.activity-bar').children.length, 1, 'only the way back');
    settings.forEach((selector) => assert.ok($(selector), selector));
  });
}

/** Starts a Medicine test and answers something. */
function beginTest() {
  state.medicineTestChoice = ADRENALINE;
  click($('[data-action="test-start"]'));
  assert.equal($('.activity-bar').children.length, 1, 'no cog in a round either');
  click($('[data-action="test-tick"]') || $('[data-action="test-pick"]'));
}

/** Answers a Medicine test to its end, however well. */
function finishTest() {
  while (!state.medicineTest.finished) {
    click($('[data-action="test-check"]') || $('[data-action="test-pick"]'));
    click($('[data-action="test-next"]'));
  }
}

test('Medicine test: the finish keeps its level’s title and best; Go again is at the new ATP', async () => {
  await open('#medicine-test');
  beginTest();
  chooseLevel('EMT');
  assert.match($('.quiz-left').textContent, /^\s*Adrenaline ·/, 'no level in its title');
  finishTest();
  assert.match($('.quiz-finished').textContent, /^Adrenaline: /);
  const saved = JSON.parse(state.entries[`medicine-test-${ADRENALINE}`].n).levels;
  assert.deepEqual(Object.keys(saved), ['Paramedic'], 'its best is the Paramedic one');
  assert.match($('.quiz-totals').textContent, /^Best: .* · new best$/);
  assert.match($('.test-option.quiz-start-button').textContent, /EMT.*\(your ATP\)/);
  click($('.test-option.quiz-start-button'));
  assert.equal(state.medicineTest.level, 'EMT');
});

test('Medicine test: a kept test carried on after a change of ATP is at its own level', async () => {
  await open('#medicine-test');
  beginTest();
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

test('Draw up: the finish keeps its best; no Go again when the new ATP has none of its doses', async () => {
  const { startDrawUp, drawUpMedicines, checkDrawUp, nextDrawUp } =
    await import('../src/drawUpState.js');
  quizState.saveQuizSetting('practiceLevel', 'EMT');
  const emt = drawUpMedicines().map(({ id }) => id);
  quizState.saveQuizSetting('practiceLevel', 'ICP');
  const { id } = drawUpMedicines().find((medicine) => !emt.includes(medicine.id));
  startDrawUp(id);
  while (!state.drawUp.finished) {
    const parts = [{ size: 1, volume: 1, contents: {}, left: 0 }];
    const made = { volume: 1, contents: {}, opened: {}, vessels: {}, parts };
    Object.assign(state.drawUp, { picked: 0, isPrepared: true, marks: 1 });
    Object.assign(state.drawUp.bench, { size: 1, stage: 'give', made });
    checkDrawUp();
    nextDrawUp();
  }
  await open('#draw-up');
  const best = $('.quiz-totals').textContent;
  assert.match(best, /new best$/);
  assert.ok($('[data-action="draw-up-again"]'));
  chooseLevel('EMT');
  await open('#activities');
  await open('#draw-up');
  assert.equal($('.quiz-totals').textContent, best);
  assert.equal($('[data-action="draw-up-again"]'), null);
});

/* ---------- Medicines quiz ---------- */

test('Medicines quiz: a session keeps its cards and level, and a change of ATP starts with the next', async () => {
  await open('#quiz');
  quizState.saveQuizSetting('practiceLevel', 'ICP');
  click($('[data-action="quiz-start"]'));
  const card = quizState.currentCard();
  const { size, masteryAtStart } = state.quiz;
  chooseLevel('EMT');
  quizState.saveQuizSetting('newMedicinesPerDay', 5);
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
