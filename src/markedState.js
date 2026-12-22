/*
 * Saving when a guideline was last marked Review or Complete, and when last Complete. Stored as one extra entry per
 * guideline (MARKED_ENTRY_PREFIX + guideline id, status always Incomplete, note = the time in
 * milliseconds), so it is saved, uploaded and merged by the same code as the guidelines and needs
 * no backend change. Only pressing Review or Complete calls this: opening a guideline or editing
 * its notes leaves the date alone.
 * The Done date is an entry of its own (DONE_ENTRY_PREFIX, SK-BG), as Review, by hand or after the
 * chosen days, replaces the marked date.
 * Depends on state.js, sync.js and logic.js.
 */
import { state, saveSession } from './state.js';
import { scheduleSync } from './sync.js';
import { nextTimestamp, markedTime, getStatus } from './logic.js';
import { MARKED_ENTRY_PREFIX, DONE_ENTRY_PREFIX, STATUS } from './constants.js';

/** Records that the guideline was marked just now (`markedAt`, in milliseconds). */
export const saveMarkedTime = (guidelineId, markedAt) =>
  saveTime(MARKED_ENTRY_PREFIX + guidelineId, markedAt);

/** Records when the guideline was last marked Done (0 takes it back, for Undo). */
export const saveDoneTime = (guidelineId, doneAt) =>
  saveTime(DONE_ENTRY_PREFIX + guidelineId, doneAt);

/** When the guideline was last marked Done, in milliseconds; 0 never (or before it was kept). */
export function doneTime(guidelineId) {
  const saved = state.entries[DONE_ENTRY_PREFIX + guidelineId];
  if (saved) return Number(saved.n) || 0;
  const isDone = getStatus(state.entries, guidelineId) === STATUS.COMPLETE;
  return isDone ? markedTime(state.entries, guidelineId) : 0;
}

/** Before To revisit takes the marked date's place: keeps a Done date not yet kept by itself. */
export function keepDoneTime(guidelineId) {
  const doneAt = doneTime(guidelineId);
  if (doneAt && !state.entries[DONE_ENTRY_PREFIX + guidelineId]) saveDoneTime(guidelineId, doneAt);
}

/** Saves a time as an entry's note. */
function saveTime(entryId, time) {
  const previous = state.entries[entryId];
  const entry = {
    s: STATUS.INCOMPLETE,
    n: String(time),
    t: nextTimestamp(previous ? previous.t : 0, Date.now()),
  };
  state.entries[entryId] = entry;
  state.pendingChanges[entryId] = { ...entry };
  saveSession();
  scheduleSync();
}
