/*
 * What this person has decided about shared jobs, and scenario runs sent to someone (CS-I), that the database
 * has not heard yet (F35): offers to others, offers taken back, and answers to offers. Kept on this phone by account until sent,
 * so none is lost offline or when the app closes. The newest decision about an offer replaces an
 * older one still waiting. Never the patient (sharedJobs.js, copyFor).
 * Depends on phoneStorage.js, supabaseData.js and constants.js.
 */
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { callDatabaseFunction, isRefusedForGood, DatabaseRefusedError } from './supabaseData.js';
import { SHARED_OUTBOX_KEY } from './constants.js';

/** What waits for `account`: { key: { name (the database function), args, isKept?, about?, refused? } }. */
export const waitingFor = (account) => keptObject(SHARED_OUTBOX_KEY)[account] || {};

/** Keeps `waiting` as what waits for `account`. */
function keepWaiting(account, waiting) {
  const all = keptObject(SHARED_OUTBOX_KEY);
  if (Object.keys(waiting).length) all[account] = waiting;
  else delete all[account];
  return keepOnPhone(SHARED_OUTBOX_KEY, Object.keys(all).length ? JSON.stringify(all) : null);
}

/**
 * Puts a call to database function `name` in line to be sent, in place of any under `key`. With `more.isKept`
 * one refused for good stays here, marked `refused` with the reply's status, until it is put in line again; `more.about`
 * is for the screen only. Returns false when a full phone could not keep it.
 */
export function putInOutbox(account, key, name, args, more = {}) {
  refusedKeys.delete(key);
  return keepWaiting(account, { ...waitingFor(account), [key]: { name, args, ...more } });
}

/** True while something under `key` has not been sent. */
export const isInOutbox = (account, key) => key in waitingFor(account);

let sending = Promise.resolve(); // one at a time, so an offer and its taking back keep their order

// The database's own rules said no: the other person's account has gone, say (T11).
const NOT_ALLOWED_STATUS = 403;
const refusedKeys = new Set(); // what was refused for good since the app opened

/** True when what waited under `key` was refused for good, so it is no longer waiting. */
export const wasRefused = (key) => refusedKeys.has(key);

let whenSent = () => {};

/**
 * Sets what is told of each call as it leaves the outbox, whoever sent it: { name, args, reply (the database's), isRefused }.
 */
export function listenForSent(listener) {
  whenSent = listener;
}

/** Sends one waiting call. Returns false when the database can't be reached now. */
async function sendOne(account, key) {
  const call = waitingFor(account)[key];
  if (!call || call.refused) return true;
  let refusal = 0;
  let reply = null;
  try {
    reply = await callDatabaseFunction(call.name, call.args, account);
  } catch (error) {
    const isAnswered = error instanceof DatabaseRefusedError;
    const isForGood = isRefusedForGood(error) || error.status === NOT_ALLOWED_STATUS;
    // A database that answered but is busy keeps this one for later and still takes the others.
    if (!isForGood) return isAnswered;
    refusal = error.status;
    refusedKeys.add(key); // sending it again can't help
    console.warn('Something shared was refused', error);
  }
  const waiting = waitingFor(account);
  if (JSON.stringify(waiting[key]) !== JSON.stringify(call)) return sendOne(account, key);
  if (call.isKept && refusal) waiting[key] = { ...call, refused: refusal };
  else delete waiting[key];
  keepWaiting(account, waiting);
  whenSent({ name: call.name, args: call.args, reply, isRefused: refusal > 0 });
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
