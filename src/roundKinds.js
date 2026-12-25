/*
 * The four rounds that can be kept and carried on (feature 42): where each lives in the state, its
 * screen, what counts as something to keep, and how it is named. Pure functions on the round
 * objects of state.js. Depends on endCheck.js and constants.js.
 */
import {
  guidelineQuizHasAnswers,
  medicineTestHasAnswers,
  sortQuizHasAnswers,
  drawUpHasAnswers,
} from './endCheck.js';
import {
  GUIDELINE_QUIZ_HASH,
  SORT_QUIZ_HASH,
  MEDICINE_TEST_HASH,
  DRAW_UP_HASH,
} from './constants.js';

/** Where a "Draw up the dose" round is: a first try, or one that came back at the end. */
export const drawUpPlaceText = ({ index, total, questions }) =>
  index >= total
    ? `one you missed, ${index + 1 - total} of ${questions.length - total}`
    : `dose ${index + 1} of ${total}`;

/** Where a "Pick the guideline" round is: the next piece, or the last once all are placed. */
function piecePlaceText({ placed, items }) {
  const count = placed.filter((side) => side !== null).length;
  return `piece ${Math.min(count + 1, items.length)} of ${items.length}`;
}

/**
 * By name (as the layers of events.js): the round's `field` in the state; `returnField`, where the
 * guideline that opened it is; its screen's `hash`; its `noun`; hasAnswers(round); placeText(round)
 * ("question 6 of 14"); and titleOf(round), what it is on.
 */
export const ROUND_KINDS = {
  'guideline-quiz': {
    field: 'guidelineQuiz',
    returnField: 'guidelineQuizReturn',
    hash: GUIDELINE_QUIZ_HASH,
    noun: 'quiz',
    hasAnswers: guidelineQuizHasAnswers,
    placeText: (quiz) => `step ${quiz.index + 1} of ${quiz.steps.length}`,
    titleOf: (quiz) => quiz.title,
  },
  'medicine-test': {
    field: 'medicineTest',
    returnField: 'medicineTestReturn',
    hash: MEDICINE_TEST_HASH,
    noun: 'test',
    hasAnswers: medicineTestHasAnswers,
    placeText: (test) => `question ${test.index + 1} of ${test.questions.length}`,
    titleOf: (test) => test.name,
  },
  'sort-quiz': {
    field: 'sortQuiz',
    hash: SORT_QUIZ_HASH,
    noun: 'round',
    hasAnswers: sortQuizHasAnswers,
    placeText: piecePlaceText,
    titleOf: () => 'Pick the guideline',
  },
  'draw-up': {
    field: 'drawUp',
    hash: DRAW_UP_HASH,
    noun: 'round',
    hasAnswers: drawUpHasAnswers,
    placeText: drawUpPlaceText,
    titleOf: (round) => round.title,
  },
};
