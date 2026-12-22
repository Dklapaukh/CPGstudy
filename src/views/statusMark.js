/*
 * The marks used across the app (DD-S): a box that is empty, holds a return arrow (To revisit) or
 * holds a tick (Done). Drawn in the text colour, always beside words that say the same.
 * The quizzes use the same box for a right (tick) and a wrong (cross) answer.
 * Depends on constants.js.
 */
import { STATUS } from '../constants.js';

const TICK_PATH = 'M6.5 12.4l4 4L18 6';
const RETURN_PATH = 'M15.5 9.2A4.6 4.6 0 1 0 16.6 13M16.6 6.4v3.2h-3.2';
const CROSS_PATH = 'M7.5 7.5l9 9M16.5 7.5l-9 9';
const PATHS = {
  [STATUS.INCOMPLETE]: '',
  [STATUS.REVIEW]: RETURN_PATH,
  [STATUS.COMPLETE]: TICK_PATH,
};
const NAMES = {
  [STATUS.INCOMPLETE]: 'empty',
  [STATUS.REVIEW]: 'review',
  [STATUS.COMPLETE]: 'complete',
};

/** The box with `inside` drawn in it. */
const boxHtml = (name, inside) =>
  `<svg class="mark-box mark-box--${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect
    x="2.5" y="2.5" width="19" height="19" rx="2"/>${inside}</svg>`;
const pathHtml = (path) => (path ? `<path d="${path}"/>` : '');

/** The mark of a guideline's status. */
export const statusMarkHtml = (status) => boxHtml(NAMES[status], pathHtml(PATHS[status]));

/**
 * The mark on a To revisit or Done button: its symbol shows faintly, and is drawn over in full
 * when the button is pressed (MO-C). pathLength lets the CSS draw it whatever its real length.
 */
export const buttonMarkHtml = (status) =>
  boxHtml(
    'button',
    `<path class="mark-box__faint" d="${PATHS[status]}"/>
    <path class="mark-box__drawn" pathLength="100" d="${PATHS[status]}"/>`,
  );

/** A box to tick in a question, ticked or not. */
export const tickBoxHtml = (isTicked) =>
  statusMarkHtml(isTicked ? STATUS.COMPLETE : STATUS.INCOMPLETE);

/** The marks of a right and a wrong answer; the hidden character is what is read out. */
const answerMarkHtml = (name, path, character) =>
  `<span class="mark-${name}">${boxHtml(name, pathHtml(path))}<span class="visually-hidden">${character}</span></span>`;
export const TICK = answerMarkHtml('tick', TICK_PATH, '✓');
export const CROSS = answerMarkHtml('cross', CROSS_PATH, '✗');
