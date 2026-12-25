/*
 * The Roster and Other days off rows of Settings, Notifications and roster (feature 24): the roster (4 on, 4 off by
 * shift colour; 3 on, 3 off by today's day of the cycle; a custom cycle of days ticked on or off,
 * saved with Save roster; or days of the week off), the part-time day or each weekday's shift
 * (feature 33, GD-16, GD-17), and days marked off by hand, with a
 * Remove button for each run of them. Their listeners are attached here; `redraw` (from
 * settingsView.js) draws Settings again after a change.
 * Depends on daysOffState.js, shiftColourState.js, streakState.js, state.js, logic.js, settingsGroup.js and constants.js.
 */
import { settingsGroupHtml } from './settingsGroup.js';
import {
  savedDaysOff,
  saveRoster,
  addDaysOff,
  removeDaysOff,
  cycleDay,
  threeThreeRoster,
  customRoster,
  rosterSummaryText,
  dayFromIsoDate,
  isoDateFromDay,
  shortDate,
  rangeProblem,
  dayRanges,
} from '../daysOffState.js';
import { todayNumber } from '../streakState.js';
import { state } from '../state.js';
import { escapeHtml } from '../logic.js';
import {
  SHIFT_CONFIRMED,
  shiftStatus,
  readShiftStatus,
  colleagueForm,
  confirmColleague,
  forgetShiftStatus,
  keepTyped,
} from '../shiftColourState.js';
import {
  ROSTER_PATTERN,
  FOUR_FOUR_SHIFTS,
  THREE_THREE_DAY_NAMES,
  CUSTOM_CYCLE_DAYS,
  WEEKDAY_NAMES,
  DAYS_OFF_LIMITS,
  ROSTER_DAYS_ON,
  WEEKLY_SHIFT_TIMES,
} from '../constants.js';

// A pattern chosen whose shift or cycle day is not chosen yet; nothing is saved until it is.
let chosenPattern = null;
// The custom cycle being edited, { days: '1100…', todayIs } (todayIs null until chosen); saved
// only by Save roster. null means start again from the saved roster.
let customDraft = null;

// The roster's name in short, shown on the group's title row.
const ROSTER_SHORT_NAMES = {
  [ROSTER_PATTERN.FOUR_FOUR]: '4 on, 4 off',
  [ROSTER_PATTERN.THREE_THREE]: '3 on, 3 off',
  [ROSTER_PATTERN.CUSTOM]: 'Custom',
  [ROSTER_PATTERN.WEEKLY]: 'Weekly',
};

const option = (value, text, selected) =>
  `<option value="${value}"${selected ? ' selected' : ''}>${text}</option>`;

/** The roster drop-down: none, 4 on 4 off, or 3 on 3 off. */
function patternRowHtml(pattern) {
  return `<label class="settings-row"><span>Roster</span>
    <select class="settings-select" id="roster-pattern">
    ${option('', 'No roster', !pattern)}
    ${option(ROSTER_PATTERN.FOUR_FOUR, '4 on, 4 off', pattern === ROSTER_PATTERN.FOUR_FOUR)}
    ${option(ROSTER_PATTERN.THREE_THREE, '3 on, 3 off', pattern === ROSTER_PATTERN.THREE_THREE)}
    ${option(ROSTER_PATTERN.CUSTOM, 'Custom cycle', pattern === ROSTER_PATTERN.CUSTOM)}
    ${option(ROSTER_PATTERN.WEEKLY, 'Days of the week', pattern === ROSTER_PATTERN.WEEKLY)}
    </select></label>`;
}

/** The shift drop-down for 4 on, 4 off. */
function shiftRowHtml(roster) {
  const shift = roster && roster.shift;
  const shifts = FOUR_FOUR_SHIFTS.map((known) => option(known.id, known.name, known.id === shift));
  return `<label class="settings-row"><span>Shift</span>
    <select class="settings-select" id="roster-shift">${option('', 'Choose', !shift)}
    ${shifts.join('')}</select></label>${shift ? shiftConfirmedHtml(shift) : ''}`;
}

/**
 * Whether the shift colour is confirmed (SK-CL) and, once it is, the form that confirms a colleague on the
 * same one by their whole email (SK-CN). The demo has nobody to find.
 */
