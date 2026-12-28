/*
 * Mentoring debriefs on the skills-log form (feature 30, SK-AK, docs/skills-log.md): opening a
 * debrief from Mentoring, saving it to the pair's mentoring space and to this person's
 * own log, deleting it, and keeping this person's log in step with every debrief of their pairs
 * (the other person's included). The patient details stay on each phone (SK-K).
 * Depends on state.js, supabaseData.js, skillsLog.js, skillPeople.js, skillsLogState.js, debriefLog.js,
 * mentoring/items.js, phoneStorage.js and constants.js.
 */
import { state } from './state.js';
import {
  readAllRows,
  changeRows,
  addRowOnce,
  changeItemIfSame,
  ItemChangedError,
  callDatabaseFunction,
  SignedOutError,
  DatabaseRefusedError,
} from './supabaseData.js';
import { syncedRecord } from './skillsLog.js';
import { hasAccount } from './skillPeople.js';
import {
  startDraft,
  noteRemovedGuidelines,
  logEntries,
  writeEntry,
  savePatient,
  patientOf,
  emptyPatient,
  medicineForForm,
  savedGuidelines,
  savedLearnIds,
  newLearnIds,
  doseLevel,
  addNewToLearn,
  countedSkills,
  tooLongText,
} from './skillsLogState.js';
import {
  debriefEntryId,
  sideOf,
  pairKeyOf,
  isConfirmed,
  debriefLog,
  debriefBody,
  bodiesDiffer,
  entryFromDebrief,
  debriefEntryNote,
  debriefEntryWrites,
  ownPartOf,
  newOwnPart,
  withOwnPart,
  entriesNeedingPatient,
  debriefFormFields,
  noteBoxes,
  parseDebriefAddress,
} from './debriefLog.js';
import { debriefHeadings, DEBRIEF_TEMPLATE } from './mentoring/items.js';
import { serverNow } from './clock.js';
import { lockStage, LOCK_STAGE } from './entryLock.js';
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { ENTRY_TYPE, MESSAGES, LATE_DEBRIEFS_KEY } from './constants.js';

const LINKS_ADDRESS = 'rpc/my_mentor_links?select=person,name,relation&order=name';
const ITEM_FIELDS = 'id,kind,mentor_id,mentee_id,body,done,created_by,updated_by,updated_at';
// Coming back to the Skills home reads the debriefs again, at most this often.
const RESYNC_AFTER_MS = 15 * 1000;
const UNNAMED = 'your mentoring partner';

export const DEBRIEF_MESSAGES = {
  NOT_LINKED: 'That mentoring link has gone, so the debrief can’t be opened.',
  GONE: 'That debrief has been deleted.',
  CHANGED:
    'This debrief was changed or deleted since you opened it. Copy anything you want to keep, then open it again from Mentoring.',
  NEEDS_ACCOUNT: 'Debriefs need an account: sign in first.',
};

/** Why reading or saving a debrief failed, in words. */
export function debriefFailure(error) {
  if (error instanceof ItemChangedError) return DEBRIEF_MESSAGES.CHANGED;
  if (error instanceof SignedOutError) return MESSAGES.SIGN_IN_AGAIN;
  return error instanceof DatabaseRefusedError ? MESSAGES.GENERIC_ERROR : MESSAGES.NO_SIGNAL;
}

/** The address of one debrief row. */
const itemAddress = (id) => `mentoring_items?id=eq.${encodeURIComponent(id)}`;

/**
 * Opens the form for the debrief named in `address` (SK-AK): a new one for the pair, or a saved
 * one as this person sees it, with their patient details from this phone. Resolves '' once the
 * draft is ready, or a message saying why it could not open. `isWanted` tells, once it is read,
 * whether the person is still waiting for it; if not, nothing they have open is touched (T11).
 */
