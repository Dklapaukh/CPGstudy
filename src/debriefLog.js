/*
 * Mentoring debriefs in the skills log (feature 30, SK-AK, docs/skills-log.md): a debrief is
 * written on the skills-log form and kept once, in the pair's mentoring space; each person's
 * app then keeps its own entry made from it. Pure functions, tested in tests/debriefLog.test.js.
 * A debrief is a mentoring_items row { id, kind, mentor_id, mentee_id, body, done, created_by,
 * updated_by }; its body is { date, notes: [{ heading, text }], guidelines: [ids], log }: the
 * guidelines are those used; the log's `learn` the guidelines to learn (SK-AL).
 * Each skill keeps who did it, their supervisor and who witnessed it by side of the pair (SK-AW).
 * Depends on skillsLog.js, skillPeople.js and constants.js.
 */
import { parseRecord, shortText, learnIds, cleanQuotes } from './skillsLog.js';
import {
  ME,
  PART,
  newDoer,
  setPart,
  yourView,
  renamePeople,
  packPeople,
  personOf,
} from './skillPeople.js';
import {
  DEBRIEF_ENTRY_PREFIX,
  SKILL_LOG_VERSION,
  ENTRY_TYPE,
  MAX_SKILL_LOG_NOTES,
  MAX_SKILL_ATTEMPTS,
  MAX_ENTRY_NOTE_LENGTH,
  SKILLS_DEBRIEF_HASH,
} from './constants.js';

export const SIDE = { MENTOR: 'mentor', MENTEE: 'mentee' };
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

/** The pair's key, as the mentoring space and the address use it: "<mentor id>:<mentee id>". */
export const pairKeyOf = (mentorId, menteeId) => `${mentorId}:${menteeId}`;

/** True for a debrief written on the skills-log form (older ones have notes only). */
export const hasLog = (item) =>
  Boolean(item && item.body && item.body.log && Array.isArray(item.body.log.skills));

/**
 * True when the mentor has confirmed the debrief (SK-AE, SK-AK): marked done, and saved last by
 * the mentor. The database sets updated_by itself, so a mentee cannot confirm their own.
 */
export const isConfirmed = (item) => Boolean(item.done) && item.updated_by === item.mentor_id;

