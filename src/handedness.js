/*
 * The hand that pulls the plunger in "Draw up the dose" (DU-AG): the ampoules are on that side of the
 * bench and the magnifier on the other, clear of the hand. Kept on this phone, like "Answer by".
 * Depends on constants.js.
 */
import { HAND, HAND_STORAGE_KEY } from './constants.js';

export const HAND_CHOICES = { [HAND.LEFT]: 'Left', [HAND.RIGHT]: 'Right' };

// The choice made on this visit, so it holds until a reload where storage is blocked.
let chosen = null;

/** The current choice, one of HAND; right until one is chosen. */
export function getHand() {
  let value = chosen;
  if (!value) {
    try {
      value = localStorage.getItem(HAND_STORAGE_KEY);
    } catch {
      // Blocked storage: the default below.
    }
  }
  return Object.hasOwn(HAND_CHOICES, value ?? '') ? value : HAND.RIGHT;
}

/** Saves the choice on this phone; an unknown one is ignored. */
export function saveHand(value) {
  if (!Object.hasOwn(HAND_CHOICES, value)) return;
  chosen = value;
  try {
    localStorage.setItem(HAND_STORAGE_KEY, value);
  } catch {
    // Blocked storage: the choice lasts until the page is reloaded.
  }
}
