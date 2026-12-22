/*
 * "Answer by: Moving or Tapping" (Settings › Study, DD-K). Moving pushes up to answer the number
 * questions of the Guideline quiz and to say how sure you are in the Medicines quiz; Tapping keeps
 * the plain buttons. Kept on this phone like the appearance settings (DD-X). Depends on constants.js.
 */
import { ANSWER_BY, ANSWER_BY_STORAGE_KEY } from './constants.js';

export const ANSWER_BY_CHOICES = { [ANSWER_BY.MOVING]: 'Moving', [ANSWER_BY.TAPPING]: 'Tapping' };

// The choice made on this visit, so it holds until a reload where storage is blocked.
let chosen = null;

/** The current choice, one of ANSWER_BY; Moving until one is chosen (DD-L). */
export function getAnswerBy() {
  let value = chosen;
  if (!value) {
    try {
      value = localStorage.getItem(ANSWER_BY_STORAGE_KEY);
    } catch {
      // Blocked storage: the default below.
    }
  }
  return Object.hasOwn(ANSWER_BY_CHOICES, value ?? '') ? value : ANSWER_BY.MOVING;
}

/** Saves the choice on this phone; an unknown one is ignored. */
export function saveAnswerBy(value) {
  if (!Object.hasOwn(ANSWER_BY_CHOICES, value)) return;
  chosen = value;
  try {
    localStorage.setItem(ANSWER_BY_STORAGE_KEY, value);
  } catch {
    // Blocked storage: the choice lasts until the page is reloaded.
  }
}

export const answersByMoving = () => getAnswerBy() === ANSWER_BY.MOVING;
