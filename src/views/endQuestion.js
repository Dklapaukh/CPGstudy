/*
 * The "End now?" question shown in place of a round's End button once End has been pressed on a
 * round with answers (plan section 14 item 7, NV-M; see endCheck.js). Shared by the Guideline
 * quiz, Medicine test, "Pick the guideline" and "Draw up the dose" screens. An account may keep the
 * round for later (feature 42); the demo keeps nothing. Depends on state.js and roundKinds.js.
 */
import { state } from '../state.js';
import { ROUND_KINDS } from '../roundKinds.js';

/** What is asked, and for an account the button that keeps the round. */
const offerHtml = (name, noun) =>
  state.isAccount
    ? {
        text: `Keep this ${noun} for later?`,
        keep: `<button class="quiz-end-button end-question__keep end-question__later" type="button"
        data-action="round-keep-for-later" data-round="${name}">Keep for later</button>`,
        goOnClass: '',
      }
    : { text: `End now? This ${noun} won't be saved.`, keep: '', goOnClass: ' end-question__keep' };

/**
 * The question: `name` is the round's in ROUND_KINDS, `goOnAction` the data-action of Keep going,
 * and `endHtml` the End button or link that ends it.
 */
export function endQuestionHtml(name, goOnAction, endHtml) {
  const { text, keep, goOnClass } = offerHtml(name, ROUND_KINDS[name].noun);
  return `<div class="end-question" role="group" aria-labelledby="end-question-text">
    <p class="end-question__text" id="end-question-text" role="status">${text}</p>
    <div class="end-question__buttons">${keep}
      <button class="quiz-end-button${goOnClass}" type="button"
        data-action="${goOnAction}">Keep going</button>${endHtml}</div></div>`;
}
