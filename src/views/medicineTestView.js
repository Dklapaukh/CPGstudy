/*
 * The Medicine test screen (address #medicine-test) and its button in the Quiz choice. Drawn
 * from state.medicineTest: the practice level and medicine pickers, one question, or the score
 * at the end with the best score.
 * Opened from a medicine guideline's "Test this medicine" (MT-H), its links lead back there.
 * Depends on state.js, logic.js, quizState.js, quizView.js, medicineTest.js,
 * medicineTestState.js, roundBar.js, roundKinds.js, endCheck.js and constants.js.
 */
import { scoresPrivateHtml, studyOnlyHtml } from './templates.js';
import { state } from '../state.js';
import { escapeHtml, formatUpdatedDate } from '../logic.js';
import { quizMedicines, getQuizSettings } from '../quizState.js';
import { practiceLevelSelectHtml } from './quizView.js';
import { TICK, CROSS, tickBoxHtml } from './quizMarks.js';
import { lineSheetHtml } from './lineSheet.js';
import { TEST_KIND, isRightAnswer, answeredPage } from '../medicineTest.js';
import { currentTestQuestion, bestTestScore, medicineTestOptions } from '../medicineTestState.js';
import { levelsLabel } from '../practiceLevels.js';
import { activitiesBackLinkHtml, activityTabBarHtml, activityTopBarHtml } from './tabBar.js';
import { ACTIVITY_FAMILY } from '../constants.js';
import { endQuestionHtml } from './endQuestion.js';
import { roundBarHtml, mainButtonHtml, endHtml, answerSentence } from './roundBar.js';
import { ROUND_KINDS } from '../roundKinds.js';
import { carryOnHtml } from './carryOnView.js';
import { progressBarHtml } from './progressBar.js';
import { justChangedClass } from '../motion.js';
import { medicineTestHasAnswers } from '../endCheck.js';

const app = document.getElementById('app');
const BLANK = '____';
const PERCENT = 100;

/** " · best 80%" for a medicine tested at the chosen practice level, otherwise ''. */
function bestText(medicineId) {
  const saved = bestTestScore(medicineId);
  return saved ? ` · best ${saved.best}%` : '';
}

/**
 * The practice level and medicine pickers and the Start button, the screen before a test. The
 * level is the Medicines quiz's own setting, so changing it here changes it there too.
 */
function pickerHtml() {
  const options = quizMedicines()
    .map(
      (medicine) =>
        `<option value="${escapeHtml(medicine.id)}"${
          medicine.id === state.medicineTestChoice ? ' selected' : ''
        }>${escapeHtml(medicine.name + bestText(medicine.id))}</option>`,
    )
    .join('');
  return `${carryOnHtml('medicine-test')}<p class="quiz-help">Test everything about one medicine at once: indications,
      contraindications, doses, cautions, adverse effects, onset, duration and how it works.
      The practice level is shared with the Medicines quiz. Your best score is kept for each
      medicine and level.</p>
    ${practiceLevelSelectHtml(getQuizSettings())}
    <label class="quiz-setting">Medicine
    <select id="medicine-test-choice">${options}</select></label>
    <button class="quiz-start-button" type="button" data-action="test-start">Start test</button>`;
}

/** The line of a number question, with its blank; nothing for other questions. */
function blankLineHtml(question) {
  if (question.before === undefined) return '';
  return `<p class="choice-line">${escapeHtml(question.before)}<span class="choice-blank">${BLANK}</span>${escapeHtml(
    question.after,
  )}</p>`;
}

/**
 * An option's text, escaped. A point kept with its conditions shows them under it as indented
 * bullets with the guideline's "»" marker (UR-I). Spans, not a list: a button holds no blocks.
 */
function optionTextHtml(option, mark = '') {
  const [first, ...conditions] = option.split('\n').map(escapeHtml);
  const point = mark + first; // the mark ("Missed: ") stays on the point's line
  if (!conditions.length) return point;
  const lines = conditions
    .map(
      (line) =>
        `<span class="option-line"><i class="option-line__marker" aria-hidden="true">»</i><span>${line}</span></span>`,
    )
    .join('');
  return `<span class="option-text">${point}<span class="option-lines">${lines}</span></span>`;
}

