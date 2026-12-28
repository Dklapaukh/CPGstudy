/*
 * The "Draw up the dose" screen (address #draw-up), drawn from state.drawUp: the start screen
 * (mixed doses or one medicine), the bench a dose is drawn up on by hand (benchView.js) or, for a
 * pre-filled syringe or a kit, the preparation to choose and the marked syringe
 * (syringe.js); then the answer with the guideline's line, and the score.
 * Depends on state.js, logic.js, quizState.js, quizView.js, quizMarkup.js, drawUp.js,
 * drawUpBench.js, drawUpState.js, benchView.js, syringe.js, tabBar.js, endQuestion.js, roundBar.js, progressBar.js,
 * motion.js, endCheck.js, handedness.js and constants.js.
 */
import { scoresPrivateHtml, studyOnlyHtml } from './templates.js';
import { state } from '../state.js';
import { guidelines } from '../guidelines.js';
import { escapeHtml, formatUpdatedDate, plural } from '../logic.js';
import { getQuizSettings } from '../quizState.js';
import { getHand, HAND_CHOICES } from '../handedness.js';
import { practiceLevelSelectHtml } from './quizView.js';
import { TICK, CROSS } from './quizMarks.js';
import { MIXED_ROUND_SIZE, isRightPreparation, missText, doseText, amountAt } from '../drawUp.js';
import {
  levelDoses,
  drawUpMedicines,
  bestDrawUpScore,
  dosesOfKind,
  currentDrawUpQuestion,
  isChoosingPreparation,
  isRightAmount,
  isAllRight,
  currentResults,
} from '../drawUpState.js';
import { BENCH_STAGE, hasOtherToGive } from '../drawUpBench.js';
import { benchHtml, openBench, isBenchReady } from './benchView.js';
import { syringeHtml, readingHtml } from './syringe.js';
import { activitiesBackLinkHtml, activityTabBarHtml, activityTopBarHtml } from './tabBar.js';
import { endQuestionHtml } from './endQuestion.js';
import { roundBarHtml, mainButtonHtml, endHtml, answerSentence } from './roundBar.js';
import { carryOnHtml } from './carryOnView.js';
import { progressBarHtml } from './progressBar.js';
import { justChangedClass } from '../motion.js';
import { drawUpPlaceText } from '../roundKinds.js';
import { drawUpHasAnswers } from '../endCheck.js';
import { ACTIVITY_FAMILY, DRAW_UP_MIXED } from '../constants.js';

const app = document.getElementById('app');
const PERCENT = 100;
const OWN_PREPARATION = 'Our preparation, not from the guideline';

/** What each route means, in the tag beside the medicine (DU-AF). */
const ROUTE_WORDS = {
  IM: 'into muscle',
  IV: 'into vein',
  IO: 'into bone',
  IN: 'into the nose',
  SC: 'under the skin',
};

const buttonHtml = (action, text, cssClass = 'quiz-start-button') =>
  `<button class="${cssClass}" type="button" data-action="${action}">${text}</button>`;

/* ---------- The start screen ---------- */

/** " · best 80%" for the mixed rounds or a medicine at the chosen practice level, or ''. */
function bestText(kind) {
  const saved = bestDrawUpScore(kind);
  return saved ? ` · best ${saved.best}%` : '';
}

/** Which hand pulls the plunger, so that the magnifier is on the other side (DU-AG). */
function handHtml() {
  const current = getHand();
  const buttons = Object.entries(HAND_CHOICES).map(
    ([value, text]) => `<button class="settings-choice" type="button" data-hand-choice="${value}"
      data-action="draw-up-hand" aria-pressed="${value === current}">${text}</button>`,
  );
  return `<div class="quiz-setting"><span id="hand-label">Hand you draw up with</span>
    <div class="settings-choices" role="group" aria-labelledby="hand-label">${buttons.join('')}</div></div>`;
}

