/*
 * Jobs logged with other people (feature 30, docs/skills-log.md, owner 21 Dec 2026): finding
 * the person (your mentors, mentees and team by name, anyone else by their whole email), offering
 * each of them the job when it is saved, and the jobs others offered you, which you add to your log or
 * turn down. Only for accounts; quiet when offline. The database keeps each offer in shared_jobs
 * (supabase/schema.sql), reached only through its functions.
 * Depends on state.js, supabaseData.js, sharedJobs.js, skillPeople.js, skillsLog.js, skillsLogState.js and constants.js.
 */
import { state } from './state.js';
import { callDatabaseFunction, SignedOutError } from './supabaseData.js';
import { copyFor, offerId, recordFromShared } from './sharedJobs.js';
import { peopleFrom, hasAccount } from './skillPeople.js';
import { wasOffered } from './skillsLog.js';
import { startDraft, editableFromRecord } from './skillsLogState.js';
import { MESSAGES } from './constants.js';

// Reading the offers again on coming back to the Skills home, at most this often.
const RESYNC_AFTER_MS = 60 * 1000;

/* ---------- Finding the people on a job ---------- */

let people = { account: '', list: null, loading: false };

/** The people the search lists without an email (your mentors, mentees and team), or null. */
export const crewPeople = () => (people.account === state.trackerKey ? people.list : null);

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
      people = { account: me, list: [], loading: false }; // offline: email still works later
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

/**
 * After saving: offers the Job to everyone on it with an account, and takes back the offers of
 * those taken off (only ones not yet answered go). `saved` is { entryId, record, before }, with
 * the people the entry had when opened. Resolves '' or a line naming those it could not reach.
 */
export async function offerSavedJob({ entryId, record, before }) {
  const people = peopleFrom(record.people);
  if (!state.isAccount || wasOffered(people)) return '';
  const me = state.trackerKey;
  const writer = { id: me, name: state.label || '' };
  const onJob = people.filter(hasAccount);
  const missed = await Promise.all(
    onJob.map(async (person) => {
      const job = copyFor(record, writer, person);
      const args = { person: person.id, entry: offerId(entryId, person), job };
      try {
        await callDatabaseFunction('share_job', args, me);
        return '';
      } catch {
        return person.name || 'them';
      }
    }),
  );
  withdrawJob(
    entryId,
    before.filter((person) => !onJob.some((kept) => kept.id === person.id)),
  );
  const names = missed.filter(Boolean).join(' or ');
  return names ? `It couldn’t reach ${names} yet: save it again later.` : '';
}

/** Takes back an entry's offers to `people`, if not answered yet. Quiet when offline. */
export function withdrawJob(entryId, people) {
  if (!state.isAccount || wasOffered(people)) return;
  people.filter(hasAccount).forEach((person) => {
    const args = { entry: offerId(entryId, person) };
    callDatabaseFunction('unshare_job', args, state.trackerKey).catch(() => {});
  });
}

/* ---------- Jobs others offered you ---------- */

let offers = { account: '', list: [], at: 0, reading: false };
// Answers not yet sent (offline), by offer id: sent again on the next read, and their offers
// kept off the list meanwhile so a job is never added twice.
const unsentAnswers = new Map();

/** The jobs waiting for this person to add or turn down: [{ id, fromName, record }]. */
export const waitingJobs = () => (offers.account === state.trackerKey ? offers.list : []);

/**
 * Reads the jobs others offered this person, at most once a minute, then calls `redraw` when the
 * list changed. Quiet when it fails.
 */
export async function syncSharedJobs(redraw) {
  const me = state.trackerKey;
  const recent = offers.account === me && Date.now() - offers.at < RESYNC_AFTER_MS;
  if (!state.isAccount || offers.reading || recent) return;
  offers = { ...offers, reading: true };
  let rows;
  try {
    for (const [id, answer] of [...unsentAnswers]) {
      await callDatabaseFunction('answer_shared_job', { job: id, answer }, me);
      unsentAnswers.delete(id);
    }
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
    .filter((offer) => offer.record && !unsentAnswers.has(offer.id));
  const changed = JSON.stringify(list) !== JSON.stringify(waitingJobs());
  offers = { account: me, list, at: Date.now(), reading: false };
  if (changed) redraw();
}

/** Forgets one offer here, once answered. */
const forget = (id) => {
  offers = { ...offers, list: offers.list.filter((offer) => offer.id !== id) };
};

/**
 * Opens an offered job in the form as a new entry of this person's, to check and add their
 * patient details; saving it adds it (answerOffer). False when it is gone.
 */
export function openOffer(id) {
  const offer = waitingJobs().find((candidate) => candidate.id === id);
  if (!offer) return false;
  startDraft();
  editableFromRecord(state.skillDraft, offer.record);
  state.skillDraft.sharedJobId = id;
  return true;
}

/** Answers an offer: 'added' once saved to this person's log, or 'declined'. */
export async function answerOffer(id, answer) {
  forget(id);
  try {
    await callDatabaseFunction('answer_shared_job', { job: id, answer }, state.trackerKey);
  } catch {
    unsentAnswers.set(id, answer); // sent with the next read
    offers = { ...offers, at: 0 };
  }
}
