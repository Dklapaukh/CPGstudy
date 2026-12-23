/*
 * The guideline's line after an answer (guidelineLine.js, DD-N): every question a guideline quiz
 * or Medicine test can ask is found on its page, in the right place, and the page as it is drawn
 * has the same points as the content.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { guidelineData } from '../content/guidelines.js';
import { relatedLinks } from '../content/related.js';
import { cardEdits } from '../content/card-edits.js';
import { flattenGuidelines } from '../src/logic.js';
import { placesOfLines, pageTexts, guidelineOfPage } from '../src/guidelineLine.js';
import { quizGuidelines } from '../src/guidelineQuizRounds.js';
import { guidelineQuestions, playContext, questionStep } from '../src/guidelineQuizPlay.js';
import { buildQuizCards, tableNames } from '../src/quizCards.js';
import { buildMedicineTest, answeredPage, TEST_KIND } from '../src/medicineTest.js';
import { withEdit, seededRandom } from '../src/questionEdits.js';
import { bodyHtml } from '../src/views/templates.js';
import { QUIZ_SECTION_NAME } from '../src/constants.js';

const guidelines = flattenGuidelines(guidelineData);

test('a line is found after its anchors, spacing and subscripts aside', () => {
  const points = [
    'Adrenaline',
    '1 litre for an adult.',
    'Sepsis:',
    '1 litre for an adult.',
    'SpO2.',
  ];
  const placeOf = (anchors, ...lines) => placesOfLines(points, { anchors, lines });
  assert.deepEqual(placeOf([], '1 litre for an adult.'), [1]);
  assert.deepEqual(placeOf(['Sepsis:'], '1 litre for an adult.', 'SpO ₂ .'), [3, 4]);
  assert.deepEqual(placeOf(['Sepsis:'], 'Adrenaline'), [0], 'looked for from the top');
  assert.deepEqual(placeOf(['Nowhere'], 'Not on the page'), [-1]);
});

test('a line that lost its sentence about children is still found', () => {
  const points = ['8 mg IV for an adult. See the tables for a child. Repeat once.'];
  const lines = ['8 mg IV for an adult. Repeat once.'];
  assert.deepEqual(placesOfLines(points, { anchors: [], lines }), [0]);
});

test('no guideline is given when the line is not on the page', () => {
  const page = { numbers: ['12.12'], anchors: [], lines: ['An editor’s own words'] };
  assert.equal(guidelineOfPage(page, guidelines), null);
  assert.equal(guidelineOfPage(undefined, guidelines), null);
});

test('every guideline quiz question with choices has its line on its page', () => {
  const quizzed = quizGuidelines(guidelineData.sections);
  const context = playContext(guidelineData.sections, relatedLinks, quizzed);
  let asked = 0;
  for (const each of quizzed) {
    for (const question of guidelineQuestions(each, context)) {
      const edited = withEdit(question, cardEdits[question.id]);
      const step = edited && questionStep(edited, each, context, seededRandom(question.id));
      if (!step || step.kind !== 'choice') continue;
      asked += 1;
      const found = guidelineOfPage(step.page, guidelines);
      assert.equal(found && found.n, each.number, question.id);
    }
  }
  assert.ok(asked > 500, `${asked} questions`);
});

test('every Medicine test question has its lines on a page', () => {
  const allCards = buildQuizCards(guidelineData.sections, QUIZ_SECTION_NAME);
  const ids = [...new Set(allCards.map((card) => card.medicineId))];
  const titleOf = (id) => guidelines.find((guideline) => guideline.id === id).t;
  const namesById = Object.fromEntries(ids.map((id) => [id, tableNames(titleOf(id))]));
  for (const id of ids) {
    const testCards = allCards.filter((card) => card.medicineId === id);
    const cards = { testCards, allCards, medicineName: titleOf(id), namesById };
    for (const seed of ['one', 'two', 'three']) {
      for (const question of buildMedicineTest(cards, seededRandom(id + seed))) {
        const found = guidelineOfPage(question.page, guidelines);
        const name = `${id} ${question.prompt}`;
        assert.ok(found, name);
        const places = placesOfLines(pageTexts(found.b), question.page);
        assert.ok(!places.includes(-1), name);
      }
    }
  }
});

test('a tick question leads with a right point that was missed', () => {
  const page = { numbers: ['1.1'], anchors: [], lines: ['a', 'b', 'c'] };
  const question = { kind: TEST_KIND.TICK, rightIndexes: [0, 2, 4], page };
  assert.deepEqual(answeredPage(question, [0, 4]).lines, ['b', 'a', 'c']);
  assert.deepEqual(answeredPage(question, [0, 2, 4]).lines, ['a', 'b', 'c'], 'all right');
  assert.deepEqual(answeredPage({ kind: TEST_KIND.CHOICE, page }, []).lines, page.lines);
});

test('the drawn page has the same points as the content, in the same order', () => {
  const { document } = new JSDOM('').window;
  const plain = (text) => text.normalize('NFKC').replace(/\s+/g, '').replace(/[›»]/g, '');
  for (const guideline of guidelines) {
    document.body.innerHTML = bodyHtml(guideline.b, '');
    const points = [...document.querySelectorAll('.heading-bar, .bullet-row, .key-row, p, th, td')];
    assert.deepEqual(
      points.map((point) => plain(point.textContent)),
      pageTexts(guideline.b).map(plain),
      guideline.t,
    );
  }
});
