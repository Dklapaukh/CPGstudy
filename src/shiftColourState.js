/*
 * Whether this person's shift colour is confirmed, and confirming a colleague onto it by their whole email
 * (feature 30, SK-CL, SK-CN, docs/skills-log.md). The database decides who may (confirm_on_my_shift).
 * Depends on state.js, supabaseData.js, sharedJobs.js and constants.js.
 */
import { state } from './state.js';
import { callDatabaseFunction, readAllRows, SignedOutError } from './supabaseData.js';
import { isEmailAddress } from './sharedJobs.js';
import { FOUR_FOUR_SHIFTS, MESSAGES } from './constants.js';

const READ_AGAIN_AFTER_MS = 5 * 1000;
export const SHIFT_CONFIRMED = 'confirmed';

let mine = { account: '', row: null, at: 0 }; // the colour the database has, and its status
let colleague = { typed: '', message: '' }; // the form's box and how the last one went

/** 'waiting', 'confirmed' or 'declined' for `shift`; '' when not known, or the database has another. */
export const shiftStatus = (shift) =>
  mine.account === state.trackerKey && mine.row && mine.row.shift === shift ? mine.row.status : '';

/** Reads this person's own, at most every 5 seconds, then calls `redraw` when it changed. */
export async function readShiftStatus(redraw) {
  const me = state.trackerKey;
  if (!state.isAccount) return;
  if (mine.account !== me) colleague = { typed: '', message: '' };
  else if (Date.now() - mine.at < READ_AGAIN_AFTER_MS) return;
  const before = mine.account === me ? mine.row : null;
  mine = { account: me, row: before, at: Date.now() };
  try {
    const [row = null] = await readAllRows(
      `shift_colours?select=shift,status&person=eq.${encodeURIComponent(me)}&order=person`,
      me,
    );
    if (state.trackerKey !== me) return;
    mine.row = row;
    if (JSON.stringify(row) !== JSON.stringify(before)) redraw();
  } catch {
    mine.at = 0; // no signal: read at the next chance
  }
}

/** The colleague form's { typed, message }. */
export const colleagueForm = () => colleague;

const shiftName = (id) => FOUR_FOUR_SHIFTS.find((known) => known.id === id)?.name || 'your shift';

/** How it went, in words, from confirm_on_my_shift's answer. */
const answerInWords = (answer, email) =>
  ({
    [SHIFT_CONFIRMED]: `${email} is confirmed on your shift.`,
    'no-account': 'No account has that email. Check it with them.',
    'not-yet': `They haven’t chosen ${shiftName(mine.row?.shift)} in the app yet, or only the app’s owner or their manager can confirm them.`,
  })[answer] || MESSAGES.GENERIC_ERROR;

/** Confirms whoever has exactly this email onto this person's own shift; colleagueForm says how it went. */
export async function confirmColleague(typed) {
  const email = typed.trim();
  if (!isEmailAddress(email)) {
    colleague = { typed, message: 'Type their whole email.' };
    return;
  }
  try {
    const answer = await callDatabaseFunction(
      'confirm_on_my_shift',
      { address: email },
      state.trackerKey,
    );
    const isDone = answer === SHIFT_CONFIRMED;
    colleague = { typed: isDone ? '' : typed, message: answerInWords(answer, email) };
  } catch (error) {
    const isRefused = error.status === 403;
    if (isRefused) mine.at = 0; // no longer confirmed oneself: read again
    const message = error instanceof SignedOutError ? MESSAGES.SIGN_IN_AGAIN : MESSAGES.NO_SIGNAL;
    colleague = { typed, message: isRefused ? 'Your own shift is no longer confirmed.' : message };
  }
}
