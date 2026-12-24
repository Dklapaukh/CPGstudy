/*
 * The boxes of the quizzes (DD-S): one to tick in a question, and the tick or cross on a marked
 * answer. No status uses them: To revisit and Done keep their dots and buttons (DD-U).
 */
const TICK_PATH = 'M6.5 12.4l4 4L18 6';
const CROSS_PATH = 'M7.5 7.5l9 9M16.5 7.5l-9 9';

/** The box with `path` drawn in it; an empty box when there is none. */
const boxHtml = (name, path) =>
  `<svg class="mark-box mark-box--${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect
    x="2.5" y="2.5" width="19" height="19" rx="2"/>${path ? `<path d="${path}"/>` : ''}</svg>`;

/** A box to tick in a question, ticked or not. */
export const tickBoxHtml = (isTicked) =>
  isTicked ? boxHtml('ticked', TICK_PATH) : boxHtml('empty', '');

/** The marks of a right and a wrong answer; the hidden character is what is read out. */
const answerMarkHtml = (name, path, character) =>
  `<span class="mark-${name}">${boxHtml(name, path)}<span class="visually-hidden">${character}</span></span>`;
export const TICK = answerMarkHtml('tick', TICK_PATH, '✓');
export const CROSS = answerMarkHtml('cross', CROSS_PATH, '✗');
