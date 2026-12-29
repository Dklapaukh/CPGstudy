/*
 * Jobs logged with other people (feature 30, docs/skills-log.md, owner 21 Dec 2026): finding
 * the person (your mentors, mentees and team by name, anyone else by their whole email), offering
 * each of them the job when it is saved, and the jobs others offered you, which you add to your log or
 * turn down. Once added, a job stays linked: a change is offered to the other person, and a
 * supervisor's own entry confirms what they supervised (SK-BX, linkedJobs.js). Only for accounts; quiet when offline. The database keeps each offer in shared_jobs
 * (supabase/schema.sql), reached only through its functions.
 * Depends on state.js, supabaseData.js, sharedJobs.js, sharedOutbox.js, skillPeople.js, skillsLog.js, skillsLogState.js,
 * nhiCheck.js, acceptedJobs.js, logic.js and constants.js.
 */
import { state } from './state.js';
import { callDatabaseFunction, readAllRows, SignedOutError } from './supabaseData.js';
import { copyFor, versionFor, offerId, recordFromShared } from './sharedJobs.js';
import {
  isSameJob,
  differences,
  differencesInWords,
  mergeTheirs,
  codesOf,
  confirmedSkills,
  supervisedBy,
} from './linkedJobs.js';
import { peopleFrom, hasAccount, peopleForForm, supervisedByYou } from './skillPeople.js';
import { wasOffered } from './skillsLog.js';
import {
  startDraft,
  editEntry,
  editableFromRecord,
  logEntries,
  skillName,
  saveDraft,
  lastSavedEntry,
  tooLongText,
} from './skillsLogState.js';
import { findNhiIn } from './nhiCheck.js';
import { acceptedJobs } from './acceptedJobs.js';
import { isLocked } from './entryLock.js';
import { putInOutbox, sendOutbox, isInOutbox, wasRefused } from './sharedOutbox.js';
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { MESSAGES, SKILL_LOG_ENTRY_PREFIX, DECLINED_KEPT_KEY, ENTRY_TYPE } from './constants.js';
import { plural } from './logic.js';

// How much of an offer's id its entry's id keeps, under the database's 40 letters.
const OFFER_ID_LETTERS = 24;

// Reading the offers again on coming back to the Skills home, at most this often.
const RESYNC_AFTER_MS = 15 * 1000;

/* ---------- Finding the people on a job ---------- */

// The people read for account `account`, by the shift colour asked for ('' for a job with no time): each is
// { rows, isLoading, hasFailed }.
let crew = { account: '', byColour: {} };

/** What has been read for the open account, starting afresh for another one. */
function crewRead() {
  if (crew.account !== state.trackerKey) crew = { account: state.trackerKey, byColour: {} };
  return crew.byColour;
}

/**
 * The people the search lists without an email, [{ person, name, shift }]: your mentors, mentees, team, own
 * shift colour and those found before, with those on `colour`, the shift working at the job's time (SK-CW).
 * Null until read; none when they can't be.
 */
export function crewPeople(colour = '') {
  const read = crewRead()[colour];
  return read && (read.rows || (read.hasFailed ? [] : null)) ? read.rows || [] : null;
}

/** True when those people couldn't be read, so an empty list says nothing. */
export const hasCrewFailed = (colour = '') => crewRead()[colour]?.hasFailed === true;

/** The confirmed shift colour of someone in a list already read, or ''. */
export const knownShift = (id) =>
  Object.values(crewRead())
    .flatMap(({ rows }) => rows || [])
    .find(({ person, shift }) => person === id && shift)?.shift || '';

/** Reads the people for a job on `colour` once per account, then calls `done`. */
export async function loadCrewPeopleOnce(colour, done) {
  if (!state.isAccount) return;
  const byColour = crewRead();
  if (byColour[colour]?.isLoading || byColour[colour]?.rows) return;
  byColour[colour] = { rows: null, isLoading: true };
  try {
    const rows = await callDatabaseFunction(
      'crew_for_job',
      { colour: colour || null },
      state.trackerKey,
    );
    byColour[colour] = { rows: Array.isArray(rows) ? rows : [] };
  } catch {
    byColour[colour] = { rows: null, hasFailed: true }; // read again next time the search opens
  }
  done();
}

