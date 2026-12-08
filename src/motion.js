/*
 * One-off animations across redraws (plan section 14, docs/motion.md).
 * Screens are redrawn from the state (style guide rule 7), so an animation cannot be started on
 * the old element. Instead an event handler marks what changed, and the next drawing of that
 * thing adds a `--just-...` class to the new element, which plays its CSS animation once.
 * Depends on state.js.
 */
import { state } from './state.js';

/** Notes that `key` (for example 'status-complete') has just changed, for its next drawing. */
export function markJustChanged(key) {
  state.justChanged.add(key);
}

/** True once for a key marked by markJustChanged, then forgets it, so the animation plays once. */
export function takeJustChanged(key) {
  return state.justChanged.delete(key);
}

/** ` className` when `key` has just changed (and forgets it), otherwise ''. For class lists. */
export function justChangedClass(key, className) {
  return takeJustChanged(key) ? ` ${className}` : '';
}
