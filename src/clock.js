/*
 * The time used to stamp saved items (F36). A phone's clock can be wrong, and the newest edit of an
 * entry wins, so a fast clock would keep old text over newer text. The server's time is noted from
 * its replies and the difference kept on this phone, so edits made offline are stamped right too.
 * Depends on constants.js.
 */
import { CLOCK_DIFFERENCE_KEY, CLOCK_DIFFERENCE_IGNORED_MS } from './constants.js';

/** The difference kept from last time, in milliseconds; 0 when there is none. */
function keptDifference() {
  try {
    return Number(localStorage.getItem(CLOCK_DIFFERENCE_KEY)) || 0;
  } catch {
    return 0; // blocked storage: the phone's own clock is used until the server is heard from
  }
}

let difference = null; // server time less the phone's; null until first needed

/** How far the phone's clock is behind the server's (negative when it is ahead). */
export function clockDifference() {
  if (difference === null) difference = keptDifference();
  return difference;
}

/** The time now by the server's clock, in milliseconds. */
export const serverNow = () => Date.now() + clockDifference();

/**
 * Notes the server's time (milliseconds) as it has just been received. A few seconds either way
 * is the time the reply took, not a wrong clock, so it is ignored.
 */
export function noteServerTime(serverTime) {
  if (!Number.isFinite(serverTime) || serverTime <= 0) return;
  const measured = serverTime - Date.now();
  if (Math.abs(measured - clockDifference()) < CLOCK_DIFFERENCE_IGNORED_MS) return;
  difference = Math.abs(measured) < CLOCK_DIFFERENCE_IGNORED_MS ? 0 : measured;
  try {
    if (difference) localStorage.setItem(CLOCK_DIFFERENCE_KEY, String(difference));
    else localStorage.removeItem(CLOCK_DIFFERENCE_KEY);
  } catch {
    // Blocked storage: the difference is measured again on the next visit.
  }
}
