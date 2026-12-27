/*
 * Settings: "mark guidelines for review N days after they were marked Complete" (saved with the
 * tracker as APP_SETTINGS_ENTRY_ID, so it is uploaded and merged like any other entry). Dark mode
 * is in theme.js. Depends on state.js, entryStore.js, logic.js, guidelines.js and
 * markedState.js.
 */
import { state } from './state.js';
import { saveEntry, saveEntries } from './entryStore.js';
import { getStatus, markedTime, noteObject } from './logic.js';
import { guidelines } from './guidelines.js';
import { keepDoneTime } from './markedState.js';
import {
  APP_SETTINGS_ENTRY_ID,
  MARKED_ENTRY_PREFIX,
  REVIEW_AFTER_DAYS,
  STATUS,
} from './constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/* ---------- Mark for review after N days (the tracker) ---------- */

/** A whole number of days within REVIEW_AFTER_DAYS; anything else gives the default. */
function clampDays(value) {
  const days = Math.round(Number(value));
  if (!Number.isFinite(days)) return REVIEW_AFTER_DAYS.DEFAULT;
  return Math.min(REVIEW_AFTER_DAYS.MAX, Math.max(REVIEW_AFTER_DAYS.MIN, days));
}

/** The saved settings object, or {} when there is none or it cannot be read. */
const storedSettings = () => noteObject(state.entries[APP_SETTINGS_ENTRY_ID]);

/** Days after Complete before a guideline goes back to Needs review; 0 means never. */
export const getReviewAfterDays = () => clampDays(storedSettings().reviewAfterDays);

/** Saves the review-after days setting and applies it straight away. */
export function saveReviewAfterDays(value) {
  const settings = { ...storedSettings(), reviewAfterDays: clampDays(value) };
  saveEntry(APP_SETTINGS_ENTRY_ID, JSON.stringify(settings));
  applyAutoReview();
}

/* ---------- Mentoring's set-up card, skipped (feature 54, MS-AN) ---------- */

const skippedSetUps = () => storedSettings().mentoringSetUpSkipped || {};

/** Whether this mentor skipped the set-up card of the space with this mentee, on any phone. */
export const isSetUpSkipped = (menteeId) => skippedSetUps()[menteeId] === true;

/** Keeps that the set-up card was skipped, with the account, so it stays away everywhere. */
export function skipSetUp(menteeId) {
  const mentoringSetUpSkipped = { ...skippedSetUps(), [menteeId]: true };
  saveEntry(APP_SETTINGS_ENTRY_ID, JSON.stringify({ ...storedSettings(), mentoringSetUpSkipped }));
}

/**
 * Ids of Complete guidelines marked at least `days` days before `now`. Pure: takes the
 * guidelines and entries, returns ids. Nothing when `days` is 0.
 */
export function dueForReviewIds(allGuidelines, entries, days, now) {
  if (!days) return [];
  return allGuidelines
    .filter((guideline) => getStatus(entries, guideline.id) === STATUS.COMPLETE)
    .filter((guideline) => {
      const markedAt = markedTime(entries, guideline.id);
      return markedAt > 0 && now - markedAt >= days * DAY_MS;
    })
    .map((guideline) => guideline.id);
}

/**
 * Moves every Complete guideline that is due back to Needs review, keeping its notes, and
 * records the date it was marked, as pressing Review would. Returns how many changed.
 */
export function applyAutoReview(now = Date.now()) {
  const ids = dueForReviewIds(guidelines, state.entries, getReviewAfterDays(), now);
  ids.forEach(keepDoneTime); // the Done dates outlast To revisit (SK-BG)
  if (ids.length) {
    saveEntries(
      ids.flatMap((id) => [
        { id, note: state.entries[id].n || '', status: STATUS.REVIEW },
        { id: MARKED_ENTRY_PREFIX + id, note: String(now) },
      ]),
    );
  }
  return ids.length;
}
