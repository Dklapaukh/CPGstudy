// Tests that a retired medicine (content/retired-medicines.js) is in no activity and is not
// offered by the Skill tracker, while its guideline page stays (Z27).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retiredMedicineIds } from '../content/retired-medicines.js';
import { guidelineOfDayIds } from '../content/guideline-of-day.js';
import { preparations, drawUpDoses } from '../content/dose-volumes.js';
import { sections, guidelineById } from '../src/guidelines.js';
import { buildQuizCards, tableNames } from '../src/quizCards.js';
import { namesMedicine } from '../src/quizDoses.js';
import { quizGuidelines } from '../src/guidelineQuizRounds.js';
import { drugChoices } from '../src/skillsLogState.js';
import { practiceLevels } from '../src/quizState.js';
import { ALL_PRACTICE_LEVELS, QUIZ_SECTION_NAME } from '../src/constants.js';

const retiredNames = retiredMedicineIds.flatMap((id) => tableNames(guidelineById(id).t));
const namesRetired = (item) => namesMedicine(JSON.stringify(item), retiredNames);

test('no quiz card is about a retired medicine or names one', () => {
  const cards = buildQuizCards(sections, QUIZ_SECTION_NAME);
  assert.deepEqual(cards.filter(namesRetired), []);
  assert.ok(
    cards.some((card) => card.id === 'cpg-14-40|indications'),
    'Rocuronium keeps its own',
  );
});

test('Draw up the dose, Guideline of the day and the Guideline quiz leave it out', () => {
  assert.deepEqual([...drawUpDoses, ...Object.values(preparations)].filter(namesRetired), []);
  assert.deepEqual(
    guidelineOfDayIds.filter((id) => retiredMedicineIds.includes(id)),
    [],
  );
  assert.deepEqual(
    quizGuidelines(sections).flatMap(({ rounds }) => rounds.filter(namesRetired)),
    [],
  );
});

test('the Skill tracker offers it at no practice level', () => {
  for (const level of [...practiceLevels(), ALL_PRACTICE_LEVELS]) {
    const drugs = drugChoices(level);
    assert.ok(drugs.length > 0, level);
    assert.deepEqual(drugs.filter(namesRetired), [], level);
  }
});
