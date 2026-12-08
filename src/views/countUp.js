/*
 * Numbers that count up from 0 on a finish screen (plan section 14 item 17, docs/motion.md MO-J).
 * The page is drawn with the final number already in place, so it is right without JavaScript,
 * for screen readers and when less motion is asked for; this only replays the count on screen.
 * It runs on numbers inside an element that has just appeared (a `--just-shown` class), once.
 * DOM only. Depends on nothing.
 */

// How long the count takes; the rat's cheer is about as long (--motion-cheer in app.css).
const COUNT_UP_MS = 700;

/** The value shown `elapsed` ms into a count to `target`: eases out, whole numbers only. */
export function countUpValue(target, elapsed, duration = COUNT_UP_MS) {
  const progress = Math.min(1, Math.max(0, elapsed / duration));
  const eased = 1 - (1 - progress) ** 3;
  return Math.round(target * eased);
}

/** True when numbers may count: the browser can draw frames and no less motion is asked for. */
function canCount() {
  if (typeof window.requestAnimationFrame !== 'function') return false;
  const query = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  return !(query && query.matches);
}

/** Counts one element's number up to its data-count-to value, then leaves the final text. */
function countUp(element) {
  const target = Number(element.dataset.countTo);
  if (!(target > 0)) return;
  let start = null;
  const step = (now) => {
    if (start === null) start = now;
    element.textContent = String(countUpValue(target, now - start));
    if (now - start < COUNT_UP_MS && element.isConnected) window.requestAnimationFrame(step);
  };
  window.requestAnimationFrame(step);
}

/** Starts the count of every `.count-up` number inside a just-shown part of `root`. */
export function startCountUps(root) {
  if (!canCount()) return;
  for (const element of root.querySelectorAll('[class*="--just-shown"] .count-up')) {
    countUp(element);
  }
}
