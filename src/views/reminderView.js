/*
 * The "Guideline of the day reminder" group of Settings > General, under Roster (feature 33,
 * GD-D): "Remind me during my shift", only once a roster with set shift times is chosen (GD-11);
 * the shift times it uses; "Also on days off" with the days and time (GD-23); and on an iPhone
 * outside the Home Screen app, how to add it there (GD-C). Its listeners are attached here;
 * `redraw` (from settingsView.js) draws Settings again after a change.
 * Depends on state.js, daysOffState.js, reminderRules.js, reminderState.js, pushSetup.js,
 * settingsGroup.js and constants.js.
 */
import { state } from '../state.js';
import { savedDaysOff } from '../daysOffState.js';
import {
  rosterHasShiftTimes,
  shiftReminderTime,
  daysOffChoices,
  daysOffTimeChoices,
} from '../reminderRules.js';
import {
  savedReminderSettings,
  saveReminderSettings,
  turnReminderOn,
  turnReminderOff,
} from '../reminderState.js';
import {
  pushSupported,
  isAppleMobile,
  openedFromHomeScreen,
  showInstallPrompt,
  closeInstallPrompt,
} from '../pushSetup.js';
import { settingsGroupHtml } from './settingsGroup.js';
import {
  ROSTER_PATTERN,
  ROSTER_DAYS_ON,
  FOUR_FOUR_SHIFT_TIMES,
  THREE_THREE_SHIFT_TIMES,
  WEEKDAY_NAMES,
  WEEKLY_SHIFT,
  WEEKLY_SHIFT_TIMES,
} from '../constants.js';

const GROUP_LABEL = 'Guideline of the day reminder';
// The message from the last try at turning the reminder on, shown until the next redraw.
let lastMessage = '';
let busy = false;

/** One shift line: "Day 1: 06:00 to 18:00, reminder 08:00". */
const shiftLine = (name, times) =>
  `<li>${name}: ${times.start} to ${times.end}, reminder ${shiftReminderTime(times.start)}</li>`;

/** The roster's shifts with their reminder times, so the person can check them. */
function shiftTimesHtml(roster) {
  let lines;
  if (roster.pattern === ROSTER_PATTERN.WEEKLY) {
    lines = WEEKDAY_NAMES.map((name, index) => {
      if (roster.daysOff.includes(index)) return '';
      const late = (roster.lateDays || []).includes(index);
      return shiftLine(name, WEEKLY_SHIFT_TIMES[late ? WEEKLY_SHIFT.LATE : WEEKLY_SHIFT.EARLY]);
    });
  } else {
    const times =
      roster.pattern === ROSTER_PATTERN.FOUR_FOUR ? FOUR_FOUR_SHIFT_TIMES : THREE_THREE_SHIFT_TIMES;
    lines = times
      .slice(0, ROSTER_DAYS_ON[roster.pattern])
      .map((shift, index) =>
        index + 1 === roster.partTimeOff ? '' : shiftLine(`Day ${index + 1}`, shift),
      );
  }
  return `<ul class="reminder-shifts">${lines.join('')}</ul>`;
}

/** "Also on days off": a button per day off of the roster, and the time when any is chosen. */
function daysOffRemindersHtml(roster, settings) {
  const chips = daysOffChoices(roster).map(({ key, label }) => {
    const on = settings.daysOff.includes(key);
    return `<button class="day-chip${on ? ' day-chip--on' : ''}" type="button"
      data-reminder-day-off="${key}" aria-pressed="${on}"
      aria-label="${label}: ${on ? 'reminder' : 'no reminder'}">
      <span class="day-chip__name">${label}</span>
      <span class="day-chip__state">${on ? 'On' : 'Off'}</span></button>`;
  });
  const times = daysOffTimeChoices().map(
    (time) =>
      `<option value="${time}"${time === settings.offTime ? ' selected' : ''}>${time}</option>`,
  );
  const timeRow = settings.daysOff.length
    ? `<label class="settings-row"><span>Days off at</span>
      <select class="settings-select" id="reminder-off-time">${times.join('')}</select></label>`
    : '';
  return `<p class="settings-row settings-row--stacked">Also on days off: tap the days</p>
    <div class="day-chips">${chips.join('')}</div>${timeRow}`;
}

