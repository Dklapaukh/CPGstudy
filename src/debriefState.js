/*
 * Mentoring debriefs on the skills-log form (feature 30, SK-AK, docs/skills-log.md): opening a
 * debrief from the mentoring page, saving it to the pair's mentoring space and to this person's
 * own log, deleting it, and keeping this person's log in step with every debrief of their pairs
 * (the other person's included). The patient details stay on each phone (SK-K).
 * Depends on state.js, supabaseData.js, skillsLog.js, quizState.js, skillsLogState.js, debriefLog.js,
 * mentoring/items.js and constants.js.
 */
import { state } from './state.js';
import {
  readAllRows,
  changeRows,
  callDatabaseFunction,
  SignedOutError,
  DatabaseRefusedError,
} from './supabaseData.js';
import { syncedRecord, lastRole } from './skillsLog.js';
import { getQuizSettings } from './quizState.js';
import {
  startDraft,
  logEntries,
  writeEntry,
  savePatient,
  patientOf,
  emptyPatient,
  medicineForForm,
  linkedGuidelineIds,
  guidelineFlags,
  learnGuidelineIds,
  newLearnIds,
  addNewToLearn,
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
  debriefEntryWrites,
  entriesNeedingPatient,
  debriefFormFields,
  noteBoxes,
  parseDebriefAddress,
} from './debriefLog.js';
import { debriefHeadings } from './mentoring/items.js';
import { ENTRY_TYPE, MESSAGES } from './constants.js';

const LINKS_ADDRESS = 'rpc/my_mentor_links?select=person,name,relation&order=name';
const ITEM_FIELDS = 'id,kind,mentor_id,mentee_id,body,done,created_by,updated_by';
// Coming back to the Skills home reads the debriefs again, at most this often.
const RESYNC_AFTER_MS = 60 * 1000;
const UNNAMED = 'your mentoring partner';

export const DEBRIEF_MESSAGES = {
  NOT_LINKED: 'That mentoring link has gone, so the debrief can’t be opened.',
  GONE: 'That debrief has been deleted.',
  NEEDS_ACCOUNT: 'Debriefs need an account: sign in first.',
};

/** Why reading or saving a debrief failed, in words. */
export function debriefFailure(error) {
  if (error instanceof SignedOutError) return MESSAGES.SIGN_IN_AGAIN;
  return error instanceof DatabaseRefusedError ? MESSAGES.GENERIC_ERROR : MESSAGES.NO_SIGNAL;
}

/** The address of one debrief row. */
const itemAddress = (id) => `mentoring_items?id=eq.${encodeURIComponent(id)}`;

/** This person's own entries' role, for a debrief they have not saved with a role of their own. */
const ownRole = () =>
  lastRole(
    logEntries().filter((entry) => !entry.debrief),
    getQuizSettings().practiceLevel,
  );

/**
 * Opens the form for the debrief named in `address` (SK-AK): a new one for the pair, or a saved
 * one as this person sees it, with their patient details from this phone. Resolves '' once the
 * draft is ready, or a message saying why it could not open.
 */
export async function openDebrief(address) {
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
  const pair = { mentor_id: mentorId, mentee_id: menteeId };
  const side = sideOf(pair, me);
  const other = side === 'mentor' ? menteeId : mentorId;
  const link = links.find((candidate) => candidate.person === other);
  if (!side || !link) return DEBRIEF_MESSAGES.NOT_LINKED;
  const item = itemId ? items.find((candidate) => candidate.id === itemId) : null;
  if (itemId && !item) return DEBRIEF_MESSAGES.GONE;
  startDebriefDraft({ item, pair, side, otherName: link.name || UNNAMED, items });
  return '';
}

/** Fills a new draft from the debrief (or an empty one), as this person sees it. */
function startDebriefDraft({ item, pair, side, otherName, items }) {
  startDraft({ type: ENTRY_TYPE.JOB });
  const draft = state.skillDraft;
  const fields = item ? debriefFormFields(item, state.trackerKey) : null;
  draft.debrief = {
    itemId: item ? item.id : '',
    mentorId: pair.mentor_id,
    menteeId: pair.mentee_id,
    side,
    otherName,
    notes: noteBoxes(fields ? fields.notes : [], debriefHeadings(items)),
    roles: item && item.body.log ? item.body.log.roles || {} : {},
    item, // the debrief as read, to tell whether anything shared changed
    confirmed: Boolean(item && isConfirmed(item)),
    writer: item ? item.created_by || '' : state.trackerKey,
  };
  if (!fields) return;
  const role = fields.role || ownRole();
  Object.assign(draft, {
    at: fields.at || draft.at,
    role,
    crew: fields.crew,
    skills: fields.skills,
    meds: fields.meds.map((medicine) => ({
      ...medicineForForm(role, medicine),
      typed: medicine.deviation,
    })),
    extraGuidelines: fields.guidelines.map(({ id }) => id),
    flags: Object.fromEntries(
      fields.guidelines.map(({ id, deviated, why }) => [id, { deviated, why }]),
    ),
    learnGuidelines: [...fields.learn],
    savedLearn: [...fields.learn],
    patient: { ...emptyPatient(), ...(patientOf(debriefEntryId(item.id)) || {}) },
  });
}

