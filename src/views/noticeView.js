/*
 * The switches for notifications about shared jobs, debriefs, "Not mine" answers and scenario runs on Settings'
 * Notifications and roster screen (features 41 and 49, NT-D; notifyView.js), each for this phone only.
 * Their listener is attached here; `redraw` draws the screen again.
 * Depends on noticeState.js, pushUses.js and settingsSwitch.js.
 */
import { checkNoticePhone, noticeKindsOn, switchNoticeKind } from '../noticeState.js';
import { areNoticesOn, NOTICE_KIND } from '../pushUses.js';
import { settingsSwitchHtml, changeSwitch } from './settingsSwitch.js';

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
  {
    kind: NOTICE_KIND.RUNS,
    label: 'Verbal scenario runs',
    hint: 'When someone sends you a run to add',
  },
];
let lastMessage = '';
const moved = new Map(); // the switches being changed: kind to where each was moved

/** The switches; one being changed stays where it was moved. */
export function noticeSwitchesHtml() {
  const on = noticeKindsOn();
  return SWITCHES.map(({ kind, label, hint }) =>
    settingsSwitchHtml({
      id: `notice-${kind}`,
      label,
      hint,
      isOn: moved.has(kind) ? moved.get(kind) : on.includes(kind),
      isBusy: moved.has(kind),
    }),
  ).join('');
}

/** What went wrong with the last change, or ''. */
export const noticeStatusText = () => lastMessage;

/** Connects the switches; `redraw` draws the screen again after a change. */
export function attachNotices(app, redraw) {
  const screen = app.querySelector('.settings-notify');
  if (!screen) return;
  if (!moved.size && !areNoticesOn()) checkNoticePhone(() => screen.isConnected && redraw());
  screen.addEventListener('click', async (event) => {
    const button = event.target.closest('[id^="notice-"][role="switch"]');
    const kind = button?.id.replace('notice-', '');
    if (!button || moved.has(kind)) return;
    const isOn = button.getAttribute('aria-checked') !== 'true';
    moved.set(kind, isOn);
    lastMessage = await changeSwitch({
      id: button.id,
      isOn,
      work: () => switchNoticeKind(kind, isOn),
      isOnNow: () => noticeKindsOn().includes(kind),
    });
    moved.delete(kind);
    if (!moved.size && document.querySelector('.settings-notify')) redraw();
  });
}
