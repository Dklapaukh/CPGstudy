/*
 * Keeps the phone and the backend in step: queued edits are sent, the newest data comes back.
 * An account (feature 25) syncs with the Supabase database. Edits to the demo tracker are never
 * sent: they last until the app is closed.
 * Depends on state.js, supabaseData.js, entryMerge.js, clock.js, saveWarning.js, logic.js. Screen actions are
 * supplied by main.js through setSyncHandlers so this file never imports a screen.
 */
import { state, saveSession } from './state.js';
import {
  loadEntries,
  uploadEntries,
  isStorableChange,
  SignedOutError,
  AccountChangedError,
} from './supabaseData.js';
import { mergeRemote } from './entryMerge.js';
import { clockDifference, serverNow } from './clock.js';
import { drawSaveWarning, refusedIds } from './saveWarning.js';
import { syncSinceTime, syncStatusText } from './logic.js';
import {
  SCREEN,
  MESSAGES,
  SYNC_DELAY_AFTER_EDIT_MS,
  SYNC_DELAY_MORE_PENDING_MS,
  SYNC_DELAY_AFTER_FAILURE_MS,
  SYNC_SINCE_MARGIN_MS,
  MAX_ENTRY_NOTE_LENGTH,
  FULL_SYNC_AT_WAITING,
  CLOCK_AHEAD_ALLOWED_MS,
  STORABLE_ENTRY_ID,
  SKILL_LOG_ENTRY_PREFIX,
} from './constants.js';

const handlers = { refreshScreen: () => {}, signOut: () => {}, jobReplaced: () => {} };

/** Sets the screen functions sync calls back (redraw, sign out, say a job was replaced); avoids an import loop. */
export function setSyncHandlers(newHandlers) {
  Object.assign(handlers, newHandlers);
}

/** How many changes are waiting to be uploaded. */
export function pendingCount() {
  return Object.keys(state.pendingChanges).length;
}

/**
 * The waiting changes that can be uploaded. The database refuses an over-long note, so for an
 * account it stays queued on the phone until it is shortened; so does one it refused (F37), until
 * it is changed.
 */
function sendableIds() {
  const refused = refusedIds();
  return Object.keys(state.pendingChanges).filter(
    (id) =>
      !state.isAccount ||
      (!refused.includes(id) && isStorableChange({ id, ...state.pendingChanges[id] })),
  );
}

// The database cannot hold an over-long note, so one on this phone is unsent even if an older
// version of the app dropped it from the queue.
function requeueOverLongNotes() {
  Object.entries(state.entries).forEach(([id, entry]) => {
    const tooLong = (entry.n || '').length > MAX_ENTRY_NOTE_LENGTH;
    if (tooLong && !state.pendingChanges[id]) state.pendingChanges[id] = { ...entry };
  });
}

/** Updates every save indicator on the screen. */
export function updateSyncStatus() {
  // The demo keeps nothing, so it never says "Saved" (F27).
  const text = !state.isAccount
    ? MESSAGES.DEMO_NOT_KEPT
    : syncStatusText({
        lastSyncFailed: state.lastSyncFailed,
        isOnline: navigator.onLine,
        pendingCount: pendingCount(),
        unsendableCount: pendingCount() - sendableIds().length - refusedIds().length,
        refusedCount: refusedIds().length,
      });
  document.querySelectorAll('.sync-status').forEach((element) => {
    element.textContent = text;
  });
  drawSaveWarning();
}

/** Runs a sync after a short pause, replacing any sync already waiting. */
export function scheduleSync(delayMs = SYNC_DELAY_AFTER_EDIT_MS) {
  clearTimeout(state.syncTimer);
  state.syncTimer = setTimeout(syncNow, delayMs);
}

// An edit made while the request was in flight has a newer t, so it stays queued, now made from
// what was just sent.
function forgetSentChanges(changes) {
  changes.forEach(({ id, s, n, t }) => {
    const pending = state.pendingChanges[id];
    if (!pending) return;
    if (pending.t === t) delete state.pendingChanges[id];
    else pending.base = { s, n };
  });
}

/**
 * Puts right items stamped by a clock that was wrong (F36), now the server's time is known.
 * Waiting edits move by the same difference and never into the future. An item already sent but
 * dated well ahead would keep out newer text, so its date is dropped and the database's version is
 * taken. Returns true when any was dropped.
 */
