/*
 * Scenario runs sent to someone else as a request (feature 58, CS-I, docs/custom-scenarios.md): anyone can run a
 * verbal scenario for anyone else, and it goes in that person's record once they add it. Here: sending a
 * run, the ones waiting for this person to answer, and the ones they sent, which show who, which and when but
 * never the score (MV-T). Unsent runs and answers wait in the outbox (sharedOutbox.js) until there is signal.
 * The database keeps the requests in run_offers (supabase/schema.sql), reached only through its functions.
 * Depends on state.js, supabaseData.js, sharedOutbox.js, scenarioLogic.js, clock.js and constants.js.
 */
import { state } from './state.js';
import { callDatabaseFunction, readAllRows } from './supabaseData.js';
import { putInOutbox, sendOutbox, isInOutbox, waitingFor, listenForSent } from './sharedOutbox.js';
import { parseScenarioRuns, runForSaving } from './scenarioLogic.js';
import { serverNow } from './clock.js';
import { SCENARIO_RUN_ENTRY_PREFIX } from './constants.js';

/** The "Save this run to" choice for someone else (mentees are account ids, yourself ''). */
export const RUN_FOR_OTHER = 'other';
/** How long the database keeps a run nobody answers (private.clear_old_run_offers). */
export const RUN_WAITS_DAYS = 30;

// What the service worker says when a run arrives, or its notification is tapped; the same words as in sw.js.
export const RUN_SENT_MESSAGE = 'run-sent';

const SEND = 'send_run_offer';
const ANSWER = 'answer_run_offer';
const WITHDRAW = 'withdraw_run_offer';
// Reading the requests again, at most this often.
const RESYNC_AFTER_MS = 15 * 1000;
// Replies that say why a run could not go: they are not in your list, or too many were sent (send_run_offer).
const REFUSALS = {
  403: 'You can’t send to them any more. Find them again by their whole email.',
  413: 'Too many runs sent. Try again once some are answered, or another day.',
};

/** Where a run sent, or taken back, waits in the outbox; and an answer to one. */
const runKey = (id) => `run:${id}`;
const answerKey = (id) => `run-answer:${id}`;

let offers = { account: '', list: [], at: 0 };
const reading = new Map(); // the accounts being read for, each with whether to read once more after
// Goes up with each answer and withdrawal, so a read begun before one is not believed.
let changes = 0;

/** The requests last read for the open account. */
const offersRead = () => (offers.account === state.trackerKey ? offers.list : []);

/** A row of my_run_offers as the screens use it; its run is checked like one from this phone. */
const offerFromRow = (row) => ({
  id: row.id,
  isSent: row.is_sent === true,
  name: row.name || 'Someone',
  scenarioId: row.scenario,
  title: row.title,
  sentAt: Date.parse(row.sent_at),
  run: row.run ? parseScenarioRuns(JSON.stringify({ runs: [row.run] })).runs[0] || null : null,
});

/** Forgets a request on this screen: answered or taken back, though a read under way may still have it. */
function forget(id) {
  changes += 1;
  offers = { ...offers, list: offers.list.filter((offer) => offer.id !== id) };
}

/** The rows the database has now, or null with no signal; read again while something here changed meanwhile. */
async function readRows(me) {
  for (;;) {
    await sendOutbox(me);
    const before = changes;
    const rows = await callDatabaseFunction('my_run_offers', {}, me);
    if (before === changes) return Array.isArray(rows) ? rows : null;
  }
}

/**
 * Reads the requests, at most every 15 s unless `isNow`, then calls `redraw` when anything changed. Quiet
 * when it fails. Whatever waits in the outbox is sent first.
 */
export async function syncRunOffers(redraw, { isNow = false } = {}) {
  if (!state.isAccount) return;
  const me = state.trackerKey;
  if (reading.has(me)) {
    if (isNow) reading.set(me, true); // something came since that read began
    return;
  }
  if (!isNow && offers.account === me && Date.now() - offers.at < RESYNC_AFTER_MS) return;
  const before = JSON.stringify([waitingRuns(), sentRuns()]);
  let rows;
  do {
    reading.set(me, false);
    // No signal: read at the next chance. What the outbox did may still have changed the screen.
    rows = await readRows(me).catch(() => null);
  } while (rows && reading.get(me));
  reading.delete(me);
  if (state.trackerKey !== me) return;
  if (rows) offers = { account: me, list: rows.map(offerFromRow), at: Date.now() };
  if (JSON.stringify([waitingRuns(), sentRuns()]) !== before) redraw();
}

/** Calls `onRun` when a run arrives, or its notification is tapped, while the app is open. */
export function listenForRuns(onRun) {
  if (!('serviceWorker' in navigator) || !navigator.serviceWorker.addEventListener) return;
  navigator.serviceWorker.addEventListener('message', ({ data }) => {
    if (data === RUN_SENT_MESSAGE) onRun();
  });
}

/* ---------- Runs others sent you ---------- */

/** The runs waiting for this person to add or turn down: [{ id, name, scenarioId, title, run }]. */
export const waitingRuns = () =>
  offersRead().filter(
    ({ id, isSent, run }) => !isSent && run && !isInOutbox(state.trackerKey, answerKey(id)),
  );

