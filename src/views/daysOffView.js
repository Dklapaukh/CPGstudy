/*
 * The "Streak days off" group of Settings > General (feature 24): the roster (4 on, 4 off by
 * shift colour, or 3 on, 3 off by today's day of the cycle) and days marked off by hand, with a
 * Remove button for each run of them. Its listeners are attached here; `redraw` (from
 * settingsView.js) draws Settings again after a change.
 * Depends on daysOffState.js, streakState.js and constants.js.
 */
import {
  savedDaysOff,
  saveRoster,
  addDaysOff,
  removeDaysOff,
  cycleDay,
  cycleLength,
  isRosteredOff,
  threeThreeRoster,
  dayFromIsoDate,
  isoDateFromDay,
  shortDate,
  rangeProblem,
  dayRanges,
} from '../daysOffState.js';
import { todayNumber } from '../streakState.js';
import { ROSTER_PATTERN, FOUR_FOUR_SHIFTS, DAYS_OFF_LIMITS } from '../constants.js';

// A pattern chosen whose shift or cycle day is not chosen yet; nothing is saved until it is.
let chosenPattern = null;

const option = (value, text, selected) =>
  `<option value="${value}"${selected ? ' selected' : ''}>${text}</option>`;

/** The roster drop-down: none, 4 on 4 off, or 3 on 3 off. */
function patternRowHtml(pattern) {
  return `<label class="settings-row"><span>Roster</span>
    <select class="settings-select" id="roster-pattern">
    ${option('', 'No roster', !pattern)}
    ${option(ROSTER_PATTERN.FOUR_FOUR, '4 on, 4 off', pattern === ROSTER_PATTERN.FOUR_FOUR)}
    ${option(ROSTER_PATTERN.THREE_THREE, '3 on, 3 off', pattern === ROSTER_PATTERN.THREE_THREE)}
    </select></label>`;
}

/** The shift drop-down for 4 on, 4 off. */
function shiftRowHtml(roster) {
  const shift = roster && roster.shift;
  const shifts = FOUR_FOUR_SHIFTS.map((known) => option(known.id, known.name, known.id === shift));
  return `<label class="settings-row"><span>Shift</span>
    <select class="settings-select" id="roster-shift">${option('', 'Choose', !shift)}
    ${shifts.join('')}</select></label>`;
}

// What each day of the 3 on, 3 off cycle is called in the drop-down.
const CYCLE_DAY_NAMES = [
  'first day on',
  'day on',
  'last day on',
  'first day off',
  'day off',
  'last day off',
];

/** The "today is day" drop-down for 3 on, 3 off (1 to 6). */
function cycleDayRowHtml(roster, today) {
  const todayIs = roster ? cycleDay(roster, today) : null;
  const days = CYCLE_DAY_NAMES.map((name, index) =>
    option(index + 1, `Day ${index + 1} (${name})`, todayIs === index + 1),
  );
  return `<label class="settings-row"><span>Today is</span>
    <select class="settings-select" id="roster-cycle-day">${option('', 'Choose', !todayIs)}
    ${days.join('')}</select></label>`;
}

/** The sentence saying where today falls in the saved roster, or '' with none. */
function rosterSummary(roster, today) {
  if (!roster) return '';
  const where = isRosteredOff(roster, today) ? 'a day off' : 'on shift';
  const position = `day ${cycleDay(roster, today)} of ${cycleLength(roster)}`;
  return `<p class="settings-hint">Today is ${position}: ${where}.</p>`;
}

/** The roster rows: the pattern, then the shift or cycle day it needs, then the summary. */
function rosterHtml(roster, today) {
  const pattern = chosenPattern === null ? (roster ? roster.pattern : '') : chosenPattern;
  const saved = roster && roster.pattern === pattern ? roster : null;
  let detail = '';
  if (pattern === ROSTER_PATTERN.FOUR_FOUR) detail = shiftRowHtml(saved);
  if (pattern === ROSTER_PATTERN.THREE_THREE) detail = cycleDayRowHtml(saved, today);
  return `${patternRowHtml(pattern)}${detail}${rosterSummary(saved, today)}`;
}

