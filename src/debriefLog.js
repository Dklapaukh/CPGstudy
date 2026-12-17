/*
 * Mentoring debriefs in the skills log (feature 30, SK-AK, docs/skills-log.md): a debrief is
 * written on the skills-log form and kept once, in the pair's mentoring space; each person's
 * app then keeps its own entry made from it. Pure functions, tested in tests/debriefLog.test.js.
 * A debrief is a mentoring_items row { id, kind, mentor_id, mentee_id, body, done, created_by,
 * updated_by }; its body is { date, notes: [{ heading, text }], guidelines: [ids], log }: the
 * guidelines are those used; the log's `learn` the guidelines to learn (SK-AL).
 * Depends on skillsLog.js and constants.js.
 */
import { parseRecord, shortText, learnIds } from './skillsLog.js';
import {
  DEBRIEF_ENTRY_PREFIX,
  SKILL_LOG_VERSION,
  ENTRY_TYPE,
  SKILL_ROLES,
  SKILL_LEVELS,
  SUPERVISOR_LEVEL,
  MAX_SKILL_LOG_NOTES,
  MAX_SKILL_ATTEMPTS,
  SKILLS_DEBRIEF_HASH,
} from './constants.js';

export const SIDE = { MENTOR: 'mentor', MENTEE: 'mentee' };
// How a skill the other person did counts for you (SK-AK): a mentor supervised it, a mentee
// watched it (both count as practice, SK-X, SK-Y).
const WATCHED_LEVEL = { [SIDE.MENTOR]: SUPERVISOR_LEVEL, [SIDE.MENTEE]: 'observed' };
// The doing steps a skill done by the mentee can have (not Observed or I supervised it).
export const DOING_LEVELS = ['help', 'supervised', 'own'];
// An entry id keeps this many letters of the debrief's id (a uuid), under the 40-letter limit.
const ID_LETTERS = 24;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The id of the skills-log entry made from debrief `itemId`. */
export const debriefEntryId = (itemId) =>
  `${DEBRIEF_ENTRY_PREFIX}${String(itemId)
    .replace(/[^0-9a-z]/gi, '')
    .toLowerCase()
    .slice(0, ID_LETTERS)}`;

/** Which side of the pair `person` is in a debrief: 'mentor', 'mentee' or ''. */
export function sideOf(item, person) {
  if (person === item.mentor_id) return SIDE.MENTOR;
  return person === item.mentee_id ? SIDE.MENTEE : '';
}

/** The other side of the pair. */
export const otherSide = (side) => (side === SIDE.MENTOR ? SIDE.MENTEE : SIDE.MENTOR);

/** The pair's key, as the mentoring page and the address use it: "<mentor id>:<mentee id>". */
export const pairKeyOf = (mentorId, menteeId) => `${mentorId}:${menteeId}`;

/** True for a debrief written on the skills-log form (older ones have notes only). */
export const hasLog = (item) =>
  Boolean(item && item.body && item.body.log && Array.isArray(item.body.log.skills));

/**
 * True when the mentor has confirmed the debrief (SK-AE, SK-AK): marked done, and saved last by
 * the mentor. The database sets updated_by itself, so a mentee cannot confirm their own.
 */
export const isConfirmed = (item) => Boolean(item.done) && item.updated_by === item.mentor_id;

/** A debrief's notes as one text for the entry's Additional notes: "Heading: text" per line. */
export function debriefNotesText(notes) {
  return (Array.isArray(notes) ? notes : [])
    .filter((note) => note && String(note.text || '').trim())
    .map((note) => `${String(note.heading || '').trim()}: ${String(note.text).trim()}`)
    .join('\n')
    .slice(0, MAX_SKILL_LOG_NOTES);
}

