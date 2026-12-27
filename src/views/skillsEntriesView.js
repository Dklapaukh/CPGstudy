/*
 * All entries (feature 30, #skills/entries, docs/skills-log.md): a search and a type filter over two
 * views of the same entries (SK-CS), a list with a heading for each day, or a calendar of one month
 * whose days open below it.
 * Depends on state.js, logic.js, entryDays.js, skillsLog.js, skillsLogState.js, skillsView.js and
 * constants.js.
 */
import { state } from '../state.js';
import { escapeHtml } from '../logic.js';
import { byDay, calendarView, dateOf, dayOf, firstDays, monthGrid } from '../entryDays.js';
import { matchingEntries } from '../skillsLog.js';
import { skillName } from '../skillsLogState.js';
import { TYPES, namesOnEntry, entryOnDayHtml, segmentHtml, segmentBarHtml } from './skillsView.js';
import { ENTRIES_VIEW, ENTRIES_SHOWN, ENTRY_TYPE_NAMES, MAX_DAY_DOTS } from '../constants.js';

const VIEW_NAMES = [
  [ENTRIES_VIEW.LIST, 'List'],
  [ENTRIES_VIEW.CALENDAR, 'Calendar'],
];
const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** What an entry is found by (SK-AW): its skills, medicines and people. */
const searchedNames = (entry) => [
  ...entry.skills.map(skillName),
  ...entry.meds.map((medicine) => medicine.medicine),
  ...namesOnEntry(entry),
];

/** The search box above the entries. */
function entrySearchHtml() {
  const search = state.pickerSearch['skills-entries'] || '';
  return `<input class="text-input picker-search" id="skills-entries-search" type="search"
    autocomplete="off" data-picker="skills-entries" value="${escapeHtml(search)}"
    aria-label="Search entries by skill or person" placeholder="Search by skill or person">`;
}

/** The filter: every type, or one at a time (SK-J), as a sliding bar. */
function filterHtml() {
  const types = ['', ...TYPES];
  const segments = types.map((type) =>
    segmentHtml(
      type ? ENTRY_TYPE_NAMES[type].filter : 'All',
      state.skillsFilter === type,
      'skills-filter',
      `data-type="${type}"`,
    ),
  );
  return segmentBarHtml('Show', segments.join(''), types.length, types.indexOf(state.skillsFilter));
}

/** List or Calendar. */
function viewBarHtml() {
  const segments = VIEW_NAMES.map(([view, name]) =>
    segmentHtml(name, state.entriesView === view, 'skills-entries-view', `data-view="${view}"`),
  );
  const chosen = VIEW_NAMES.findIndex(([view]) => view === state.entriesView);
  return segmentBarHtml('View', segments.join(''), VIEW_NAMES.length, chosen);
}

/** "Saturday, 19 December", with its year when that is not this one. */
function dayInWords(day) {
  const date = dateOf(day);
  const isThisYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString('en-NZ', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(isThisYear ? {} : { year: 'numeric' }),
  });
}

/** "December 2026". */
const monthInWords = (month) =>
  dateOf(month).toLocaleDateString('en-NZ', { month: 'long', year: 'numeric' });

/** One day's entries under its heading. */
const dayHtml = ({ day, entries }) =>
  `<section class="skills-block" aria-labelledby="skills-day-${day}"><h2 class="skills-label"
    id="skills-day-${day}">${dayInWords(day)}</h2><ul class="skills-list">${entries
      .map(entryOnDayHtml)
      .join('')}</ul></section>`;

/** The list: a block for each day, newest first, about ENTRIES_SHOWN entries until "Show all". */
function listHtml(days, count) {
  const shown = state.skillsShowAll ? days : firstDays(days, ENTRIES_SHOWN);
  const more =
    shown.length < days.length
      ? `<button class="skills-small-button" type="button" data-action="skills-entries-all">Show all ${count}</button>`
      : '';
  return shown.map(dayHtml).join('') + more;
}

/** A dot for each entry of a day, or how many when they would not fit. */
const dotsHtml = (count) =>
  `<span class="skills-month__dots" aria-hidden="true">${
    count > MAX_DAY_DOTS ? `×${count}` : '<i></i>'.repeat(count)
  }</span>`;

/** One place in the month: a button when the day has entries, else its number. */
function calendarDayHtml(day, count, isChosen, isToday) {
  const number = Number(day.slice(-2));
  const today = isToday ? ' aria-current="date"' : '';
  if (!count) return `<span class="skills-month__day"${today}>${number}</span>`;
  return `<button class="skills-month__day" type="button" data-action="skills-entries-day"
    data-day="${day}" aria-pressed="${isChosen}"${today} aria-label="${dayInWords(day)}, ${
      count === 1 ? '1 entry' : `${count} entries`
    }">${number}${dotsHtml(count)}</button>`;
}

/** An arrow beside the month's name; `month` is where it leads, '' at the end of the log. */
const arrowHtml = (arrow, name, month) =>
  `<button class="skills-month__arrow" type="button" data-action="skills-entries-month"
    data-month="${month}" aria-label="${name}"${month ? '' : ' disabled'}>${arrow}</button>`;

/** The calendar: one month, then the entries of the day chosen in it. */
function calendarHtml(days) {
  const chosen = { month: state.entriesMonth, day: state.entriesDay };
  const { month, day, before, after } = calendarView(days, chosen, Date.now());
  const counts = new Map(days.map((one) => [one.day, one.entries.length]));
  const { blanks, days: monthDays } = monthGrid(month);
  const today = dayOf(Date.now());
  const places = monthDays.map((one) =>
    calendarDayHtml(one, counts.get(one) || 0, one === day, one === today),
  );
  const open = days.find((one) => one.day === day);
  const name = monthInWords(month);
  return `<section class="skills-block" aria-labelledby="skills-month-title"><div
    class="skills-label skills-month__header">${arrowHtml('‹', 'Previous month', before)}<h2
    id="skills-month-title" aria-live="polite">${name}</h2>${arrowHtml('›', 'Next month', after)}</div><div
    class="skills-month">${WEEKDAY_LETTERS.map(
      (letter) => `<span class="skills-month__weekday" aria-hidden="true">${letter}</span>`,
    ).join('')}${'<span></span>'.repeat(blanks)}${places.join('')}</div></section>${
      open ? dayHtml(open) : `<p class="skills-note">No entries in ${name}.</p>`
    }`;
}

/** The page: the entries that match the search and type, in the view chosen. */
export function entriesPageHtml(entries) {
  const search = state.pickerSearch['skills-entries'] || '';
  const matching = matchingEntries(entries, search, searchedNames).filter(
    (entry) => !state.skillsFilter || entry.type === state.skillsFilter,
  );
  let body = '<p class="skills-note">No entries match.</p>';
  if (matching.length) {
    const days = byDay(matching);
    body =
      state.entriesView === ENTRIES_VIEW.CALENDAR
        ? calendarHtml(days)
        : listHtml(days, matching.length);
  }
  return `${entrySearchHtml()}${filterHtml()}${viewBarHtml()}<div class="skills-days">${body}</div>`;
}
