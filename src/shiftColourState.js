/*
 * Whether this person's shift colour is confirmed, and confirming a colleague onto it by their whole email
 * (feature 30, SK-CL, SK-CN, docs/skills-log.md). The database decides who may (confirm_on_my_shift).
 * Depends on state.js, supabaseData.js, sharedJobs.js and constants.js.
 */
import { state } from './state.js';
import {
  callDatabaseFunction,
  readAllRows,
  SignedOutError,
  DatabaseRefusedError,
} from './supabaseData.js';
import { isEmailAddress } from './sharedJobs.js';
import { FOUR_FOUR_SHIFTS, MESSAGES } from './constants.js';

const READ_AGAIN_AFTER_MS = 5 * 1000;
const ANSWER_SHOWS_MS = 5 * 1000; // after that a redraw, or the next visit, leaves it out
export const SHIFT_CONFIRMED = 'confirmed';

let mine = { account: '', row: null, at: 0 }; // the colour the database has, and its status
let colleague = { typed: '', message: '', at: 0 }; // the form's box, and how the last one went and when

/** 'waiting', 'confirmed' or 'declined' for `shift`; '' when not known, or the database has another. */
export const shiftStatus = (shift) =>
  mine.account === state.trackerKey && mine.row && mine.row.shift === shift ? mine.row.status : '';

/** Reads this person's own, at most every 5 seconds, then calls `redraw` when it changed. */
export async function readShiftStatus(redraw) {
  const me = state.trackerKey;
  if (!state.isAccount) return;
  if (mine.account !== me) colleague = { typed: '', message: '', at: 0 };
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

/** Another colour was just chosen: nothing is known of it until it has been saved and read again. */
export function forgetShiftStatus() {
  mine = { account: state.trackerKey, row: null, at: Date.now() };
}

/** The colleague form's { typed, message }, the message for a few seconds. */
export const colleagueForm = () => ({
  typed: colleague.typed,
  message: Date.now() - colleague.at < ANSWER_SHOWS_MS ? colleague.message : '',
});

/** Keeps what is being typed, so a redraw of the screen does not lose it. */
export function keepTyped(typed) {
  colleague = { ...colleague, typed };
}

const shiftName = (id) => FOUR_FOUR_SHIFTS.find((known) => known.id === id)?.name || 'your shift';

/** How it went, in words, from confirm_on_my_shift's answer. */
const answerInWords = (answer, email) =>
  ({
    [SHIFT_CONFIRMED]: `${email} is confirmed on your shift.`,
    'no-account': 'No account has that email. Check it with them.',
    'not-yet': `They haven’t chosen ${shiftName(mine.row?.shift)} in the app yet, or only the app’s owner or their manager can confirm them.`,
  })[answer] || MESSAGES.GENERIC_ERROR;

const NOT_ALLOWED_STATUS = 403;

/** Why nobody could be confirmed just now. */
function failureInWords(error) {
  if (error instanceof SignedOutError) return MESSAGES.SIGN_IN_AGAIN;
  if (error.status === NOT_ALLOWED_STATUS) return 'Your own shift is no longer confirmed.';
  return error instanceof DatabaseRefusedError ? MESSAGES.GENERIC_ERROR : MESSAGES.NO_SIGNAL;
}

/** Confirms whoever has exactly this email onto this person's own shift; colleagueForm says how it went. */
export async function confirmColleague(typed) {
  const email = typed.trim();
  if (!isEmailAddress(email)) {
    colleague = { typed, message: 'Type their whole email.', at: Date.now() };
    return;
  }
  colleague = { typed, message: '', at: 0 };
  try {
    const answer = await callDatabaseFunction(
      'confirm_on_my_shift',
      { address: email },
      state.trackerKey,
    );
    const isDone = answer === SHIFT_CONFIRMED;
    // Something else typed while waiting stays.
    const left = isDone && colleague.typed.trim() === email ? '' : colleague.typed;
    colleague = { typed: left, message: answerInWords(answer, email), at: Date.now() };
  } catch (error) {
    if (error.status === NOT_ALLOWED_STATUS) mine.at = 0; // no longer confirmed oneself: read again
    colleague = { ...colleague, message: failureInWords(error), at: Date.now() };
  }
}
