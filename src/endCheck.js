/*
 * Ending a round asks first once it holds an answer that would be lost (plan section 14 item 7,
 * NV-M). The question is kept on the round itself as `endAsked`, so a new round never starts
 * with it showing. The Medicines quiz never asks: each rating is saved as it is given.
 * Pure functions on the round objects of state.js. Depends on drawUpBench.js.
 */
import { isBenchStarted } from './drawUpBench.js';

/** True when a card of a guideline quiz's ordering round has been moved from where it started. */
const hasMovedCards = ({ placed = [], discarded = [] }) =>
  discarded.length > 0 || placed.some((card, position) => card !== position);

/** True when a guideline quiz play has a moved card, a tick or an answer and is not finished. */
export const guidelineQuizHasAnswers = (quiz) =>
  Boolean(
    quiz &&
    !quiz.finished &&
    (quiz.index > 0 ||
      quiz.marked ||
      quiz.checked ||
      quiz.picked !== null ||
      quiz.ticked?.length > 0 ||
      hasMovedCards(quiz)),
  );

/** True when a Medicine test has a ticked point or a checked question and is not finished. */
export const medicineTestHasAnswers = (test) =>
  Boolean(test && !test.finished && (test.index > 0 || test.checked || test.ticked?.length > 0));

/**
 * True when a "Draw up the dose" round has an answer (an ampoule opened, a preparation or a dose) and
 * is not finished.
 */
export const drawUpHasAnswers = (round) =>
  Boolean(
    round &&
    !round.finished &&
    (round.index > 0 || round.picked !== null || round.checked || isBenchStarted(round.bench)),
  );

/** True when a "Pick the guideline" round has a placed piece and has not been checked. */
export const sortQuizHasAnswers = (quiz) =>
  Boolean(quiz && !quiz.checked && quiz.placed.some((side) => side !== null));

/**
 * End was pressed. When `round` has answers (`hasAnswers(round)`) and has not asked yet, marks
 * it as asking and returns false; otherwise calls `end()` and returns true.
 */
export function askOrEnd(round, hasAnswers, end) {
  if (hasAnswers(round) && !round.endAsked) {
    round.endAsked = true;
    return false;
  }
  end();
  return true;
}

/** Drops an open End question from each round given (nulls are skipped). */
export function dropEndQuestions(rounds) {
  rounds.forEach((round) => {
    if (round) round.endAsked = false;
  });
}