/** The practice level, then a mixed round or one medicine's doses (DU-C). */
function startHtml() {
  const options = drawUpMedicines()
    .map(
      ({ id, name, count }) =>
        `<option value="${escapeHtml(id)}"${id === state.drawUpChoice ? ' selected' : ''}>${escapeHtml(
          `${name} (${count})${bestText(id)}`,
        )}</option>`,
    )
    .join('');
  const mixed = Math.min(levelDoses().length, MIXED_ROUND_SIZE);
  return `${scoresPrivateHtml()}${carryOnHtml('draw-up')}<p class="quiz-help">Draw up the adult dose, dilute it if it needs it, then give it.
      Enoxaparin and tenecteplase ask how to prepare them first. A dose you miss comes back once at the end.</p>
    ${practiceLevelSelectHtml(getQuizSettings())}${handHtml()}
    <button class="quiz-start-button" type="button" data-action="draw-up-mixed">${plural(
      mixed,
      'mixed dose',
    )}${bestText(DRAW_UP_MIXED)}</button>
    <label class="quiz-setting">Or one medicine
    <select id="draw-up-choice">${options}</select></label>
    ${buttonHtml('draw-up-medicine', 'Start this medicine', 'quiz-end-button')}`;
}

/* ---------- A dose ---------- */

/**
 * The route as a coloured tag: "IM into muscle"; one that has its own words only says those. It floats above
 * the medicine, for room, so a screen reader hears the route with the dose instead.
 */
function routeTagHtml({ route, routeText }) {
  const words = routeText
    ? `into the ${escapeHtml(routeText)}`
    : `<b>${escapeHtml(route)}</b> ${ROUTE_WORDS[route]}`;
  return `<p class="route-tag" aria-hidden="true" data-route="${routeText ? '' : escapeHtml(route)}">${words}</p>`;
}

/** Which dose is asked for: the medicine, what for, the route and the patient. */
function askedHtml(question) {
  const { dose, name, who } = question;
  return `<h2 class="quiz-prompt">${escapeHtml(name)}</h2>
    <p class="draw-up-asked">${escapeHtml(dose.indication)}<span><span
      class="visually-hidden">${escapeHtml(dose.routeText || dose.route)}, </span>${escapeHtml(who)}</span></p>`;
}

/** One preparation: a button, or once one is picked marked right or wrong, in words too. */
function preparationHtml(question, option, index, picked) {
  if (picked === null) {
    return `<button class="choice-button" type="button" data-action="draw-up-prepare"
      data-option="${index}">${escapeHtml(option)}</button>`;
  }
  const isRight = isRightPreparation(question, index);
  const isPicked = index === picked;
  let modifier = isPicked ? ' choice-button--wrong' : '';
  if (isRight) modifier = ` choice-button--right${isPicked ? '' : ' choice-button--missed'}`;
  const mark = isRight ? `${TICK} ` : isPicked ? `${CROSS} ` : '';
  return `<button class="choice-button${modifier}" type="button" disabled>${mark}${escapeHtml(option)}</button>`;
}

/** A note under a dose's or preparation's lines, or ''. */
const noteHtml = (note) => (note ? `<p class="draw-up-note">${escapeHtml(note)}</p>` : '');

/** The line a preparation or dose comes from, or that it is the owner's own (DU-E). */
function sourceHtml({ own, page, lines, note }) {
  if (own) return `<p class="quiz-source">${OWN_PREPARATION}</p>`;
  const text = lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('');
  return `<blockquote class="draw-up-line">${text}<cite>From CPG ${escapeHtml(page)}</cite></blockquote>${noteHtml(note)}`;
}

/** Choosing the preparation (DU-B), and once picked its line. */
function choosePreparationHtml(question, round) {
  const options = question.options
    .map((option, index) => preparationHtml(question, option, index, round.picked))
    .join('');
  const after = round.picked === null ? '' : sourceHtml(question.prep);
  return `<p class="draw-up-step">How do you prepare it?</p>
    <div class="choice-buttons">${options}</div>${after}`;
}

/** Beside the syringe while drawing up: the amount, and a mark less or more. */
function drawingHtml(question, round) {
  return `<p class="draw-up-size">${question.scale.size} ml syringe</p>
    <p class="draw-up-reading">${readingHtml(question, round.marks)}</p>
    <div class="draw-up-nudge"><button class="quiz-end-button" type="button"
      data-action="draw-up-less" aria-label="One mark less">−</button><button
      class="quiz-end-button" type="button" data-action="draw-up-more"
      aria-label="One mark more">+</button></div>`;
}

const isLast = (round) => round.index === round.questions.length - 1;

const COMES_BACK = 'It comes back at the end.';

