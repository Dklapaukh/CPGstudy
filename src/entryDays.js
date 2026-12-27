/*
 * The skills log's entries by day and month (feature 30, SK-CS, docs/skills-log.md): the headings of
 * the All entries list, and its calendar. Days are the phone's own, as entries show their dates.
 * A day is 'YYYY-MM-DD' and a month 'YYYY-MM', so both sort as text. Pure.
 */
const DAYS_IN_WEEK = 7;
const MONTH_LENGTH = 'YYYY-MM'.length;

const twoDigits = (number) => String(number).padStart(2, '0');

/** The month a time (milliseconds) is in. */
export function monthOf(time) {
  const date = new Date(time);
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}`;
}

/** The day a time (milliseconds) is on. */
export const dayOf = (time) => `${monthOf(time)}-${twoDigits(new Date(time).getDate())}`;

/** A day or month as a Date, at its start on this phone. */
export function dateOf(dayOrMonth) {
  const [year, month, day = 1] = dayOrMonth.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Entries (newest first) as their days: [{ day, entries }], in the same order. */
export function byDay(entries) {
  const days = new Map();
  for (const entry of entries) {
    const day = dayOf(entry.at);
    if (!days.has(day)) days.set(day, []);
    days.get(day).push(entry);
  }
  return [...days].map(([day, onDay]) => ({ day, entries: onDay }));
}

/** The first whole days that hold at least `count` entries between them, so no day is cut short. */
export function firstDays(days, count) {
  let held = 0;
  return days.filter(({ entries }) => {
    const isWanted = held < count;
    held += entries.length;
    return isWanted;
  });
}

/** The month `by` months after `month` (before it when negative). */
export function shiftMonth(month, by) {
  const date = dateOf(month);
  return monthOf(new Date(date.getFullYear(), date.getMonth() + by, 1).getTime());
}

/** A month laid out in weeks from Monday: the empty places before its 1st, and its days. */
export function monthGrid(month) {
  const [year, number] = month.split('-').map(Number);
  const length = new Date(year, number, 0).getDate();
  return {
    blanks: (dateOf(month).getDay() + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK,
    days: Array.from({ length }, (_, index) => `${month}-${twoDigits(index + 1)}`),
  };
}

/**
 * What the calendar shows of `days` (from byDay): the month chosen, or the newest with an entry; the
 * day chosen, or that month's newest ('' for none); and the months its arrows lead to, '' at an end.
 * They reach from the oldest entry's month to this one.
 */
export function calendarView(days, { month: chosenMonth, day: chosenDay }, now) {
  const months = days.map(({ day }) => day.slice(0, MONTH_LENGTH));
  const thisMonth = monthOf(now);
  const newest = months[0] || thisMonth;
  const oldest = months.at(-1) || thisMonth;
  const month = chosenMonth || newest;
  const inMonth = days.filter(({ day }) => day.startsWith(month));
  const shown = inMonth.find(({ day }) => day === chosenDay) || inMonth[0];
  return {
    month,
    day: shown ? shown.day : '',
    before: month > oldest ? shiftMonth(month, -1) : '',
    after: month < (newest > thisMonth ? newest : thisMonth) ? shiftMonth(month, 1) : '',
  };
}
