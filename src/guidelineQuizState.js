/*
 * Guideline quiz (feature 9): the session in memory and the saved best scores. A play is built
 * by guidelineQuizPlay.js when it starts; state.guidelineQuiz holds where the student is in it.
 * The best and the most recent score of each guideline are saved (Decision Z16, Option 1, plus
 * the latest score, 15 Nov 2026) as one extra entry (GUIDELINE_QUIZ_ENTRY_PREFIX + guideline id,
 * note = JSON { best, at, last, lastAt }), so it is saved, uploaded and merged by the same code
 * as the guidelines and needs no backend change.
 * Depends on state.js, entryStore.js, guidelineOfDayState.js, guidelines.js, logic.js, content/related.js,
 * content/card-edits.js, tickAll.js and the three guidelineQuiz files.
 */
import { state } from './state.js';
import { saveEntry } from './entryStore.js';
import { recordQuizFinished } from './streakState.js';
import { recordGuidelineOfDayDone } from './guidelineOfDayState.js';
import { sections } from './guidelines.js';
import { relatedLinks } from '../content/related.js';
import { cardEdits } from '../content/card-edits.js';
import { quizGuidelines, markRound } from './guidelineQuizRounds.js';
import { buildPlay, playTotal, playContext } from './guidelineQuizPlay.js';
import { withTickToggled, isExactlyRight } from './tickAll.js';
import { GUIDELINE_QUIZ_ENTRY_PREFIX } from './constants.js';

const PERCENT = 100;
let cachedQuizzed = null;
let cachedContext = null;

/** Every guideline the quiz covers, with its rounds, built the first time it is needed. */
export function quizzedGuidelines() {
  if (!cachedQuizzed) cachedQuizzed = quizGuidelines(sections);
  return cachedQuizzed;
}

/** What every play needs from the whole content, built the first time it is needed. Shares
 * the quizzed list above rather than building it twice. */
function context() {
  if (!cachedContext) cachedContext = playContext(sections, relatedLinks, quizzedGuidelines());
  return cachedContext;
}

/* ---------- Saved scores ---------- */

const entryId = (guidelineId) => GUIDELINE_QUIZ_ENTRY_PREFIX + guidelineId;

/**
 * The saved scores of a guideline: { best, at, last, lastAt } (percents and milliseconds), or
 * null if it has not been played. Notes saved before 15 Nov 2026 hold only the best score, so
 * their best stands in for the most recent until the guideline is played again.
 */
function savedScores(guidelineId) {
  const entry = state.entries[entryId(guidelineId)];
  if (!entry || !entry.n) return null;
  try {
    const saved = JSON.parse(entry.n);
    if (!Number.isFinite(saved.best)) return null;
    const hasLast = Number.isFinite(saved.last);
    return {
      best: saved.best,
      at: saved.at,
      last: hasLast ? saved.last : saved.best,
      lastAt: hasLast ? saved.lastAt : saved.at,
    };
  } catch {
    return null; // a note edited by hand in the database: treated as no score, replaced next time
  }
}

/** The best score of a guideline: { best (percent), at (milliseconds) }, or null. */
export function bestScore(guidelineId) {
  const saved = savedScores(guidelineId);
  return saved && { best: saved.best, at: saved.at };
}

/** The most recent score of a guideline: { last (percent), lastAt (milliseconds) }, or null. */
export function lastScore(guidelineId) {
  const saved = savedScores(guidelineId);
  return saved && { last: saved.last, lastAt: saved.lastAt };
}

/** Saves a finished play as the most recent score, and as the best if it beats (or equals) it. */
function saveScore(guidelineId, percent) {
  const now = Date.now();
  const saved = savedScores(guidelineId);
  const isBest = !saved || percent >= saved.best;
  const id = entryId(guidelineId);
  saveEntry(
    id,
    JSON.stringify({
      best: isBest ? percent : saved.best,
      at: isBest ? now : saved.at,
      last: percent,
      lastAt: now,
    }),
  );
}

/* ---------- The session ---------- */

/** The step being shown, or null when no play is running. */
export function currentStep() {
  const quiz = state.guidelineQuiz;
  return quiz && !quiz.finished ? quiz.steps[quiz.index] : null;
}

/** Starts a play of one guideline. `random` is Math.random except in tests. */
export function startGuidelineQuiz(guidelineId, random = Math.random) {
  const quizzed = quizzedGuidelines().find((candidate) => candidate.id === guidelineId);
  if (!quizzed) return;
  const steps = buildPlay(quizzed, context(), random, cardEdits);
  state.guidelineQuiz = {
    guidelineId,
    title: quizzed.title,
    steps,
    total: playTotal(steps),
    index: 0,
    score: 0,
    finished: false,
    ...freshStep(steps[0]),
  };
}

/**
 * The parts of the session that start again for every step. An ordering round starts with every
 * card in "Your order", in the shuffled order of step.cards.
 */