/** One point of a tick question: a toggle, or once checked marked in words and colour. */
function tickOptionHtml(question, option, index, test) {
  const ticked = test.ticked.includes(index);
  if (!test.checked) {
    return `<button class="choice-button tick-button" type="button" data-action="test-tick"
      data-option="${index}" aria-pressed="${ticked}">${tickBoxHtml(ticked)}${optionTextHtml(option)}</button>`;
  }
  const isRight = question.rightIndexes.includes(index);
  let mark = '';
  let modifier = '';
  if (isRight) {
    mark = ticked ? `${TICK} ` : 'Missed: ';
    modifier = ticked ? ' choice-button--right' : ' choice-button--right choice-button--missed';
  } else if (ticked) {
    mark = `${CROSS} Not this one: `;
    modifier = ' choice-button--wrong';
  }
  return `<button class="choice-button${modifier}" type="button" disabled>${optionTextHtml(option, mark)}</button>`;
}

/** One choice of a choice question: a button, or once picked marked right or wrong. */
function choiceOptionHtml(question, option, index, test) {
  if (!test.checked) {
    return `<button class="choice-button" type="button" data-action="test-pick"
      data-option="${index}">${optionTextHtml(option)}</button>`;
  }
  const isAnswer = option === question.answer;
  const isPicked = index === test.picked;
  let modifier = isPicked ? ' choice-button--wrong' : '';
  if (isAnswer)
    modifier = isPicked ? ' choice-button--right' : ' choice-button--right choice-button--missed';
  const mark = isAnswer ? `${TICK} ` : isPicked ? `${CROSS} ` : '';
  return `<button class="choice-button${modifier}" type="button" disabled>${optionTextHtml(option, mark)}</button>`;
}

/** The bar at the foot of a question (NV-X): Check on a tick question, then the verdict and Next. */
function testBarHtml(question, test) {
  const isTick = question.kind === TEST_KIND.TICK;
  const isLast = test.index === test.questions.length - 1;
  const isRight = test.checked && isRightAnswer(question, isTick ? test.ticked : test.picked);
  const readOut = isTick || isRight ? '' : answerSentence(question.answer);
  const place = state.medicineTestReturn;
  const canLeave = place && (test.endAsked || !medicineTestHasAnswers(test));
  const end = {
    action: 'test-end',
    label: 'End test',
    guidelineId: canLeave ? place.guidelineId : '',
  };
  return roundBarHtml({
    family: ACTIVITY_FAMILY.MEDICINES,
    words: ROUND_KINDS['medicine-test'].placeText(test),
    verdict: test.checked ? { isRight, readOut } : null,
    end: endHtml(end),
    row:
      isTick && !test.checked
        ? mainButtonHtml({ action: 'test-check', text: 'Check' })
        : mainButtonHtml({
            action: 'test-next',
            text: isLast ? 'See score' : 'Next',
            isReady: test.checked,
            isAnswered: test.checked,
          }),
    question: test.endAsked ? endQuestionHtml('medicine-test', 'test-keep', end) : '',
  });
}

/** The question being asked. */
function questionHtml(question, test) {
  const optionHtml = question.kind === TEST_KIND.TICK ? tickOptionHtml : choiceOptionHtml;
  const options = question.options
    .map((option, index) => optionHtml(question, option, index, test))
    .join('');
  const done = test.index + (test.checked ? 1 : 0);
  return `${progressBarHtml('medicine-test', done, test.questions.length)}
    <p class="quiz-left">${escapeHtml(testTitle(test))} · question ${test.index + 1} of ${
      test.questions.length
    } · score ${test.score}</p>
    <h2 class="quiz-prompt">${escapeHtml(question.prompt)}</h2>${blankLineHtml(question)}
    <div class="choice-buttons">${options}</div>${
      test.checked ? `<p class="quiz-source">From ${escapeHtml(question.source)}</p>` : ''
    }`;
}

/** The best score line at the end of a test, marking a new best. */
function bestLineHtml(test) {
  const saved = bestTestScore(test.medicineId, test.level);
  if (!saved) return '';
  const isNew = test.isNewBest ? ' · new best' : '';
  return `<p class="quiz-totals">Best: ${saved.best}% (${formatUpdatedDate(saved.at)})${isNew}</p>`;
}

/** The end of a test: the score as a ring (see .score-ring in app.css), the best, what next. */
function finishedHtml(test) {
  const percent = Math.round((test.score / test.questions.length) * PERCENT);
  return `<div class="score-ring" role="img" aria-label="Score ${percent}%"
      style="--score-target:${percent}"></div>
    <p class="quiz-finished" role="status">${escapeHtml(testTitle(test))}: ${test.score} of ${
      test.questions.length
    } (${percent}%)</p>${bestLineHtml(test)}
    ${finishedActionsHtml()}`;
}

/**
 * The medicine's name, with the level tested when it was not the chosen one as the test began
 * (MT-I, MT-J): "Adrenaline, ICP" or "Adrenaline, all levels".
 */
