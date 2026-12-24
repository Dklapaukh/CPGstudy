/*
 * Ignores the second tap of a double tap (F30). The first tap has usually changed the screen, so
 * the second would land on whatever came up in its place: the next answer, the next item's ×, or
 * the same button to undo what was just done. Buttons made to be tapped fast (− and +) are left.
 * Depends on constants.js.
 */
import { SECOND_TAP_MS, SECOND_TAP_DISTANCE, REPEATED_TAP_ACTIONS } from './constants.js';

/**
 * True when tap `next` is the second of a double tap: soon after `last` and close to it. A tap is
 * { time (ms), x, y, action }.
 */
export function isSecondTap(last, next) {
  if (!last || next.time - last.time > SECOND_TAP_MS) return false;
  if (next.action === last.action && REPEATED_TAP_ACTIONS.includes(next.action)) return false;
  return Math.hypot(next.x - last.x, next.y - last.y) <= SECOND_TAP_DISTANCE;
}

/** Stops second taps on buttons and links anywhere in `root` before anything else hears them. */
export function ignoreSecondTaps(root) {
  let last = null;
  root.addEventListener(
    'click',
    (event) => {
      const control = event.target.closest?.('button, a[href], [data-action]');
      // `detail` is 0 for a key press or a screen reader, which never double tap.
      if (!control || !event.detail) return;
      const next = {
        time: event.timeStamp,
        x: event.clientX,
        y: event.clientY,
        action: control.dataset.action || '',
      };
      if (isSecondTap(last, next)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return; // the first tap still counts from when it was made
      }
      last = next;
    },
    true,
  );
}
