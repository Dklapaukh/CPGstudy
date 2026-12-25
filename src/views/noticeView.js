/*
 * The "Jobs and debriefs" group of Settings › General › People (feature 41): turning this phone's
 * notifications about shared jobs and debriefs on and off, with the same help as the guideline
 * reminder when the phone blocks them. Its listener is attached here; `redraw` draws Settings again.
 * Depends on state.js, noticeState.js, pushUses.js, pushSetup.js, reminderView.js and settingsGroup.js.
 */
import { state } from '../state.js';
import { checkNoticePhone, turnNoticesOn, turnNoticesOff } from '../noticeState.js';
import { areNoticesOn } from '../pushUses.js';
import {
  pushSupported,
  isAppleMobile,
  openedFromHomeScreen,
  thisPermissionHelp,
} from '../pushSetup.js';
import { allowStepsHtml } from './reminderView.js';
import { settingsGroupHtml } from './settingsGroup.js';

const GROUP_LABEL = 'Job and debrief notifications';
const INTRO = `<p class="settings-hint">On this phone, when someone logs a job with you, a mentee’s
  debrief waits for you to confirm, or someone says a job wasn’t theirs. It says who, never what the
  job was.</p>`;
let lastMessage = '';
let busy = '';

/** The on/off row, with what went wrong or how to allow notifications. */
function switchHtml() {
  const isOn = areNoticesOn();
  const words = busy || (isOn ? 'Turn off' : 'Turn on');
  const button = `<div class="settings-row"><span>Notify me on this phone</span><button
    class="settings-switch-button" type="button" id="notice-switch" aria-pressed="${isOn}"
    ${busy ? 'aria-busy="true" disabled' : ''}>${words}</button></div>`;
  const help = isOn ? '' : thisPermissionHelp();
  const ask =
    help === 'ask' && !lastMessage
      ? '<p class="settings-hint">When you tap Turn on, your phone may ask to show notifications: tap Allow.</p>'
      : '';
  return `${button}<p class="settings-hint" role="status">${lastMessage}</p>${ask}${allowStepsHtml(
    help,
    'Come back here and tap Turn on.',
  )}`;
}

/** The group's body for this phone. */
function bodyHtml() {
  if (
    isAppleMobile(navigator.userAgent, navigator.maxTouchPoints || 0) &&
    !openedFromHomeScreen()
  ) {
    return `${INTRO}<p class="settings-hint">On an iPhone or iPad, notifications work in the app opened
      from your Home Screen.</p><button class="settings-switch-button" type="button"
      data-action="get-the-app">Get the app</button>`;
  }
  if (!pushSupported()) {
    return `${INTRO}<p class="settings-hint">This browser can’t show notifications.</p>`;
  }
  return INTRO + switchHtml();
}

/** The whole group, for signed-in accounts only. */
export const noticesHtml = () =>
  state.isAccount
    ? settingsGroupHtml(GROUP_LABEL, bodyHtml(), 'notices-group', {
        icon: 'bell',
        tint: 'orange',
        value: areNoticesOn() ? 'On' : 'Off',
      })
    : '';

/** Connects the group's button; `redraw` draws Settings again after a change. */
export function attachNotices(app, redraw) {
  const group = app.querySelector('.notices-group');
  if (!group) return;
  if (!busy && !areNoticesOn()) checkNoticePhone(() => group.isConnected && redraw());
  group.addEventListener('click', async (event) => {
    if (busy || !event.target.closest('#notice-switch')) return;
    const isOn = areNoticesOn();
    busy = isOn ? 'Turning off…' : 'Turning on…';
    lastMessage = '';
    redraw();
    if (isOn) await turnNoticesOff();
    else lastMessage = await turnNoticesOn();
    busy = '';
    if (document.querySelector('.notices-group')) redraw();
  });
}
