/*
 * Run codes (CS-B, docs/custom-scenarios.md): anyone can run a verbal scenario for anyone
 * else, not only a mentor for a mentee. The learner shows a 6-letter code that lasts 30 minutes;
 * the person running the scenario types it under "Save this run to" and the run goes into the
 * learner's own record (the database functions new_run_code, run_code_name, add_run_by_code).
 * Depends on state.js, supabaseData.js and constants.js.
 */
import { state } from './state.js';
import { callDatabaseFunction, SignedOutError, DatabaseRefusedError } from './supabaseData.js';
import { MESSAGES } from './constants.js';

/** How long a run code lasts, as the database sets it (new_run_code). */
export const RUN_CODE_MINUTES = 30;

/** The "Save this run to" choice for someone else, by their code (mentees are account ids). */
export const RUN_FOR_CODE = 'code';

/** The letters a run code is made of: none that look alike (no I, L, O, 0 or 1). */
export const RUN_CODE_LENGTH = 6;
const RUN_CODE_LETTERS = /^[A-HJ-KM-NP-Z2-9]+$/;

/** A typed code as the database keeps it (capitals, no spaces), or '' when it can't be one. */
export function tidyRunCode(text) {
  const code = String(text || '')
    .replace(/\s+/g, '')
    .toUpperCase();
  return code.length === RUN_CODE_LENGTH && RUN_CODE_LETTERS.test(code) ? code : '';
}

/** Makes this account's run code (a new one replaces the old): { code, until } (ms). */
export async function makeRunCode() {
  const code = await callDatabaseFunction('new_run_code', {}, state.trackerKey);
  return { code, until: Date.now() + RUN_CODE_MINUTES * 60 * 1000 };
}

/** The name of the learner whose code this is, or null for a wrong or expired code. */
export const runCodeName = (code) =>
  callDatabaseFunction('run_code_name', { run_code: code }, state.trackerKey);

/**
 * Saves a run (as runForSaving makes it) to the learner whose code this is. Resolves to their
 * name, or null when the code is wrong or has run out; rejects when the save fails.
 */
export const saveRunByCode = (code, scenarioId, run) =>
  callDatabaseFunction(
    'add_run_by_code',
    { run_code: code, scenario: scenarioId, run },
    state.trackerKey,
  );

/** Why a run code call failed, in words. */
export function runCodeFailure(error) {
  if (error instanceof SignedOutError) return MESSAGES.SIGN_IN_AGAIN;
  return error instanceof DatabaseRefusedError ? MESSAGES.GENERIC_ERROR : MESSAGES.NO_SIGNAL;
}
