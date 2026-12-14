/*
 * Days off for the study streak (feature 24): a roster (4 on, 4 off by shift colour; 3 on, 3 off
 * or a custom cycle of 2 to 16 days, from the day of the cycle the learner says today is; or the
 * same days of the week off every week) and days marked off by hand for
 * leave, swaps or sick days. A day off neither adds to the streak nor breaks it; a quiz finished
 * on one still counts. Saved as one extra entry (DAYS_OFF_ENTRY_ID, note = JSON
 * { roster, extraDays }), uploaded and merged like any other entry, so it needs no backend change.
 * Day numbers are local days, as dayNumber in quizSchedule.js counts them.
 * The pure rules are in roster.js. Depends on state.js, sync.js, logic.js, roster.js and
 * constants.js.
 */
import { state, saveSession } from './state.js';
import { scheduleSync } from './sync.js';
import { nextTimestamp } from './logic.js';
import { parseDaysOff, cleanRoster, dayOffChecker } from './roster.js';
import { STATUS, DAYS_OFF_ENTRY_ID, DAYS_OFF_MARKED_KEPT, STREAK_DAYS_KEPT } from './constants.js';

// The pure rules live in roster.js; screens and tests still find them here.
export {
  dayFromIsoDate,
  isoDateFromDay,
  shortDate,
  weekday,
  parseDaysOff,
  cycleLength,
  cycleDay,
  isRosteredOff,
  rosterSummaryText,
  threeThreeRoster,
  customRoster,
  NO_ROSTER_CHOICE,
  CUSTOM_LATER_CHOICE,
  SKIPPED_ROSTER_CHOICE,
  rosterFromChoice,
  dayOffChecker,
  rangeProblem,
  dayRanges,
} from './roster.js';

/* ---------- Saved days off ---------- */

/** The saved days off: { roster, extraDays }. */
export const savedDaysOff = () => {
  const entry = state.entries[DAYS_OFF_ENTRY_ID];
  return parseDaysOff(entry && entry.n);
};

/** True when `day` is a day off for the open tracker. */
export const isDayOff = (day) => dayOffChecker(savedDaysOff())(day);

/** Saves the days off as the entry, uploaded and merged like any other entry. */
function saveDaysOff(daysOff) {
  const previous = state.entries[DAYS_OFF_ENTRY_ID];
  const entry = {
    s: STATUS.INCOMPLETE,
    n: JSON.stringify(daysOff),
    t: nextTimestamp(previous ? previous.t : 0, Date.now()),
  };
  state.entries[DAYS_OFF_ENTRY_ID] = entry;
  state.pendingChanges[DAYS_OFF_ENTRY_ID] = { ...entry };
  saveSession();
  scheduleSync();
}

/** Saves the roster (null for none), keeping the days marked off. */
export function saveRoster(roster) {
  saveDaysOff({ ...savedDaysOff(), roster: cleanRoster(roster) });
}

/**
 * Marks the days `fromDay` to `toDay` off. Days older than the streak keeps are dropped, and only
 * the newest DAYS_OFF_MARKED_KEPT are kept.
 */
export function addDaysOff(fromDay, toDay, today) {
  const daysOff = savedDaysOff();
  const added = Array.from({ length: toDay - fromDay + 1 }, (_, index) => fromDay + index);
  const recent = [...daysOff.extraDays, ...added].filter((day) => day > today - STREAK_DAYS_KEPT);
  const kept = [...new Set(recent)].sort((a, b) => a - b).slice(-DAYS_OFF_MARKED_KEPT);
  saveDaysOff({ ...daysOff, extraDays: kept });
}

/** Takes the days `fromDay` to `toDay` off the marked days. */
export function removeDaysOff(fromDay, toDay) {
  const daysOff = savedDaysOff();
  const extraDays = daysOff.extraDays.filter((day) => day < fromDay || day > toDay);
  saveDaysOff({ ...daysOff, extraDays });
}
