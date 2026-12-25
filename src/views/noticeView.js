/*
 * The switches for notifications about shared jobs, debriefs and "Not mine" answers on Settings'
 * Notifications and roster screen (features 41 and 49, NT-D; notifyView.js), each for this phone only.
 * Their listener is attached here; `redraw` draws the screen again.
 * Depends on noticeState.js, pushUses.js and settingsGroup.js.
 */
import { checkNoticePhone, noticeKindsOn, switchNoticeKind } from '../noticeState.js';
import { areNoticesOn, NOTICE_KIND } from '../pushUses.js';
import { settingsSwitchHtml } from './settingsGroup.js';

const SWITCHES = [
  {
    kind: NOTICE_KIND.JOBS,
    label: 'Jobs shared with you',
    hint: 'Or a simulation logged with you',
  },
  {
    kind: NOTICE_KIND.DEBRIEFS,
    label: 'Debriefs',
    hint: 'From your mentor or mentee',
  },
  {
    kind: NOTICE_KIND.DECLINED,
    label: '“Not mine” answers',
    hint: 'About jobs you logged with someone',
  },
];
let lastMessage = '';
let changing = null; // the switch being changed: { kind, isOn }

/** The three switches. All wait while one changes, as they are saved together. */
export function noticeSwitchesHtml() {
  const on = noticeKindsOn();
  return SWITCHES.map(({ kind, label, hint }) =>
    settingsSwitchHtml({
      id: `notice-${kind}`,
      label,
      hint,
      isOn: on.includes(kind),
      busyText: changing?.kind === kind ? `Turning ${changing.isOn ? 'on' : 'off'}…` : '',
      isDisabled: Boolean(changing),
    }),
  ).join('');
}

/** What went wrong with the last change, or ''. */
export const noticeStatusText = () => lastMessage;

/** Connects the switches; `redraw` draws the screen again after a change. */
export function attachNotices(app, redraw) {
  const screen = app.querySelector('.settings-notify');
  if (!screen) return;
  if (!changing && !areNoticesOn()) checkNoticePhone(() => screen.isConnected && redraw());
  screen.addEventListener('click', async (event) => {
    const button = event.target.closest('[id^="notice-"][role="switch"]');
    if (!button || changing) return;
    const kind = button.id.replace('notice-', '');
    changing = { kind, isOn: !noticeKindsOn().includes(kind) };
    lastMessage = '';
    redraw();
    lastMessage = await switchNoticeKind(kind, changing.isOn);
    changing = null;
    if (document.querySelector('.settings-notify')) redraw();
  });
}
