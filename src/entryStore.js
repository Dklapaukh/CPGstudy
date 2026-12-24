/*
 * The one way an entry is saved: stamped, put in the state, queued for upload, kept on the phone
 * and sent soon after. Everything the app saves for a person (marks, notes, quizzes, the Skill
 * tracker) is an entry, so every feature saves through here.
 * Depends on state.js, sync.js, clock.js, logic.js and constants.js.
 */
import { state, saveSession } from './state.js';
import { scheduleSync } from './sync.js';
import { serverNow } from './clock.js';
import { nextTimestamp } from './logic.js';
import { STATUS } from './constants.js';

/**
 * What the database held before the waiting edits of an entry, { s, n }: kept with the waiting
 * change (`base`) so a change made on another phone meanwhile can be told apart and merged.
 */
function baseOf(id) {
  const waiting = state.pendingChanges[id];
  if (waiting) return waiting.base;
  const { s = STATUS.INCOMPLETE, n = '' } = state.entries[id] || {};
  return { s, n };
}

/** Saves several entries together: [{ id, note, status }], status Incomplete unless given. */
export function saveEntries(changes) {
  changes.forEach(({ id, note, status = STATUS.INCOMPLETE }) => {
    const previous = state.entries[id];
    const entry = { s: status, n: note, t: nextTimestamp(previous ? previous.t : 0, serverNow()) };
    const base = baseOf(id);
    state.entries[id] = entry;
    state.pendingChanges[id] = { ...entry, base };
  });
  saveSession();
  scheduleSync();
}

/** Saves one entry's note (and status, Incomplete unless given) and returns the entry. */
export function saveEntry(id, note, status) {
  saveEntries([{ id, note, status }]);
  return state.entries[id];
}
