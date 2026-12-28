/*
 * Asking someone whose account has only one name for their last name (feature 57, SK-CX): a card on Guidelines that
 * leads to Settings, where it is typed. "Not now" puts it away for a week on this phone.
 * Depends on state.js, fullName.js, phoneStorage.js, supabaseData.js and constants.js.
 */
import { state, saveSession } from './state.js';
import { splitName } from './fullName.js';
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { loadProfileName } from './supabaseData.js';
import { NAME_ASK_KEY } from './constants.js';

const ASK_AGAIN_AFTER_MS = 7 * 24 * 60 * 60 * 1000;
let checkedFor = ''; // the account whose name was read again, once each time the app opens

/** Whether to ask now. */
export function isNameAskDue(now = Date.now()) {
  if (!state.isAccount || splitName(state.label).last) return false;
  const putAway = keptObject(NAME_ASK_KEY)[state.trackerKey] || 0;
  return now - putAway > ASK_AGAIN_AFTER_MS;
}

/** "Not now". */
export function putNameAskAway() {
  const all = { ...keptObject(NAME_ASK_KEY), [state.trackerKey]: Date.now() };
  keepOnPhone(NAME_ASK_KEY, JSON.stringify(all));
}

/** The name may have been added on another phone: read again once, then `redraw` when it changed. */
export async function checkNameOnce(redraw) {
  const me = state.trackerKey;
  if (checkedFor === me) return;
  checkedFor = me;
  try {
    const name = await loadProfileName(me);
    if (!name || name === state.label || state.trackerKey !== me) return;
    state.label = name;
    saveSession();
    redraw();
  } catch {
    // No signal: this phone's copy of the name does until the app next opens.
  }
}
