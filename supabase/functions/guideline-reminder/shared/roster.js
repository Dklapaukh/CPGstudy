/*
 * Rosters and days off (feature 24), the pure rules: where a day falls in a roster's cycle,
 * whether it is a day off, and checking days to mark off. Nothing here reads the page or the saved
 * state, so the Edge Function that sends Guideline of the day reminders can use it too.
 * Day numbers are local days, as dayNumber in quizSchedule.js counts them.
 * Depends on constants.js only.
 */
import {
  ROSTER_PATTERN,
  ROSTER_DAYS_ON,
  FOUR_FOUR_SHIFTS,
  CUSTOM_CYCLE_DAYS,
  WEEKDAY_NAMES,
  DAYS_OFF_LIMITS,
} from './constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const CUSTOM_DAYS = new RegExp(`^[01]{${CUSTOM_CYCLE_DAYS.MIN},${CUSTOM_CYCLE_DAYS.MAX}}$`);

/** The day number of a 'YYYY-MM-DD' date, or null when it is not one. */
export function dayFromIsoDate(text) {
  const match = ISO_DATE.exec(text || '');
  if (!match) return null;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / DAY_MS;
}

/** The 'YYYY-MM-DD' date of a day number (for date inputs). */
export const isoDateFromDay = (day) => new Date(day * DAY_MS).toISOString().slice(0, 10);

/** A day number as a short date, such as "Mon 1 Dec". */
export const shortDate = (day) =>
  new Date(day * DAY_MS).toLocaleDateString('en-NZ', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });

/** The day of the week of a day number, Monday 0 to Sunday 6 (day 0, 1 Jan 1970, a Thursday). */
export const weekday = (day) => (((day + 3) % 7) + 7) % 7;

/** Whole weekday numbers (0 to 6) without repeats, in order. */
const weekdayList = (days) =>
  [...new Set(days.filter((day) => Number.isInteger(day) && day >= 0 && day < 7))].sort(
    (a, b) => a - b,
  );

/**
 * A 4 on, 4 off or 3 on, 3 off roster with its part-time day kept when it is one of the days on
 * (GD-17: part-time staff on a set roster don't work one of them, which then counts as off).
 */
function withPartTime(clean, roster) {
  const partTime = roster.partTimeOff;
  const isDayOn =
    Number.isInteger(partTime) && partTime >= 1 && partTime <= ROSTER_DAYS_ON[clean.pattern];
  return isDayOn ? { ...clean, partTimeOff: partTime } : clean;
}

/** A saved roster checked and cleaned, or null for none or anything unreadable. */
export function cleanRoster(roster) {
  if (!roster) return null;
  if (roster.pattern === ROSTER_PATTERN.FOUR_FOUR) {
    const known = FOUR_FOUR_SHIFTS.some((shift) => shift.id === roster.shift);
    return known ? withPartTime({ pattern: roster.pattern, shift: roster.shift }, roster) : null;
  }
  if (roster.pattern === ROSTER_PATTERN.THREE_THREE && Number.isInteger(roster.anchor)) {
    return withPartTime({ pattern: roster.pattern, anchor: roster.anchor }, roster);
  }
  const isCustom = roster.pattern === ROSTER_PATTERN.CUSTOM && Number.isInteger(roster.anchor);
  if (isCustom && CUSTOM_DAYS.test(roster.days)) {
    return { pattern: roster.pattern, anchor: roster.anchor, days: roster.days };
  }
  if (roster.pattern === ROSTER_PATTERN.WEEKLY && Array.isArray(roster.daysOff)) {
    const clean = { pattern: roster.pattern, daysOff: weekdayList(roster.daysOff) };
    const lateDays = weekdayList(roster.lateDays || []);
    return lateDays.length ? { ...clean, lateDays } : clean;
  }
  return null;
}

/** The saved days off from an entry's note: { roster, extraDays }; anything unreadable is empty. */
export function parseDaysOff(note) {
  try {
    const saved = JSON.parse(note || '{}');
    const extraDays = Array.isArray(saved.extraDays) ? saved.extraDays : [];
    return {
      roster: cleanRoster(saved.roster),
      extraDays: [...new Set(extraDays.filter(Number.isInteger))].sort((a, b) => a - b),
    };
  } catch {
    return { roster: null, extraDays: [] };
  }
}

/** A day number on which the roster's cycle starts (day 1), or null for none or a weekly one. */
function rosterAnchor(roster) {
  if (!roster || roster.pattern === ROSTER_PATTERN.WEEKLY) return null;
  if (roster.pattern !== ROSTER_PATTERN.FOUR_FOUR) return roster.anchor;
  const shift = FOUR_FOUR_SHIFTS.find((known) => known.id === roster.shift);
  return dayFromIsoDate(shift.firstDayOn);
}

/** Days in one cycle of a cycle roster (8 for 4 on, 4 off). */
export const cycleLength = (roster) =>
  roster.pattern === ROSTER_PATTERN.CUSTOM
    ? roster.days.length
    : 2 * ROSTER_DAYS_ON[roster.pattern];