/** A time as yyyy-mm-dd in the phone's own time zone, the debrief's date. */
export function dateOfTime(time) {
  const date = new Date(time);
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * The log a debrief keeps for both people (SK-AK), from the writer's synced record of the form
 * (syncedRecord, a Job) and the draft's `skills`, whose doers and witnesses are kept by side.
 * No roles since AC-J (a debrief saved before may hold them).
 */
export function debriefLog(record, { writerSide, skills }) {
  const other = otherSide(writerSide);
  const learn = learnIds(record.learn);
  return {
    at: record.at,
    // It locks for both a day after this (feature 51); a debrief from before has none.
    ...(record.savedAt ? { savedAt: record.savedAt } : {}),
    onCare: record.crew === 'offsider' ? other : writerSide,
    skills: record.skills.map((skill, index) => ({
      ...(skill.id ? { id: skill.id } : { name: skill.name }),
      complication: skill.complication,
      ...renamePeople(skills[index], (who) => (who === ME ? writerSide : other)),
    })),
    meds: record.meds || [],
    guidelines: record.guidelines,
    // Guidelines to learn (SK-AL), only when there are some, so a debrief saved before them
    // reads as unchanged.
    ...(learn.length ? { learn } : {}),
    // The lesson for the team (owner, 21 Dec 2026), only when written.
    ...(record.lesson ? { lesson: record.lesson } : {}),
    // Memorable quotes (SK-BW), only when written.
    ...(record.quotes ? { quotes: record.quotes } : {}),
    // Additional notes beside the debrief's own headings (SK-AS), only when written.
    ...(record.notes ? { notes: record.notes } : {}),
  };
}

/**
 * A debrief's logged skill, checked, as it may have been written by the other person's app: its
 * doers and witnesses by side. One saved before SK-AW has only `by`: the mentor supervised what
 * the mentee did, and the mentee watched what the mentor did.
 */
export function debriefSkill(skill) {
  const isSide = (side) => side === SIDE.MENTOR || side === SIDE.MENTEE;
  const cleanDoer = ({ who, by, attempts, success }) => ({
    who,
    by: isSide(by) && by !== who ? by : '',
    attempts: Math.min(MAX_SKILL_ATTEMPTS, Math.max(1, Math.round(Number(attempts)) || 1)),
    success: Boolean(success),
  });
  const item = {
    ...(typeof skill.id === 'string' && skill.id
      ? { id: skill.id }
      : { name: shortText(skill.name) }),
    complication: shortText(skill.complication),
    doers: [],
    witnesses: [],
  };
  if (Array.isArray(skill.doers)) {
    item.doers = skill.doers.filter((doer) => doer && isSide(doer.who)).map(cleanDoer);
    item.witnesses = (Array.isArray(skill.witnesses) ? skill.witnesses : []).filter(isSide);
    return item;
  }
  const side = skill.by === SIDE.MENTOR ? SIDE.MENTOR : SIDE.MENTEE;
  item.doers = [cleanDoer({ ...newDoer(side), ...skill, who: side, by: '' })];
  if (side === SIDE.MENTEE) item.doers[0].by = SIDE.MENTOR;
  else setPart(item, SIDE.MENTEE, PART.WITNESSED);
  return item;
}

/**
 * True when two debrief bodies differ in anything shared (SK-AK). The roles a debrief saved
 * before AC-J holds are left out, and skills saved before SK-AW are read as the form reads them,
 * so saving an older debrief again never unconfirms it.
 */
export function bodiesDiffer(before, after) {
  const comparable = (log) => {
    const { roles, ...rest } = log; // eslint-disable-line no-unused-vars -- left out on purpose
    return { ...rest, skills: (rest.skills || []).map(debriefSkill) };
  };
  const shared = (body) => ({ ...body, log: body.log ? comparable(body.log) : body.log });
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

/** When the job was: the log's time, else the debrief's date at midday. */
function timeOf(item) {
  const time = Number((item.body.log || {}).at);
  if (Number.isFinite(time) && time > 0) return time;
  const date = String(item.body.date || '');
  return ISO_DATE.test(date) ? new Date(`${date}T12:00`).getTime() : 0;
}

/**
 * A debrief's skill as it counts in the log of the person on `side`, with who did, supervised and
 * witnessed it kept as on any Job, `other` being the other person (SK-BU).
 */
function entrySkill({ doers, witnesses, ...skill }, side, other) {
  const people = renamePeople({ doers, witnesses }, (who) => (who === side ? ME : other.id));
  const { by, level, ...view } = yourView(people);
  return {
    ...skill,
    ...view,
    ...(level ? { level } : {}),
    ...(by === ME ? {} : { by }),
    ...packPeople(people, [other]),
  };
}

/** A debrief's written notes as an entry keeps them, each cut to `most` letters. */
const entryNotes = (notes, most) =>
  (Array.isArray(notes) ? notes : [])
    .filter((note) => note && String(note.text || '').trim())
    .map((note) => ({
      heading: shortText(String(note.heading || '').trim()),
      text: String(note.text).trim().slice(0, most),
    }))
    .filter((note) => note.heading);

/**
 * The skills-log record `me` keeps from a debrief (SK-AK), or null when it has no log or `me`
 * is not one of the pair. Each skill counts by what `me` did for it: did, supervised or witnessed
 * it. A mentee's entry says whether the mentor confirmed it. It holds the whole job, so it can
 * stand by itself once the mentoring link has gone (SK-BU): `otherName` is the other person's
 * name, `mostNoteLetters` cuts each debrief note.
 */
export function entryFromDebrief(item, me, otherName = '', mostNoteLetters = MAX_SKILL_LOG_NOTES) {
  const side = sideOf(item, me);
  if (!side || !hasLog(item)) return null;
  const log = item.body.log;
  const otherId = side === SIDE.MENTOR ? item.mentee_id : item.mentor_id;
  const other = personOf({ id: otherId, name: otherName, from: true }); // never offered to them
  const notes = entryNotes(item.body.notes, mostNoteLetters);
  const record = {
    v: SKILL_LOG_VERSION,
    type: ENTRY_TYPE.JOB,
    at: timeOf(item),
    ...(log.savedAt > 0 ? { savedAt: Number(log.savedAt) } : {}),
    crew: log.onCare === side ? 'oncare' : 'offsider',
    people: [other],
    skills: log.skills.filter(Boolean).map((skill) => entrySkill(debriefSkill(skill), side, other)),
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
  const extra = String(log.notes || '').slice(0, MAX_SKILL_LOG_NOTES);
  if (notes.length) record.debriefNotes = notes;
  if (extra) record.notes = extra;
  const lesson = String(log.lesson || '').slice(0, MAX_SKILL_LOG_NOTES);
  if (lesson) record.lesson = lesson;
  const quotes = cleanQuotes(log.quotes);
  if (quotes.length) record.quotes = quotes;
  return record;
}

// Each debrief note is cut to these lengths in turn until an older, very long debrief fits an entry.
const NOTE_LENGTHS = [MAX_SKILL_LOG_NOTES, 500, 250, 100];

/**
 * The entry `me` keeps from a debrief, with their `own` part (ownPartOf), as text that fits the database, or ''
 * when there is none.
 */
export function debriefEntryNote(item, me, otherName, own = {}) {
  if (!entryFromDebrief(item, me)) return '';
  const texts = NOTE_LENGTHS.map((most) =>
    withOwnPart(JSON.stringify(entryFromDebrief(item, me, otherName, most)), own),
  );
  return texts.find((text) => text.length <= MAX_ENTRY_NOTE_LENGTH) || texts.at(-1);
}

/**
 * What of an entry's note is only this person's: { privateNotes ('' for none, SK-CO), addedAt (when it
 * reached their log, 0 when they wrote it; feature 51) }.
 */
export function ownPartOf(note) {
  const { privateNotes = '', addedAt = 0 } = parseRecord(note) || {};
  return { privateNotes: String(privateNotes), addedAt: Number(addedAt) || 0 };
}

/** An entry's `note` with this person's own part in place of any it had: a debrief never holds one. */
export function withOwnPart(note, { privateNotes = '', addedAt = 0 }) {
  if (!note) return note;
  const record = JSON.parse(note);
  delete record.privateNotes;
  delete record.addedAt;
  return JSON.stringify({
    ...record,
    ...(addedAt ? { addedAt } : {}),
    ...(privateNotes ? { privateNotes } : {}),
  });
}

/** The own part of a debrief just reaching the log of `me`: when, unless they wrote it themselves. */
export const newOwnPart = (item, me, now) => (item.created_by === me ? {} : { addedAt: now });

/** A debrief entry whose mentoring link has gone, as a Job of its own with all it held (SK-BU). */
function jobOnItsOwn(record) {
  const { debrief, ...job } = record;
  return JSON.stringify({ ...job, ...(debrief.confirmed ? { confirmed: true } : {}) });
}

/**
 * The Job of its own that `me` keeps from a debrief whose link has gone (SK-BY), or '' for one with
 * no log. `keptDebrief` is a kept_debriefs row, { item, other_name }.
 */
function jobFromKept({ item, other_name: otherName }, me, now) {
  const note = debriefEntryNote(item, me, otherName, newOwnPart(item, me, now));
  return note ? jobOnItsOwn(JSON.parse(note)) : '';
}

/**
 * The changes that bring `me`'s skills log in line with the debriefs (SK-AK): [{ entryId, note }].
 * `items` are every debrief `me` can read; `entries` their tracker's entries; `pairKeys` the
 * pairs still linked (a debrief gone from a linked pair was deleted, so its entry goes too; one
 * from a link since removed stays, as a plain Job: SK-BU). `names` are the others' names by id.
 * `kept` are the debriefs the database kept from links since removed (SK-BY): the newest of each,
 * and any this log never had; one deleted here stays deleted. `now` is when a new one reaches this log.
 */
export function debriefEntryWrites({
  items,
  entries,
  me,
  pairKeys,
  names = {},
  kept = [],
  now = 0,
}) {
  const writes = [];
  const current = new Set();
  for (const item of items.filter(hasLog)) {
    const entryId = debriefEntryId(item.id);
    current.add(entryId);
    const kept = entries[entryId] ? entries[entryId].n : '';
    const note = debriefEntryNote(
      item,
      me,
      names[me === item.mentor_id ? item.mentee_id : item.mentor_id],
      kept ? ownPartOf(kept) : newOwnPart(item, me, now),
    );
    if (note && note !== kept) writes.push({ entryId, note });
  }
  const keptNotes = Object.fromEntries(
    kept.map((row) => [debriefEntryId(row.item_id), jobFromKept(row, me, now)]),
  );
  for (const [entryId, note] of Object.entries(keptNotes)) {
    if (note && !entries[entryId]) writes.push({ entryId, note });
  }
  for (const [entryId, entry] of Object.entries(entries)) {
    if (!entryId.startsWith(DEBRIEF_ENTRY_PREFIX) || current.has(entryId)) continue;
    const record = parseRecord(entry.n);
    if (!record || !record.debrief) continue;
    const { mentor, mentee } = record.debrief;
    const isLinked = pairKeys.has(pairKeyOf(mentor, mentee));
    writes.push({
      entryId,
      note:
        withOwnPart(keptNotes[entryId], ownPartOf(entry.n)) ||
        (isLinked ? '' : jobOnItsOwn(record)),
    });
  }
  return writes;
}

/**
 * The debrief entries the other person wrote whose patient details `me` has not added on this
 * phone (nor skipped), newest first: the Skills home asks for them (SK-AK). A mentor who has
 * confirmed one in Mentoring has dealt with it, so is not asked twice (SK-BQ).
 */
export const entriesNeedingPatient = (logEntries, me, patientOf) =>
  logEntries.filter(
    ({ entryId, debrief }) =>
      debrief &&
      debrief.writer !== me &&
      !(debrief.mentor === me && debrief.confirmed) &&
      !patientOf(entryId),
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
 * The form's fields for a saved debrief, as `me` sees it: { at, crew, skills (each with its
 * doers and witnesses, `me` as "me" and the other person by id), meds, guidelines (used, with their flags), learn (ids), notes (under the
 * headings), lesson, quotes, extraNotes (Additional notes) }. An older
 * debrief (notes only) gives its date, its guidelines to review as guidelines to learn, and its
 * notes.
 */
export function debriefFormFields(item, me) {
  const side = sideOf(item, me);
  const other = side === SIDE.MENTOR ? item.mentee_id : item.mentor_id;
  const log = item.body.log || {};
  const guidelines = Array.isArray(log.guidelines) ? log.guidelines : [];
  return {
    at: timeOf(item),
    savedAt: Number(log.savedAt) || 0,
    crew: !log.onCare || log.onCare === side ? 'oncare' : 'offsider',
    skills: (Array.isArray(log.skills) ? log.skills : []).map(debriefSkill).map((skill) => ({
      ...skill,
      ...renamePeople(skill, (who) => (who === side ? ME : other)),
    })),
    meds: Array.isArray(log.meds) ? log.meds : [],
    guidelines,
    learn: debriefGuidelines(item).learn,
    notes: Array.isArray(item.body.notes) ? item.body.notes : [],
    lesson: String(log.lesson || ''),
    quotes: cleanQuotes(log.quotes),
    extraNotes: String(log.notes || ''),
  };
}

/**
 * The note boxes of the form: the saved debrief's headings first, then the pair's own that it
 * lacks (as the mentoring space did, MS-E), each with its text.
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
