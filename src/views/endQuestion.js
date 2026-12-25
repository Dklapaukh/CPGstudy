/*
 * The "End now?" question shown in the bar at the foot of a round (roundBar.js) once End has been
 * pressed on a round with answers (plan section 14 item 7, NV-M; see endCheck.js). Shared by the Guideline
 * quiz, Medicine test, "Pick the guideline" and "Draw up the dose" screens. An account may keep the
 * round for later (feature 42); the demo keeps nothing. The filled button, which loses nothing, is
 * where the round's main button was; End is at the left above it, clear of that and of the End that
 * was just pressed.
 * Depends on state.js, roundKinds.js and roundBar.js.
 */
import { state } from '../state.js';
import { ROUND_KINDS } from '../roundKinds.js';
import { endHtml } from './roundBar.js';

const buttonHtml = (action, text, isMain, data = '') =>
  `<button class="end-question__button${isMain ? ' end-question__keep' : ''}" type="button"
    data-action="${action}"${data}>${text}</button>`;

/**
 * The question: `name` is the round's in ROUND_KINDS, `goOnAction` the data-action of Keep going,
 * and `end` what roundBar.js's endHtml takes for the End that ends it.
 */
export function endQuestionHtml(name, goOnAction, end) {
  const { noun } = ROUND_KINDS[name];
  const endNow = endHtml({ ...end, cssClass: 'end-question__button' });
  const canKeep = state.isAccount;
  const text = canKeep ? `Keep this ${noun} for later?` : `End now? This ${noun} won't be saved.`;
  const goOn = buttonHtml(goOnAction, 'Keep going', !canKeep);
  const buttons = canKeep
    ? `${endNow}${goOn}${buttonHtml('round-keep-for-later', 'Keep for later', true, ` data-round="${name}"`)}`
    : `${endNow}${goOn}`;
  return `<div class="end-question" role="group" aria-labelledby="end-question-text">
    <p class="end-question__text" id="end-question-text" role="status">${text}</p>
    <div class="end-question__buttons">${buttons}</div></div>`;
}
