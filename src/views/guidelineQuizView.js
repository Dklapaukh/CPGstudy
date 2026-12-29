/*
 * The Guideline quiz screen (address #guideline-quiz) and its button on the list screen.
 * Drawn from the state: the guideline picker when no play is running, otherwise the current
 * step (an ordering round or a choice question), and the result at the end.
 * Cards start in one list in shuffled order and are moved by dragging their grip (see
 * dragCards.js) or with the up and down arrows, which also work with a screen reader.
 * Depends on state.js, logic.js, guidelineQuizState.js, quizMarkup.js, endCheck.js, roundBar.js,
 * roundKinds.js, endQuestion.js, guidelinePickerView.js and constants.js.
 */
import { scoresPrivateHtml, studyOnlyHtml } from './templates.js';
import { state } from '../state.js';
import { escapeHtml, formatUpdatedDate } from '../logic.js';
import {
  quizzedGuidelines,
  currentStep,
  bestScore,
  lastScore,
  percentOf,
} from '../guidelineQuizState.js';
import { orderHeadHtml, markedRoundHtml, choiceQuestionHtml, cardTextHtml } from './quizMarkup.js';
import { CARD_LIST } from '../guidelineQuizState.js';
import { activitiesBackLinkHtml, activityTabBarHtml, activityTopBarHtml } from './tabBar.js';
import { ACTIVITY_FAMILY } from '../constants.js';
import { endQuestionHtml } from './endQuestion.js';
import { roundBarHtml, mainButtonHtml, endHtml, answerSentence } from './roundBar.js';
import { ROUND_KINDS } from '../roundKinds.js';
import { guidelineQuizHasAnswers } from '../endCheck.js';
import { carryOnHtml } from './carryOnView.js';
import { lineSheetHtml } from './lineSheet.js';
import { progressBarHtml } from './progressBar.js';
import { justChangedClass } from '../motion.js';
import { guidelinePickerHtml } from './guidelinePickerView.js';

const app = document.getElementById('app');

/** The guideline picker (item 22, PG-J): tapping a guideline starts its quiz. */
function pickerListHtml() {
  const guidelines = quizzedGuidelines().map(({ id, number, title, section }) => {
    const best = bestScore(id);
    return { id, number, title, section, detail: best ? `best ${best.best}%` : '' };
  });
  return guidelinePickerHtml({
    name: 'guideline-quiz',
    guidelines,
    action: 'guideline-quiz-start',
    chosenId: state.guidelineQuizChoice,
    label: 'Search guidelines to quiz',
  });
}

/** The guideline quiz start screen: help, the guideline picker and the start buttons. */
function pickerHtml() {
  const played = quizzedGuidelines().filter((quizzed) => bestScore(quizzed.id)).length;
  return `${scoresPrivateHtml()}${carryOnHtml('guideline-quiz')}<p class="quiz-help">Put the actions at the top of a guideline in order, and put the
      cards that come from other guidelines in “Not in this guideline”. Then answer a few
      questions on its numbers and on what changes the treatment. Tap a guideline to start.</p>
    <button class="quiz-end-button" type="button" data-action="guideline-quiz-random">
      Random guideline</button>
    <p class="quiz-totals">${played} of ${quizzedGuidelines().length} guidelines played</p>
    ${pickerListHtml()}`;
}

/* ---------- Ordering round ---------- */

const ARROW_UP =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"></path></svg>';
const ARROW_DOWN =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>';
const GRIP = `<svg viewBox="0 0 24 24" aria-hidden="true">${[6, 12, 18]
  .flatMap((y) => [9, 15].map((x) => `<circle cx="${x}" cy="${y}" r="1.6"></circle>`))
  .join('')}</svg>`;
// Shortened card text for button labels read by screen readers.
const LABEL_LENGTH = 40;

/**
 * One card that can still be moved: a grip to drag it on the left, its text, a button to move it
 * to the other list, and up and down arrows on the right. `position` and `count` are its place
 * in its own list, so the arrows at either end are switched off.
 */
