/*
 * Keeping text on this phone, in one place, so a full phone (or blocked storage) is never silent
 * (F31): whoever saves learns whether it was kept, and one warning shows on every screen while
 * anything is not. Depends on nothing.
 */
const notKept = new Map(); // storage names whose newest text could not be kept, and that text
let whenChanged = () => {};

/** True while something the app saved could not be kept on this phone. */
export const isPhoneFull = () => notKept.size > 0;

/** Sets what is called each time isPhoneFull changes (main.js: the warning). */
export function listenForFullPhone(listener) {
  whenChanged = listener;
}

/** Records whether `name` was kept, telling the listener when that changes the warning. */
function noteKept(name, text, isKept) {
  const wasFull = isPhoneFull();
  if (isKept) notKept.delete(name);
  else notKept.set(name, text);
  if (wasFull !== isPhoneFull()) whenChanged();
}

/** Keeps `text` under `name` on this phone (null forgets it). Returns whether that worked. */
export function keepOnPhone(name, text) {
  let isKept = true;
  try {
    if (text === null) localStorage.removeItem(name);
    else localStorage.setItem(name, text);
  } catch {
    isKept = false; // full, or blocked by the browser: the listener shows the warning
  }
  noteKept(name, text, isKept);
  return isKept;
}

/** Tries again to keep what a full phone could not, so the warning goes once there is room (T11). */
export const tryKeepingAgain = () =>
  [...notKept].forEach(([name, text]) => keepOnPhone(name, text));

/** The JSON object kept under `name`, or {} when there is none or it can't be read. */
export function keptObject(name) {
  try {
    return JSON.parse(localStorage.getItem(name)) || {};
  } catch {
    return {}; // blocked or damaged: as if nothing was kept
  }
}

/**
 * Asks the browser to protect what the app keeps on this phone (F12): without this it may clear it
 * when space runs low or, on Safari, when the app has not been opened for 7 days. The browser may
 * say no, and nothing more can be done then.
 */
export async function askToKeepStorage() {
  try {
    if (!navigator.storage?.persist || (await navigator.storage.persisted())) return;
    await navigator.storage.persist();
  } catch {
    // Not offered by this browser: the form and the privacy page say the details can be lost.
  }
}
