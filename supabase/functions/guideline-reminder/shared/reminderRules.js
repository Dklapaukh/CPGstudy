/*
 * Guideline of the day reminders (feature 33, GD-D): the pure rules for when a reminder is due.
 * Each roster has set shift times (GD-10, GD-14 to GD-16); the reminder comes 2 hours into a
 * shift (GD-19), on days off only on the ones the user chose, at the time they chose (GD-23),
 * never on days marked off by hand, and never once today's guideline is done. Nothing here reads
 * the page or the saved state, so the reminder Edge Function uses the same rules as the app.
 * Times are New Zealand clock times, 'HH:MM'. Depends on roster.js and constants.js.
 */
import { cycleDay, cycleLength, isRosteredOff, weekday } from './roster.js';
import {
  ROSTER_PATTERN,
  ROSTER_DAYS_ON,
  WEEKDAY_NAMES,
  FOUR_FOUR_SHIFT_TIMES,
  THREE_THREE_SHIFT_TIMES,
  WEEKLY_SHIFT,
  WEEKLY_SHIFT_TIMES,
  REMINDER_AFTER_START_MINUTES,
  REMINDER_LATE_LIMIT_MINUTES,
  DAYS_OFF_REMINDER_TIME,
} from './constants.js';

const MINUTES_PER_HOUR = 60;
const CLOCK_TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
const CYCLE_SHIFT_TIMES = {
  [ROSTER_PATTERN.FOUR_FOUR]: FOUR_FOUR_SHIFT_TIMES,
  [ROSTER_PATTERN.THREE_THREE]: THREE_THREE_SHIFT_TIMES,
};

/** Minutes after midnight of an 'HH:MM' time. */
export const minutesOf = (clockTime) => {
  const [hours, minutes] = clockTime.split(':').map(Number);
  return hours * MINUTES_PER_HOUR + minutes;
};

/** An 'HH:MM' time from minutes after midnight. */
export const clockTimeOf = (minutes) =>
  `${String(Math.floor(minutes / MINUTES_PER_HOUR)).padStart(2, '0')}:${String(
    minutes % MINUTES_PER_HOUR,
  ).padStart(2, '0')}`;

/** True when the roster has set shift times, so the reminder can be turned on (GD-11). */
export const rosterHasShiftTimes = (roster) =>
  Boolean(roster) &&
  [ROSTER_PATTERN.FOUR_FOUR, ROSTER_PATTERN.THREE_THREE, ROSTER_PATTERN.WEEKLY].includes(
    roster.pattern,
  );

/** The shift worked on `day`, { start, end }, or null for a day off or a roster without times. */
export function shiftOnDay(roster, day) {
  if (!rosterHasShiftTimes(roster) || isRosteredOff(roster, day)) return null;
  if (roster.pattern === ROSTER_PATTERN.WEEKLY) {
    const isLate = (roster.lateDays || []).includes(weekday(day));
    return WEEKLY_SHIFT_TIMES[isLate ? WEEKLY_SHIFT.LATE : WEEKLY_SHIFT.EARLY];
  }
  return CYCLE_SHIFT_TIMES[roster.pattern][cycleDay(roster, day) - 1];
}

/** The reminder time for a shift starting at `start`: 2 hours in. */
export const shiftReminderTime = (start) =>
  clockTimeOf(minutesOf(start) + REMINDER_AFTER_START_MINUTES);

/**
 * The days off a reminder can be chosen for: [{ key, label }]. A cycle roster's days of its off
 * stretch ("Day off 1" is the first day after the days on); days of the week by weekday.
 */
export function daysOffChoices(roster) {
  if (!rosterHasShiftTimes(roster)) return [];
  if (roster.pattern === ROSTER_PATTERN.WEEKLY) {
    return roster.daysOff.map((day) => ({ key: day, label: WEEKDAY_NAMES[day] }));
  }
  const daysOn = ROSTER_DAYS_ON[roster.pattern];
  return Array.from({ length: cycleLength(roster) - daysOn }, (_, index) => ({
    key: daysOn + index + 1,
    label: `Day off ${index + 1}`,
  }));
}

/** The key of `day` among daysOffChoices: its weekday, or its day of the cycle. */
const dayOffKey = (roster, day) =>
  roster.pattern === ROSTER_PATTERN.WEEKLY ? weekday(day) : cycleDay(roster, day);

/** The saved reminder settings: { on, daysOff (keys), offTime }; anything unreadable is off. */
export function parseReminderSettings(note) {
  const settings = { on: false, daysOff: [], offTime: DAYS_OFF_REMINDER_TIME.DEFAULT };
  try {
    const saved = JSON.parse(note || '{}');
    if (saved.on === true) settings.on = true;
    if (Array.isArray(saved.daysOff)) {
      settings.daysOff = [...new Set(saved.daysOff.filter(Number.isInteger))].sort((a, b) => a - b);
    }
    if (CLOCK_TIME.test(saved.offTime || '')) settings.offTime = saved.offTime;
    return settings;
  } catch {
    return settings;
  }
}

/**
 * The reminder time on `day` ('HH:MM'), or null for none: 2 hours into the day's shift; on a
 * rostered day off only when the user chose that day off, at their time; none on a day marked
 * off by hand (`extraDays`) or when reminders are off. Every reminder falls after 06:00, so it
 * belongs to the same guideline-of-the-day day as its calendar day.
 */
export function reminderTimeOnDay({ roster, extraDays, settings, day }) {
  if (!settings.on || !rosterHasShiftTimes(roster) || extraDays.includes(day)) return null;
  const shift = shiftOnDay(roster, day);
  if (shift) return shiftReminderTime(shift.start);
  return settings.daysOff.includes(dayOffKey(roster, day)) ? settings.offTime : null;
}

/**
 * True when a reminder should be sent now: its time on `day` has come (`nowTime`, 'HH:MM'), it
 * is at most 3 hours late, none was sent on `day` yet (`lastSentDay`) and the guideline of the
 * day is not done (`isDone`).
 */
export function reminderDue({ roster, extraDays, settings, day, nowTime, lastSentDay, isDone }) {
  if (isDone || lastSentDay === day) return false;
  const time = reminderTimeOnDay({ roster, extraDays, settings, day });
  if (time === null) return false;
  const lateBy = minutesOf(nowTime) - minutesOf(time);
  return lateBy >= 0 && lateBy < REMINDER_LATE_LIMIT_MINUTES;
}

/** The days-off reminder times offered, on the hour: ['07:00', …, '21:00']. */
export const daysOffTimeChoices = () =>
  Array.from(
    { length: DAYS_OFF_REMINDER_TIME.LAST_HOUR - DAYS_OFF_REMINDER_TIME.FIRST_HOUR + 1 },
    (_, index) => clockTimeOf((DAYS_OFF_REMINDER_TIME.FIRST_HOUR + index) * MINUTES_PER_HOUR),
  );