function movableCardHtml(card, cardIndex, position, count, isAside) {
  const name = escapeHtml(card.text.slice(0, LABEL_LENGTH));
  const other = isAside
    ? `<button class="order-switch-button" type="button" data-action="guideline-quiz-return"
        data-card="${cardIndex}">Put back in the order</button>`
    : `<button class="order-switch-button" type="button" data-action="guideline-quiz-discard"
        data-card="${cardIndex}">Not in this guideline</button>`;
  const arrow = (action, svg, label, disabled) =>
    `<button class="order-arrow" type="button" data-action="${action}" data-card="${cardIndex}"
      aria-label="${label}: ${name}"${disabled ? ' disabled' : ''}>${svg}</button>`;
  return `<li class="order-card order-card--movable" data-card="${cardIndex}">
    <span class="order-grip" data-card="${cardIndex}" title="Drag to move">${GRIP}</span>
    <span class="order-card-main">${cardTextHtml(card)}
      ${other}</span>
    <span class="order-arrows">${arrow('guideline-quiz-up', ARROW_UP, 'Move up', position === 0)}${arrow(
      'guideline-quiz-down',
      ARROW_DOWN,
      'Move down',
      position === count - 1,
    )}</span></li>`;
}

/** The round while cards are being ordered. Every card is in one of the two lists. */
function orderingHtml(step) {
  const quiz = state.guidelineQuiz;
  const list = (indexes, isAside) =>
    indexes
      .map((index, position) =>
        movableCardHtml(step.cards[index], index, position, indexes.length, isAside),
      )
      .join('');
  return `<p class="quiz-help">Drag a card by its grip, or use the arrows. Move cards from other
      guidelines to “Not in this guideline”.</p>
    <h3 class="order-heading">Your order</h3>
    <ol class="order-list" data-drop-list="${CARD_LIST.PLACED}">${list(quiz.placed, false)}</ol>
    <h3 class="order-heading">Not in this guideline</h3>
    <ul class="order-list order-list--aside" data-drop-list="${CARD_LIST.DISCARDED}">${
      list(quiz.discarded, true) ||
      '<li class="order-empty">Drag cards here that do not belong.</li>'
    }</ul>`;
}

/** An ordering round: the cards to order, or the marked result. */
function orderStepHtml(step) {
  const quiz = state.guidelineQuiz;
  const body = quiz.marked ? markedRoundHtml(step, quiz) : orderingHtml(step);
  return `${orderHeadHtml(step)}${body}`;
}

/* ---------- Choice question ---------- */

/** A choice question: its prompt, the choices and, after a wrong pick, the answer. */
function choiceStepHtml(step) {
  const { picked } = state.guidelineQuiz;
  const isWrong = picked !== null && step.choices[picked] !== step.answer;
  const answer = isWrong
    ? `<p class="quiz-verdict">${escapeHtml(answerSentence(step.answer))}</p>`
    : '';
  return choiceQuestionHtml(step, picked) + answer;
}

/* ---------- The bar at the foot (NV-X) ---------- */

/** How the step was answered, for the bar's top line; null before it is. */
function stepVerdict(step, quiz) {
  if (step.kind === 'order') {
    if (!quiz.marked) return null;
    const { score, total } = quiz.marked;
    return { isRight: score === total, detail: `${score} of ${total} right` };
  }
  if (quiz.picked === null) return null;
  const isRight = step.choices[quiz.picked] === step.answer;
  return { isRight, readOut: isRight ? '' : answerSentence(step.answer) };
}

/**
 * The bar while a play is on. Opened from a guideline, End is a link back to it (route() then puts the
 * page back where the student was): before any answer, and in End's question (NV-M).
 */
function quizBarHtml(step, quiz) {
  const place = state.guidelineQuizReturn;
  const verdict = stepVerdict(step, quiz);
  const isLast = quiz.index === quiz.steps.length - 1;
  const canLeave = place && (quiz.endAsked || !guidelineQuizHasAnswers(quiz));
  const end = {
    action: 'guideline-quiz-end',
    label: 'End quiz',
    guidelineId: canLeave ? place.guidelineId : '',
  };
  return roundBarHtml({
    family: ACTIVITY_FAMILY.GUIDELINES,
    words: ROUND_KINDS['guideline-quiz'].placeText(quiz),
    verdict,
    end: endHtml(end),
    row:
      step.kind === 'order' && !verdict
        ? mainButtonHtml({ action: 'guideline-quiz-check', text: 'Check' })
        : mainButtonHtml({
            action: 'guideline-quiz-next',
            text: isLast ? 'See score' : 'Next',
            isReady: Boolean(verdict),
            isAnswered: Boolean(verdict),
          }),
    question: quiz.endAsked ? endQuestionHtml('guideline-quiz', 'guideline-quiz-keep', end) : '',
  });
}

/* ---------- Result and screen ---------- */

/**
 * The score as a ring that fills up while its percent counts up (both done in CSS, see
 * .score-ring in app.css). The percent is also in the label, for screen readers.
 */
