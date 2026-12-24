/*
 * Feature 7 and F8: checks whether a new version of the app is published, has the service worker
 * (sw.js) fetch it whole, opens it when asked, and keeps track of which guidelines changed. Everything here is kept on this phone only, in its own
 * storage key, so the saved tracker format {c, l, s, p} and the backend are unchanged.
 * Depends on build.js, state.js, guidelines.js, updates.js, views/updateView.js and content/guidelines.js.
 */
import { state, saveSession } from './state.js';
import { guidelines } from './guidelines.js';
import { isNewerExport, nextUpdateRecord, safeFileList } from './updates.js';
import { drawUpdateStatus } from './views/updateView.js';
import { documentInfo } from '../content/guidelines.js';
import { BUILD } from './build.js';
import {
  VERSION_FILE_URL,
  UPDATE_STORAGE_KEY,
  UPDATE_CHECK_MIN_INTERVAL_MS,
  UPDATE_FETCH_LIMIT_MS,
} from './constants.js';

let storedRecord = null;

/** The saved update record, or null. */
function readStoredRecord() {
  try {
    return JSON.parse(localStorage.getItem(UPDATE_STORAGE_KEY));
  } catch {
    // Blocked or corrupt storage: treated as a first run, so nothing is tagged "Updated".
    return null;
  }
}

/** Saves the update record. */
function writeStoredRecord() {
  try {
    localStorage.setItem(UPDATE_STORAGE_KEY, JSON.stringify(storedRecord));
  } catch {
    // Blocked storage: the tags and the last-check time only last until the page closes.
  }
}

/**
 * Runs once at start-up. Compares the content just loaded with the content this phone had last
 * time, and tags the guidelines whose text changed. Puts the result into the state.
 */
export function recordLoadedContent() {
  const stored = readStoredRecord();
  storedRecord = nextUpdateRecord(stored, documentInfo.exportedOn, guidelines);
  storedRecord.lastCheckedAt = (stored && stored.lastCheckedAt) || 0;
  state.updatedGuidelineIds = new Set(storedRecord.updatedIds);
  state.lastUpdateCheckAt = storedRecord.lastCheckedAt;
  writeStoredRecord();
}

/** Removes the "Updated" tag from a guideline once it has been opened on this phone. */
export function markGuidelineSeen(guidelineId) {
  if (!state.updatedGuidelineIds.delete(guidelineId) || !storedRecord) return;
  storedRecord.updatedIds = [...state.updatedGuidelineIds];
  writeStoredRecord();
}

/** Fetches version.json past every cache. Returns its contents, or null when it can't. */
async function fetchPublishedVersion() {
  try {
    const response = await fetch(`${VERSION_FILE_URL}?checked=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    // Offline or a bad file: the app keeps working on what it has; the next check tries again.
    return null;
  }
}

/** The service worker answering this page, or null (blocked, or the first visit). */
const pageWorker = () => (navigator.serviceWorker && navigator.serviceWorker.controller) || null;

/**
 * Asks the service worker to fetch the published version whole (F8, sw.js). Resolves true once it
 * is on this phone; false when it could not be fetched or no answer came, until the next check.
 */
function newVersionKept(worker) {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const giveUp = setTimeout(resolve, UPDATE_FETCH_LIMIT_MS, false);
    channel.port1.onmessage = ({ data }) => {
      clearTimeout(giveUp);
      channel.port1.close();
      resolve(Boolean(data));
    };
    worker.postMessage('check-for-update', [channel.port2]);
  });
}

/**
 * True when a different version of the app is published and can be opened: whole on this phone,
 * or, without a service worker, from the internet. A copy served without a build number (straight
 * from the repository) goes by the guidelines' date.
 */
async function isNewVersionReady(published) {
  if (!BUILD || !published.build) return hasNewerGuidelines(published);
  const worker = pageWorker();
  if (published.build === BUILD) {
    // Still told, so it forgets a version that has since been taken back (T11).
    if (worker) newVersionKept(worker);
    return false;
  }
  return worker ? newVersionKept(worker) : true;
}

const hasNewerGuidelines = (published) =>
  isNewerExport(documentInfo.exportedOn, published.guidelinesExportedOn);

/** Checks for a new version, at most once a minute. Called on open and on return to the app. */
export async function checkForUpdate() {
  const now = Date.now();
  const sinceLast = now - state.lastUpdateCheckAt; // below 0 when the phone's clock was put back
  if (sinceLast >= 0 && sinceLast < UPDATE_CHECK_MIN_INTERVAL_MS) return;
  if (state.updateCheckInProgress) return;
  state.updateCheckInProgress = true;
  const published = await fetchPublishedVersion();
  if (published) {
    state.lastUpdateCheckAt = now;
    if (storedRecord) storedRecord.lastCheckedAt = now;
    writeStoredRecord();
    state.updateHasGuidelines = hasNewerGuidelines(published);
    state.updateAvailable = await isNewVersionReady(published);
  }
  state.updateCheckInProgress = false;
  drawUpdateStatus();
}

/**
 * "Update now": opens the page again, which starts the new version the service worker has ready.
 * Without a service worker, every file is downloaded first, past the browser's own copies; if any
 * fails (for example no signal) the page is not reloaded, as that would leave a blank page.
 */
export async function applyUpdate() {
  if (state.updateInProgress) return;
  saveSession(); // unsent edits are kept on the phone and sent after the reload
  state.updateInProgress = true;
  state.updateFailed = false;
  drawUpdateStatus();
  if (pageWorker() && BUILD) {
    location.reload();
    return;
  }
  const published = await fetchPublishedVersion();
  const files = safeFileList(published && published.files);
  if (files.length > 0 && (await downloadFiles(files))) {
    location.reload();
    return;
  }
  state.updateInProgress = false;
  state.updateFailed = true;
  drawUpdateStatus();
}

/** Fetches each file past the browser's copy. True when all of them came. */
async function downloadFiles(files) {
  try {
    const responses = await Promise.all(files.map((path) => fetch(path, { cache: 'reload' })));
    return responses.every((response) => response.ok);
  } catch {
    return false; // a network error on any file: applyUpdate tells the person
  }
}
