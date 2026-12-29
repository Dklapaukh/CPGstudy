/*
 * What this phone's one push subscription is used for (features 33 and 41): the Guideline of the
 * day reminder, the notifications about jobs and debriefs, or both. A browser has a single
 * subscription, so turning one use off must not end the other's. Kept on this phone by account:
 * { reminder, notices }, each true, false, or missing when never said, noticesWaiting and noticesAsked
 * (NT-H), and noticeKinds, which
 * notifications it wants (NT-D; missing means all), with noticeKindsAsked, those there were to choose from.
 * Depends on state.js, phoneStorage.js, pushSetup.js and constants.js.
 */
import { state } from './state.js';
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { thisBrowserSubscription, unsubscribeThisBrowser } from './pushSetup.js';
import { PUSH_USES_KEY } from './constants.js';

export const PUSH_USE = {
  REMINDER: 'reminder',
  NOTICES: 'notices',
  // "Turn on" was tapped and the phone allowed it, but it could not be set up yet (NT-H).
  NOTICES_WAITING: 'noticesWaiting',
};
const KINDS = 'noticeKinds';
const KINDS_ASKED = 'noticeKindsAsked';

// The kinds of notification, a switch each in Settings, as notice_phones.wants names them (NT-D).
export const NOTICE_KIND = {
  JOBS: 'jobs',
  DEBRIEFS: 'debriefs',
  DECLINED: 'declined',
  RUNS: 'runs', // a verbal scenario run to answer (CS-I)
};

/** What was last said on this phone about `use`: true, false, or undefined. */
export const pushUse = (use) => (keptObject(PUSH_USES_KEY)[state.trackerKey] || {})[use];

// The kinds there were before the phone noted which it had been asked about: a choice kept without that note
// was made when these were all the switches.
const FIRST_KINDS = [NOTICE_KIND.JOBS, NOTICE_KIND.DEBRIEFS, NOTICE_KIND.DECLINED];

/**
 * The kinds this phone wants while its notifications are on: all until one is turned off, and any that came
 * since it last chose, as turning one kind off said nothing about those (CS-J).
 */
export function wantedKinds() {
  const all = Object.values(NOTICE_KIND);
  const chosen = pushUse(KINDS);
  if (!chosen) return all;
  const asked = pushUse(KINDS_ASKED) || FIRST_KINDS;
  return all.filter((kind) => chosen.includes(kind) || !asked.includes(kind));
}

/** Notes the kinds chosen here, and which there were to choose from. */
export function setWantedKinds(kinds) {
  setPushUse(KINDS, kinds);
  setPushUse(KINDS_ASKED, Object.values(NOTICE_KIND));
}

/** Notes on this phone what was said about `use`. */
export function setPushUse(use, value) {
  const all = keptObject(PUSH_USES_KEY);
  all[state.trackerKey] = { ...all[state.trackerKey], [use]: value };
  keepOnPhone(PUSH_USES_KEY, JSON.stringify(all));
}

const ASKED = 'noticesAsked';

/** True when this phone has shown this account the screen offering notifications (NT-H). */
export const isNoticeAskDone = () => pushUse(ASKED) === true;

/**
 * Notes that the screen has been shown. Returns whether the phone kept that: when it can't, the screen
 * is not shown, or it would come back at every opening. So no full phone warning is needed.
 */
export function noteNoticeAsk() {
  const all = keptObject(PUSH_USES_KEY);
  all[state.trackerKey] = { ...all[state.trackerKey], [ASKED]: true };
  try {
    localStorage.setItem(PUSH_USES_KEY, JSON.stringify(all));
    return true;
  } catch {
    return false; // storage full or blocked
  }
}

let noticesOn = { account: '', isOn: false };

/** True when this phone gets the notifications about jobs and debriefs, as far as is known. */
export const areNoticesOn = () => noticesOn.account === state.trackerKey && noticesOn.isOn;

export const noteNoticesOn = (isOn) => {
  noticesOn = { account: state.trackerKey, isOn };
};

/**
 * Turns `use` off here, ending the phone's subscription too unless `isOtherOn`, the other use still
 * needing it. Returns the subscription's endpoint, '' when there is none.
 */
export async function stopUsingPush(use, isOtherOn) {
  setPushUse(use, false);
  if (!isOtherOn) return unsubscribeThisBrowser();
  const subscription = await thisBrowserSubscription();
  return subscription ? subscription.endpoint : '';
}

let lastChange = Promise.resolve();

/** Does `work` once every change asked for before it is done, as they share one subscription. */
export function inTurn(work) {
  lastChange = lastChange.then(work, work);
  return lastChange;
}