/** The words of the bar's button that puts the syringe to use, then checks what was given. */
function benchButton({ bench }) {
  const isReady = isBenchReady(bench);
  if (bench.stage !== BENCH_STAGE.GIVE)
    return { action: 'draw-up-ready', text: 'Ready to give', isReady };
  return hasOtherToGive(bench)
    ? { action: 'draw-up-other', text: 'Give the other', isReady }
    : { action: 'draw-up-check', text: 'Check', isReady };
}

/** After Check of a dose drawn up by hand: each part marked, in words too, then their lines. */
function resultsHtml(question) {
  const { dose, prep, isRepeat } = question;
  const rows = currentResults().map(
    ({ isRight, text }) =>
      `<li><span class="draw-up-result__mark${isRight ? ' draw-up-result__mark--right' : ''}">${
        isRight ? TICK : CROSS
      }<span class="visually-hidden">${isRight ? 'Right' : 'Wrong'}. </span></span><span>${escapeHtml(text)}</span></li>`,
  );
  const again = isAllRight() || isRepeat ? '' : `<p class="draw-up-note">${COMES_BACK}</p>`;
  const own = prep.own ? `<p class="draw-up-from">${escapeHtml(prep.shown)}</p>` : '';
  return `<ul class="draw-up-results">${rows.join('')}</ul>${again}
    ${sourceHtml(dose)}${own}${sourceHtml(prep)}`;
}

/** Drawing up a dose by hand, and how it went. */
const byHandHtml = (question, round) =>
  round.checked ? resultsHtml(question) : benchHtml(question, round.bench);

/** Why a dose drawn up was not quite right, in sentences; none when it was. */
function missSentences(question, round) {
  const right = isRightAmount();
  const prepared = isRightPreparation(question, round.picked);
  const drawn = doseText(amountAt(question.scale, round.marks), question);
  const sentences = [];
  if (!right) sentences.push(`You drew up ${drawn}: ${missText(question, round.marks)}.`);
  else if (!prepared) sentences.push('The dose is right; the preparation was not.');
  if (!question.isRepeat && !(right && prepared)) sentences.push(COMES_BACK);
  return sentences;
}

/** Beside the syringe after Check: the dose, and how far out it was. */
function answerHtml(question, round) {
  const sentences = missSentences(question, round).map((text) => `<p>${escapeHtml(text)}</p>`);
  return `<div class="quiz-verdict"><p class="draw-up-answer">${escapeHtml(
    doseText(question.amount, question),
  )}</p>${sentences.join('')}</div>`;
}

/** What is asked now, for the bar: { row, verdict }, the button and, once answered, how it went. */
function barStep(question, round) {
  if (question.isByHand && !round.checked) return { row: benchButton(round), verdict: null };
  if (isChoosingPreparation()) {
    const isAnswered = round.picked !== null;
    const isRight = isAnswered && isRightPreparation(question, round.picked);
    const right = question.options.find((option, index) => isRightPreparation(question, index));
    return {
      row: { action: 'draw-up-syringe', text: 'Draw it up', isReady: isAnswered, isAnswered },
      verdict: isAnswered ? { isRight, readOut: isRight ? '' : answerSentence(right) } : null,
    };
  }
  if (!round.checked) {
    const row = { action: 'draw-up-check', text: 'Check', isReady: round.marks > 0 };
    return { row, verdict: null };
  }
  const answer = answerSentence(doseText(question.amount, question));
  const how = question.isByHand
    ? currentResults().map(({ text }) => text)
    : [answer, ...missSentences(question, round)];
  return {
    row: { action: 'draw-up-next', text: isLast(round) ? 'See score' : 'Next', isAnswered: true },
    verdict: {
      isRight: question.isByHand ? isAllRight() : isRightAmount(),
      readOut: how.join(' '),
    },
  };
}

/** The bar at the foot of a round (NV-X): Draw it up, Check, then Next, always in one place. */
function drawUpBarHtml(question, round) {
  const { row, verdict } = barStep(question, round);
  const end = { action: 'draw-up-end', label: 'End round' };
  const isAsking = round.endAsked && drawUpHasAnswers(round);
  return roundBarHtml({
    family: ACTIVITY_FAMILY.MEDICINES,
    words: drawUpPlaceText(round),
    verdict,
    end: endHtml(end),
    row: mainButtonHtml(row),
    question: isAsking ? endQuestionHtml('draw-up', 'draw-up-keep', end) : '',
  });
}

