/*
 * Jobs logged with other people (feature 30, docs/skills-log.md, owner 21 Dec 2026): finding
 * the person (your mentors, mentees and team by name, anyone else by their whole email), offering
 * each of them the job when it is saved, and the jobs others offered you, which you add to your log or
 * turn down. Only for accounts; quiet when offline. The database keeps each offer in shared_jobs
 * (supabase/schema.sql), reached only through its functions.
 * Depends on state.js, supabaseData.js, sharedJobs.js, sharedOutbox.js, skillPeople.js, skillsLog.js, skillsLogState.js and constants.js.
 */
import { state } from './state.js';
import { callDatabaseFunction, SignedOutError } from './supabaseData.js';
import { copyFor, offerId, recordFromShared } from './sharedJobs.js';
import { peopleFrom, hasAccount } from './skillPeople.js';
import { wasOffered } from './skillsLog.js';
import { startDraft, editEntry, editableFromRecord } from './skillsLogState.js';
import { putInOutbox, sendOutbox, isInOutbox, wasRefused } from './sharedOutbox.js';
import { MESSAGES, SKILL_LOG_ENTRY_PREFIX } from './constants.js';

// How much of an offer's id its entry's id keeps, under the database's 40 letters.
const OFFER_ID_LETTERS = 24;

// Reading the offers again on coming back to the Skills home, at most this often.
const RESYNC_AFTER_MS = 60 * 1000;

/* ---------- Finding the people on a job ---------- */

let people = { account: '', list: null, loading: false };

/** The people the search lists without an email (your mentors, mentees and team), or null. */
export function crewPeople() {
  if (people.account !== state.trackerKey) return null;
  return people.failed ? [] : people.list;
}

/** Reads the linked people once per account, then calls `done`. */
export function loadCrewPeopleOnce(done) {
  const me = state.trackerKey;
  if (!state.isAccount || people.loading || (people.account === me && people.list)) return;
  people = { account: me, list: null, loading: true };
  callDatabaseFunction('crew_people', {}, me)
    .then((rows) => {
      people = { account: me, list: Array.isArray(rows) ? rows : [], loading: false };
    })
    .catch(() => {
      people = { account: me, list: null, loading: false, failed: true }; // read again next time
    })
    .finally(done);
}

/**
 * Looks up the account with exactly this email (owner, 21 Dec 2026: anyone else only by their
 * whole email). Resolves { person, name }, null when there is none, or a message when it failed.
 */
export async function findByEmail(address) {
  try {
    const rows = await callDatabaseFunction(
      'crew_person_by_email',
      { address: address.trim() },
      state.trackerKey,
    );
    return Array.isArray(rows) && rows.length ? rows[0] : null;
  } catch (error) {
    return error instanceof SignedOutError ? MESSAGES.SIGN_IN_AGAIN : MESSAGES.NO_SIGNAL;
  }
}

/* ---------- Offering a saved job ---------- */

/** Where an offer waits in the outbox: a newer decision about it replaces the older. */
const offerKey = (id) => `offer:${id}`;
const answerKey = (id) => `answer:${id}`;

/**
 * After saving: offers the Job to everyone on it with an account, and takes back the offers of
 * those taken off (only ones not yet answered go). `saved` is { entryId, record, before }, with
 * the people the entry had when opened. Resolves '' or a line naming those not reached yet: their
 * offers wait on this phone and are sent once there is signal (F35).
 */
