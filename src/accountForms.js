/*
 * Checks for the Supabase sign-in forms (feature 25) and the messages for Supabase's refusals.
 * Pure functions, tested without a browser. Depends on fullName.js and constants.js.
 */
import { nameProblem } from './fullName.js';
import {
  MESSAGES,
  ACCOUNT_MESSAGES,
  MIN_PASSWORD_LENGTH,
  ALL_PRACTICE_LEVELS,
} from './constants.js';

// The sign-up practice level choice that means every level (PL-C); '' is "Choose your level".
export const ALL_LEVELS_CHOICE = 'all';

/**
 * The practice level a sign-up choice means (PL-C): the level, ALL_PRACTICE_LEVELS for
 * ALL_LEVELS_CHOICE, or null when none was chosen.
 */
export function practiceLevelFromChoice(choice) {
  if (!choice) return null;
  return choice === ALL_LEVELS_CHOICE ? ALL_PRACTICE_LEVELS : choice;
}

// Not a full check (Supabase does that): just enough to catch a missing @ or a stray space.
const LOOKS_LIKE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** What is wrong with the email typed before "Ask the owner to reset it", or '' when it is fine. */
export function resetRequestProblem(email) {
  if (!email) return MESSAGES.RESET_EMAIL_NEEDED;
  if (!LOOKS_LIKE_EMAIL.test(email)) return MESSAGES.EMAIL_INVALID;
  return '';
}

/** What is wrong with a sign-in form's email and password, or '' when it can be sent. */
export function signInFormProblem(email, password) {
  if (!email) return MESSAGES.EMAIL_NEEDED;
  if (!LOOKS_LIKE_EMAIL.test(email)) return MESSAGES.EMAIL_INVALID;
  if (!password) return MESSAGES.PASSWORD_NEEDED;
  return '';
}

/**
 * What is wrong with a Make an account form, or '' when it can be sent. `name` is { first, last }; `shift` the result
 * of rosterFromChoice (null when no shift was chosen); `level` of practiceLevelFromChoice.
 */
export function signupFormProblem({ name, shift, level, email, password }) {
  if (nameProblem(name)) return nameProblem(name);
  if (!shift) return MESSAGES.SHIFT_NEEDED;
  if (level === null) return MESSAGES.LEVEL_NEEDED;
  if (!email) return MESSAGES.EMAIL_NEEDED;
  if (!LOOKS_LIKE_EMAIL.test(email)) return MESSAGES.EMAIL_INVALID;
  if (password.length < MIN_PASSWORD_LENGTH) return MESSAGES.PASSWORD_TOO_SHORT;
  return '';
}

/** What is wrong with the code typed from a new account's email (F7), or '' when it can be sent. */
export const emailCodeProblem = (code) => (/^\d{6,10}$/.test(code) ? '' : MESSAGES.CODE_NEEDED);

/** What is wrong with a Change password form, or '' when it can be sent. */
export function newPasswordProblem(current, next) {
  if (!current) return MESSAGES.PASSWORD_NEEDED;
  if (next.length < MIN_PASSWORD_LENGTH) return MESSAGES.PASSWORD_TOO_SHORT;
  return next === current ? ACCOUNT_MESSAGES.SAME_PASSWORD : '';
}

// Supabase Auth's error codes (its documentation, "Error codes") and what the person is told.
const AUTH_ERROR_MESSAGES = {
  invalid_credentials: MESSAGES.SIGN_IN_REFUSED,
  user_already_exists: MESSAGES.ACCOUNT_EXISTS,
  email_exists: MESSAGES.ACCOUNT_EXISTS,
  weak_password: MESSAGES.PASSWORD_WEAK,
  same_password: ACCOUNT_MESSAGES.SAME_PASSWORD,
  email_address_invalid: MESSAGES.EMAIL_INVALID,
  validation_failed: MESSAGES.EMAIL_INVALID,
  email_not_confirmed: MESSAGES.EMAIL_NOT_CONFIRMED_STAFF, // the app asks for the code instead
  otp_expired: MESSAGES.CODE_WRONG,
  over_request_rate_limit: MESSAGES.TOO_MANY_TRIES,
};

/**
 * The message for a sign-in or sign-up that Supabase refused, from its error code. A code with no
 * message of its own is shown, so the person can pass it on to the owner.
 */
export const authErrorMessage = (code) =>
  AUTH_ERROR_MESSAGES[code] || `${MESSAGES.AUTH_REFUSED} (${code || 'unknown'})`;