function shiftConfirmedHtml(shift) {
  if (!state.isAccount) return '';
  const status = shiftStatus(shift);
  const finding = 'others confirmed on it can find you by name to log a job with you, and you them';
  if (status === 'declined') {
    return `<p class="settings-hint">The app’s owner or your manager said this isn’t your shift. Tell them
      if it is.</p>`;
  }
  if (status !== SHIFT_CONFIRMED) {
    return `<p class="settings-hint">Not confirmed yet. The app’s owner is asked, or someone confirmed on
      this shift can confirm you with your email. After that, ${finding}.</p>`;
  }
  const { typed, message } = colleagueForm();
  return `<p class="settings-hint">Your shift is confirmed: ${finding}.</p>
    <form class="sign-in-form" id="shift-colleague-form" novalidate>
      <label class="signup-field" for="shift-colleague">Confirm someone on your shift: their whole
        email</label>
      <input class="text-input" id="shift-colleague" type="email" autocomplete="off"
        autocapitalize="off" spellcheck="false" value="${escapeHtml(typed)}">
      <button class="settings-switch-button" type="submit">Confirm them</button>
    </form>
    <p class="settings-hint" id="shift-colleague-message" role="status">${escapeHtml(message)}</p>`;
}

/** The "today is day" drop-down for 3 on, 3 off (1 to 6). */
function cycleDayRowHtml(roster, today) {
  const todayIs = roster ? cycleDay(roster, today) : null;
  const days = THREE_THREE_DAY_NAMES.map((name, index) =>
    option(index + 1, `Day ${index + 1} (${name})`, todayIs === index + 1),
  );
  return `<label class="settings-row"><span>Today is</span>
    <select class="settings-select" id="roster-cycle-day">${option('', 'Choose', !todayIs)}
    ${days.join('')}</select></label>`;
}

/**
 * "Part time" for a saved 4 on, 4 off or 3 on, 3 off roster (GD-17): full time, or the day on
 * not worked, which then counts as a day off.
 */
function partTimeRowHtml(roster) {
  if (!roster) return '';
  const days = Array.from({ length: ROSTER_DAYS_ON[roster.pattern] }, (_, index) =>
    option(index + 1, `Part time: I don't work day ${index + 1}`, roster.partTimeOff === index + 1),
  );
  return `<label class="settings-row"><span>Part time</span>
    <select class="settings-select" id="roster-part-time">${option('', 'Full time', !roster.partTimeOff)}
    ${days.join('')}</select></label>`;
}

/** The shift of each weekday worked, early or late (GD-16), for the reminder's times. */
function weeklyShiftRowsHtml(roster) {
  if (!roster) return '';
  const times = (shift) => `${WEEKLY_SHIFT_TIMES[shift].start} to ${WEEKLY_SHIFT_TIMES[shift].end}`;
  const rows = WEEKDAY_NAMES.map((name, index) => {
    if (roster.daysOff.includes(index)) return '';
    const isLate = (roster.lateDays || []).includes(index);
    return `<label class="settings-row"><span>${name}</span>
      <select class="settings-select" data-weekly-shift="${index}">
      ${option('early', times('early'), !isLate)}${option('late', times('late'), isLate)}
      </select></label>`;
  });
  return `<p class="settings-hint">Your shift on each day you work.</p>${rows.join('')}`;
}

/** The custom cycle being edited: from the draft, else the saved roster, else 4 on, 4 off. */
function currentCustomDraft(roster, today) {
  if (customDraft) return customDraft;
  if (roster) return { days: roster.days, todayIs: cycleDay(roster, today) };
  const half = CUSTOM_CYCLE_DAYS.DEFAULT / 2;
  return { days: '1'.repeat(half) + '0'.repeat(half), todayIs: null };
}

/**
 * A button for one day, saying On or Off as well as being filled in (on) or dashed (off), so the
 * colour is never the only sign.
 */
const dayChipHtml = (data, name, on) =>
  `<button class="day-chip${on ? ' day-chip--on' : ''}" type="button" ${data}
    aria-pressed="${on}" aria-label="${name}: ${on ? 'on shift' : 'day off'}">
    <span class="day-chip__name">${name}</span>
    <span class="day-chip__state">${on ? 'On' : 'Off'}</span></button>`;