/** The runs of marked days off that are recent or still to come, each with Remove. */
function markedListHtml(extraDays, today) {
  const ranges = dayRanges(extraDays).filter(
    (range) => range.to >= today - DAYS_OFF_LIMITS.DAYS_BACK,
  );
  if (!ranges.length) return '';
  const items = ranges.map(({ from, to }) => {
    const text = from === to ? shortDate(from) : `${shortDate(from)} to ${shortDate(to)}`;
    return `<li class="days-off-list__item"><span>${text}</span>
      <button class="settings-switch-button" type="button" data-days-off-remove="${from}"
      data-days-off-to="${to}" aria-label="Remove days off ${text}">Remove</button></li>`;
  });
  return `<ul class="days-off-list">${items.join('')}</ul>`;
}

/** The form for marking days off by hand: first day, last day and Add. */
function markFormHtml(today) {
  const min = isoDateFromDay(today - DAYS_OFF_LIMITS.DAYS_BACK);
  const max = isoDateFromDay(today + DAYS_OFF_LIMITS.DAYS_AHEAD);
  const dateInput = (id, label) =>
    `<label class="days-off-form__field">${label}<input type="date" id="${id}" min="${min}"
      max="${max}" value="${isoDateFromDay(today)}"></label>`;
  return `<div class="days-off-form">${dateInput('days-off-from', 'First day')}
    ${dateInput('days-off-to', 'Last day')}
    <button class="settings-switch-button" type="button" id="days-off-add">Add days off</button>
    </div><p class="settings-hint" id="days-off-message" role="status"></p>`;
}

/** The whole "Streak days off" group. `sharedNote` says the setting is shared, or is ''. */
export function daysOffHtml(sharedNote) {
  const today = todayNumber();
  const { roster, extraDays } = savedDaysOff();
  return `<section class="settings-group days-off-group" aria-label="Streak days off">
    <h2 class="stats-group__title">Streak days off</h2>
    <p class="settings-hint">A day off neither adds to your streak nor breaks it. A quiz on a
    day off still counts. ${sharedNote}</p>
    ${rosterHtml(roster, today)}
    <p class="settings-row settings-row--stacked">Other days off: leave, swaps or sick days</p>
    ${markFormHtml(today)}${markedListHtml(extraDays, today)}</section>`;
}

/** Saves a change to one of the roster drop-downs. */
function changeRoster(select) {
  const value = select.value;
  if (select.id === 'roster-pattern') {
    chosenPattern = value;
    if (!value) saveRoster(null);
    return;
  }
  if (!value) return;
  chosenPattern = null;
  if (select.id === 'roster-shift') saveRoster({ pattern: ROSTER_PATTERN.FOUR_FOUR, shift: value });
  else saveRoster(threeThreeRoster(todayNumber(), Number(value)));
}

/** Marks the chosen range off, or says why it cannot be. Returns true when it was marked. */
function markChosenDays(group) {
  const fromDay = dayFromIsoDate(group.querySelector('#days-off-from').value);
  const toDay = dayFromIsoDate(group.querySelector('#days-off-to').value);
  const today = todayNumber();
  const problem = rangeProblem(fromDay, toDay, today);
  if (problem) {
    group.querySelector('#days-off-message').textContent = problem;
    return false;
  }
  addDaysOff(fromDay, toDay, today);
  return true;
}

/** Connects the group's drop-downs and buttons; `redraw` draws Settings again after a change. */
export function attachDaysOff(app, redraw) {
  const group = app.querySelector('.days-off-group');
  group.addEventListener('change', (event) => {
    if (!event.target.matches('select')) return;
    changeRoster(event.target);
    redraw();
  });
  group.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-days-off-remove]');
    if (remove) {
      removeDaysOff(Number(remove.dataset.daysOffRemove), Number(remove.dataset.daysOffTo));
      redraw();
    } else if (event.target.closest('#days-off-add') && markChosenDays(group)) {
      redraw();
    }
  });
}
