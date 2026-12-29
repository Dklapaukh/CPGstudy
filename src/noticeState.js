/*
 * Notifications about shared jobs and debriefs on this phone (feature 41, docs/notifications.md):
 * which kinds are on here, a switch each (NT-D), and turning them on and off. They are on by themselves on a phone that
 * already allows the app's notifications, until turned off in Settings. Each phone that gets them has a
 * row in notice_phones, which the job-notices Edge Function sends to.
 * Depends on state.js, pushSetup.js, pushUses.js, reminderState.js, supabaseData.js and constants.js.
 */
import { state } from './state.js';
import {
  askPermission,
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
  wantedKinds,
  setWantedKinds,
} from './pushUses.js';
import { isReminderOnHere, forgetReminderPhone } from './reminderState.js';
import { callDatabaseFunction, changeRows } from './supabaseData.js';

export const NOTICE_MESSAGES = {
  DISMISSED:
    'Notifications weren’t allowed. Tap the switch again and choose Allow. No pop-up? Tap the bell in the address bar.',
  BLOCKED: 'Notifications are blocked for this app. Follow the steps below to allow them.',
  NOT_SAVED: 'That couldn’t be changed just now. Please try again later.',
};
/** How "Turn on" on the screen after signing in went (NT-H). */
export const NOTICE_ANSWER = {
  ON: 'on',
  LATER: 'later', // allowed, but not set up yet: tried again as the app next opens
  BLOCKED: 'blocked',
  DISMISSED: 'dismissed',
};
// How long that screen waits for it to be set up before letting the person go on.
const TURN_ON_WAIT_MS = 6000;
// How long signing out waits for the database to forget this phone.
const LEAVE_WAIT_MS = 1500;

/** Has the database send this account's notifications of these kinds to this phone. */
const saveNoticePhone = ({ endpoint, keys }, kinds = wantedKinds()) =>
  callDatabaseFunction(
    'set_notice_phone',
    { address: endpoint, p256dh_key: keys.p256dh, auth_key: keys.auth, kinds },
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
 * turned off here. One that said yes with no signal is set up now (NT-H). Calls `redraw` when they turn
 * out to be on.
 */
export async function checkNoticePhone(redraw = () => {}) {
  if (!state.isAccount || pushUse(PUSH_USE.NOTICES) === false) return;
  const me = state.trackerKey;
  if (pushUse(PUSH_USE.NOTICES_WAITING) && notificationPermission() === 'granted') {
    const problem = await turnNoticesOn(wantedKinds());
    if (!problem && state.trackerKey === me) redraw();
    return;
  }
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

/** The kinds of notification on for this phone, as far as is known. */
export const noticeKindsOn = () => (areNoticesOn() ? wantedKinds() : []);

/** Turns on these kinds for this phone. Returns '' when it worked, otherwise the message to show. */
async function turnNoticesOn(kinds) {
  const me = state.trackerKey;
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
    await saveNoticePhone(subscription, kinds);
  } catch (error) {
    console.warn('Turning notifications on failed', error);
    return NOTICE_MESSAGES.NOT_SAVED;
  }
  if (state.trackerKey !== me) return ''; // signed out meanwhile
  setPushUse(PUSH_USE.NOTICES, true);
  setPushUse(PUSH_USE.NOTICES_WAITING, false);
  setWantedKinds(kinds);
  noteNoticesOn(true);
  return '';
}

/**
 * "Turn on" on the screen after signing in (NT-H): the phone's own question, then every kind. Call straight
 * from the tap. Resolves to a NOTICE_ANSWER, soon even with no signal: a yes is kept and finished later.
 */
export async function answerTurnOn() {
  const me = state.trackerKey;
  try {
    await askPermission();
  } catch (error) {
    console.warn('Asking to show notifications failed', error); // the permission says how it stands
  }
  const permission = notificationPermission();
  if (permission === 'denied') return NOTICE_ANSWER.BLOCKED;
  if (permission !== 'granted') return NOTICE_ANSWER.DISMISSED;
  if (state.trackerKey !== me) return NOTICE_ANSWER.LATER; // signed out meanwhile
  setPushUse(PUSH_USE.NOTICES_WAITING, true);
  let timer;
  const tooLong = new Promise((done) => (timer = setTimeout(done, TURN_ON_WAIT_MS, 'too long')));
  const problem = await Promise.race([turnNoticesOn(wantedKinds()), tooLong]);
  clearTimeout(timer);
  return problem ? NOTICE_ANSWER.LATER : NOTICE_ANSWER.ON;
}

/** Turns them all off for this phone; the guideline reminder, if on, stays. */
async function turnNoticesOff() {
  noteNoticesOn(false);
  setPushUse(PUSH_USE.NOTICES_WAITING, false);
  try {
    const endpoint = await stopUsingPush(PUSH_USE.NOTICES, isReminderOnHere());
    if (endpoint) await forgetNoticePhone(endpoint);
  } catch (error) {
    console.warn('Turning notifications off failed', error);
  }
}

/**
 * Turns one kind (NOTICE_KIND) on or off for this phone, leaving the others as they are. Returns ''
 * when it worked, otherwise the message to show.
 */
export async function switchNoticeKind(kind, isOn) {
  const kinds = noticeKindsOn().filter((other) => other !== kind);
  if (isOn) kinds.push(kind);
  if (kinds.length) return turnNoticesOn(kinds);
  await turnNoticesOff();
  return '';
}

/**
 * Signing out: the database forgets this phone, for these and the reminder. Waits a moment at most. With
 * no signal it can't, but the phone ends its own notifications all the same (endPushAtSignOut), and the
 * sender drops an address that has ended.
 */
export async function leaveNoticePhone() {
  const forgetPhone = (subscription) =>
    subscription &&
    Promise.all([
      forgetNoticePhone(subscription.endpoint),
      forgetReminderPhone(subscription.endpoint),
    ]);
  const leaving = thisBrowserSubscription()
    .then(forgetPhone)
    .catch(() => {}); // no signal
  await Promise.race([leaving, new Promise((done) => setTimeout(done, LEAVE_WAIT_MS))]);
}

/**
 * After a new password, which signs the account out everywhere else: the database forgets its other phones,
 * so a lost one gets no more notifications (NT-E). Quiet when it can't.
 */
export async function forgetOtherPhones() {
  const me = state.trackerKey;
  try {
    const here = await thisBrowserSubscription();
    const others = `endpoint=neq.${encodeURIComponent(here ? here.endpoint : 'none')}`;
    await changeRows(`notice_phones?${others}`, 'DELETE', undefined, false, me);
    await changeRows(`push_subscriptions?${others}`, 'DELETE', undefined, false, me);
  } catch (error) {
    console.warn('The other phones were not forgotten', error);
  }
}
