/*
 * The thin progress bar under a quiz's title (plan section 14 item 15, docs/motion.md MO-G).
 * Every quiz shows one while it runs; the words under it ("question 3 of 10 · score 2") stay.
 * Screens are redrawn from the state, so the bar remembers where it was last drawn and fills from
 * there to where it is now; a redraw that changes nothing does not move it.
 * Depends on nothing.
 */

// Quiz name → the share last drawn. Kept only while the app is open; never saved.
const lastShown = new Map();

/** The share done, from 0 to 1, of `done` out of `total`. */
export function progressShare(done, total) {
  if (!(total > 0)) return 0;
  return Math.min(1, Math.max(0, done / total));
}

/**
 * The bar of quiz `quizName` with `done` of `total` steps done. A new play (nothing done yet)
 * starts empty rather than emptying from the last play's end.
 */
export function progressBarHtml(quizName, done, total) {
  const share = progressShare(done, total);
  const from = done > 0 && lastShown.has(quizName) ? lastShown.get(quizName) : share;
  lastShown.set(quizName, share);
  return `<div class="quiz-progress" role="progressbar" aria-label="Progress"
    aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><span
    class="quiz-progress__fill" style="--progress-from:${from};--progress:${share}"></span></div>`;
}
