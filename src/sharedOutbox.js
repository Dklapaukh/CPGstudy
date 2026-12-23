/*
 * What this person has decided about shared jobs and the database has not heard yet (F35): offers
 * to others, offers taken back, and answers to offers. Kept on this phone by account until sent,
 * so none is lost offline or when the app closes. The newest decision about an offer replaces an
 * older one still waiting. Never the patient (sharedJobs.js, copyFor).
 * Depends on phoneStorage.js, supabaseData.js and constants.js.
 */
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { callDatabaseFunction, isRefusedForGood } from './supabaseData.js';
import { SHARED_OUTBOX_KEY } from './constants.js';

/** What waits for `account`: { key: { name (the database function), args } }. */
const waitingFor = (account) => keptObject(SHARED_OUTBOX_KEY)[account] || {};

/** Keeps `waiting` as what waits for `account`. */
function keepWaiting(account, waiting) {
  const all = keptObject(SHARED_OUTBOX_KEY);
  if (Object.keys(waiting).length) all[account] = waiting;
  else delete all[account];
  keepOnPhone(SHARED_OUTBOX_KEY, Object.keys(all).length ? JSON.stringify(all) : null);
}

/** Puts a call to database function `name` in line to be sent, in place of any under `key`. */
export function putInOutbox(account, key, name, args) {
  keepWaiting(account, { ...waitingFor(account), [key]: { name, args } });
}

/** True while something under `key` has not been sent. */
export const isInOutbox = (account, key) => key in waitingFor(account);

let sending = Promise.resolve(); // one at a time, so an offer and its taking back keep their order

/** Sends one waiting call. Returns false when the database can't be reached now. */
async function sendOne(account, key) {
  const call = waitingFor(account)[key];
  if (!call) return true;
  try {
    await callDatabaseFunction(call.name, call.args, account);
  } catch (error) {
    // Refused for good (the other person's account has gone, say): sending it again can't help.
    if (!isRefusedForGood(error)) return false;
    console.warn('A shared job was refused', error);
  }
  const waiting = waitingFor(account);
  if (JSON.stringify(waiting[key]) !== JSON.stringify(call)) return sendOne(account, key);
  delete waiting[key];
  keepWaiting(account, waiting);
  return true;
}

/** Sends everything that waits for `account`, as far as the signal allows. Never rejects. */
export function sendOutbox(account) {
  sending = sending.then(async () => {
    for (const key of Object.keys(waitingFor(account))) {
      if (!(await sendOne(account, key))) return;
    }
  });
  return sending;
}
