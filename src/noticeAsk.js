/*
 * Offering notifications once (feature 41, NT-H, docs/notifications.md): a screen just after signing in on the
 * installed app, or as it next opens for someone already signed in. A phone allows notifications only after a
 * tap and its own question, so they can't simply start on. isNoticeAskDue is pure.
 * Depends on state.js, navigation.js, screenTrail.js, pushSetup.js, pushUses.js, noticeState.js,
 * views/noticeAskView.js and constants.js.
 */
import { state } from './state.js';
import { returnToScreen } from './navigation.js';
import { openLayer, closeLayer, forgetLayers } from './screenTrail.js';
import { pushSupported, openedFromHomeScreen, notificationPermission } from './pushSetup.js';
import { PUSH_USE, pushUse, isNoticeAskDone, noteNoticeAsk } from './pushUses.js';
import { answerTurnOn, NOTICE_ANSWER } from './noticeState.js';
import { renderNoticeAsk, isNoticeAskShowing } from './views/noticeAskView.js';
import { SCREEN, ACTIVITIES_HASH } from './constants.js';

const LAYER = 'notice-ask';
// Where the app opens by itself: after signing in, and from its icon (manifest.webmanifest). Anything else was
// asked for: a link, a tapped notification, a round or a form the phone reloaded.
const OPENING_ADDRESSES = ['', ACTIVITIES_HASH];
// What the app may already be asking or celebrating on the screen under it.
const OTHER_ASKS = 'dialog[open], .name-ask, .streak-celebration';

/** True when the screen should show now. `address` is without its #; `isBusy` when something else asks. */
export const isNoticeAskDue = ({
  isAccount,
  isInstalled,
  canPush,
  permission,
  isTurnedOff,
  isAsked,
  address,
  isBusy,
}) =>
  isAccount &&
  isInstalled &&
  canPush &&
  permission === 'default' &&
  !isTurnedOff &&
  !isAsked &&
  OPENING_ADDRESSES.includes(address) &&
  !isBusy;

/** Leaves the screen for the one under it, or the one just opened. */
function leave() {
  window.removeEventListener('hashchange', leave);
  if (isNoticeAskShowing()) returnToScreen();
}

/** "Not now" and "Carry on": as the phone's Back. */
async function close() {
  await closeLayer(LAYER);
  leave();
}

/** "Turn on": the phone's own question, straight from the tap as iPhones need, then how it went. */
async function turnOn() {
  const answering = answerTurnOn();
  renderNoticeAsk({ isBusy: true });
  const answer = await answering;
  if (!isNoticeAskShowing()) return; // left meanwhile: a yes to the phone still counts
  if (answer === NOTICE_ANSWER.ON) close();
  else renderNoticeAsk({ answer });
}

/**
 * Shows the screen when it is due, over the tracker just opened. Call once that is drawn: after a sign-in, and
 * as the app opens. When something else is in the way it is left for a later opening.
 */
export function askNoticesWhenDue() {
  const isDue = isNoticeAskDue({
    isAccount: state.isAccount,
    isInstalled: openedFromHomeScreen(),
    canPush: pushSupported(),
    permission: notificationPermission(),
    isTurnedOff: pushUse(PUSH_USE.NOTICES) === false,
    isAsked: isNoticeAskDone(),
    address: location.hash.slice(1),
    isBusy: Boolean(document.querySelector(OTHER_ASKS)),
  });
  if (!isDue || !noteNoticeAsk()) return;
  forgetLayers(); // a step left by one from before a reload
  openLayer(LAYER, leave);
  window.addEventListener('hashchange', leave); // another screen was opened under it
  state.screen = SCREEN.LOGIN; // background syncing pauses, as on the sign-in screen
  renderNoticeAsk();
  window.scrollTo(0, 0);
}

export const noticeAskClicks = { 'notices-turn-on': turnOn, 'notices-not-now': close };