export async function openDebrief(address, isWanted = () => true) {
  const parts = parseDebriefAddress(address);
  if (!parts) return MESSAGES.GENERIC_ERROR;
  if (!state.isAccount) return DEBRIEF_MESSAGES.NEEDS_ACCOUNT;
  const me = state.trackerKey;
  const { itemId, mentorId, menteeId } = parts;
  let links;
  let items;
  try {
    [links, items] = await Promise.all([
      readAllRows(LINKS_ADDRESS, me),
      readAllRows(
        `mentoring_items?select=${ITEM_FIELDS}&mentor_id=eq.${encodeURIComponent(mentorId)}` +
          `&mentee_id=eq.${encodeURIComponent(menteeId)}&kind=in.(debrief,debrief_headings)`,
        me,
      ),
    ]);
  } catch (error) {
    return debriefFailure(error);
  }
  if (!isWanted()) return '';
  const pair = { mentor_id: mentorId, mentee_id: menteeId };
  const side = sideOf(pair, me);
  const other = side === 'mentor' ? menteeId : mentorId;
  const link = links.find((candidate) => candidate.person === other);
  if (!side || !link) return DEBRIEF_MESSAGES.NOT_LINKED;
  const item = itemId ? items.find((candidate) => candidate.id === itemId) : null;
  if (itemId && !item) return DEBRIEF_MESSAGES.GONE;
  const otherName = link.name || UNNAMED;
  if (item) keepDebriefEntry(item, otherName);
  startDebriefDraft({ item, pair, side, otherName, items });
  return '';
}

/** Fills a new draft from the debrief (or an empty one), as this person sees it. */
function startDebriefDraft({ item, pair, side, otherName, items }) {
  startDraft({ type: ENTRY_TYPE.JOB });
  const draft = state.skillDraft;
  const fields = item ? debriefFormFields(item, state.trackerKey) : null;
  // The other person is on the Job, with the debrief open and shared (SK-AS).
  const other = side === 'mentor' ? pair.mentee_id : pair.mentor_id;
  Object.assign(draft, {
    people: [{ id: other, name: otherName }],
    debriefOpen: true,
    debriefing: true,
  });
  draft.debriefNotes = noteBoxes(fields ? fields.notes : [], debriefHeadings(items));
  draft.debrief = {
    itemId: item ? item.id : '',
    mentorId: pair.mentor_id,
    menteeId: pair.mentee_id,
    side,
    otherName,
    item, // the debrief as read, to tell whether anything shared changed
    confirmed: Boolean(item && isConfirmed(item)),
    writer: item ? item.created_by || '' : state.trackerKey,
  };
  if (!fields) return;
  Object.assign(draft, {
    at: fields.at || draft.at,
    crew: fields.crew,
    skills: fields.skills,
    meds: fields.meds.map((medicine) => medicineForForm(doseLevel(), medicine)),
    extraGuidelines: fields.guidelines.map(({ id }) => id),
    flags: Object.fromEntries(
      fields.guidelines.map(({ id, deviated, why }) => [id, { deviated, why }]),
    ),
    learnGuidelines: [...fields.learn],
    savedLearn: [...fields.learn],
    lesson: fields.lesson,
    savedAt: fields.savedAt,
    ...ownPartOf(state.entries[debriefEntryId(item.id)]?.n),
    quotes: fields.quotes,
    quotesOpen: fields.quotes.length > 0,
    notes: fields.extraNotes,
    patient: { ...emptyPatient(), ...(patientOf(debriefEntryId(item.id)) || {}) },
  });
  noteRemovedGuidelines(draft);
}

/**
 * Shares the draft's debrief with the others on the Job (SK-AS, SK-AT). With a linked mentor or
 * mentee alone on a new Job it becomes a debrief of the pair, under the pair's own headings, saved
 * to Mentoring and both logs; with anyone else, or more than one person (or a Job already saved or
 * offered to this person), the notes stay with the entry and travel with the offered job.
 * Resolves '' or why it couldn't.
 */