const testTitle = (test) =>
  test.isOwnLevel ? test.name : `${test.name}, ${test.level || 'all levels'}`;

/**
 * One button per test a medicine offers (MT-J), each with its levels and card count, e.g.
 * "EMT (your level): 13 cards", "ICP and CCP: 22 cards", "All levels: 22 cards". The one whose
 * level is `mainLevel` is the main button; none when it is null.
 */
export function testOptionButtonsHtml(options, action, mainLevel) {
  return options
    .map((option) => {
      const levels = option.levels.length ? levelsLabel(option.levels) : 'All levels';
      const own = option.isOwn ? ' (your ATP)' : '';
      const cssClass = option.level === mainLevel ? 'quiz-start-button' : 'quiz-end-button';
      return `<button class="${cssClass} test-option" type="button" data-action="${action}"
        data-level="${escapeHtml(option.level)}">${escapeHtml(levels)}${own}: ${option.count} cards</button>`;
    })
    .join('');
}

/** The link back to the guideline a test was opened from (MT-H), with its button text. */
const guidelineLinkHtml = (place, cssClass, text) =>
  `<a class="${cssClass} quiz-link-button" data-goes-back href="#${escapeHtml(place.guidelineId)}">${text}</a>`;

/**
 * What next at the end of a test. Opened from a medicine guideline, going back to it is the
 * main button and Go again the second, as the guideline quiz.
 */
function finishedActionsHtml() {
  const place = state.medicineTestReturn;
  const test = state.medicineTest;
  const offer = medicineTestOptions(test.medicineId);
  if (offer) {
    // The level was chosen at the start, so it is offered again (MT-J); one's own is the one now.
    const mainLevel = test.isOwnLevel ? getQuizSettings().practiceLevel : test.level;
    const back = place
      ? guidelineLinkHtml(place, 'quiz-start-button', 'Back to the guideline')
      : '';
    return `${back}<p class="test-again-label">Go again</p>
      ${testOptionButtonsHtml(offer.options, 'test-again', place ? null : mainLevel)}`;
  }
  if (!place) {
    return '<button class="quiz-start-button" type="button" data-action="test-again">Go again</button>';
  }
  return `${guidelineLinkHtml(place, 'quiz-start-button', 'Back to the guideline')}
    <button class="quiz-end-button" type="button" data-action="test-again">Go again</button>`;
}

/** The last button of the finish screen; opened from a guideline, going back there is offered above. */
const chooseAnotherHtml = () =>
  state.medicineTestReturn
    ? ''
    : '<button class="quiz-end-button" type="button" data-action="test-end">Choose another medicine</button>';

/** The link at the top: back to the guideline the test was opened from, or to Activities. */
function backLinkHtml() {
  const place = state.medicineTestReturn;
  return place
    ? `<a class="back-link family--${ACTIVITY_FAMILY.MEDICINES}" href="#${escapeHtml(place.guidelineId)}">‹ Back to the guideline</a>`
    : activitiesBackLinkHtml(ACTIVITY_FAMILY.MEDICINES);
}

/** Draws the Medicine test screen. */
export function renderMedicineTestScreen() {
  const test = state.medicineTest;
  const question = currentTestQuestion();
  let body = scoresPrivateHtml() + pickerHtml();
  const isFinished = Boolean(test && test.finished);
  if (isFinished) body = finishedHtml(test) + chooseAnotherHtml();
  else if (question) {
    // Opened from a medicine there may be no start screen, so the first question says it (MV-U).
    const isPrivateShown = test.index === 0 && state.medicineTestReturn;
    body = (isPrivateShown ? scoresPrivateHtml() : '') + questionHtml(question, test);
  }
  const isRunning = Boolean(test && !test.finished);
  const marks = justChangedClass('answer-marked', 'marks--just-shown');
  const topBar = activityTopBarHtml(
    'Medicine test',
    ACTIVITY_FAMILY.MEDICINES,
    backLinkHtml(),
    isRunning || (isFinished && !state.medicineTestReturn) ? 'test-end' : '',
    isFinished,
  );
  const line = question && test.checked ? lineSheetHtml(answeredPage(question, test.ticked)) : '';
  app.innerHTML = `${topBar}
    <div class="page-padding quiz-screen family--${ACTIVITY_FAMILY.MEDICINES} medicine-test-screen${marks}"><h1 class="quiz-title">Medicine test</h1>
    <span class="sync-status"></span>${body}${studyOnlyHtml()}</div>${line}${
      question ? testBarHtml(question, test) : ''
    }${activityTabBarHtml(isRunning)}`;
}
