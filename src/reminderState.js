/*
 * Guideline of the day reminder (feature 33, GD-D, GD-E): the saved settings and turning the
 * reminder on and off. The settings are one extra entry (REMINDER_ENTRY_ID, note = JSON
 * { on, daysOff, offTime }), synced like any other; each phone that turned it on has a row in
 * the push_subscriptions table, which the reminder Edge Function sends to.
 * Depends on state.js, sync.js, logic.js, pushSetup.js, supabaseData.js, reminderRules.js and
 * constants.js.
 */
import { state, saveSession } from './state.js';
import { scheduleSync } from './sync.js';
import { nextTimestamp } from './logic.js';
import {
  subscribeThisBrowser,
  unsubscribeThisBrowser,
  notificationPermission,
} from './pushSetup.js';
import { changeRows } from './supabaseData.js';
import { parseReminderSettings } from './reminderRules.js';
import { STATUS, REMINDER_ENTRY_ID } from './constants.js';

// What the person is told when turning the reminder on does not work.
export const REMINDER_MESSAGES = {
  // The phone's question was closed without an answer (GD-40).
  DISMISSED:
    'Notifications weren’t allowed. Tap Turn on again and choose Allow. No pop-up? Tap the bell in the address bar.',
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
  const previous = state.entries[REMINDER_ENTRY_ID];
  const entry = {
    s: STATUS.INCOMPLETE,
    n: JSON.stringify(settings),
    t: nextTimestamp(previous ? previous.t : 0, Date.now()),
  };
  state.entries[REMINDER_ENTRY_ID] = entry;
  state.pendingChanges[REMINDER_ENTRY_ID] = { ...entry };
  saveSession();
  scheduleSync();
}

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
  saveReminderSettings({ ...savedReminderSettings(), on: true });
  return '';
}

/** Turns the reminder off (on every phone, since the settings sync) and ends this phone's push. */
export async function turnReminderOff() {
  saveReminderSettings({ ...savedReminderSettings(), on: false });
  try {
    const endpoint = await unsubscribeThisBrowser();
    if (endpoint) {
      const path = `push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`;
      await changeRows(path, 'DELETE', undefined, false, state.trackerKey);
    }
  } catch (error) {
    // The setting is off, so the sender skips this account; a stale row does no harm.
    console.warn('Ending the push subscription failed', error);
  }
}