export async function startDebriefing(draft) {
  const me = state.trackerKey;
  const { people } = draft;
  const [other] = people;
  let headings = DEBRIEF_TEMPLATE;
  let debrief = null;
  if (!draft.entryId && people.length === 1 && hasAccount(other) && !other.from) {
    try {
      const links = await readAllRows(LINKS_ADDRESS, me);
      const link = links.find((candidate) => candidate.person === other.id);
      if (link) {
        const isMentor = link.relation === 'mentee'; // the other person is my mentee
        const [mentorId, menteeId] = isMentor ? [me, other.id] : [other.id, me];
        const items = await readAllRows(
          `mentoring_items?select=${ITEM_FIELDS}&mentor_id=eq.${encodeURIComponent(mentorId)}` +
            `&mentee_id=eq.${encodeURIComponent(menteeId)}&kind=eq.debrief_headings`,
          me,
        );
        headings = debriefHeadings(items);
        debrief = {
          itemId: '',
          mentorId,
          menteeId,
          side: isMentor ? 'mentor' : 'mentee',
          otherName: link.name || other.name || UNNAMED,
          item: null,
          confirmed: false,
          writer: me,
          from: 'skills',
        };
      }
    } catch (error) {
      return debriefFailure(error);
    }
  }
  // The people may have changed while the link was read.
  if (state.skillDraft !== draft || draft.people !== people) return '';
  const written = draft.debriefNotes.filter((note) => note.text.trim());
  Object.assign(draft, { debriefing: true, debrief, debriefNotes: noteBoxes(written, headings) });
  return '';
}

/** Stops sharing the debrief: a plain Job again, with what was typed kept in this log only. */
export function stopDebriefing(draft) {
  Object.assign(draft, { debriefing: false, debrief: null });
}

/** The body the draft saves, and whether it differs from the debrief as read. */
function draftBody(draft) {
  const debrief = draft.debrief;
  const learnGuidelines = savedLearnIds(draft);
  draft.guidelines = savedGuidelines(draft);
  const savedAt = debrief.item ? draft.savedAt : serverNow();
  const record = syncedRecord({ ...draft, savedAt, skills: countedSkills(draft), learnGuidelines });
  const log = debriefLog(record, { writerSide: debrief.side, skills: draft.skills });
  const body = debriefBody(log, draft.debriefNotes);
  const changed = !debrief.item || bodiesDiffer(debrief.item.body, body);
  return { body, changed };
}

/** Why the open debrief is too long to save, or '' when it fits both people's logs (F32). */
export function debriefTooLong(draft) {
  const { mentorId, menteeId, itemId } = draft.debrief;
  const { body } = draftBody(draft);
  const id = itemId || crypto.randomUUID();
  const item = { id, mentor_id: mentorId, mentee_id: menteeId, body, done: true };
  const entryOf = (person) =>
    JSON.stringify(entryFromDebrief(item, person, draft.debrief.otherName));
  const lengths = [mentorId, menteeId].map(
    (person) =>
      withOwnPart(entryOf(person), {
        addedAt: serverNow(),
        privateNotes: person === state.trackerKey ? draft.privateNotes.trim() : '',
      }).length,
  );
  return tooLongText(draft, Math.max(...lengths));
}

/**
 * Puts a debrief's new guidelines to learn in the other person's Learn next too (AC-H), through
 * the database function the mentoring card's buttons use; their app picks it up at its next sync.
 */
async function addToOthersLearn(draft, ids) {
  if (!ids.length) return;
  const { side, mentorId, menteeId } = draft.debrief;
  const other = side === 'mentor' ? menteeId : mentorId;
  try {
    await callDatabaseFunction(
      'add_to_learn',
      { person: other, guideline_ids: ids },
      state.trackerKey,
    );
  } catch {
    // Safe: the debrief is saved, and its Mentoring card's buttons still add them for either.
  }
}

/**
 * Saves the debrief (SK-AK): to the pair's mentoring space when anything shared changed (or to
 * confirm it, for a mentor), then to this person's log, with their patient details on this phone;
 * its new guidelines to learn go into both people's Learn next (SK-AL, AC-H). A mentor's save
 * confirms it; a mentee's change waits for the mentor again. Resolves
 * { entryId, missed } (how many guidelines Learn next had no room for); rejects when the database could not be reached.
 */