/** The custom cycle: its length, a button per day (tap the days on), today's day and Save roster. */
function customRowsHtml(roster, today) {
  const draft = currentCustomDraft(roster, today);
  const length = draft.days.length;
  const lengths = Array.from(
    { length: CUSTOM_CYCLE_DAYS.MAX - CUSTOM_CYCLE_DAYS.MIN + 1 },
    (_, i) =>
      option(
        CUSTOM_CYCLE_DAYS.MIN + i,
        CUSTOM_CYCLE_DAYS.MIN + i,
        CUSTOM_CYCLE_DAYS.MIN + i === length,
      ),
  );
  const chips = [...draft.days].map((mark, index) =>
    dayChipHtml(`data-custom-day="${index}"`, `Day ${index + 1}`, mark === '1'),
  );
  const days = Array.from({ length }, (_, index) =>
    option(index + 1, `Day ${index + 1}`, draft.todayIs === index + 1),
  );
  return `<label class="settings-row"><span>Days in the cycle</span>
    <select class="settings-select" id="custom-length">${lengths.join('')}</select></label>
    <p class="settings-hint">Tap the days you work in the cycle.</p>
    <div class="day-chips">${chips.join('')}</div>
    <label class="settings-row"><span>Today is</span>
    <select class="settings-select" id="custom-today">${option('', 'Choose', !draft.todayIs)}
    ${days.join('')}</select></label>
    <div class="settings-row"><span></span><button class="settings-switch-button" type="button"
    id="custom-save">Save roster</button></div>
    <p class="settings-hint" id="custom-message" role="status"></p>`;
}

/** Days of the week: a button per day (tap the days on), saved at each tap. */
function weeklyRowsHtml(roster) {
  const daysOff = roster ? roster.daysOff : [];
  const chips = WEEKDAY_NAMES.map((name, index) => {
    const on = !daysOff.includes(index);
    return dayChipHtml(`data-weekday="${index}"`, name.slice(0, 3), on);
  });
  return `<p class="settings-hint">Tap the days you work every week.</p>
    <div class="day-chips">${chips.join('')}</div>`;
}

/** The sentence saying where today falls in the saved roster, or '' with none. */
function rosterSummary(roster, today) {
  if (!roster) return '';
  return `<p class="settings-hint">${rosterSummaryText(roster, today)}</p>`;
}