const awaitingReply = new Map(); // the answers given here and not heard about yet: id to what to call

listenForSent(({ name, args, reply, isRefused }) => {
  if (![ANSWER, WITHDRAW].includes(name) || isRefused) {
    if (name === ANSWER) awaitingReply.get(args.offer)?.('refused');
    return;
  }
  forget(args.offer);
  if (name === ANSWER) awaitingReply.get(args.offer)?.(reply === false ? 'gone' : 'done');
});

/**
 * Answers a run: into this person's record, or not. Returns { whenTried, whenHeard }: whenTried resolves 'later' when it
 * waits for signal, else as whenHeard, which resolves once the database has answered: 'done', 'gone' (it was no longer
 * waiting, or this answer had got there before) or 'refused'.
 */
export function answerRun(id, isAccepted) {
  const me = state.trackerKey;
  changes += 1;
  const whenHeard = new Promise((resolve) => awaitingReply.set(id, resolve)).finally(() =>
    awaitingReply.delete(id),
  );
  putInOutbox(me, answerKey(id), ANSWER, { offer: id, is_accepted: isAccepted });
  const whenTried = sendOutbox(me).then(() =>
    isInOutbox(me, answerKey(id)) ? 'later' : whenHeard,
  );
  return { whenTried, whenHeard };
}

/**
 * Whether a run is in this person's record as the database has it now: one whose answer was heard but whose
 * reply was lost is. Null when that can't be read.
 */
export async function isRunInRecord({ scenarioId, run }) {
  const entryId = SCENARIO_RUN_ENTRY_PREFIX + scenarioId;
  const address = `entries?select=id,n&id=eq.${encodeURIComponent(entryId)}&order=id`;
  const rows = await readAllRows(address, state.trackerKey).catch(() => null);
  if (!rows) return null;
  const saved = parseScenarioRuns(rows.find(({ id }) => id === entryId)?.n || '');
  return saved.runs.some(({ at }) => at === run.at);
}

/* ---------- Runs you send ---------- */

/**
 * The runs sent that wait for an answer, oldest first: [{ id, name, title, sentAt, isUnsent, refusal }]. isUnsent: still
 * on this phone; refusal: why the database would not take it, or ''. Never the run itself.
 */
export function sentRuns() {
  if (!state.isAccount) return [];
  const waiting = waitingFor(state.trackerKey);
  const unsent = Object.values(waiting)
    .filter(({ name }) => name === SEND)
    .map(({ args, about, refused }) => ({
      id: args.offer,
      name: about.name,
      title: args.title,
      sentAt: args.run.at,
      isUnsent: true,
      refusal: refused ? REFUSALS[refused] || 'It couldn’t be sent.' : '',
    }));
  const sent = offersRead()
    .filter(({ id, isSent }) => isSent && !waiting[runKey(id)]) // one being sent again or taken back
    .map(({ id, name, title, sentAt }) => {
      return { id, name, title, sentAt, isUnsent: false, refusal: '' };
    });
  return [...sent, ...unsent];
}

/**
 * Sends a run of `scenario` to `person` ({ person, name }), keeping it on this phone until it has gone. Returns
 * { isKept, whenTried }: isKept is false when a full phone could not keep it, so the form must stay open;
 * whenTried resolves 'sent', 'later' (once there is signal) or 'refused'.
 */
export function sendRun({ person, name }, scenario, run) {
  const me = state.trackerKey;
  const id = crypto.randomUUID();
  const args = {
    offer: id,
    person,
    scenario: scenario.id,
    title: scenario.title,
    run: runForSaving(run),
  };
  const isKept = putInOutbox(me, runKey(id), SEND, args, { isKept: true, about: { name } });
  if (!isKept) {
    const straight = callDatabaseFunction(SEND, args, me).then(
      () => 'sent',
      () => 'later',
    );
    return { isKept, whenTried: straight };
  }
  return { isKept, whenTried: sendOutbox(me).then(() => outcomeOf(id, me)) };
}

/** How sending a run went: 'sent', 'later' or 'refused'. */
function outcomeOf(id, account) {
  const waiting = waitingFor(account)[runKey(id)];
  if (!waiting) return 'sent';
  return waiting.refused ? 'refused' : 'later';
}

/** Tries once more to send a run the database would not take. */
export function sendRunAgain(id) {
  const me = state.trackerKey;
  const call = waitingFor(me)[runKey(id)];
  if (!call) return Promise.resolve();
  // One finished with no signal may be dated by a clock since found to be fast, which would never be taken.
  const run = { ...call.args.run, at: Math.min(call.args.run.at, serverNow()) };
  putInOutbox(me, runKey(id), SEND, { ...call.args, run }, { isKept: true, about: call.about });
  return sendOutbox(me);
}

/** Takes back a run not answered yet, or deletes one that never went; once there is signal when offline. */
export function withdrawRun(id) {
  const me = state.trackerKey;
  putInOutbox(me, runKey(id), WITHDRAW, { offer: id });
  forget(id);
  return sendOutbox(me);
}
