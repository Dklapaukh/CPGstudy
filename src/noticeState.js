/*
 * Notifications about shared jobs and debriefs on this phone (feature 41, docs/notifications.md):
 * whether they are on here, and turning them on and off. They are on by themselves on a phone that
 * already allows the app's notifications, until turned off in Settings. Each phone that gets them has a
 * row in notice_phones, which the job-notices Edge Function sends to.
 * Depends on state.js, pushSetup.js, pushUses.js, reminderState.js, supabaseData.js and constants.js.
 */
import { state } from './state.js';
import {
  subscribeThisBrowser,
  thisBrowserSubscription,
  workingSubscription,
  notificationPermission,
} from './pushSetup.js';
import {
  PUSH_USE,
  pushUse,
  setPushUse,
  stopUsingPush,
  areNoticesOn,
  noteNoticesOn,
} from './pushUses.js';
import { isReminderOnHere } from './reminderState.js';
import { callDatabaseFunction, changeRows } from './supabaseData.js';

export const NOTICE_MESSAGES = {
  DISMISSED:
    'Notifications weren’t allowed. Tap Turn on again and choose Allow. No pop-up? Tap the bell in the address bar.',
  BLOCKED: 'Notifications are blocked for this app. Follow the steps below to allow them.',
  NOT_SAVED: 'They couldn’t be turned on just now. Please try again later.',
};
// How long signing out waits for the database to forget this phone.
const LEAVE_WAIT_MS = 1500;

/** Has the database send this account's notifications to this phone. */
const saveNoticePhone = ({ endpoint, keys }) =>
  callDatabaseFunction(
    'set_notice_phone',
    { address: endpoint, p256dh_key: keys.p256dh, auth_key: keys.auth },
    state.trackerKey,
  );

const forgetNoticePhone = (endpoint) =>
  changeRows(
    `notice_phones?endpoint=eq.${encodeURIComponent(endpoint)}`,
    'DELETE',
    undefined,
    false,
    state.trackerKey,
  );

/**
 * As the app opens: a phone that allows the app's notifications gets these too, unless they were
 * turned off here. Calls `redraw` when they turn out to be on.
 */
export async function checkNoticePhone(redraw = () => {}) {
  if (!state.isAccount || pushUse(PUSH_USE.NOTICES) === false) return;
  const me = state.trackerKey;
  try {
    const subscription = await workingSubscription();
    if (!subscription || state.trackerKey !== me) return;
    await saveNoticePhone(subscription);
    if (state.trackerKey !== me || areNoticesOn()) return;
    noteNoticesOn(true);
    redraw();
  } catch (error) {
    console.warn('Setting this phone up for notifications failed', error); // tried again next time
  }
}

/** Turns them on for this phone. Returns '' when it worked, otherwise the message to show. */
export async function turnNoticesOn() {
  try {
    const hadOne = await thisBrowserSubscription();
    const subscription = await subscribeThisBrowser();
    if (!subscription) {
      return notificationPermission() === 'denied'
        ? NOTICE_MESSAGES.BLOCKED
        : NOTICE_MESSAGES.DISMISSED;
    }
    // This phone's first use of push: the reminder, on elsewhere perhaps, was not asked for here.
    if (!hadOne) setPushUse(PUSH_USE.REMINDER, false);
    await saveNoticePhone(subscription);
  } catch (error) {
    console.warn('Turning notifications on failed', error);
    return NOTICE_MESSAGES.NOT_SAVED;
  }
  setPushUse(PUSH_USE.NOTICES, true);
  noteNoticesOn(true);
  return '';
}

/** Turns them off for this phone; the guideline reminder, if on, stays. */
export async function turnNoticesOff() {
  noteNoticesOn(false);
  try {
    const endpoint = await stopUsingPush(PUSH_USE.NOTICES, isReminderOnHere());
    if (endpoint) await forgetNoticePhone(endpoint);
  } catch (error) {
    console.warn('Turning notifications off failed', error);
  }
}

/** Signing out: this phone no longer gets the account's notifications. Waits a moment at most. */
export async function leaveNoticePhone() {
  if (!areNoticesOn()) return;
  const leaving = thisBrowserSubscription()
    .then((subscription) => subscription && forgetNoticePhone(subscription.endpoint))
    .catch(() => {}); // no signal: the next person to sign in here takes the phone over
  await Promise.race([leaving, new Promise((done) => setTimeout(done, LEAVE_WAIT_MS))]);
}
