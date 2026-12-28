/*
 * What this phone's one push subscription is used for (features 33 and 41): the Guideline of the
 * day reminder, the notifications about jobs and debriefs, or both. A browser has a single
 * subscription, so turning one use off must not end the other's. Kept on this phone by account:
 * { reminder, notices }, each true, false, or missing when never said, and noticeKinds, which
 * notifications it wants (NT-D; missing means all).
 * Depends on state.js, phoneStorage.js, pushSetup.js and constants.js.
 */
import { state } from './state.js';
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { thisBrowserSubscription, unsubscribeThisBrowser } from './pushSetup.js';
import { PUSH_USES_KEY } from './constants.js';

export const PUSH_USE = { REMINDER: 'reminder', NOTICES: 'notices' };
const KINDS = 'noticeKinds';

// The kinds of notification, a switch each in Settings, as notice_phones.wants names them (NT-D).
export const NOTICE_KIND = {
  JOBS: 'jobs',
  DEBRIEFS: 'debriefs',
  DECLINED: 'declined',
  RUNS: 'runs', // a verbal scenario run to answer (CS-I)
};

/** What was last said on this phone about `use`: true, false, or undefined. */
export const pushUse = (use) => (keptObject(PUSH_USES_KEY)[state.trackerKey] || {})[use];

/** The kinds this phone wants while its notifications are on: all until one is turned off. */
export const wantedKinds = () => pushUse(KINDS) || Object.values(NOTICE_KIND);

export const setWantedKinds = (kinds) => setPushUse(KINDS, kinds);

/** Notes on this phone what was said about `use`. */
export function setPushUse(use, value) {
  const all = keptObject(PUSH_USES_KEY);
  all[state.trackerKey] = { ...all[state.trackerKey], [use]: value };
  keepOnPhone(PUSH_USES_KEY, JSON.stringify(all));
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
