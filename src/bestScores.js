/*
 * Best scores kept per practice level, for the Medicine test and Draw up the dose: one extra entry
 * each (note = JSON { levels: { level: { best, at } } }), uploaded and merged like any other entry.
 * Depends on state.js, entryStore.js and medicineTest.js.
 */
import { state } from './state.js';
import { saveEntry } from './entryStore.js';
import { bestScoreKey, parseBestScores, withTestScore } from './medicineTest.js';

/** Every saved best score of an entry, by level key (see parseBestScores). */
function savedScores(entryId) {
  const entry = state.entries[entryId];
  return parseBestScores(entry && entry.n);
}

/** An entry's best score at a practice level: { best (percent), at (milliseconds) }, or null. */
export const savedBestScore = (entryId, practiceLevel) =>
  savedScores(entryId)[bestScoreKey(practiceLevel)] || null;

/** Saves a finished round's percent as the best at its level when it beats or equals the saved one. */
export function saveBestScore(entryId, levelKey, percent) {
  const now = Date.now();
  const { scores, isBest } = withTestScore(savedScores(entryId), levelKey, percent, now);
  if (!isBest) return false;
  saveEntry(entryId, JSON.stringify({ levels: scores }));
  return true;
}
