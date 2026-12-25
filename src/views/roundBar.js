/*
 * The bar at the foot of an activity while a round runs (NV-X, docs/navigation.md): the Medicines
 * quiz, Medicine test, Draw up the dose, Guideline quiz and Pick the guideline. Its top line says
 * where you are, then right or not, with End at the right; the row under it holds the one main button,
 * or the Medicines quiz's own. It is as tall before an answer as after it, so nothing moves: a button
 * that can't be used yet is greyed, and the Medicines quiz's row, by moving, is empty until the answer
 * shows. End's question takes the bar's place and grows upwards.
 * Depends on logic.js and quizMarks.js.
 */
import { escapeHtml } from '../logic.js';
import { TICK, CROSS } from './quizMarks.js';

const VERDICT_ID = 'round-verdict';

/** "The answer is 6 mg.", for reading out with a wrong answer; `answer` is one of the options. */
export const answerSentence = (answer) =>
  `The answer is ${answer
    .trim()
    .replace(/\s*\n\s*/g, ', ')
    .replace(/\.$/, '')}.`;

/** The words with a capital: "question 3 of 7" is "Question 3 of 7". */
const capitalised = (words) => words.charAt(0).toUpperCase() + words.slice(1);

/**
 * The one main button. Not ready (`isReady` false) it is greyed; after an answer (`isAnswered`) the
 * verdict is read out with it.
 */
export const mainButtonHtml = ({ action, text, isReady = true, isAnswered = false }) =>
  `<button class="round-bar__main" type="button" data-action="${action}"${
    isAnswered ? ` aria-describedby="${VERDICT_ID}"` : ''
  }${isReady ? '' : ' disabled'}>${text}</button>`;

/**
 * End, a small word at the right of the top line, or with `cssClass` in End's question. `label` is
 * read out in full ("End test"). With `guidelineId` it is a link back to the guideline that opened
 * the round.
 */
export function endHtml({ action, label, guidelineId = '', cssClass = 'round-bar__end' }) {
  return guidelineId
    ? `<a class="${cssClass}" data-goes-back href="#${escapeHtml(guidelineId)}" aria-label="${label}">End</a>`
    : `<button class="${cssClass}" type="button" data-action="${action}" aria-label="${label}">End</button>`;
}

/**
 * After an answer: right or not, in words, with a `detail` shown after them ("3 of 5 right") and
 * `readOut` for screen readers only (the page shows it).
 */
function verdictHtml({ isRight, detail = '', readOut = '' }) {
  const words = isRight ? `${TICK} Right` : `${CROSS} Not quite`;
  return `<p class="round-bar__words round-bar__verdict${isRight ? ' round-bar__verdict--right' : ''}"
    id="${VERDICT_ID}" role="status">${words}${detail ? `, ${escapeHtml(detail)}` : ''}${
      readOut ? `<span class="visually-hidden">. ${escapeHtml(readOut)}</span>` : ''
    }</p>`;
}

/**
 * The bar. `words` say where you are ("question 3 of 7"), or `verdict` ({ isRight, detail, readOut })
 * how it went; `wordsId` is their id when they name the buttons; `end` is endHtml's; `row` the main
 * button or buttons; `question`, when End was pressed, is endQuestionHtml's and takes the place of all.
 */
export function roundBarHtml({ family, words, wordsId, verdict, end, row, question }) {
  if (question) {
    return `<div class="round-bar round-bar--asking family--${family}">${question}</div>`;
  }
  const id = wordsId ? ` id="${wordsId}"` : '';
  const top = verdict
    ? verdictHtml(verdict)
    : `<p class="round-bar__words"${id}>${escapeHtml(capitalised(words))}</p>`;
  return `<div class="round-bar family--${family}">
    <div class="round-bar__top">${top}${end}</div>
    <div class="round-bar__row">${row}</div></div>`;
}

/** Where the part of the screen a round can use ends: the top of the bar, or the screen's foot. */
export function screenFoot() {
  const box = document.querySelector('.round-bar')?.getBoundingClientRect();
  return box && box.height > 0 ? box.top : window.innerHeight;
}