function correctTimes(clockBefore) {
  const shift = clockDifference() - clockBefore;
  const now = serverNow();
  Object.entries(state.pendingChanges).forEach(([id, change]) => {
    change.t = Math.min(change.t + shift, now);
    if (state.entries[id]) state.entries[id] = { ...state.entries[id], t: change.t };
  });
  const wrong = Object.entries(state.entries).filter(
    ([id, entry]) => !state.pendingChanges[id] && entry.t > now + CLOCK_AHEAD_ALLOWED_MS,
  );
  wrong.forEach(([id, entry]) => (state.entries[id] = { ...entry, t: 0 }));
  return wrong.length > 0;
}

/** Brings the entries that came back into the tracker, together with the edits still waiting. */
function takeRemote(remoteEntries) {
  const merged = mergeRemote(state.entries, state.pendingChanges, remoteEntries, serverNow());
  state.entries = merged.entries;
  state.pendingChanges = merged.pending;
  if (merged.replaced.some((id) => id.startsWith(SKILL_LOG_ENTRY_PREFIX))) handlers.jobReplaced();
  if (merged.changed) handlers.refreshScreen();
}

/**
 * Reads what changed since the last sync. The entries with edits waiting are always read, so an
 * edit is joined with what another phone sent rather than sent over it (F33). A phone with very
 * many waiting reads everything, as the address would be too long.
 */
function readChanges(owner) {
  const waiting = Object.keys(state.pendingChanges).filter((id) => STORABLE_ENTRY_ID.test(id));
  const sent = Object.entries(state.entries).filter(([id]) => !state.pendingChanges[id]);
  const readAll = !state.fullSyncDone || waiting.length > FULL_SYNC_AT_WAITING;
  const since = readAll ? 0 : syncSinceTime(Object.fromEntries(sent), SYNC_SINCE_MARGIN_MS);
  return loadEntries(since, owner, waiting);
}

/** One exchange with the database for account `owner`: reads, joins, then sends what waits. */
async function exchangeWithDatabase(owner) {
  const isStillOpen = () => state.trackerKey === owner;
  requeueOverLongNotes();
  const clockBefore = clockDifference();
  const readEverything = !state.fullSyncDone;
  const remoteEntries = await readChanges(owner);
  if (!isStillOpen()) return; // another tracker was opened while this one synced
  // Dates dropped after reading only what is new: the next sync reads everything.
  state.fullSyncDone = !correctTimes(clockBefore) || readEverything;
  takeRemote(remoteEntries);
  saveSession();
  const changes = sendableIds().map((id) => ({ id, ...state.pendingChanges[id] }));
  if (!changes.length) return;
  const refused = await uploadEntries(changes, owner);
  if (!isStillOpen()) return;
  forgetSentChanges(changes.filter(({ id }) => !refused.includes(id)));
  refused.forEach((id) => {
    state.refusedChanges[id] = changes.find((change) => change.id === id).t;
  });
  saveSession();
}

/** Signs out when the sign-in is gone or changed; otherwise marks the sync to be tried again. */
function handleSyncFailure(error) {
  if (error instanceof AccountChangedError) return handlers.signOut(MESSAGES.ACCOUNT_CHANGED);
  if (error instanceof SignedOutError) return handlers.signOut(MESSAGES.SIGN_IN_AGAIN);
  state.lastSyncFailed = true;
  updateSyncStatus();
  if (sendableIds().length) scheduleSync(SYNC_DELAY_AFTER_FAILURE_MS);
}

/** Sends queued edits (or just asks for the latest data) and merges the reply. */
export async function syncNow() {
  if (state.screen !== SCREEN.TRACKER || !state.trackerKey || state.syncInProgress) return;
  if (!navigator.onLine) {
    state.lastSyncFailed = true;
    updateSyncStatus();
    return;
  }
  state.syncInProgress = true;
  // The demo is shared by every visitor, so its edits stay on this screen only (owner, 29 Nov).
  if (!state.isAccount) state.pendingChanges = {};
  const owner = state.trackerKey;
  try {
    if (state.isAccount) await exchangeWithDatabase(owner);
    if (state.trackerKey !== owner) return;
    state.syncInProgress = false;
    state.lastSyncFailed = false;
    updateSyncStatus();
    if (sendableIds().length) scheduleSync(SYNC_DELAY_MORE_PENDING_MS);
  } catch (error) {
    if (state.trackerKey !== owner) return;
    state.syncInProgress = false;
    handleSyncFailure(error);
  }
}