export async function offerSavedJob({ entryId, record, before }) {
  const people = peopleFrom(record.people);
  if (!state.isAccount || wasOffered(people)) return '';
  const me = state.trackerKey;
  const writer = { id: me, name: state.label || '' };
  const onJob = people.filter(hasAccount);
  onJob.forEach((person) => {
    const entry = offerId(entryId, person);
    const args = { person: person.id, entry, job: copyFor(record, writer, person) };
    putInOutbox(me, offerKey(entry), 'share_job', args);
  });
  withdrawJob(
    entryId,
    before.filter((person) => !onJob.some((kept) => kept.id === person.id)),
  );
  await sendOutbox(me);
  const namesOf = (isWanted) =>
    onJob
      .filter((person) => isWanted(offerKey(offerId(entryId, person))))
      .map((person) => person.name || 'them')
      .join(' or ');
  const waiting = namesOf((key) => isInOutbox(me, key));
  const refused = namesOf(wasRefused);
  return [
    waiting && `It couldn’t reach ${waiting} yet: it goes to them once there is signal.`,
    refused && `It couldn’t be shared with ${refused}: their account may have been deleted.`,
  ]
    .filter(Boolean)
    .join(' ');
}

/** Takes back an entry's offers to `people`, if not answered yet; once there is signal when offline. */
export function withdrawJob(entryId, people) {
  if (!state.isAccount || wasOffered(people)) return;
  const me = state.trackerKey;
  people.filter(hasAccount).forEach((person) => {
    const entry = offerId(entryId, person);
    putInOutbox(me, offerKey(entry), 'unshare_job', { entry });
  });
  sendOutbox(me);
}

/* ---------- Jobs others offered you ---------- */

let offers = { account: '', list: [], at: 0, reading: false };

/** The jobs waiting for this person to add or turn down: [{ id, fromName, record }]. */
export const waitingJobs = () => (offers.account === state.trackerKey ? offers.list : []);

/**
 * Reads the jobs others offered this person, at most once a minute, then calls `redraw` when the
 * list changed. Quiet when it fails.
 */
export async function syncSharedJobs(redraw) {
  const me = state.trackerKey;
  const recent = offers.account === me && Date.now() - offers.at < RESYNC_AFTER_MS;
  if (!state.isAccount) return;
  const sending = sendOutbox(me); // whatever waits goes at every chance, however recent the read
  if (offers.reading || recent) return;
  offers = { ...offers, reading: true };
  let rows;
  try {
    await sending;
    rows = await callDatabaseFunction('shared_jobs_for_me', {}, me);
  } catch {
    offers = { ...offers, reading: false };
    return;
  }
  if (state.trackerKey !== me) return;
  const list = (Array.isArray(rows) ? rows : [])
    .map((row) => ({
      id: row.id,
      fromName: row.from_name || '',
      record: recordFromShared(row.body),
    }))
    .filter((offer) => offer.record && !isInOutbox(me, answerKey(offer.id)));
  const changed = JSON.stringify(list) !== JSON.stringify(waitingJobs());
  offers = { account: me, list, at: Date.now(), reading: false };
  if (changed) redraw();
}

/** Forgets one offer here, once answered. */
const forget = (id) => {
  offers = { ...offers, list: offers.list.filter((offer) => offer.id !== id) };
};

/** The entry an offer becomes: its id comes from the offer's, so two phones never add it twice (F35). */
const offeredEntryId = (id) =>
  `${SKILL_LOG_ENTRY_PREFIX}o${String(id)
    .replace(/[^0-9a-z]/gi, '')
    .slice(0, OFFER_ID_LETTERS)}`;

/**
 * Opens an offered job in the form as a new entry of this person's, to check and add their
 * patient details; saving it adds it (answerOffer). One already added on another phone opens as
 * that entry. False when it is gone.
 */
export function openOffer(id) {
  const offer = waitingJobs().find((candidate) => candidate.id === id);
  if (!offer) return false;
  const entryId = offeredEntryId(id);
  if (!editEntry(entryId)) {
    startDraft();
    editableFromRecord(state.skillDraft, offer.record);
    state.skillDraft.offeredEntryId = entryId;
  }
  state.skillDraft.sharedJobId = id;
  return true;
}

/** Answers an offer: 'added' once saved to this person's log, or 'declined'. */
export function answerOffer(id, answer) {
  forget(id);
  putInOutbox(state.trackerKey, answerKey(id), 'answer_shared_job', { job: id, answer });
  return sendOutbox(state.trackerKey);
}
