/*
 * The log form as a sheet (SK-CB, docs/motion.md): it slides up from the bottom over the screen it is
 * opened from, and down again when it is closed. Uses the browser's View Transitions, which keep a
 * picture of the old screen while the new one is drawn; styles/app.css has the movement. A browser
 * without them, or a phone asking for less motion, changes screen at once.
 * Depends on constants.js and mentoring/address.js.
 */
import {
  SCENARIO_HASH_PREFIX,
  SKILLS_DEBRIEF_HASH,
  SKILLS_HASH,
  SKILL_ENTRY_HASH,
  SKILL_LOG_HASH,
  SKILL_SAVED_HASH,
} from '../constants.js';
import { isMentoringAddress } from '../mentoring/address.js';

/** True for a screen the form is opened from and closes to, by its address without the #. */
const isUnderSheet = (id) =>
  id === SKILLS_HASH ||
  id.startsWith(`${SKILLS_HASH}/`) ||
  id.startsWith(`${SKILL_ENTRY_HASH}/`) ||
  id.startsWith(`${SKILLS_DEBRIEF_HASH}/`) ||
  id.startsWith(SCENARIO_HASH_PREFIX) ||
  isMentoringAddress(id);

/**
 * How the form moves between two addresses (without their #; `from` is null at first): 'up' as it
 * opens, 'down' as it closes, or '' for any other change, such as a guideline read from the form.
 */
export function sheetMove(from, to) {
  if (from === null || from === to) return '';
  if (to === SKILL_LOG_HASH) return isUnderSheet(from) || from === SKILL_SAVED_HASH ? 'up' : '';
  return from === SKILL_LOG_HASH && isUnderSheet(to) ? 'down' : '';
}

/** True when the browser can slide the form and less motion is not asked for. */
function canSlide() {
  if (!document.startViewTransition) return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let latest = null; // the slide under way: an earlier one cut short must not end it

/** Draws the next screen with `draw`, sliding the form `move` ('up' or 'down') as it changes. */
export function drawWithSlide(move, draw) {
  if (!move || !canSlide()) {
    draw();
    return;
  }
  const root = document.documentElement;
  root.dataset.sheet = move;
  const slide = document.startViewTransition(draw);
  latest = slide;
  slide.ready.catch(() => {}); // cut short (another tap, the app hidden): the screen is still drawn
  slide.finished.finally(() => {
    if (latest === slide) delete root.dataset.sheet;
  });
}