function scoreRingHtml(percent) {
  return `<div class="score-ring" role="img" aria-label="Score ${percent}%"
    style="--score-target:${percent}"></div>`;
}

/** The end of a guideline quiz play: score, best score and where to go next. */
function finishedHtml() {
  const quiz = state.guidelineQuiz;
  const percent = percentOf(quiz.score, quiz.total);
  const saved = bestScore(quiz.guidelineId);
  const best = saved
    ? `<p class="quiz-totals">Best: ${saved.best}% (${formatUpdatedDate(saved.at)})</p>`
    : '';
  const place = state.guidelineQuizReturn;
  // Opened from a guideline: going back to it is the main button, Go again the second.
  const actions = place
    ? `<a class="quiz-start-button quiz-link-button" data-goes-back href="#${escapeHtml(place.guidelineId)}"
        >Back to the guideline</a>
      <button class="quiz-end-button" type="button" data-action="guideline-quiz-again">Go again</button>`
    : `<button class="quiz-start-button" type="button" data-action="guideline-quiz-again">Go again</button>
      <button class="quiz-end-button" type="button" data-action="guideline-quiz-end">Choose another guideline</button>`;
  return `${scoreRingHtml(percent)}
    <p class="quiz-finished" role="status">Finished: ${quiz.score} of ${quiz.total} (${percent}%)</p>${best}
    ${actions}`;
}

/** The link at the top: back to the guideline the quiz was opened from, or to Activities. */
function backLinkHtml() {
  const place = state.guidelineQuizReturn;
  return place
    ? `<a class="back-link family--${ACTIVITY_FAMILY.GUIDELINES}" href="#${escapeHtml(place.guidelineId)}">‹ Back to the guideline</a>`
    : activitiesBackLinkHtml(ACTIVITY_FAMILY.GUIDELINES);
}

/**
 * The saved scores shown when a play starts: best and most recent, each with its date. Nothing
 * for a guideline that has not been played.
 */
function savedScoresHtml(guidelineId) {
  const best = bestScore(guidelineId);
  const recent = lastScore(guidelineId);
  if (!best || !recent) return '';
  return `<p class="quiz-totals">Best: ${best.best}% (${formatUpdatedDate(best.at)}) · Most recent: ${
    recent.last
  }% (${formatUpdatedDate(recent.lastAt)})</p>`;
}

/** Draws the guideline quiz screen. */
export function renderGuidelineQuizScreen() {
  const quiz = state.guidelineQuiz;
  const step = currentStep();
  let body = pickerHtml();
  if (quiz && quiz.finished) body = finishedHtml();
  else if (step) {
    const answered = step.kind === 'order' ? Boolean(quiz.marked) : quiz.picked !== null;
    const done = quiz.index + (answered ? 1 : 0);
    const progress = `${progressBarHtml('guideline-quiz', done, quiz.steps.length)}
      <p class="quiz-left">${escapeHtml(quiz.title)} · step ${quiz.index + 1} of ${
        quiz.steps.length
      } · score ${quiz.score}</p>`;
    const saved = quiz.index === 0 ? savedScoresHtml(quiz.guidelineId) : '';
    // Opened from a guideline there is no start screen, so the first step says it (MV-U).
    const isPrivateShown = quiz.index === 0 && state.guidelineQuizReturn;
    body =
      (isPrivateShown ? scoresPrivateHtml() : '') +
      progress +
      saved +
      (step.kind === 'order' ? orderStepHtml(step) : choiceStepHtml(step));
  }
  const isRunning = Boolean(quiz && !quiz.finished);
  const marks = justChangedClass('answer-marked', 'marks--just-shown');
  // An ordering round shows the guideline's own order instead (DD-T).
  const line = step && quiz.picked !== null ? lineSheetHtml(step.page) : '';
  const topBar = activityTopBarHtml(
    'Guideline quiz',
    ACTIVITY_FAMILY.GUIDELINES,
    backLinkHtml(),
    isRunning || (quiz && !state.guidelineQuizReturn) ? 'guideline-quiz-end' : '',
    !isRunning,
  );
  app.innerHTML = `${topBar}
    <div class="page-padding quiz-screen family--${ACTIVITY_FAMILY.GUIDELINES} guideline-quiz-screen${marks}"><h1 class="quiz-title">Guideline quiz</h1>
    <span class="sync-status"></span>${body}${studyOnlyHtml()}</div>${line}${
      isRunning ? quizBarHtml(step, quiz) : ''
    }${activityTabBarHtml(isRunning)}`;
}
