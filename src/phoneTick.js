/*
 * One light tick of the phone (MO-M, docs/motion.md): as a finger passes a line in the Medicines quiz
 * (views/pushPad.js) and when a piece is placed in Pick the guideline (events.js). Nowhere else unless
 * the owner agrees to it, and never for a right or wrong answer. Depends on nothing.
 */
const TICK_MS = 20; // shorter can be too faint to feel on some phones

/** Ticks once. iPhones don't let web apps vibrate, and a phone may refuse, so nothing relies on it. */
export function tickPhone() {
  try {
    window.navigator.vibrate?.(TICK_MS);
  } catch {
    // refused: what happened still shows on the screen
  }
}