const freshStep = (step) => ({
  placed: step && step.kind === 'order' ? step.cards.map((_, index) => index) : [],
  discarded: [],
  marked: null,
  picked: null,
  ticked: [],
  checked: false,
});

/** True while the current ordering round can still be changed. */
const canMove = () => {
  const step = currentStep();
  return Boolean(step && step.kind === 'order' && !state.guidelineQuiz.marked);
};

// The two lists a card can be in: "Your order" and "Not in this guideline".
export const CARD_LIST = { PLACED: 'placed', DISCARDED: 'discarded' };

/**
 * Moves a card to `position` in a list (CARD_LIST), taking it out of wherever it was. Used by
 * dragging, the arrows and the "Not in this guideline" / "Put back" buttons. A position past the
 * end puts it last.
 */
export function moveCardTo(cardIndex, listName, position) {
  if (!canMove() || !Object.values(CARD_LIST).includes(listName)) return;
  const quiz = state.guidelineQuiz;
  if (!quiz.placed.includes(cardIndex) && !quiz.discarded.includes(cardIndex)) return;
  quiz.placed = quiz.placed.filter((index) => index !== cardIndex);
  quiz.discarded = quiz.discarded.filter((index) => index !== cardIndex);
  const list = quiz[listName];
  list.splice(Math.max(0, Math.min(position, list.length)), 0, cardIndex);
}

/** Moves a card one place up (-1) or down (+1) in its list; nothing at either end. */
export function moveCardBy(cardIndex, step) {
  const quiz = state.guidelineQuiz;
  if (!quiz) return;
  const listName = quiz.placed.includes(cardIndex) ? CARD_LIST.PLACED : CARD_LIST.DISCARDED;
  const position = quiz[listName].indexOf(cardIndex) + step;
  if (position < 0 || position >= quiz[listName].length) return;
  moveCardTo(cardIndex, listName, position);
}

/** Puts a card at the end of "Not in this guideline". */
export const discardCard = (cardIndex) =>
  moveCardTo(cardIndex, CARD_LIST.DISCARDED, Number.MAX_SAFE_INTEGER);

/** Puts a card from "Not in this guideline" back at the end of "Your order". */
export const returnCard = (cardIndex) =>
  moveCardTo(cardIndex, CARD_LIST.PLACED, Number.MAX_SAFE_INTEGER);

/** Marks the current round (every card is always in one of the two lists). */
export function checkRound() {
  if (!canMove()) return;
  const quiz = state.guidelineQuiz;
  const step = currentStep();
  quiz.marked = markRound(
    step.cards,
    step.real.map((card) => card.text),
    quiz.placed,
    quiz.discarded,
  );
  quiz.score += quiz.marked.score;
}

/** Answers the current choice question (once). */
export function pickChoice(choiceIndex) {
  const step = currentStep();
  const quiz = state.guidelineQuiz;
  if (!step || step.kind !== 'choice' || quiz.picked !== null) return;
  quiz.picked = choiceIndex;
  if (step.choices[choiceIndex] === step.answer) quiz.score += 1;
}

/** Ticks or unticks one situation of a tick question before it is checked. */
export function tickChoice(choiceIndex) {
  const step = currentStep();
  const quiz = state.guidelineQuiz;
  if (!step || step.kind !== 'tick' || quiz.checked) return;
  quiz.ticked = withTickToggled(quiz.ticked, choiceIndex);
}

/** Checks a tick question: one mark for exactly the right ticks. */
function checkTicks() {
  const quiz = state.guidelineQuiz;
  if (quiz.checked) return;
  quiz.checked = true;
  if (isExactlyRight(quiz.ticked, currentStep().rightIndexes)) quiz.score += 1;
}

/** The Check button: marks an ordering round or a tick question. */
export function checkStep() {
  if (currentStep()?.kind === 'tick') checkTicks();
  else checkRound();
}

/** True once the step being shown is answered: a round or ticks checked, or a choice picked. */
export const isStepAnswered = (quiz) =>
  Boolean(quiz.marked || quiz.checked || quiz.picked !== null);

/** The score as a whole percent. */
export const percentOf = (score, total) => (total ? Math.round((score / total) * PERCENT) : 0);

/** Moves to the next step; after the last one, saves the score (see saveScore). */
export function nextStep() {
  const quiz = state.guidelineQuiz;
  if (!quiz || quiz.finished) return;
  if (!isStepAnswered(quiz)) return;
  quiz.index += 1;
  Object.assign(quiz, freshStep(quiz.steps[quiz.index]));
  if (quiz.index >= quiz.steps.length) {
    quiz.finished = true;
    const percent = percentOf(quiz.score, quiz.total);
    saveScore(quiz.guidelineId, percent);
    recordQuizFinished();
    recordGuidelineOfDayDone(quiz.guidelineId, percent);
  }
}

/** Leaves the play without saving a score. */
export function endGuidelineQuiz() {
  state.guidelineQuiz = null;
}
