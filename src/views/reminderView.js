/*
 * The Guideline of the day reminder on Settings' Notifications and roster screen (feature 33,
 * GD-D; notifyView.js): its switch, only once a roster with set shift times is chosen (GD-11);
 * the shift times it uses; "Also on days off" with the days and time (GD-23). Before the phone asks for
 * notifications it says to tap Allow (GD-39); when they are blocked it shows where to allow them
 * for this phone (GD-40), and turns the reminder on by itself once they are (GD-41). Its
 * switch moves at once and saves behind that (SR-M); while on, the next reminder is shown
 * (GD-44). Its listeners are attached here; `redraw` (from settingsView.js) draws Settings again
 * after a change.
 * Depends on daysOffState.js, guidelineOfDayState.js, reminderRules.js,
 * reminderState.js, pushSetup.js, settingsGroup.js and constants.js.
 */
import { savedDaysOff } from '../daysOffState.js';
import { guidelineOfDayDoneOn } from '../guidelineOfDayState.js';
import {
  rosterHasShiftTimes,
  shiftReminderTime,
  daysOffChoices,
  daysOffTimeChoices,
  afterStartChoices,
  newZealandClock,
  nextReminder,
  nextReminderWords,
} from '../reminderRules.js';
import {
  savedReminderSettings,
  saveReminderSettings,
  turnReminderOn,
  turnReminderOff,
  isReminderOnHere,
  isReminderOnElsewhere,
  checkThisPhone,
} from '../reminderState.js';
import { thisPermissionHelp, watchPermission } from '../pushSetup.js';
import { settingsSectionHtml, settingsCardHtml } from './settingsGroup.js';
import { settingsSwitchHtml, changeSwitch } from './settingsSwitch.js';
import {
  ROSTER_PATTERN,
  ROSTER_DAYS_ON,
  FOUR_FOUR_SHIFT_TIMES,
  THREE_THREE_SHIFT_TIMES,
  WEEKDAY_NAMES,
  WEEKLY_SHIFT,
  WEEKLY_SHIFT_TIMES,
  APP_NAME,
} from '../constants.js';

const LABEL = 'Guideline of the day reminder';
// The message from the last try at turning the reminder on, shown until the next try.
let lastMessage = '';
let busy = false;
// Where the switch was moved to, shown while busy (SR-M).
let movedTo = false;
// True from turning the reminder on until the next tap or change in the group: the next reminder
// line then starts "Reminder on." (GD-44).
let justTurnedOn = false;
// True once the phone refused the reminder or its question was closed: allowing notifications
// then turns the reminder on by itself (GD-41).
let waitingForPermission = false;
let watching = false;
// The permission help last drawn, so coming back redraws only when it changed.
let drawnHelp = '';
// The latest Settings redraw, for the permission watcher.
let redrawSettings = () => {};

