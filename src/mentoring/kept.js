/*
 * The mentoring space as last read, kept for this tab only (MS-AG, docs/mentoring.md), so coming
 * back to the Mentoring tab shows it at once while it is read again. Held in sessionStorage, by
 * account, and gone when the tab closes or the account signs out (supabaseAuth.js).
 * Depends on constants.js.
 */
import { MENTORING_KEPT_KEY } from '../constants.js';

/** What was kept for `account`: { pairs, itemsFor, items, rows }, or null. */
export function readKept(account) {
  try {
    const kept = JSON.parse(sessionStorage.getItem(MENTORING_KEPT_KEY));
    return kept && kept.account === account && Array.isArray(kept.pairs) ? kept : null;
  } catch {
    return null; // blocked or unreadable: read from the database as on a first visit
  }
}

/** Keeps the space for `account`. */
export function keepSpace(account, space) {
  try {
    sessionStorage.setItem(MENTORING_KEPT_KEY, JSON.stringify({ account, ...space }));
  } catch {
    // Too big or blocked: the space is read from the database on the next visit, as before.
  }
}