/** The on/off row, with the shift times and days off once it is on. */
function reminderSwitchHtml(roster, settings) {
  const message = lastMessage
    ? `<p class="settings-hint" role="status">${lastMessage}</p>`
    : '<p class="settings-hint" role="status"></p>';
  const button = `<div class="settings-row"><span>Remind me during my shift</span>
    <button class="settings-switch-button" type="button" id="reminder-switch"
    aria-pressed="${settings.on}"${busy ? ' disabled' : ''}>${settings.on ? 'Turn off' : 'Turn on'}</button></div>`;
  if (!settings.on) return `${button}${message}`;
  return `${button}${message}${shiftTimesHtml(roster)}${daysOffRemindersHtml(roster, settings)}
    <p class="settings-hint">No reminder on days you mark off, or once today's guideline is done.</p>`;
}

/** How to add the app to the Home Screen on an iPhone, with Close (GD-C). */
const installPromptHtml = () => `<div class="install-prompt" role="note">
    <p><b>Add the app to your Home Screen</b></p>
    <ol><li>Tap Share <span aria-hidden="true">(the square with an arrow)</span>.</li>
    <li>Tap Add to Home Screen.</li>
    <li>Open the app from its new icon and turn the reminder on there.</li></ol>
    <button class="settings-switch-button" type="button" id="install-prompt-close">Close</button>
    </div>`;

/** The group's body for this roster and this phone. */
function reminderBodyHtml() {
  const { roster } = savedDaysOff();
  const intro = `<p class="settings-hint">A reminder 2 hours into each shift to do the guideline of
    the day.</p>`;
  if (!roster) return `${intro}<p class="settings-hint">Set your roster above to turn it on.</p>`;
  if (!rosterHasShiftTimes(roster)) {
    return `${intro}<p class="settings-hint">Reminders need a 4 on, 4 off, 3 on, 3 off or days of
      the week roster, which have set shift times.</p>`;
  }
  const isApple = isAppleMobile(navigator.userAgent, navigator.maxTouchPoints || 0);
  if (isApple && !openedFromHomeScreen()) {
    const prompt = showInstallPrompt() ? installPromptHtml() : '';
    return `${intro}<p class="settings-hint">On an iPhone or iPad, reminders work in the app opened
      from your Home Screen.</p>${prompt}`;
  }
  if (!pushSupported()) {
    return `${intro}<p class="settings-hint">This browser can't show reminders.</p>`;
  }
  return intro + reminderSwitchHtml(roster, savedReminderSettings());
}

/** The whole group, for signed-in accounts only (reminders are sent to an account). */
export function reminderHtml() {
  if (!state.isAccount) return '';
  const { roster } = savedDaysOff();
  const isOn = Boolean(roster) && savedReminderSettings().on;
  return settingsGroupHtml(GROUP_LABEL, reminderBodyHtml(), 'reminder-group', {
    icon: 'bell',
    tint: 'blue',
    value: isOn ? 'On' : 'Off',
  });
}

/** Turns the reminder on or off, then redraws with the outcome. */
async function switchReminder(redraw) {
  busy = true;
  redraw();
  const isOn = savedReminderSettings().on;
  lastMessage = isOn ? '' : await turnReminderOn();
  if (isOn) await turnReminderOff();
  busy = false;
  redraw();
}

/** Switches the reminder on or off for one day off of the roster. */
function toggleDayOff(key) {
  const settings = savedReminderSettings();
  const daysOff = settings.daysOff.includes(key)
    ? settings.daysOff.filter((day) => day !== key)
    : [...settings.daysOff, key];
  saveReminderSettings({ ...settings, daysOff });
}

/** Connects the group's buttons and time; `redraw` draws Settings again after a change. */
export function attachReminder(app, redraw) {
  const group = app.querySelector('.reminder-group');
  if (!group) return;
  group.addEventListener('click', (event) => {
    const dayOff = event.target.closest('[data-reminder-day-off]');
    if (dayOff) {
      toggleDayOff(Number(dayOff.dataset.reminderDayOff));
      redraw();
    } else if (event.target.closest('#reminder-switch') && !busy) {
      switchReminder(redraw);
    } else if (event.target.closest('#install-prompt-close')) {
      closeInstallPrompt();
      redraw();
    }
  });
  group.addEventListener('change', (event) => {
    if (event.target.id !== 'reminder-off-time') return;
    saveReminderSettings({ ...savedReminderSettings(), offTime: event.target.value });
    redraw();
  });
}
