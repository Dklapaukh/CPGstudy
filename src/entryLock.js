/*
 * When a skills-log entry locks (feature 51, SK-CQ, docs/skills-log.md): 24 hours after it is first saved it can
 * only be read or deleted. `savedAt` is when the entry, or the shared job or debrief it came from, was first
 * saved, so one job locks for everyone on it at the same time; `addedAt` is when someone else's job or debrief
 * reached this log, whose owner has 24 hours from then for their own part (patient details, private notes).
 * The database keeps the same rule (private.entry_locks_at in supabase/schema.sql). Pure functions, tested in
 * tests/entryLock.test.js. Depends on clock.js and constants.js.
 */
import { serverNow } from './clock.js';
import { LOCK_AFTER_MS, LATE_SAVE_MS, OLD_ENTRIES_LOCK_AT } from './constants.js';

/** OPEN: all of it can be changed; OWN: only this person's own part; LOCKED: nothing. */
export const LOCK_STAGE = { OPEN: 'open', OWN: 'own', LOCKED: 'locked' };

const OLD_ENTRIES_LOCK_TIME = Date.parse(OLD_ENTRIES_LOCK_AT);

/** 24 hours after `time`; 0 for a time not known. */
const dayAfter = (time) => (Number.isFinite(time) && time > 0 ? time + LOCK_AFTER_MS : 0);

/**
 * When what is shared of an entry locks. One from before this feature has no `savedAt` (or an
 * earlier one): those all lock together, at OLD_ENTRIES_LOCK_AT.
 */
export const locksAt = ({ savedAt }) => Math.max(dayAfter(savedAt), OLD_ENTRIES_LOCK_TIME);

/** When this person's own part of an entry locks: with the rest, or 24 hours after it reached them. */
export const ownPartLocksAt = (record) => Math.max(locksAt(record), dayAfter(record.addedAt));

/** Which stage an entry (or its draft) is at. */
export function lockStage(record, now = serverNow()) {
  if (now < locksAt(record)) return LOCK_STAGE.OPEN;
  return now < ownPartLocksAt(record) ? LOCK_STAGE.OWN : LOCK_STAGE.LOCKED;
}

/** True once what is shared of an entry can't be changed. */
export const isLocked = (record, now = serverNow()) => lockStage(record, now) !== LOCK_STAGE.OPEN;

/** True when a form left open past the lock is too late to save as well: over an hour. */
export const isTooLateToSave = (lockTime, now = serverNow()) => now > lockTime + LATE_SAVE_MS;

/** "10:20 am today", "10:20 am tomorrow" or "10:20 am on 29 Dec". */
export function lockTimeInWords(time, now = serverNow()) {
  const date = new Date(time);
  const clock = date.toLocaleTimeString('en-NZ', { hour: 'numeric', minute: '2-digit' });
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isOn = (day) => date.toDateString() === day.toDateString();
  if (isOn(new Date(now))) return `${clock} today`;
  if (isOn(tomorrow)) return `${clock} tomorrow`;
  return `${clock} on ${date.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' })}`;
}
