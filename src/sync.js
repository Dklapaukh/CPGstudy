/*
 * Keeps the phone and the backend in step: queued edits are sent, the newest data comes back.
 * An account (feature 25) syncs with the Supabase database. Edits to the demo tracker are never
 * sent: they last until the app is closed.
 * Depends on state.js, supabaseData.js, logic.js. Screen actions are
 * supplied by main.js through setSyncHandlers so this file never imports a screen.
 */
import { state, saveSession, isDemoLabel } from './state.js';
import {
  loadEntries,
  saveEntries,
  isStorableChange,
  SignedOutError,
  AccountChangedError,
} from './supabaseData.js';
import { mergeRemoteEntries, syncSinceTime, syncStatusText } from './logic.js';
import {
  SCREEN,
  MESSAGES,
  SYNC_DELAY_AFTER_EDIT_MS,
  SYNC_DELAY_MORE_PENDING_MS,
  SYNC_DELAY_AFTER_FAILURE_MS,
  SYNC_SINCE_MARGIN_MS,
  MAX_ENTRY_NOTE_LENGTH,
} from './constants.js';

const handlers = { refreshScreen: () => {}, signOut: () => {} };

/** Sets the screen functions sync calls back (redraw, sign out); avoids an import loop. */
export function setSyncHandlers(newHandlers) {
  Object.assign(handlers, newHandlers);
}

/** How many changes are waiting to be uploaded. */
export function pendingCount() {
  return Object.keys(state.pendingChanges).length;
}

/**
 * The waiting changes that can be uploaded. The database refuses an over-long note, so for an
 * account it stays queued on the phone until it is shortened.
 */
function sendableIds() {
  return Object.keys(state.pendingChanges).filter(
    (id) => !state.isAccount || isStorableChange({ id, ...state.pendingChanges[id] }),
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
  const text = syncStatusText({
    lastSyncFailed: state.lastSyncFailed,
    isOnline: navigator.onLine,
    pendingCount: pendingCount(),
    unsendableCount: pendingCount() - sendableIds().length,
  });
  document.querySelectorAll('.sync-status').forEach((element) => {
    element.textContent = text;
  });
}

/** Runs a sync after a short pause, replacing any sync already waiting. */
export function scheduleSync(delayMs = SYNC_DELAY_AFTER_EDIT_MS) {
  clearTimeout(state.syncTimer);
  state.syncTimer = setTimeout(syncNow, delayMs);
}

/** The waiting changes as a request list, with the timestamps sent for each. */
function takePendingChanges() {
  const sentTimestamps = {};
  const changes = sendableIds().map((id) => {
    const { s, n, t } = state.pendingChanges[id];
    sentTimestamps[id] = t;
    return { id, s, n, t };
  });
  return { changes, sentTimestamps };
}

// An edit made while the request was in flight has a newer t, so it stays queued.
function forgetSentChanges(sentTimestamps) {
  Object.keys(sentTimestamps).forEach((id) => {
    const pending = state.pendingChanges[id];
    if (pending && pending.t === sentTimestamps[id]) delete state.pendingChanges[id];
  });
}

// A newer edit from another device replaces one still waiting here.
function forgetOutdatedChanges() {
  Object.entries(state.pendingChanges).forEach(([id, change]) => {
    if (state.entries[id] && state.entries[id].t > change.t) delete state.pendingChanges[id];
  });
}

/**
 * Sends the changes and returns the entries edited after `since`. Throws when offline or signed
 * out.
 */
async function exchangeWithDatabase(changes, since) {
  // The demo is kept on this phone only and needs no database.
  if (!state.isAccount) return {};
  const userId = state.trackerKey;
  if (changes.length) await saveEntries(changes, userId);
  return loadEntries(since, userId);
}

/** Merges the entries that came back into the tracker and schedules any edits still waiting. */
function acceptReply(remoteEntries, sentTimestamps) {
  forgetSentChanges(sentTimestamps);
  state.fullSyncDone = true;
  state.lastSyncFailed = false;
  const merged = mergeRemoteEntries(state.entries, remoteEntries);
  state.entries = merged.entries;
  forgetOutdatedChanges();
  saveSession();
  updateSyncStatus();
  if (merged.changed) handlers.refreshScreen();
  if (sendableIds().length) scheduleSync(SYNC_DELAY_MORE_PENDING_MS);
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
  if (isDemoLabel(state.label) && !state.isAccount) state.pendingChanges = {};
  if (state.isAccount) requeueOverLongNotes();
  const { changes, sentTimestamps } = takePendingChanges();
  const owner = state.trackerKey;
  try {
    // The first sync each visit fetches everything; later ones only what is newer (see constants).
    const since = state.fullSyncDone ? syncSinceTime(state.entries, SYNC_SINCE_MARGIN_MS) : 0;
    const remoteEntries = await exchangeWithDatabase(changes, since);
    state.syncInProgress = false;
    if (state.trackerKey !== owner) return; // another tracker was opened while this one synced
    acceptReply(remoteEntries, sentTimestamps);
  } catch (error) {
    state.syncInProgress = false;
    if (state.trackerKey === owner) handleSyncFailure(error);
  }
}