// Chrome's site settings icon (two sliders), drawn in the address bar picture.
const SLIDERS_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"
  fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
  <path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/></svg>`;

/** A small picture of the browser's address bar with the site settings icon ringed. */
const addressBarHtml = () => `<div class="address-bar" aria-hidden="true">
    <span class="address-bar__icon">${SLIDERS_ICON}</span>
    <span class="address-bar__url">${location.host}</span></div>`;

// On for the account but not set up on this phone, as after moving to the new app (GD-46).
const ON_ELSEWHERE =
  'The reminder is on for your account, but not on this phone yet. Turn it on to get it here.';

const COME_BACK = 'Come back here: the reminder turns on by itself.';
const TURN_ON_AFTER = 'Come back here and turn on what you want.';

// Where to allow notifications, for each kind of blocked phone (GD-40); `last` is the last step.
const BLOCKED_STEPS = {
  'android-browser': (last) => `${addressBarHtml()}<ol>
    <li>Tap the icon to the left of the web address (circled above).</li>
    <li>Tap Permissions (or Site settings), then Notifications, and choose Allow.</li>${last}</ol>
    <p class="settings-hint">Still blocked? In your phone's Settings, go to Apps, Chrome,
    Notifications and turn them on.</p>`,
  'android-app': (last) => `<ol>
    <li>On your Home Screen, hold the ${APP_NAME} icon and tap App info (the ⓘ).</li>
    <li>Tap Notifications and turn them on.</li>${last}</ol>`,
  'apple-app': (last) => `<ol>
    <li>Open your iPhone's Settings and tap Notifications.</li>
    <li>Tap ${APP_NAME} and turn on Allow Notifications.</li>${last}</ol>`,
  browser: (last) => `${addressBarHtml()}<ol>
    <li>Click the icon to the left of the web address (circled above).</li>
    <li>Find Notifications and choose Allow.</li>${last}</ol>`,
};

/** How to allow notifications when they are blocked, ending with `lastStep`, or '' when they are not. */
const allowStepsHtml = (help, lastStep) =>
  BLOCKED_STEPS[help]
    ? `<div class="permission-steps" role="note">
    <p><b>Allow notifications</b></p>${BLOCKED_STEPS[help](`<li>${lastStep}</li>`)}</div>`
    : '';

/**
 * How to allow notifications while this phone has not: before it asks, that it will (GD-39); once
 * blocked, the steps. Only a reminder already asked for turns itself on afterwards.
 */
export function permissionHelpHtml() {
  const help = thisPermissionHelp();
  drawnHelp = help;
  if (help === 'ask' && !lastMessage) {
    return `<p class="settings-hint">When you turn one on, your phone may ask to show notifications:
      tap Allow.</p>`;
  }
  return allowStepsHtml(help, waitingForPermission ? COME_BACK : TURN_ON_AFTER);
}

/** One shift line: "Day 1: 06:00 to 18:00, reminder 08:00". */
const shiftLine = (name, times, afterStart) =>
  `<li>${name}: ${times.start} to ${times.end}, reminder ${shiftReminderTime(
    times.start,
    afterStart,
  )}</li>`;

/** A time into the shift in words: "30 minutes in", "1 hour in", "1½ hours in" (GD-42). */
function afterStartLabel(minutes) {
  if (minutes < 60) return `${minutes} minutes in`;
  const hours = `${Math.floor(minutes / 60)}${minutes % 60 ? '½' : ''}`;
  return `${hours} ${hours === '1' ? 'hour' : 'hours'} in`;
}

/** "Shift reminder": how long into each shift it comes (GD-42). */
function afterStartHtml(settings) {
  const options = afterStartChoices().map(
    (minutes) =>
      `<option value="${minutes}"${minutes === settings.afterStart ? ' selected' : ''}>${afterStartLabel(
        minutes,
      )}</option>`,
  );
  return `<label class="settings-row"><span>Shift reminder</span>
    <select class="settings-select" id="reminder-after-start">${options.join('')}</select></label>`;
}

/** The roster's shifts with their reminder times, so the person can check them. */
function shiftTimesHtml(roster, afterStart) {
  let lines;
  if (roster.pattern === ROSTER_PATTERN.WEEKLY) {
    lines = WEEKDAY_NAMES.map((name, index) => {
      if (roster.daysOff.includes(index)) return '';
      const late = (roster.lateDays || []).includes(index);
      const times = WEEKLY_SHIFT_TIMES[late ? WEEKLY_SHIFT.LATE : WEEKLY_SHIFT.EARLY];
      return shiftLine(name, times, afterStart);
    });
  } else {
    const times =
      roster.pattern === ROSTER_PATTERN.FOUR_FOUR ? FOUR_FOUR_SHIFT_TIMES : THREE_THREE_SHIFT_TIMES;
    lines = times
      .slice(0, ROSTER_DAYS_ON[roster.pattern])
      .map((shift, index) =>
        index + 1 === roster.partTimeOff ? '' : shiftLine(`Day ${index + 1}`, shift, afterStart),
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

/** The next reminder as a sentence, from the settings now saved, or '' when there is none (GD-44). */
function nextReminderLine(roster, settings) {
  const { day, time } = newZealandClock(Date.now());
  const { extraDays } = savedDaysOff();
  const isDoneToday = guidelineOfDayDoneOn(day);
  const next = nextReminder({ roster, extraDays, settings, day, nowTime: time, isDoneToday });
  if (!next) return justTurnedOn ? 'Reminder on.' : '';
  const words = nextReminderWords(next, day);
  return justTurnedOn ? `Reminder on. Next one: ${words}.` : `Next reminder: ${words}.`;
}

/** Why the roster can't have a reminder, or '' when it can (GD-11). */
function rosterProblem(roster) {
  if (!roster) return 'Set your roster below to turn it on.';
  if (rosterHasShiftTimes(roster)) return '';
  return 'Needs a 4 on, 4 off, 3 on, 3 off or days of the week roster, which have set shift times.';
}

/** Whether the reminder is on for this phone, with a roster it can follow. */
export const isReminderShownOn = () => !rosterProblem(savedDaysOff().roster) && isReminderOnHere();

/** The reminder's switch; it can't be turned on until the roster allows it. */
export function reminderSwitchHtml() {
  const problem = rosterProblem(savedDaysOff().roster);
  return settingsSwitchHtml({
    id: 'reminder-switch',
    label: LABEL,
    hint: problem || 'During each shift, until today’s is done',
    isOn: busy ? movedTo : isReminderShownOn(),
    isBusy: busy,
    isDisabled: Boolean(problem),
  });
}

/** How the last change went, the next reminder, or that it is on for another phone (GD-46). */
export function reminderStatusText() {
  const { roster } = savedDaysOff();
  if (busy || rosterProblem(roster)) return '';
  if (lastMessage) return lastMessage;
  if (isReminderOnHere()) return nextReminderLine(roster, savedReminderSettings());
  return isReminderOnElsewhere() ? ON_ELSEWHERE : '';
}

/** "Reminder": when it comes, the shifts it follows and the days off, only while it is on. */
export function reminderDetailsHtml() {
  if (!isReminderShownOn()) return '';
  const { roster } = savedDaysOff();
  const settings = savedReminderSettings();
  return settingsSectionHtml(
    'reminder',
    'Reminder',
    settingsCardHtml(`<div class="settings-body">${afterStartHtml(settings)}${shiftTimesHtml(
      roster,
      settings.afterStart,
    )}${daysOffRemindersHtml(roster, settings)}
    <p class="settings-hint">No reminder on days you mark off. A night shift's reminder comes by 23:30 at
      the latest.</p></div>`),
  );
}

/** Turns the reminder on or off, its switch moving at once, then redraws with the outcome. */
async function switchReminder(redraw) {
  movedTo = !isReminderOnHere();
  busy = true;
  justTurnedOn = false;
  lastMessage = await changeSwitch({
    id: 'reminder-switch',
    isOn: movedTo,
    work: async () => (movedTo ? turnReminderOn() : (await turnReminderOff()) || ''),
    isOnNow: isReminderOnHere,
  });
  justTurnedOn = movedTo && lastMessage === '';
  waitingForPermission = movedTo && lastMessage !== '' && thisPermissionHelp() !== 'allowed';
  busy = false;
  if (document.querySelector('.settings-notify')) redraw();
}

/** Switches the reminder on or off for one day off of the roster. */
function toggleDayOff(key) {
  const settings = savedReminderSettings();
  const daysOff = settings.daysOff.includes(key)
    ? settings.daysOff.filter((day) => day !== key)
    : [...settings.daysOff, key];
  saveReminderSettings({ ...settings, daysOff });
}

/**
 * When permission may have changed: once allowed after the person was waiting, turns the
 * reminder on (GD-41); otherwise redraws so the steps match. Only while the group is showing.
 */
function permissionChanged() {
  if (!document.querySelector('#reminder-switch') || busy) return;
  if (isReminderOnHere()) return;
  if (waitingForPermission && thisPermissionHelp() === 'allowed') {
    waitingForPermission = false;
    switchReminder(redrawSettings);
    return;
  }
  if (thisPermissionHelp() === drawnHelp) return;
  lastMessage = '';
  redrawSettings();
}

/** Connects the reminder's switch, days and times, wherever they are on the screen; `redraw` draws Settings again after a change. */
export function attachReminder(app, redraw) {
  const screen = app.querySelector('.settings-notify');
  if (!screen) return;
  redrawSettings = redraw;
  if (!watching) {
    watching = true;
    watchPermission(permissionChanged);
  }
  if (!busy) checkThisPhone(() => screen.isConnected && redrawSettings());
  screen.addEventListener('click', (event) => {
    if (busy) return;
    const dayOff = event.target.closest('[data-reminder-day-off]');
    if (dayOff) {
      justTurnedOn = false;
      toggleDayOff(Number(dayOff.dataset.reminderDayOff));
      redraw();
    } else if (event.target.closest('#reminder-switch')) {
      switchReminder(redraw);
    }
  });
  screen.addEventListener('change', (event) => {
    justTurnedOn = false;
    if (event.target.id === 'reminder-off-time') {
      saveReminderSettings({ ...savedReminderSettings(), offTime: event.target.value });
    } else if (event.target.id === 'reminder-after-start') {
      const afterStart = Number(event.target.value);
      saveReminderSettings({ ...savedReminderSettings(), afterStart });
    } else return;
    redraw();
  });
}