/** The body the draft saves, and whether it differs from the debrief as read. */
function draftBody(draft) {
  const debrief = draft.debrief;
  draft.guidelines = linkedGuidelineIds(draft).map((id) => ({ id, ...guidelineFlags(draft, id) }));
  const learnGuidelines = learnGuidelineIds(draft);
  const log = debriefLog(syncedRecord({ ...draft, learnGuidelines, notes: '' }), {
    writerSide: debrief.side,
    doneBy: draft.skills.map((item) => item.by),
    roles: debrief.roles,
  });
  const body = debriefBody(log, debrief.notes);
  const changed = !debrief.item || bodiesDiffer(debrief.item.body, body);
  return { body, changed };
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
 * confirms it; a mentee's change waits for the mentor again. Resolves the number of guidelines
 * this person's Learn next had no room for; rejects when the database could not be reached.
 */
export async function saveDebrief() {
  const draft = state.skillDraft;
  const debrief = draft.debrief;
  const me = state.trackerKey;
  const isMentor = debrief.side === 'mentor';
  const { body, changed } = draftBody(draft);
  let item = debrief.item;
  if (!item) {
    const id = crypto.randomUUID();
    const row = { id, mentor_id: debrief.mentorId, mentee_id: debrief.menteeId, kind: 'debrief' };
    await changeRows('mentoring_items', 'POST', { ...row, body, done: isMentor }, false, me);
    item = { ...row, body, done: isMentor, created_by: me, updated_by: me };
  } else if (changed || (isMentor && !debrief.confirmed)) {
    await changeRows(itemAddress(item.id), 'PATCH', { body, done: isMentor }, false, me);
    item = { ...item, body, done: isMentor, updated_by: me };
  }
  const entryId = debriefEntryId(item.id);
  writeEntry(entryId, JSON.stringify(entryFromDebrief(item, me, { keptRole: draft.role })));
  savePatient(entryId, { ...draft.patient });
  await addToOthersLearn(draft, newLearnIds(draft));
  const missed = addNewToLearn(draft);
  state.skillDraft = null;
  return missed;
}

/** Deletes the open debrief for both people, and this person's entry made from it. */
export async function deleteDebrief() {
  const draft = state.skillDraft;
  const item = draft && draft.debrief && draft.debrief.item;
  if (!item) return;
  await changeRows(itemAddress(item.id), 'DELETE', undefined, false, state.trackerKey);
  const entryId = debriefEntryId(item.id);
  writeEntry(entryId, '');
  savePatient(entryId, null);
  state.skillDraft = null;
}

/* ---------- Keeping the log in step with the debriefs ---------- */

let syncing = false;
let lastSync = { account: '', at: 0 };

/**
 * Reads every debrief of this person's pairs and brings their skills log in line (SK-AK): new
 * and changed debriefs, the other person's included, become entries; deleted ones go. Also keeps
 * the other people's names for the entries ("Debrief with Kim"). Calls `redraw` when anything
 * changed. Quiet when it fails: the log is then as last time. At most once a minute per account.
 */
export async function syncDebriefs(redraw) {
  const me = state.trackerKey;
  const recent = lastSync.account === me && Date.now() - lastSync.at < RESYNC_AFTER_MS;
  if (!state.isAccount || syncing || recent) return;
  syncing = true;
  let links;
  let items;
  try {
    [links, items] = await Promise.all([
      readAllRows(LINKS_ADDRESS, me),
      readAllRows(`mentoring_items?select=${ITEM_FIELDS}&kind=eq.debrief`, me),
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
  const writes = debriefEntryWrites({
    items,
    entries: state.entries,
    me,
    pairKeys,
    fallbackRole: ownRole(),
  });
  writes.forEach(({ entryId, note }) => writeEntry(entryId, note));
  // Drawn again only when something shows differently, so a "Saved." line is not lost.
  if (writes.length || namesChanged) redraw();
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

/** The debrief entries waiting for this person's patient details (SK-AK). */
export const debriefsNeedingPatient = () =>
  state.isAccount ? entriesNeedingPatient(logEntries(), state.trackerKey, patientOf) : [];

/** "Not needed" on the Skills home's ask: an empty patient, so it is not asked again. */
export const skipDebriefPatient = (entryId) => savePatient(entryId, emptyPatient());
