/*
 * Medicine test (medicineTest.js): question styles by topic, wrong answers and marking, on the
 * real quiz cards (counts and shapes only, no guideline text in the output).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guidelineData } from '../content/guidelines.js';
import { flattenGuidelines } from '../src/logic.js';
import { buildQuizCards, tableNames } from '../src/quizCards.js';
import {
  buildMedicineTest,
  isRightAnswer,
  TEST_KIND,
  bestScoreKey,
  parseBestScores,
  withTestScore,
} from '../src/medicineTest.js';
import { namesMedicine } from '../src/quizDoses.js';
import { QUIZ_SECTION_NAME } from '../src/constants.js';

const allCards = buildQuizCards(guidelineData.sections, QUIZ_SECTION_NAME);
const guidelines = flattenGuidelines(guidelineData);
const medicineIds = [...new Set(allCards.map((card) => card.medicineId))];
const titleOf = (id) => guidelines.find((guideline) => guideline.id === id).t;
const namesById = Object.fromEntries(medicineIds.map((id) => [id, tableNames(titleOf(id))]));
const allNames = Object.values(namesById).flat();

/** The test of one medicine, by the start of its title. */
function testOf(titleStart, random = Math.random) {
  const id = medicineIds.find((each) => titleOf(each).startsWith(titleStart));
  const testCards = allCards.filter((card) => card.medicineId === id);
  return buildMedicineTest({ testCards, allCards, medicineName: titleOf(id), namesById }, random);
}

test('Adrenaline: indications are tick-all, doses are one of four values', () => {
  const questions = testOf('Adrenaline');
  const indications = questions.find((question) => question.prompt.startsWith('Indications'));
  assert.equal(indications.kind, TEST_KIND.TICK);
  assert.equal(indications.options.length, 5);
  assert.ok(indications.rightIndexes.length >= 1 && indications.rightIndexes.length <= 3);
  const doses = questions.filter((question) => /Dose: which is right\?$/.test(question.prompt));
  assert.ok(doses.length >= 10, `${doses.length} dose questions`);
  for (const dose of doses) {
    assert.equal(dose.kind, TEST_KIND.CHOICE);
    assert.equal(dose.options.length, 4);
    assert.equal(new Set(dose.options).size, 4, 'four different values');
    assert.ok(dose.options.includes(dose.answer));
    assert.ok(!dose.prompt.startsWith('Adrenaline'), 'the medicine is named once, at the top');
  }
});

test('every medicine gets a test; options are short and wrong ones name no medicine', () => {
  for (const id of medicineIds) {
    const testCards = allCards.filter((card) => card.medicineId === id);
    const questions = buildMedicineTest(
      { testCards, allCards, medicineName: titleOf(id), namesById },
      Math.random,
    );
    assert.ok(questions.length > 0, titleOf(id));
    for (const question of questions) {
      // A point kept whole with its conditions (one per line) may be up to 300 characters.
      const limit = (option) => (option.includes('\n') ? 300 : 140);
      assert.ok(question.options.every((option) => option.length <= limit(option)));
      const wrong =
        question.kind === TEST_KIND.TICK
          ? question.options.filter((_, index) => !question.rightIndexes.includes(index))
          : question.options.filter((option) => option !== question.answer);
      if (question.before === undefined) {
        assert.ok(wrong.every((option) => !namesMedicine(option, allNames)));
      }
    }
  }
});

// A point cut off from the lines under it ends in "and", "or" or a colon (6 Dec 2026: an
// Adenosine indication ended "150/minute, and"). No complete point in the cards ends that way.
const CUT_OFF_ENDING = /(:|\band|\bor)\s*$/i;

test('no tick option is a point cut off from the conditions under it', () => {
  for (let run = 0; run < 20; run += 1) {
    for (const id of medicineIds) {
      const testCards = allCards.filter((card) => card.medicineId === id);
      const questions = buildMedicineTest(
        { testCards, allCards, medicineName: titleOf(id), namesById },
        Math.random,
      );
      for (const question of questions.filter((each) => each.kind === TEST_KIND.TICK)) {
        const cut = question.options.filter((option) => CUT_OFF_ENDING.test(option));
        assert.deepEqual(cut, [], `${titleOf(id)}: ${question.prompt}`);
      }
    }
  }
});

test('a point with conditions under it is asked whole: Adenosine SVT with its two conditions', () => {
  for (let run = 0; run < 20; run += 1) {
    const indications = testOf('Adenosine').find((each) => each.prompt.startsWith('Indications'));
    const svt = indications.options.find((option) => option.includes('150/minute'));
    if (!svt) continue;
    assert.match(svt, /150\/minute, and\nThe patient is not severely compromised, and\n/);
    assert.match(svt, /two Valsalva manoeuvres\.$/);
    return;
  }
  assert.fail('the SVT point was never offered in 20 tests');
});

test('mechanism answers do not give the medicine away by name', () => {
  const mechanism = testOf('Adrenaline').find((question) => question.prompt.startsWith('Mech'));
  assert.ok(mechanism);
  assert.ok(mechanism.options.every((option) => !namesMedicine(option, allNames)));
});

test('isRightAnswer needs exactly the right points ticked, or the right choice', () => {
  const tick = { kind: TEST_KIND.TICK, options: ['a', 'b', 'c'], rightIndexes: [0, 2] };
  assert.equal(isRightAnswer(tick, [2, 0]), true);
  assert.equal(isRightAnswer(tick, [0]), false);
  assert.equal(isRightAnswer(tick, [0, 1, 2]), false);
  const choice = { kind: TEST_KIND.CHOICE, options: ['1 mg', '10 mg'], answer: '1 mg' };
  assert.equal(isRightAnswer(choice, 0), true);
  assert.equal(isRightAnswer(choice, 1), false);
});

test('best scores are kept per practice level and only replaced by a score as good or better', () => {
  assert.deepEqual(parseBestScores('not json'), {});
  assert.deepEqual(parseBestScores('{"levels":{"EMT":{"best":"x"}}}'), {}, 'not a number');
  const first = withTestScore({}, bestScoreKey(''), 60, 1);
  assert.deepEqual(first, { scores: { all: { best: 60, at: 1 } }, isBest: true });
  const lower = withTestScore(first.scores, 'all', 50, 2);
  assert.equal(lower.isBest, false);
  assert.equal(lower.scores.all.best, 60);
  const otherLevel = withTestScore(first.scores, bestScoreKey('EMT'), 40, 3);
  assert.deepEqual(Object.keys(otherLevel.scores).sort(), ['EMT', 'all']);
  const saved = JSON.stringify({ levels: otherLevel.scores });
  assert.deepEqual(parseBestScores(saved), otherLevel.scores);
});
