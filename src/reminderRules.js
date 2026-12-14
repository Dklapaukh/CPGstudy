/*
 * Guideline of the day reminders (feature 33, GD-D): the pure rules for when a reminder is due.
 * Each roster has set shift times (GD-10, GD-14 to GD-16); the reminder comes 2 hours into a
 * shift, or the time into it the user chose, never after 23:30 (GD-19, GD-42, GD-43), on days off only on the ones the user chose, at the time they chose (GD-23),
 * never on days marked off by hand, and never once today's guideline is done. Nothing here reads
 * the page or the saved state, so the reminder Edge Function uses the same rules as the app.
 * Times are New Zealand clock times, 'HH:MM'. Depends on roster.js and constants.js.
 */
import { cycleDay, cycleLength, isRosteredOff, weekday, shortDate } from './roster.js';
import {
  ROSTER_PATTERN,
  ROSTER_DAYS_ON,
  WEEKDAY_NAMES,
  FOUR_FOUR_SHIFT_TIMES,
  THREE_THREE_SHIFT_TIMES,
  WEEKLY_SHIFT,
  WEEKLY_SHIFT_TIMES,
  SHIFT_REMINDER_AFTER,
  REMINDER_LATE_LIMIT_MINUTES,
  DAYS_OFF_REMINDER_TIME,
  GUIDELINE_OF_DAY_TIME_ZONE,
} from './constants.js';

const MINUTES_PER_HOUR = 60;
const DAY_MS = 24 * 60 * 60 * 1000;
// How far ahead the next reminder is looked for: a year covers every roster's cycle.
const NEXT_REMINDER_SEARCH_DAYS = 366;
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

/**
 * The reminder time for a shift starting at `start`: `afterStart` minutes in (2 hours unless
 * chosen), but no later than 23:30, so a night shift's reminder stays on its own day (GD-43).
 */
export const shiftReminderTime = (start, afterStart = SHIFT_REMINDER_AFTER.DEFAULT) =>
  clockTimeOf(Math.min(minutesOf(start) + afterStart, minutesOf(SHIFT_REMINDER_AFTER.LATEST)));

/** The times into a shift the reminder can come, in minutes: [30, 60, …, 240] (GD-42). */
export const afterStartChoices = () =>
  Array.from(
    {
      length:
        (SHIFT_REMINDER_AFTER.LAST - SHIFT_REMINDER_AFTER.FIRST) / SHIFT_REMINDER_AFTER.STEP + 1,
    },
    (_, index) => SHIFT_REMINDER_AFTER.FIRST + index * SHIFT_REMINDER_AFTER.STEP,
  );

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

/**
 * The saved reminder settings: { on, daysOff (keys), offTime, afterStart (minutes) }; anything
 * unreadable is off, or the default.
 */
export function parseReminderSettings(note) {
  const settings = {
    on: false,
    daysOff: [],
    offTime: DAYS_OFF_REMINDER_TIME.DEFAULT,
    afterStart: SHIFT_REMINDER_AFTER.DEFAULT,
  };
  try {
    const saved = JSON.parse(note || '{}');
    if (saved.on === true) settings.on = true;
    if (Array.isArray(saved.daysOff)) {
      settings.daysOff = [...new Set(saved.daysOff.filter(Number.isInteger))].sort((a, b) => a - b);
    }
    if (CLOCK_TIME.test(saved.offTime || '')) settings.offTime = saved.offTime;
    if (afterStartChoices().includes(saved.afterStart)) settings.afterStart = saved.afterStart;
    return settings;
  } catch {
    return settings;
  }
}

/**
 * The reminder time on `day` ('HH:MM'), or null for none: the chosen time into the day's shift; on a
 * rostered day off only when the user chose that day off, at their time; none on a day marked
 * off by hand (`extraDays`) or when reminders are off. Every reminder falls after 06:00, so it
 * belongs to the same guideline-of-the-day day as its calendar day.
 */
export function reminderTimeOnDay({ roster, extraDays, settings, day }) {
  if (!settings.on || !rosterHasShiftTimes(roster) || extraDays.includes(day)) return null;
  const shift = shiftOnDay(roster, day);
  if (shift) return shiftReminderTime(shift.start, settings.afterStart);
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

const clockFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: GUIDELINE_OF_DAY_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** New Zealand's calendar day number and clock time ('HH:MM') at `milliseconds`. */
export function newZealandClock(milliseconds) {
  const parts = Object.fromEntries(
    clockFormat.formatToParts(new Date(milliseconds)).map((part) => [part.type, part.value]),
  );
  const day = Date.parse(`${parts.year}-${parts.month}-${parts.day}T00:00:00Z`) / DAY_MS;
  return { day, time: `${parts.hour}:${parts.minute}` };
}

/**
 * The next reminder from `day` at `nowTime` ('HH:MM'), { day, time }, or null for none: today's
 * if its time has not passed and today's guideline is not done (`isDoneToday`), else the first
 * later day with one (GD-44).
 */
export function nextReminder({ roster, extraDays, settings, day, nowTime, isDoneToday = false }) {
  for (let offset = 0; offset < NEXT_REMINDER_SEARCH_DAYS; offset += 1) {
    const time = reminderTimeOnDay({ roster, extraDays, settings, day: day + offset });
    const isPast = offset === 0 && (isDoneToday || minutesOf(time || '00:00') < minutesOf(nowTime));
    if (time !== null && !isPast) return { day: day + offset, time };
  }
  return null;
}

/** The next reminder in words from `today`: "today at 07:30", "tomorrow at …" or "Thu 17 Dec at …". */
export function nextReminderWords(next, today) {
  const names = { 0: 'today', 1: 'tomorrow' };
  return `${names[next.day - today] || shortDate(next.day)} at ${next.time}`;
}