export async function saveDebrief() {
  const draft = state.skillDraft;
  const debrief = draft.debrief;
  const me = state.trackerKey;
  const isMentor = debrief.side === 'mentor';
  const { body, changed } = draftBody(draft);
  let item = debrief.item;
  if (!item) {
    // One id for as long as the form is open: sent again after a lost reply, it is still one (F30).
    debrief.newId = debrief.newId || crypto.randomUUID();
    const row = {
      id: debrief.newId,
      mentor_id: debrief.mentorId,
      mentee_id: debrief.menteeId,
      kind: 'debrief',
    };
    await addRowOnce('mentoring_items', row, { body, done: isMentor }, me);
    item = { ...row, body, done: isMentor, created_by: me, updated_by: me };
  } else if (changed || (isMentor && !debrief.confirmed)) {
    await changeItemIfSame(item, { body, done: isMentor }, me);
    item = { ...item, body, done: isMentor, updated_by: me };
  }
  const entryId = debriefEntryId(item.id);
  const kept = state.entries[entryId]?.n;
  const own = kept ? ownPartOf(kept) : newOwnPart(item, me, serverNow());
  const privateNotes = draft.privateNotes.trim();
  writeEntry(entryId, debriefEntryNote(item, me, debrief.otherName, { ...own, privateNotes }));
  savePatient(entryId, { ...draft.patient });
  await addToOthersLearn(draft, newLearnIds(draft));
  const missed = addNewToLearn(draft);
  if (state.skillDraft === draft) state.skillDraft = null; // another may be open by now (T11)
  return { entryId, missed };
}

/** Deletes debrief `itemId` for both people, and this person's entry made from it. */
export async function deleteDebrief(itemId) {
  await changeRows(itemAddress(itemId), 'DELETE', undefined, false, state.trackerKey);
  const entryId = debriefEntryId(itemId);
  writeEntry(entryId, '');
  savePatient(entryId, null);
  const { skillDraft } = state;
  if (skillDraft && skillDraft.debrief?.item?.id === itemId) state.skillDraft = null;
}

/** Puts a debrief the log has not read yet in it, to be read there; one with notes only never is. */
function keepDebriefEntry(item, otherName) {
  const entryId = debriefEntryId(item.id);
  if (state.entries[entryId]?.n) return;
  const own = newOwnPart(item, state.trackerKey, serverNow());
  const note = debriefEntryNote(item, state.trackerKey, otherName, own);
  if (note) writeEntry(entryId, note);
}

/* ---------- Keeping the log in step with the debriefs ---------- */

let syncing = false;
let lastSync = { account: '', at: 0 };

/**
 * Reads every debrief of this person's pairs and brings their skills log in line (SK-AK): new
 * and changed debriefs, the other person's included, become entries; deleted ones go. Also keeps
 * the other people's names for the entries ("Debrief with Kim"). Calls `redraw` when anything
 * changed. Quiet when it fails: the log is then as last time. At most every 15 s per account,
 * unless `isNow`.
 */