/** Where `day` falls in the roster's cycle, 1 being its first day; null for none or weekly. */
export function cycleDay(roster, day) {
  const anchor = rosterAnchor(roster);
  if (anchor === null) return null;
  const length = cycleLength(roster);
  return ((((day - anchor) % length) + length) % length) + 1;
}

/** True when `day` is one of the roster's days off. */
export function isRosteredOff(roster, day) {
  if (roster && roster.pattern === ROSTER_PATTERN.WEEKLY) {
    return roster.daysOff.includes(weekday(day));
  }
  const position = cycleDay(roster, day);
  if (position === null) return false;
  if (roster.pattern === ROSTER_PATTERN.CUSTOM) return roster.days[position - 1] === '0';
  return position > ROSTER_DAYS_ON[roster.pattern] || position === roster.partTimeOff;
}

/** The sentence saying where `day` falls in the roster, such as "Today is day 2 of 8: on shift." */
export function rosterSummaryText(roster, day) {
  if (!roster) return '';
  const where = isRosteredOff(roster, day) ? 'a day off' : 'on shift';
  if (roster.pattern === ROSTER_PATTERN.WEEKLY) {
    return `Today, ${WEEKDAY_NAMES[weekday(day)]}: ${where}.`;
  }
  return `Today is day ${cycleDay(roster, day)} of ${cycleLength(roster)}: ${where}.`;
}

/** The 3 on, 3 off roster for someone who says today is day `todayCycleDay` (1 to 6). */
export const threeThreeRoster = (today, todayCycleDay) => ({
  pattern: ROSTER_PATTERN.THREE_THREE,
  anchor: today - (todayCycleDay - 1),
});

/** The custom cycle `days` ('1' on, '0' off) for someone who says today is day `todayCycleDay`. */
export const customRoster = (today, days, todayCycleDay) => ({
  pattern: ROSTER_PATTERN.CUSTOM,
  anchor: today - (todayCycleDay - 1),
  days,
});

// The sign-up form's shift choice: '' (skipped, UR-O), 'none', 'custom' (set up later in
// Settings, so nothing is saved yet), '4:4:<shift id>' or '3:3:<today's cycle day>'.
export const NO_ROSTER_CHOICE = 'none';
export const CUSTOM_LATER_CHOICE = 'custom';
export const SKIPPED_ROSTER_CHOICE = ''; // the shift is optional at sign-up (UR-O)

/**
 * The roster for a sign-up shift choice: { roster } (roster null when skipped, 'none' or
 * 'custom'), or null when the choice is not one the form offers.
 */
export function rosterFromChoice(choice, today) {
  const noRosterYet = [SKIPPED_ROSTER_CHOICE, NO_ROSTER_CHOICE, CUSTOM_LATER_CHOICE];
  if (noRosterYet.includes(choice)) return { roster: null };
  const [pattern, detail] = [choice.slice(0, 3), choice.slice(4)];
  if (pattern === ROSTER_PATTERN.FOUR_FOUR) {
    const roster = cleanRoster({ pattern, shift: detail });
    return roster ? { roster } : null;
  }
  const cycle = Number(detail);
  const isCycleDay = Number.isInteger(cycle) && cycle >= 1 && cycle <= 6;
  if (pattern === ROSTER_PATTERN.THREE_THREE && isCycleDay) {
    return { roster: threeThreeRoster(today, cycle) };
  }
  return null;
}

/** A function telling whether a day is off: rostered off or marked off by hand. */
export function dayOffChecker(daysOff) {
  const marked = new Set(daysOff.extraDays);
  return (day) => marked.has(day) || isRosteredOff(daysOff.roster, day);
}

/**
 * Checks a range of days to mark off against DAYS_OFF_LIMITS. Returns '' when it can be marked,
 * otherwise the reason to show.
 */
export function rangeProblem(fromDay, toDay, today) {
  if (fromDay === null || toDay === null) return 'Choose the first and last day off.';
  if (toDay < fromDay) return 'The last day off is before the first.';
  if (fromDay < today - DAYS_OFF_LIMITS.DAYS_BACK) {
    return `Days off can start at most ${DAYS_OFF_LIMITS.DAYS_BACK} days ago.`;
  }
  if (toDay > today + DAYS_OFF_LIMITS.DAYS_AHEAD) return 'Days off can be at most a year ahead.';
  if (toDay - fromDay + 1 > DAYS_OFF_LIMITS.MAX_RANGE) {
    return `Mark at most ${DAYS_OFF_LIMITS.MAX_RANGE} days at a time.`;
  }
  return '';
}

/** Sorted day numbers grouped into runs of days in a row: [{ from, to }]. */
export function dayRanges(days) {
  const ranges = [];
  days.forEach((day) => {
    const last = ranges[ranges.length - 1];
    if (last && day === last.to + 1) last.to = day;
    else ranges.push({ from: day, to: day });
  });
  return ranges;
}
