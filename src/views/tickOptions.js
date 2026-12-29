/*
 * The options of a "Tick all that apply" question, shared by the Medicine test, the Guideline
 * quiz and the editor page: a box to tick, then after Check right, wrong and missed in words as
 * well as colour. Takes everything as arguments (no app state). Depends on logic.js and quizMarks.js.
 */
import { escapeHtml } from '../logic.js';
import { TICK, CROSS, tickBoxHtml } from './quizMarks.js';

/**
 * An option's text, escaped. A point kept with its conditions shows them under it as indented
 * bullets with the guideline's "»" marker (UR-I). Spans, not a list: a button holds no blocks.
 */
export function optionTextHtml(option, mark = '') {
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

/** How a checked option is marked: { mark (before its text), modifier (its CSS class) }. */
function markOf(isRight, isTicked) {
  if (isRight && isTicked) return { mark: `${TICK} `, modifier: ' choice-button--right' };
  if (isRight) return { mark: 'Missed: ', modifier: ' choice-button--right choice-button--missed' };
  if (isTicked) return { mark: `${CROSS} Not this one: `, modifier: ' choice-button--wrong' };
  return { mark: '', modifier: '' };
}

/**
 * One option: a toggle with `attributes` (its data-action and index), or once checked its mark.
 * A checked option is disabled, unless `editing` (attributes) lets the editor page change it.
 */
export function tickOptionHtml(option, { isRight, isTicked, isChecked, attributes, editing }) {
  if (!isChecked) {
    return `<button class="choice-button tick-button" type="button" ${attributes}
      aria-pressed="${isTicked}">${tickBoxHtml(isTicked)}${optionTextHtml(option)}</button>`;
  }
  const { mark, modifier } = markOf(isRight, isTicked);
  return `<button class="choice-button${modifier}" type="button"${editing || ' disabled'}>${optionTextHtml(option, mark)}</button>`;
}
