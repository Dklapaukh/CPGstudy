/*
 * Scenario runs sent to someone else as a request (feature 58, CS-I, docs/custom-scenarios.md): anyone can run a
 * verbal scenario for anyone else, and it goes in that person's record once they add it. Here: sending a
 * run, the ones waiting for this person to answer, and the ones they sent, which show who, which and when but
 * never the score (MV-T). Unsent runs and answers wait in the outbox (sharedOutbox.js) until there is signal.
 * The database keeps the requests in run_offers (supabase/schema.sql), reached only through its functions.
 * Depends on state.js, supabaseData.js, sharedOutbox.js and scenarioLogic.js.
 */
import { state } from './state.js';
import { callDatabaseFunction } from './supabaseData.js';
import { putInOutbox, sendOutbox, isInOutbox, waitingFor, wasRefused } from './sharedOutbox.js';
import { parseScenarioRuns, runForSaving } from './scenarioLogic.js';

/** The "Save this run to" choice for someone else (mentees are account ids, yourself ''). */
export const RUN_FOR_OTHER = 'other';
/** How long the database keeps a run nobody answers (private.clear_old_run_offers). */
export const RUN_WAITS_DAYS = 30;

const SEND = 'send_run_offer';
// Reading the requests again, at most this often.
const RESYNC_AFTER_MS = 15 * 1000;
// Replies that say why a run could not go: a rule said no, or too many are waiting (send_run_offer).
const REFUSALS = {
  403: 'They can’t be sent to: their account may have been deleted.',
  413: 'Too many runs are waiting for an answer. Try again once some are answered.',
};

/** Where a run sent, or taken back, waits in the outbox; and an answer to one. */
const runKey = (id) => `run:${id}`;
const answerKey = (id) => `run-answer:${id}`;

let offers = { account: '', list: [], at: 0, isReading: false };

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

/**
 * Reads the requests, at most every 15 s unless `isNow`, then calls `redraw` when anything changed. Quiet
 * when it fails. Whatever waits in the outbox is sent first.
 */
export async function syncRunOffers(redraw, { isNow = false } = {}) {
  if (!state.isAccount) return;
  const me = state.trackerKey;
  const isRecent = !isNow && offers.account === me && Date.now() - offers.at < RESYNC_AFTER_MS;
  if (offers.isReading || isRecent) return;
  offers.isReading = true;
  const before = JSON.stringify([waitingRuns(), sentRuns()]);
  let rows;
  try {
    await sendOutbox(me);
    rows = await callDatabaseFunction('my_run_offers', {}, me);
  } catch {
    // No signal: read at the next chance. What the outbox did may still have changed the screen.
  }
  offers.isReading = false;
  if (state.trackerKey !== me) return;
  if (Array.isArray(rows)) {
    offers = { account: me, list: rows.map(offerFromRow), at: Date.now(), isReading: false };
  }
  if (JSON.stringify([waitingRuns(), sentRuns()]) !== before) redraw();
}

/* ---------- Runs others sent you ---------- */

/** The runs waiting for this person to add or turn down: [{ id, name, scenarioId, title, run }]. */
export const waitingRuns = () =>
  offersRead().filter(
    ({ id, isSent, run }) => !isSent && run && !isInOutbox(state.trackerKey, answerKey(id)),
  );

/**
 * Answers a run: into this person's record, or not. Resolves 'done', 'later' (once there is signal) or 'refused'.
 */
export async function answerRun(id, isAccepted) {
  const me = state.trackerKey;
  const args = { offer: id, is_accepted: isAccepted };
  putInOutbox(me, answerKey(id), 'answer_run_offer', args);
  await sendOutbox(me);
  if (isInOutbox(me, answerKey(id))) return 'later';
  if (wasRefused(answerKey(id))) return 'refused';
  offers = { ...offers, list: offers.list.filter((offer) => offer.id !== id) };
  return 'done';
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
  putInOutbox(me, runKey(id), call.name, call.args, { isKept: true, about: call.about });
  return sendOutbox(me);
}

/** Takes back a run not answered yet, or deletes one that never went; once there is signal when offline. */
export function withdrawRun(id) {
  const me = state.trackerKey;
  putInOutbox(me, runKey(id), 'withdraw_run_offer', { offer: id });
  offers = { ...offers, list: offers.list.filter((offer) => offer.id !== id) };
  return sendOutbox(me);
}
