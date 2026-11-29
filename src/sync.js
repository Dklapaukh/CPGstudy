/*
 * Keeps the phone and the backend in step: queued edits are sent, the newest data comes back.
 * Edits to the demo tracker are never sent: they last only until the app is closed.
 * Depends on state.js, api.js, logic.js. Screen actions are supplied by main.js through
 * setSyncHandlers so this file never imports a screen.
 */
import { state, saveSession, isDemoLabel } from './state.js';
import { sendRequest } from './api.js';
import { mergeRemoteEntries, syncSinceTime, syncStatusText } from './logic.js';
import {
  SCREEN,
  MESSAGES,
  SYNC_DELAY_AFTER_EDIT_MS,
  SYNC_DELAY_MORE_PENDING_MS,
  SYNC_DELAY_AFTER_FAILURE_MS,
  SYNC_SINCE_MARGIN_MS,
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

/** Updates every save indicator on the screen. */
export function updateSyncStatus() {
  const text = syncStatusText({
    lastSyncFailed: state.lastSyncFailed,
    isOnline: navigator.onLine,
    pendingCount: pendingCount(),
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
  const changes = Object.keys(state.pendingChanges).map((id) => {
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

/** Sends queued edits (or just asks for the latest data) and merges the reply. */
export async function syncNow() {
  if (state.screen !== SCREEN.TRACKER || !state.passcode || state.syncInProgress) return;
  if (!navigator.onLine) {
    state.lastSyncFailed = true;
    updateSyncStatus();
    return;
  }
  state.syncInProgress = true;
  // The demo is shared by every visitor, so its edits stay on this screen only (owner, 29 Nov).
  if (isDemoLabel(state.label)) state.pendingChanges = {};
  const { changes, sentTimestamps } = takePendingChanges();
  const code = state.passcode;
  try {
    // The first sync each visit fetches everything; later ones only what is newer (see constants).
    const since = state.fullSyncDone ? syncSinceTime(state.entries, SYNC_SINCE_MARGIN_MS) : 0;
    const request = changes.length
      ? { action: 'save', code, changes, since }
      : { action: 'load', code, since };
    const response = await sendRequest(request);
    state.syncInProgress = false;
    if (response && !response.ok && response.error === 'not-found') {
      handlers.signOut(MESSAGES.CODE_NOT_RECOGNISED);
      return;
    }
    if (!response || !response.ok) throw new Error('The server did not accept the request');
    forgetSentChanges(sentTimestamps);
    state.fullSyncDone = true;
    state.lastSyncFailed = false;
    if (response.label) state.label = response.label;
    const merged = mergeRemoteEntries(state.entries, response.data || {});
    state.entries = merged.entries;
    saveSession();
    updateSyncStatus();
    if (merged.changed) handlers.refreshScreen();
    if (pendingCount()) scheduleSync(SYNC_DELAY_MORE_PENDING_MS);
  } catch {
    state.syncInProgress = false;
    state.lastSyncFailed = true;
    updateSyncStatus();
    if (pendingCount()) scheduleSync(SYNC_DELAY_AFTER_FAILURE_MS);
  }
}