/** A time as yyyy-mm-dd in the phone's own time zone, the debrief's date. */
export function dateOfTime(time) {
  const date = new Date(time);
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * The log a debrief keeps for both people (SK-AK), from the writer's synced record of the form
 * (syncedRecord, a Job). `writerSide` is the writer's side; `doneBy` says per skill whether
 * 'me' (the writer) or 'other' did it; `roles` are the roles already kept ({ mentor, mentee }),
 * the writer's replaced by the form's.
 */
export function debriefLog(record, { writerSide, doneBy, roles = {} }) {
  const other = otherSide(writerSide);
  const learn = learnIds(record.learn);
  return {
    at: record.at,
    onCare: record.crew === 'offsider' ? other : writerSide,
    roles: { ...roles, [writerSide]: record.role },
    skills: record.skills.map((skill, index) => ({
      ...skill,
      by: doneBy[index] === 'other' ? other : writerSide,
    })),
    meds: record.meds || [],
    guidelines: record.guidelines,
    // Guidelines to learn (SK-AL), only when there are some, so a debrief saved before them
    // reads as unchanged.
    ...(learn.length ? { learn } : {}),
  };
}

/**
 * True when two debrief bodies differ in anything shared (SK-AK). The roles are left out: each
 * person keeps their own in their entry, so choosing one never unconfirms a debrief.
 */
export function bodiesDiffer(before, after) {
  const shared = (body) => ({ ...body, log: body.log ? { ...body.log, roles: {} } : body.log });
  return JSON.stringify(shared(before)) !== JSON.stringify(shared(after));
}

/** A debrief's body to save (SK-AK): its date, notes written under a heading, guidelines and log. */
export function debriefBody(log, notes) {
  return {
    date: dateOfTime(log.at),
    notes: notes
      .map((note) => ({ heading: String(note.heading).trim(), text: String(note.text).trim() }))
      .filter((note) => note.heading && note.text),
    guidelines: log.guidelines.map((guideline) => guideline.id),
    log,
  };
}

/** A logged skill as an entry keeps it, checked: the debrief was written by someone else. */
function cleanSkill(skill) {
  const attempts = Math.min(MAX_SKILL_ATTEMPTS, Math.max(0, Math.round(Number(skill.attempts))));
  const level = SKILL_LEVELS.some((candidate) => candidate.id === skill.level) ? skill.level : '';
  return {
    ...(typeof skill.id === 'string' && skill.id
      ? { id: skill.id }
      : { name: shortText(skill.name) }),
    attempts: Number.isFinite(attempts) ? attempts : 0,
    success: Boolean(skill.success),
    complication: shortText(skill.complication),
    ...(level ? { level } : {}),
  };
}

/** A role id as kept, or '' when it is not one of the roles. */
const knownRole = (role) => (SKILL_ROLES.some((candidate) => candidate.id === role) ? role : '');

/** When the job was: the log's time, else the debrief's date at midday. */
function timeOf(item) {
  const time = Number((item.body.log || {}).at);
  if (Number.isFinite(time) && time > 0) return time;
  const date = String(item.body.date || '');
  return ISO_DATE.test(date) ? new Date(`${date}T12:00`).getTime() : 0;
}

/**
 * The skills-log record `me` keeps from a debrief (SK-AK), or null when it has no log or `me`
 * is not one of the pair. Skills `me` did are as written; skills the other person did count as
 * supervised (a mentor) or observed (a mentee). The role is the one `me` keeps (`keptRole`,
 * their entry's), else the one they last saved the debrief with, else `fallbackRole`. A
 * mentee's entry says whether the mentor confirmed it.
 */
export function entryFromDebrief(item, me, { keptRole = '', fallbackRole = '' } = {}) {
  const side = sideOf(item, me);
  if (!side || !hasLog(item)) return null;
  const log = item.body.log;
  const roles = log.roles || {};
  const notes = debriefNotesText(item.body.notes);
  const record = {
    v: SKILL_LOG_VERSION,
    type: ENTRY_TYPE.JOB,
    at: timeOf(item),
    role: knownRole(keptRole) || knownRole(roles[side]) || fallbackRole,
    crew: log.onCare === side ? 'oncare' : 'offsider',
    skills: log.skills.map((skill) =>
      skill.by === side
        ? cleanSkill(skill)
        : { ...cleanSkill(skill), complication: '', level: WATCHED_LEVEL[side] },
    ),
    meds: Array.isArray(log.meds) ? log.meds : [],
    guidelines: Array.isArray(log.guidelines) ? log.guidelines : [],
    debrief: {
      id: item.id,
      mentor: item.mentor_id,
      mentee: item.mentee_id,
      writer: item.created_by || '',
      ...(side === SIDE.MENTEE && isConfirmed(item) ? { confirmed: true } : {}),
    },
  };
  const learn = learnIds(log.learn);
  if (learn.length) record.learn = learn;
  if (notes) record.notes = notes;
  return record;
}

/**
 * The changes that bring `me`'s skills log in line with the debriefs (SK-AK): [{ entryId, note }].
 * `items` are every debrief `me` can read; `entries` their tracker's entries; `pairKeys` the
 * pairs still linked (a debrief gone from a linked pair was deleted, so its entry goes too; one
 * from a link since removed is kept, as the space went with the link). An entry keeps its role.
 */
export function debriefEntryWrites({ items, entries, me, pairKeys, fallbackRole }) {
  const writes = [];
  const current = new Set();
  for (const item of items.filter(hasLog)) {
    const entryId = debriefEntryId(item.id);
    current.add(entryId);
    const kept = entries[entryId] ? entries[entryId].n : '';
    const before = parseRecord(kept);
    const record = entryFromDebrief(item, me, { keptRole: before && before.role, fallbackRole });
    if (!record) continue;
    const note = JSON.stringify(record);
    if (note !== kept) writes.push({ entryId, note });
  }
  for (const [entryId, entry] of Object.entries(entries)) {
    if (!entryId.startsWith(DEBRIEF_ENTRY_PREFIX) || current.has(entryId)) continue;
    const record = parseRecord(entry.n);
    const debrief = record && record.debrief;
    if (debrief && pairKeys.has(pairKeyOf(debrief.mentor, debrief.mentee))) {
      writes.push({ entryId, note: '' });
    }
  }
  return writes;
}

/**
 * The debrief entries the other person wrote whose patient details `me` has not added on this
 * phone (nor skipped), newest first: the Skills home asks for them (SK-AK).
 */
export const entriesNeedingPatient = (logEntries, me, patientOf) =>
  logEntries.filter(
    (entry) => entry.debrief && entry.debrief.writer !== me && !patientOf(entry.entryId),
  );

/**
 * A debrief's guidelines (SK-AL): { used: [ids], learn: [ids] }. An older debrief (notes only)
 * kept its guidelines "to review", so they are guidelines to learn.
 */
export function debriefGuidelines(item) {
  const log = item.body.log;
  if (!hasLog(item)) return { used: [], learn: learnIds(item.body.guidelines) };
  const used = (Array.isArray(log.guidelines) ? log.guidelines : []).map((guideline) =>
    guideline && typeof guideline === 'object' ? guideline.id : guideline,
  );
  return { used: learnIds(used), learn: learnIds(log.learn) };
}

/**
 * The form's fields for a saved debrief, as `me` sees it: { at, role, crew, skills (each with
 * by 'me' or 'other'), meds, guidelines (used, with their flags), learn (ids), notes }. An older
 * debrief (notes only) gives its date, its guidelines to review as guidelines to learn, and its
 * notes.
 */
export function debriefFormFields(item, me) {
  const side = sideOf(item, me);
  const log = item.body.log || {};
  const guidelines = Array.isArray(log.guidelines) ? log.guidelines : [];
  return {
    at: timeOf(item),
    role: knownRole((log.roles || {})[side]),
    crew: !log.onCare || log.onCare === side ? 'oncare' : 'offsider',
    skills: (Array.isArray(log.skills) ? log.skills : []).map((skill) => ({
      ...cleanSkill(skill),
      by: skill.by && skill.by !== side ? 'other' : 'me',
    })),
    meds: Array.isArray(log.meds) ? log.meds : [],
    guidelines,
    learn: debriefGuidelines(item).learn,
    notes: Array.isArray(item.body.notes) ? item.body.notes : [],
  };
}

/**
 * The note boxes of the form: the saved debrief's headings first, then the pair's own that it
 * lacks (as the mentoring page did, MS-E), each with its text.
 */
export function noteBoxes(savedNotes, headings) {
  const boxes = savedNotes.map((note) => ({
    heading: String(note.heading || ''),
    text: String(note.text || ''),
  }));
  for (const heading of headings) {
    if (!boxes.some((box) => box.heading === heading)) boxes.push({ heading, text: '' });
  }
  return boxes;
}

/**
 * The parts of a debrief form's address, "skills-debrief/<new or debrief id>/<mentor>:<mentee>"
 * (SK-AK): { itemId ('' for a new one), mentorId, menteeId }, or null for anything else.
 */
export function parseDebriefAddress(address) {
  const [hash, target, pair] = String(address).split('/');
  const [mentorId, menteeId] = String(pair || '').split(':');
  if (hash !== SKILLS_DEBRIEF_HASH || !target || !mentorId || !menteeId) return null;
  return { itemId: target === 'new' ? '' : decodeURIComponent(target), mentorId, menteeId };
}

/** The address that opens a debrief in the study app's form (SK-AK); `itemId` '' for a new one. */
export const debriefAddress = (itemId, mentorId, menteeId) =>
  `${SKILLS_DEBRIEF_HASH}/${itemId ? encodeURIComponent(itemId) : 'new'}/${pairKeyOf(mentorId, menteeId)}`;
