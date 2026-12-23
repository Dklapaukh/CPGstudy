/*
 * The one warning that something is not safely saved (F31, F37), at the top of every screen: this
 * phone could not keep it, or the database would not take it. Gone once it is saved.
 * Depends on state.js, phoneStorage.js, entryNames.js and constants.js.
 */
import { state } from './state.js';
import { isPhoneFull } from './phoneStorage.js';
import { entryName } from './entryNames.js';
import { MESSAGES, MAX_ENTRY_NOTE_LENGTH } from './constants.js';

/** The ids of waiting changes the database refused as they are now. */
export const refusedIds = () =>
  Object.keys(state.refusedChanges).filter(
    (id) => (state.pendingChanges[id] || {}).t === state.refusedChanges[id],
  );

/** What the warning says now, or '' for nothing. The demo is never saved, so it has none. */
export function saveWarningText() {
  if (!state.isAccount) return '';
  if (isPhoneFull()) return MESSAGES.PHONE_FULL;
  const isTooLong = (id) => (state.pendingChanges[id].n || '').length > MAX_ENTRY_NOTE_LENGTH;
  const [refused] = [...refusedIds(), ...Object.keys(state.pendingChanges).filter(isTooLong)];
  return refused ? MESSAGES.ENTRY_REFUSED(entryName(refused)) : '';
}

/** Shows, changes or hides the warning. */
export function drawSaveWarning() {
  const banner = document.getElementById('save-warning');
  if (!banner) return;
  const text = saveWarningText();
  if (banner.textContent !== text) banner.textContent = text;
  banner.hidden = !text;
}
