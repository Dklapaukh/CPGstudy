/*
 * Settings' Notifications and roster screen (feature 49, SR-L): a switch for each kind of
 * notification on this phone, the reminder's times while it is on, then the roster it follows.
 * On a phone that can't show notifications, it says why instead. The demo has only the roster.
 * Depends on state.js, pushSetup.js, reminderView.js, noticeView.js, daysOffView.js and settingsGroup.js.
 */
import { state } from '../state.js';
import { pushSupported, isAppleMobile, openedFromHomeScreen } from '../pushSetup.js';
import { noticeKindsOn } from '../noticeState.js';
import {
  reminderSwitchHtml,
  reminderStatusText,
  reminderDetailsHtml,
  isReminderShownOn,
  permissionHelpHtml,
  attachReminder,
} from './reminderView.js';
import { noticeSwitchesHtml, noticeStatusText, attachNotices } from './noticeView.js';
import { daysOffHtml, attachDaysOff, rosterShortName } from './daysOffView.js';
import { settingsSectionHtml, settingsCardHtml } from './settingsGroup.js';

/** Why this phone can't show notifications, with the way to get them, or ''. */
function phoneProblemHtml() {
  const isApple = isAppleMobile(navigator.userAgent, navigator.maxTouchPoints || 0);
  if (isApple && !openedFromHomeScreen()) {
    return `<p class="settings-hint">On an iPhone or iPad, notifications work in the app opened from your
      Home Screen.</p><button class="settings-switch-button" type="button" data-action="get-the-app">Get
      the app</button>`;
  }
  return pushSupported()
    ? ''
    : '<p class="settings-hint">This browser can’t show notifications.</p>';
}

/** The four switches, then how the last change went and how to allow notifications. */
function switchesHtml() {
  const problem = phoneProblemHtml();
  if (problem) return settingsCardHtml(`<div class="settings-body">${problem}</div>`);
  const status = [reminderStatusText(), noticeStatusText()].filter(Boolean).join(' ');
  return `${settingsCardHtml(reminderSwitchHtml() + noticeSwitchesHtml())}
    <p class="settings-hint" role="status">${status}</p>${permissionHelpHtml()}
    <p class="settings-hint">Those about jobs, debriefs and scenario runs say who, never what the job was or how a run went.</p>`;
}

/** The whole screen below its title. */
export function notifyHtml() {
  const notifications = state.isAccount
    ? settingsSectionHtml('notify', 'Notify me on this phone', switchesHtml()) +
      (phoneProblemHtml() ? '' : reminderDetailsHtml())
    : ''; // reminders and notices are sent to an account
  return `<div class="settings-notify">${notifications}${settingsSectionHtml(
    'roster',
    'Roster',
    settingsCardHtml(daysOffHtml()),
  )}</div>`;
}

/** The row's value on the main screen: how many are on, or the roster on the demo. */
export function notifyValue() {
  if (!state.isAccount) return rosterShortName();
  const count = noticeKindsOn().length + (isReminderShownOn() ? 1 : 0);
  return count ? `${count} on` : 'Off';
}

/** Connects the screen; `redraw` draws it again after a change. */
export function attachNotify(app, redraw) {
  attachReminder(app, redraw);
  attachNotices(app, redraw);
  attachDaysOff(app, redraw);
}