export async function syncDebriefs(redraw, isNow = false) {
  const me = state.trackerKey;
  const recent = !isNow && lastSync.account === me && Date.now() - lastSync.at < RESYNC_AFTER_MS;
  if (!state.isAccount || syncing || recent) return;
  syncing = true;
  let links;
  let items;
  let kept;
  try {
    [links, items, kept] = await Promise.all([
      readAllRows(LINKS_ADDRESS, me),
      readAllRows(`mentoring_items?select=${ITEM_FIELDS}&kind=eq.debrief`, me),
      readKeptDebriefs(me),
    ]);
  } catch {
    syncing = false;
    return; // offline or signed out: the entries stay as they were and are read next time
  }
  syncing = false;
  if (state.trackerKey !== me) return; // the account changed while reading
  lastSync = { account: me, at: Date.now() };
  const names = Object.fromEntries(links.map((link) => [link.person, link.name || '']));
  const namesChanged = JSON.stringify(names) !== JSON.stringify(state.debriefNames);
  state.debriefNames = names;
  const pairKeys = new Set(
    links.map((link) =>
      link.relation === 'mentee' ? pairKeyOf(me, link.person) : pairKeyOf(link.person, me),
    ),
  );
  const isHere = (row) => Boolean(state.entries[debriefEntryId(row.item_id)]);
  const pickedUp = kept.filter(isHere);
  const writes = debriefEntryWrites({
    kept,
    items,
    entries: state.entries,
    me,
    pairKeys,
    names,
    now: serverNow(),
  });
  const arriving = new Set(writes.map(({ entryId }) => entryId));
  const late = kept
    .filter((row) => !isHere(row) && row.item.created_by !== me)
    .map((row) => debriefEntryId(row.item_id))
    .filter((entryId) => arriving.has(entryId));
  writes.forEach(({ entryId, note }) => writeEntry(entryId, note));
  if (late.length) keepLateDebriefs([...lateDebriefIds(), ...late]);
  // One this log had before this look is safely in it, so the database need keep it no longer.
  pickedUp.forEach((row) => forgetKeptDebrief(row.item_id, me));
  // Drawn again only when something shows differently, so a "Saved." line is not lost.
  if (writes.length || namesChanged) redraw();
}

/** The debriefs the database kept for `me` from mentoring links since removed (SK-BY); [] offline. */
const readKeptDebriefs = (me) =>
  readAllRows('kept_debriefs?select=item_id,item,other_name&order=item_id', me).catch(() => []);

/** Has the database forget a kept debrief that is in this log now; tried again next time if it fails. */
const forgetKeptDebrief = (itemId, me) =>
  changeRows(
    `kept_debriefs?item_id=eq.${encodeURIComponent(itemId)}`,
    'DELETE',
    undefined,
    false,
    me,
  ).catch(() => {});

/* ---------- Debriefs that arrived after their link was removed (SK-CH) ---------- */

/** The entries this phone has still to tell this person about. */
const lateDebriefIds = () => keptObject(LATE_DEBRIEFS_KEY)[state.trackerKey] || [];

/** Keeps which entries are still to be told about, for this account. */
function keepLateDebriefs(entryIds) {
  const all = keptObject(LATE_DEBRIEFS_KEY);
  if (entryIds.length) all[state.trackerKey] = entryIds;
  else delete all[state.trackerKey];
  keepOnPhone(LATE_DEBRIEFS_KEY, Object.keys(all).length ? JSON.stringify(all) : null);
}

/**
 * The debriefs the other person wrote that reached this log only after the mentoring link was
 * removed, as entries, until this person opens one or says OK.
 */
export function lateDebriefs() {
  const waiting = state.isAccount ? lateDebriefIds() : [];
  return waiting.length ? logEntries().filter(({ entryId }) => waiting.includes(entryId)) : [];
}

/** This person knows about a late debrief: it was opened, or they said OK. */
export function forgetLateDebrief(entryId) {
  const waiting = lateDebriefIds();
  if (waiting.includes(entryId)) keepLateDebriefs(waiting.filter((id) => id !== entryId));
}

/** Forgets when the debriefs were last read, so the next look reads them again (after a save). */
export function resyncDebriefsSoon() {
  lastSync = { account: '', at: 0 };
}

/** The name of the other person of a debrief entry, or '' when not known yet. */
export function debriefPartnerName(entry) {
  if (!entry.debrief) return '';
  const { mentor, mentee } = entry.debrief;
  const other = state.trackerKey === mentor ? mentee : mentor;
  return (state.debriefNames || {})[other] || '';
}

/** The debrief entries waiting for this person's patient details (SK-AK), while they can be added. */
export const debriefsNeedingPatient = () =>
  state.isAccount
    ? entriesNeedingPatient(logEntries(), state.trackerKey, patientOf).filter(
        (entry) => lockStage(entry) !== LOCK_STAGE.LOCKED,
      )
    : [];

/** "Not needed" on the Skills home's ask: an empty patient, so it is not asked again. */
export const skipDebriefPatient = (entryId) => savePatient(entryId, emptyPatient());