/** The roster rows: the pattern, then the shift or cycle day it needs, then the summary. */
function rosterHtml(roster, today) {
  const pattern = chosenPattern === null ? (roster ? roster.pattern : '') : chosenPattern;
  const saved = roster && roster.pattern === pattern ? roster : null;
  let detail = '';
  if (pattern === ROSTER_PATTERN.FOUR_FOUR) detail = shiftRowHtml(saved) + partTimeRowHtml(saved);
  if (pattern === ROSTER_PATTERN.THREE_THREE) {
    detail = cycleDayRowHtml(saved, today) + partTimeRowHtml(saved);
  }
  if (pattern === ROSTER_PATTERN.CUSTOM) detail = customRowsHtml(saved, today);
  if (pattern === ROSTER_PATTERN.WEEKLY)
    detail = weeklyRowsHtml(saved) + weeklyShiftRowsHtml(saved);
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

/** The saved roster's name in short, or "None". */
export const rosterShortName = () => ROSTER_SHORT_NAMES[savedDaysOff().roster?.pattern] || 'None';

/** The Roster row, and the row for other days off, each opening in place. */
export function daysOffHtml() {
  const today = todayNumber();
  const { roster, extraDays } = savedDaysOff();
  const marked = markedListHtml(extraDays, today);
  return (
    settingsGroupHtml(
      'Roster',
      `${rosterHtml(roster, today)}<p class="settings-hint">A day off neither adds to your streak nor
      breaks it. A quiz on a day off still counts.</p>`,
      'days-off-group',
      { icon: 'calendar', tint: 'orange', value: rosterShortName() },
    ) +
    settingsGroupHtml(
      'Other days off',
      `<p class="settings-hint">Leave, swaps or sick days.</p>${markFormHtml(today)}${marked}`,
      'days-off-group',
      { icon: 'calendar', tint: 'orange', value: marked ? 'Marked' : 'None' },
    )
  );
}

/** Changes the custom cycle being edited: its length or today's day (saved by Save roster). */
function changeCustomDraft(select) {
  const draft = currentCustomDraft(savedCustom(), todayNumber());
  if (select.id === 'custom-today') {
    customDraft = { ...draft, todayIs: Number(select.value) || null };
    return;
  }
  const length = Number(select.value);
  const days = draft.days.padEnd(length, '1').slice(0, length);
  customDraft = { days, todayIs: draft.todayIs > length ? null : draft.todayIs };
}

/** The saved roster when it is a custom cycle, else null. */
function savedCustom() {
  const { roster } = savedDaysOff();
  return roster && roster.pattern === ROSTER_PATTERN.CUSTOM ? roster : null;
}

/** The saved roster's part-time day when it has `pattern`, as a field to keep, else nothing. */
function keptPartTime(pattern) {
  const { roster } = savedDaysOff();
  const same = roster && roster.pattern === pattern && roster.partTimeOff;
  return same ? { partTimeOff: roster.partTimeOff } : {};
}

/** Saves the part-time day (empty for full time) or a weekday's shift, keeping the rest. */
function changeRosterDetail(select) {
  const { roster } = savedDaysOff();
  if (!roster) return;
  if (select.id === 'roster-part-time') {
    saveRoster({ ...roster, partTimeOff: Number(select.value) || null });
    return;
  }
  const day = Number(select.dataset.weeklyShift);
  const others = (roster.lateDays || []).filter((late) => late !== day);
  saveRoster({ ...roster, lateDays: select.value === 'late' ? [...others, day] : others });
}

/** Saves a change to one of the roster drop-downs. */
function changeRoster(select) {
  const value = select.value;
  if (select.id === 'roster-part-time' || select.dataset.weeklyShift !== undefined) {
    changeRosterDetail(select);
    return;
  }
  if (select.id === 'custom-length' || select.id === 'custom-today') {
    changeCustomDraft(select);
    return;
  }
  if (select.id === 'roster-pattern') {
    chosenPattern = value;
    customDraft = null;
    if (!value) saveRoster(null);
    forgetShiftStatus();
    return;
  }
  if (!value) return;
  chosenPattern = null;
  if (select.id === 'roster-shift') {
    const pattern = ROSTER_PATTERN.FOUR_FOUR;
    saveRoster({ pattern, shift: value, ...keptPartTime(pattern) });
    forgetShiftStatus();
  } else {
    const roster = threeThreeRoster(todayNumber(), Number(value));
    saveRoster({ ...roster, ...keptPartTime(roster.pattern) });
  }
}

/** Switches one day of the custom cycle being edited between on and off. */
function toggleCustomDay(index) {
  const draft = currentCustomDraft(savedCustom(), todayNumber());
  const days = [...draft.days];
  days[index] = days[index] === '1' ? '0' : '1';
  customDraft = { ...draft, days: days.join('') };
}

/** Saves the custom cycle being edited, or says why it cannot be. Returns true when saved. */
function saveCustomDraft(group) {
  const draft = currentCustomDraft(savedCustom(), todayNumber());
  if (!draft.todayIs) {
    group.querySelector('#custom-message').textContent = 'Choose which day of the cycle today is.';
    return false;
  }
  saveRoster(customRoster(todayNumber(), draft.days, draft.todayIs));
  chosenPattern = null;
  customDraft = null;
  return true;
}

/** Switches one day of the week off or on, saving at once. */
function toggleWeekday(index) {
  const { roster } = savedDaysOff();
  const daysOff = roster && roster.pattern === ROSTER_PATTERN.WEEKLY ? roster.daysOff : [];
  const next = daysOff.includes(index)
    ? daysOff.filter((day) => day !== index)
    : [...daysOff, index];
  const lateDays = roster && roster.pattern === ROSTER_PATTERN.WEEKLY ? roster.lateDays : [];
  saveRoster({ pattern: ROSTER_PATTERN.WEEKLY, daysOff: next, lateDays });
  chosenPattern = null;
}

/** Handles a tap on one of the roster's buttons. Returns true when Settings should redraw. */
function clickRoster(target, group) {
  const customDay = target.closest('[data-custom-day]');
  if (customDay) toggleCustomDay(Number(customDay.dataset.customDay));
  const day = target.closest('[data-weekday]');
  if (day) toggleWeekday(Number(day.dataset.weekday));
  if (target.closest('#custom-save')) return saveCustomDraft(group);
  return Boolean(customDay || day);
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

/** Connects the rows' drop-downs and buttons; `redraw` draws Settings again after a change. */
export function attachDaysOff(app, redraw) {
  const group = app.querySelector('.settings-notify');
  const redrawIfShowing = () => group.isConnected && redraw();
  readShiftStatus(redrawIfShowing);
  group.addEventListener('input', (event) => {
    if (event.target.id === 'shift-colleague') keepTyped(event.target.value);
  });
  group.addEventListener('submit', (event) => {
    if (event.target.id !== 'shift-colleague-form') return;
    confirmColleague(group.querySelector('#shift-colleague').value).then(redrawIfShowing);
  });
  group.addEventListener('change', (event) => {
    if (!event.target.matches('.days-off-group select')) return;
    changeRoster(event.target);
    redraw();
  });
  group.addEventListener('click', (event) => {
    if (clickRoster(event.target, group)) {
      redraw();
      return;
    }
    const remove = event.target.closest('[data-days-off-remove]');
    if (remove) {
      removeDaysOff(Number(remove.dataset.daysOffRemove), Number(remove.dataset.daysOffTo));
      redraw();
    } else if (event.target.closest('#days-off-add') && markChosenDays(group)) {
      redraw();
    }
  });
}
