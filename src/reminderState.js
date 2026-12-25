/*
 * Guideline of the day reminder (feature 33, GD-D, GD-E): the saved settings and turning the
 * reminder on and off. The settings are one extra entry (REMINDER_ENTRY_ID, note = JSON
 * { on, daysOff, offTime }), synced like any other; each phone that turned it on has a row in
 * the push_subscriptions table, which the reminder Edge Function sends to. The settings follow the
 * account but a subscription belongs to one phone, so "on" here needs both (GD-46).
 * Depends on state.js, entryStore.js, pushSetup.js, pushUses.js, supabaseData.js, reminderRules.js and
 * constants.js.
 */
import { state } from './state.js';
import { saveEntry } from './entryStore.js';
import { subscribeThisBrowser, notificationPermission, workingSubscription } from './pushSetup.js';
import { PUSH_USE, pushUse, setPushUse, stopUsingPush, areNoticesOn } from './pushUses.js';
import { changeRows, readAllRows } from './supabaseData.js';
import { parseReminderSettings } from './reminderRules.js';
import { REMINDER_ENTRY_ID } from './constants.js';

// What the person is told when turning the reminder on does not work.
export const REMINDER_MESSAGES = {
  // The phone's question was closed without an answer (GD-40).
  DISMISSED:
    'Notifications weren’t allowed. Tap the switch again and choose Allow. No pop-up? Tap the bell in the address bar.',
  // Blocked: the steps to allow them show below this (GD-40).
  BLOCKED: 'Notifications are blocked for this app. Follow the steps below to allow them.',
  NOT_SAVED: 'The reminder couldn’t be turned on just now. Please try again later.',
};

/** The saved reminder settings: { on, daysOff, offTime }. */
export const savedReminderSettings = () => {
  const entry = state.entries[REMINDER_ENTRY_ID];
  return parseReminderSettings(entry && entry.n);
};

/** Saves the reminder settings as the entry, uploaded and merged like any other entry. */
export function saveReminderSettings(settings) {
  saveEntry(REMINDER_ENTRY_ID, JSON.stringify(settings));
}

// Whether this phone has a subscription of its own: null until looked at (checkThisPhone).
let isPhoneSubscribed = null;

/** True when reminders are on for the account and, as far as is known, come to this phone (GD-46). */
export const isReminderOnHere = () => savedReminderSettings().on && isPhoneSubscribed !== false;

/** True when reminders are on for the account but this phone was never set up for them (GD-46). */
export const isReminderOnElsewhere = () =>
  savedReminderSettings().on && isPhoneSubscribed === false;

/** Saves this phone's push subscription ({ endpoint, keys }) for the signed-in account. */
const savePushSubscription = (subscription) =>
  changeRows(
    'push_subscriptions?on_conflict=endpoint',
    'POST',
    {
      endpoint: subscription.endpoint,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
    },
    true,
    state.trackerKey,
  );

/** Has the database forget a phone's subscription for the reminder. */
export const forgetReminderPhone = (endpoint) =>
  changeRows(
    `push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`,
    'DELETE',
    undefined,
    false,
    state.trackerKey,
  );

/**
 * Looks at whether this phone can really be sent the reminder, and sends its subscription again in
 * case the database lost it (GD-46). Calls `redraw` when the answer changed.
 */
export async function checkThisPhone(redraw) {
  if (!state.isAccount || !savedReminderSettings().on) return;
  const before = isPhoneSubscribed;
  try {
    const subscription = await workingSubscription();
    // One used only for notifications about jobs (feature 41) is not one for the reminder.
    isPhoneSubscribed = Boolean(subscription) && pushUse(PUSH_USE.REMINDER) !== false;
    if (isPhoneSubscribed) await savePushSubscription(subscription);
  } catch (error) {
    console.warn('Checking the push subscription failed', error); // looked at again next time
  }
  if (before !== isPhoneSubscribed) redraw();
}

/**
 * Turns the reminder on for this phone: asks for notifications, subscribes and saves the
 * subscription, then the settings. Returns '' when it worked, otherwise the message to show.
 */
export async function turnReminderOn() {
  let subscription;
  try {
    subscription = await subscribeThisBrowser();
  } catch (error) {
    console.warn('Push subscription failed', error);
    return REMINDER_MESSAGES.NOT_SAVED;
  }
  if (!subscription) {
    return notificationPermission() === 'denied'
      ? REMINDER_MESSAGES.BLOCKED
      : REMINDER_MESSAGES.DISMISSED;
  }
  try {
    await savePushSubscription(subscription);
  } catch (error) {
    console.warn('Saving the push subscription failed', error);
    return REMINDER_MESSAGES.NOT_SAVED;
  }
  isPhoneSubscribed = true;
  setPushUse(PUSH_USE.REMINDER, true);
  saveReminderSettings({ ...savedReminderSettings(), on: true });
  return '';
}

/** True when another of the account's phones is still set up for the reminder. */
async function hasOtherPhones() {
  const rows = await readAllRows(
    'push_subscriptions?select=endpoint&order=endpoint',
    state.trackerKey,
  );
  return rows.length > 0;
}

/**
 * Turns the reminder off on this phone; the account's setting goes off with its last phone, so
 * turning it off in an old copy of the app leaves the new one on (GD-46).
 */
export async function turnReminderOff() {
  let isLastPhone = true;
  try {
    // Jobs and debriefs (feature 41) may still need the phone's subscription.
    const endpoint = await stopUsingPush(PUSH_USE.REMINDER, areNoticesOn());
    if (endpoint) await forgetReminderPhone(endpoint);
    isLastPhone = !(await hasOtherPhones());
  } catch (error) {
    // Off for the account then, so the sender skips it; a stale row does no harm.
    console.warn('Ending the push subscription failed', error);
  }
  isPhoneSubscribed = false;
  if (isLastPhone) saveReminderSettings({ ...savedReminderSettings(), on: false });
}
