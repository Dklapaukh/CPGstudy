/*
 * Best scores kept per practice level, for the Medicine test and Draw up the dose: one extra entry
 * each (note = JSON { levels: { level: { best, at } } }), uploaded and merged like any other entry.
 * Depends on state.js, sync.js, logic.js, medicineTest.js and constants.js.
 */
import { state, saveSession } from './state.js';
import { scheduleSync } from './sync.js';
import { nextTimestamp } from './logic.js';
import { bestScoreKey, parseBestScores, withTestScore } from './medicineTest.js';
import { STATUS } from './constants.js';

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
  const previous = state.entries[entryId];
  const entry = {
    s: STATUS.INCOMPLETE,
    n: JSON.stringify({ levels: scores }),
    t: nextTimestamp(previous ? previous.t : 0, now),
  };
  state.entries[entryId] = entry;
  state.pendingChanges[entryId] = { ...entry };
  saveSession();
  scheduleSync();
  return true;
}