/**
 * Someone just found by email is in the lists from now on (SK-CL): they are read again, which gives
 * their colour too. With no signal they are added without it.
 */
async function keepInLists(found, colour) {
  const byColour = crewRead();
  const before = byColour[colour]?.rows || [];
  Object.keys(byColour).forEach((read) => delete byColour[read]);
  await loadCrewPeopleOnce(colour, () => {});
  const isListed = () => byColour[colour]?.rows?.some(({ person }) => person === found.person);
  if (isListed()) return;
  const name = (person) => String(person.name || '').toLowerCase();
  const rows = [...before.filter(({ person }) => person !== found.person), found];
  byColour[colour] = { rows: rows.sort((a, b) => name(a).localeCompare(name(b))) };
}

/**
 * Looks up the account with exactly this email (owner, 21 Dec 2026: anyone else only by their
 * whole email); once found, they stay in the list (SK-CL), read again for `colour`. Resolves { person, name }, null when there is none, or a message when it failed.
 */
export async function findByEmail(address, colour) {
  const me = state.trackerKey;
  try {
    const rows = await callDatabaseFunction(
      'crew_person_by_email',
      { address: address.trim() },
      me,
    );
    const found = Array.isArray(rows) && rows.length ? rows[0] : null;
    if (found && state.trackerKey === me) await keepInLists(found, colour);
    return found;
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
    const job = (hasAdded(entry, person) ? versionFor : copyFor)(record, writer, person);
    const args = { person: person.id, entry, job };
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
 * Reads the jobs others offered this person, at most every 15 s, then calls `redraw` when the
 * list changed. Quiet when it fails. `isNow` reads them however recent the last read. Those accepted on
 * their notification are added to the log (NT-G).
 */
export async function syncSharedJobs(redraw, { isNow = false } = {}) {
  const me = state.trackerKey;
  const recent = !isNow && offers.account === me && Date.now() - offers.at < RESYNC_AFTER_MS;
  if (!state.isAccount) return;
  const sending = sendOutbox(me); // whatever waits goes at every chance, however recent the read
  if (offers.reading || recent) return;
  offers = { ...offers, reading: true };
  let rows;
  const readingDeclined = readDeclined(me);
  const readingLinks = sending.then(() => readLinks(me));
  try {
    await sending;
    rows = await callDatabaseFunction('shared_jobs_for_me', {}, me);
  } catch {
    offers = { ...offers, reading: false };
    return;
  }
  const [isDeclinedNew, isLinksNew] = await Promise.all([readingDeclined, readingLinks]);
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
  const isAdded = await addAccepted(me);
  if (isAdded || changed || isDeclinedNew || isLinksNew) redraw();
}

/* ---------- Your jobs someone said were not theirs (SK-BR) ---------- */

let declined = { account: '', ids: [] }; // the offer ids turned down

/** Reads which of this person's offers were turned down; resolves whether that changed. */
async function readDeclined(me) {
  try {
    const rows = await readAllRows(
      `shared_jobs?select=entry_id&from_id=eq.${encodeURIComponent(me)}&status=eq.declined&order=created_at`,
      me,
    );
    const ids = rows.map((row) => row.entry_id);
    const before = declined.account === me ? declined.ids : [];
    declined = { account: me, ids };
    return JSON.stringify(ids) !== JSON.stringify(before);
  } catch {
    return false; // no signal: read at the next chance
  }
}

/**
 * The entries still naming someone who said they were not there: [{ offer, entry, person }], but
 * for those this person chose to leave as they are. Taking them off the entry clears it.
 */
export function declinedJobs() {
  if (declined.account !== state.trackerKey || !declined.ids.length) return [];
  const kept = keptObject(DECLINED_KEPT_KEY)[state.trackerKey] || {};
  return logEntries().flatMap((entry) =>
    wasOffered(entry.people || [])
      ? []
      : (entry.people || [])
          .filter(hasAccount)
          .map((person) => ({ offer: offerId(entry.entryId, person), entry, person }))
          .filter(({ offer }) => declined.ids.includes(offer) && !kept[offer]),
  );
}

/** Leaves the person on the job: this phone does not say so again. */
export function keepDeclined(offer) {
  const all = keptObject(DECLINED_KEPT_KEY);
  all[state.trackerKey] = { ...all[state.trackerKey], [offer]: true };
  keepOnPhone(DECLINED_KEPT_KEY, JSON.stringify(all));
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
  Object.assign(state.skillDraft, { sharedJobId: id, offerId: id, offeredRecord: offer.record });
  return true;
}

/**
 * Adds an offered job to the log just as it was logged, without opening the form (SK-CT); an entry open in
 * the form is left as it is. Returns { name (who logged it), isJob, missed (guidelines Learn next had no
 * room for) }, or null when the form is needed: it is gone, too long, or has an NHI number (feature 53).
 */
export function addOffer(id) {
  const offer = waitingJobs().find((candidate) => candidate.id === id);
  if (!offer || findNhiIn(offer.record)) return null;
  const openDraft = state.skillDraft;
  let missed;
  try {
    openOffer(id);
    if (tooLongText(state.skillDraft)) return null;
    missed = saveDraft();
  } finally {
    state.skillDraft = openDraft;
  }
  shareSavedJob(lastSavedEntry());
  return { name: offer.fromName || 'Someone', isJob: offer.record.type === ENTRY_TYPE.JOB, missed };
}

/** What the Skills home says once jobs are added this way: `added` is a list of addOffer's answers. */
export function addedInWords(added) {
  const [first] = added;
  const what =
    added.length > 1
      ? `${added.length} entries added to your log.`
      : `${first.name}’s ${first.isJob ? 'job' : 'simulation'} added to your log.`;
  const missed = added.reduce((total, one) => total + one.missed, 0);
  return [
    what,
    added.some(({ isJob }) => isJob) && 'Open it below to add your patient details.',
    missed && `Learn next is full, so ${plural(missed, 'guideline')} wasn’t added.`,
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * Adds the jobs accepted on their notification (NT-G); resolves whether any were. One that can't be added
 * as it is stays on the Skills home to check, as does one that has since come to say this person
 * supervised, which the notification did not tell them.
 */
async function addAccepted(me) {
  const accepted = await acceptedJobs();
  if (state.trackerKey !== me) return false;
  const added = accepted
    .map(({ job, isToldSupervising, forget }) => {
      const offer = waitingJobs().find(({ id }) => id === job);
      if (!offer) return null; // for another account, or answered already: forgotten in time
      forget();
      const isSupervising = supervisedByYou(peopleForForm(offer.record).skills).length > 0;
      return isSupervising && !isToldSupervising ? null : addOffer(job);
    })
    .filter(Boolean);
  if (added.length) state.skillsMessage = addedInWords(added);
  return added.length > 0;
}

/** "Not mine": says so to whoever offered it. */
export function declineOffer(id) {
  forget(id);
  const args = { job: id, answer: 'declined' };
  putInOutbox(state.trackerKey, answerKey(id), 'answer_shared_job', args);
  return sendOutbox(state.trackerKey);
}

/* ---------- Jobs that stay linked (SK-BX) ---------- */

// The jobs shared with someone who has added theirs: { id: { ...row, theirs (their version) } }.
let links = { account: '', rows: {}, since: '' };

/** Reads the linked jobs changed since the last look; resolves whether anything was new. */
async function readLinks(me) {
  const known = links.account === me ? links : { account: me, rows: {}, since: '' };
  let changed;
  try {
    changed = await callDatabaseFunction(
      'linked_jobs',
      known.since ? { since: known.since } : {},
      me,
    );
  } catch {
    return false; // no signal: read at the next chance
  }
  if (!Array.isArray(changed) || state.trackerKey !== me) return false;
  const isNew = changed.some(
    (row) => !known.rows[row.id] || known.rows[row.id].updated_at !== row.updated_at,
  );
  const rows = { ...known.rows };
  changed.forEach((row) => {
    rows[row.id] = { ...row, theirs: recordFromShared(row.their_body) };
  });
  // Newest first, so the next look asks only for what is later.
  links = { account: me, rows, since: changed.length ? changed[0].updated_at : known.since };
  if (isNew) settleSameJobs(me);
  return isNew;
}

const seeKey = (id) => `see:${id}`;

/** Notes that the other person's `version` of a linked job, `taken` as codes, has been dealt with. */
function seeLink(id, version, taken) {
  if (links.rows[id]) links.rows[id] = { ...links.rows[id], seen: version, taken };
  putInOutbox(state.trackerKey, seeKey(id), 'see_linked_job', { job: id, version, taken });
}

/** What the other person's version of a linked job says, as codes. */
const codesOfTheirs = (row) => codesOf(row.theirs, state.trackerKey);

/** True when a link is about this entry, with the other person still on it. */
function isLinkOf(row, entry) {
  const person = (entry.people || []).find(({ id }) => id === row.other_id);
  if (!person) return false;
  if (row.entry_id) return !person.from && offerId(entry.entryId, person) === row.entry_id;
  return (
    Boolean(person.from) && (entry.offerId === row.id || entry.entryId === offeredEntryId(row.id))
  );
}

/** True when `person` has added the job offered to them under the id `entry`, as far as is known. */
const hasAdded = (entry, person) =>
  links.account === state.trackerKey &&
  Object.values(links.rows).some((row) => row.entry_id === entry && row.other_id === person.id);

/** The account's links whose other person's version is known. */
const readableLinks = () =>
  links.account === state.trackerKey ? Object.values(links.rows).filter((row) => row.theirs) : [];

/**
 * Those with a version not dealt with yet, each with its entry: [{ row, entry }]. A locked job takes no
 * change, so none is offered (feature 51).
 */
function unseenLinks() {
  const rows = readableLinks().filter((row) => row.their_version > row.seen);
  if (!rows.length) return [];
  const entries = logEntries();
  return rows
    .map((row) => ({ row, entry: entries.find((entry) => isLinkOf(row, entry)) }))
    .filter(({ entry }) => entry && !isLocked(entry));
}

/**
 * My entry with the other's version put into it: { record, isCut }. The database keeps what I last took in or
 * turned down (`taken`), so each of my phones knows what either of us changed since.
 */
const mergedWith = ({ row, entry }) =>
  mergeTheirs(entry, row.theirs, {
    before: Array.isArray(row.taken) ? row.taken : null,
    me: state.trackerKey,
    isWriter: Boolean(row.entry_id),
    theirBefore: Array.isArray(row.their_taken) ? row.their_taken : null,
    isMineSeen: row.mine_seen === true,
  });

/** True when taking the other's version would change nothing of mine, and nothing they wrote is left out. */
function isNothingNew(change) {
  const { record, isCut } = mergedWith(change);
  return !isCut && isSameJob(change.entry, record, change.row.theirs.isWhole);
}

/** A newer version with nothing new for mine (they took my change, say) needs no question. */
function settleSameJobs(me) {
  const settled = unseenLinks().filter(isNothingNew);
  settled.forEach(({ row }) => {
    seeLink(row.id, row.their_version, codesOfTheirs(row));
  });
  if (settled.length) sendOutbox(me);
}

/** What taking the other person's version of a linked job changes in mine, in words. */
function changeInWords(change) {
  const { record, isCut } = mergedWith(change);
  const words = differences(change.entry, record, skillName, change.row.theirs.isWhole);
  return [differencesInWords(words), isCut && 'They wrote more than fits in yours.']
    .filter(Boolean)
    .join(' ');
}

/** The changes not dealt with yet: [{ row, entry }]. */
const openChanges = () => unseenLinks().filter((change) => !isNothingNew(change));

/**
 * The jobs the other person has since changed, to offer: [{ id, name, entry, words }], words
 * being what differs from this person's own.
 */
export const linkedChanges = () =>
  openChanges().map((change) => ({
    id: change.row.id,
    name: change.row.other_name || 'Someone',
    entry: change.entry,
    words: changeInWords(change),
  }));

/** Opens this person's entry with the other's change filled in, to check and save. False when gone. */
export function openLinkedChange(id) {
  const found = openChanges().find(({ row }) => row.id === id);
  if (!found || !editEntry(found.entry.entryId)) return false;
  const { row } = found;
  const { record, isCut } = mergedWith(found);
  editableFromRecord(state.skillDraft, record);
  Object.assign(state.skillDraft, {
    updatedTo: {
      id,
      version: row.their_version,
      name: row.other_name || 'Someone',
      words: changeInWords(found),
      isCut,
      taken: codesOfTheirs(row),
    },
  });
  return true;
}

/** "Leave mine as it is": this version is not offered again; a later change is. */
export function leaveLinkedChange(id) {
  const row = links.rows[id];
  if (!row) return;
  seeLink(id, row.their_version, codesOfTheirs(row));
  sendOutbox(state.trackerKey);
}

/**
 * After saving an entry that came from someone's offer: keeps this person's version with the shared
 * job, which adds it the first time, so its writer can be offered any change (SK-CO: all but their
 * private notes, what they want to learn and their crew position).
 */
function keepWithOffer({ entryId, record, sharedJobId, offeredRecord }) {
  const me = state.trackerKey;
  const writer = peopleFrom(record.people).find((person) => person.from);
  const known = Object.values(links.account === me ? links.rows : {}).find(
    (row) => !row.entry_id && offeredEntryId(row.id) === entryId,
  );
  const id = sharedJobId || record.offerId || (known && known.id);
  if (sharedJobId) forget(sharedJobId);
  if (!id || !writer) return;
  const theirs = offeredRecord || (links.rows[id] && links.rows[id].theirs);
  putInOutbox(me, answerKey(id), 'keep_shared_job', {
    job: id,
    copy: versionFor(record, { id: me, name: state.label || '' }, writer),
    // Only as it is added: after that the database sees for itself. An offer holds what was written too.
    is_change: !isLocked(record) && (!theirs || !isSameJob(record, theirs, true)),
    ...(offeredRecord ? { taken: codesOf(offeredRecord, me) } : {}),
  });
}

/**
 * Everything the others on a job just saved (lastSavedEntry) should know: its offers, this
 * person's version of one offered to them, and that they are up to date with a change they took.
 * Resolves '' or a line naming those not reached yet (offerSavedJob).
 */
export async function shareSavedJob(saved) {
  if (!state.isAccount) return '';
  const { updatedTo } = saved;
  if (updatedTo) seeLink(updatedTo.id, updatedTo.version, updatedTo.taken);
  if (!wasOffered(peopleFrom(saved.record.people))) return offerSavedJob(saved);
  keepWithOffer(saved);
  await sendOutbox(state.trackerKey);
  return '';
}

/** The names of those whose own version of an entry's job differs from it. */
const othersDiffering = (entry) =>
  readableLinks()
    .filter((row) => isLinkOf(row, entry) && !isSameJob(entry, row.theirs))
    .map((row) => row.other_name || 'They');

/** Who will be offered the change in an entry just saved: nobody once the job is locked (feature 51). */
export const toldOfChange = (entry) => (isLocked(entry) ? [] : othersDiffering(entry));

/**
 * True when an entry just saved says something nobody else on the job will get, as it is locked for
 * them: a form left open past the lock, or a job corrected as it was added (feature 51).
 */
export const isOnlyInYours = (entry, offered = null) =>
  isLocked(entry) &&
  (offered ? !isSameJob(entry, offered, true) : othersDiffering(entry).length > 0);

/**
 * What the supervisors on an entry have confirmed by adding the job themselves:
 * [{ name, skills (names), isAll (everything they supervised) }].
 */
export const confirmedBySupervisors = (entry) =>
  readableLinks()
    .filter((row) => isLinkOf(row, entry))
    .map((row) => {
      const confirmed = confirmedSkills(entry, row.theirs, row.other_id);
      return {
        name: row.other_name || 'Your supervisor',
        skills: confirmed.map(skillName),
        isAll: confirmed.length === supervisedBy(entry, row.other_id).length,
      };
    })
    .filter(({ skills }) => skills.length);