/** Drawing up the dose, and its answer. */
function drawHtml(question, round) {
  const beside = round.checked ? answerHtml(question, round) : drawingHtml(question, round);
  const own = question.prep.own ? ` <small>${OWN_PREPARATION}</small>` : '';
  return `<p class="draw-up-from">${escapeHtml(question.prep.shown)}${own}</p>
    <div class="draw-up-area">${syringeHtml(question, round.marks, round.checked)}
      <div class="draw-up-beside">${beside}</div></div>
    ${round.checked ? sourceHtml(question.dose) : ''}`;
}

/** The dose being asked. */
function questionHtml(question, round) {
  const done = round.index + (round.checked ? 1 : 0);
  let step = isChoosingPreparation() ? choosePreparationHtml : drawHtml;
  if (question.isByHand) step = byHandHtml;
  return `${progressBarHtml('draw-up', done, round.questions.length)}
    ${routeTagHtml(question.dose)}<p class="quiz-left">${escapeHtml(round.title)} · ${drawUpPlaceText(round)} · score ${round.score}</p>
    ${askedHtml(question)}${step(question, round)}`;
}

/* ---------- The end ---------- */

/** The id of the guideline with a number: it keeps its id when its number changes (F34). */
const pageId = (number) => guidelines.find((guideline) => guideline.n === number)?.id || '';

/** The doses missed on the first try, each with its answer and a link to its guideline. */
function missedHtml(round) {
  if (round.missed.length === 0) return '';
  const rows = round.missed
    .map((question) => {
      const { dose, name, who } = question;
      return `<li><b>${escapeHtml(name)}</b>, ${escapeHtml(
        `${dose.indication}, ${dose.routeText || dose.route}, ${who}`,
      )}: ${escapeHtml(doseText(question.amount, question))}.
        <a href="#${escapeHtml(pageId(dose.page))}">CPG ${escapeHtml(dose.page)}</a></li>`;
    })
    .join('');
  return `<h2 class="order-heading">To look at again</h2><ul class="draw-up-missed">${rows}</ul>`;
}

/** The score of the first tries as a ring, the best, what was missed and another round (DU-D). */
function finishedHtml(round) {
  const percent = Math.round((round.score / round.total) * PERCENT);
  const saved = bestDrawUpScore(round.kind, round.levelKey);
  const best = saved
    ? `<p class="quiz-totals">Best: ${saved.best}% (${formatUpdatedDate(saved.at)})${
        round.isNewBest ? ' · new best' : ''
      }</p>`
    : '';
  // The ATP may have changed since (SR-J) to one that gives none of this medicine's doses.
  const again = dosesOfKind(round.kind).length ? buttonHtml('draw-up-again', 'Go again') : '';
  return `<div class="score-ring" role="img" aria-label="Score ${percent}%"
      style="--score-target:${percent}"></div>
    <p class="quiz-finished" role="status">${escapeHtml(round.title)}: ${round.score} of ${round.total} right first
      time (${percent}%)</p>${best}${missedHtml(round)}
    ${again}
    ${buttonHtml('draw-up-end', 'Choose another', 'quiz-end-button')}`;
}

/** Draws the "Draw up the dose" screen. */
export function renderDrawUpScreen() {
  const round = state.drawUp;
  const question = currentDrawUpQuestion();
  const isRunning = Boolean(question);
  let body = startHtml();
  if (question) body = questionHtml(question, round);
  else if (round) body = finishedHtml(round);
  const marks = justChangedClass('answer-marked', 'marks--just-shown');
  const family = ACTIVITY_FAMILY.MEDICINES;
  const topBar = activityTopBarHtml(
    'Draw up the dose',
    family,
    activitiesBackLinkHtml(family),
    round ? 'draw-up-end' : '',
    !isRunning,
  );
  app.innerHTML = `${topBar}
    <div class="page-padding quiz-screen family--${family} draw-up-screen${marks}"><h1 class="${
      isRunning ? 'visually-hidden' : 'quiz-title'
    }">Draw up the dose</h1>
    <span class="sync-status"></span>${body}${studyOnlyHtml()}</div>${
      isRunning ? drawUpBarHtml(question, round) : ''
    }${activityTabBarHtml(isRunning)}`;
  if (question?.isByHand && !round.checked) openBench(question, round.bench);
}
