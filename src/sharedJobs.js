/*
 * Jobs logged with other people (feature 30, docs/skills-log.md, owner 21 Dec 2026): the
 * writer's Job as the other person sees it, and that copy checked as it comes back. Pure
 * functions, tested in tests/sharedJobs.test.js. A shared job is a shared_jobs row
 * { id, from_name, body, updated_at }: its body is the other person's record, ready to save.
 * Depends on skillsLog.js, skillPeople.js and constants.js.
 */
import { parseRecord, shortText, learnIds, cleanDebriefNotes } from './skillsLog.js';
import {
  ME,
  peopleForForm,
  packPeople,
  renamePeople,
  yourView,
  peopleFrom,
  canHavePeople,
} from './skillPeople.js';
import { ENTRY_TYPE, SIMULATION_SETTINGS, MAX_SKILL_LOG_NOTES } from './constants.js';

// Joins an entry's id and a person's part, to offer one entry to several people (SK-AW).
const OFFER_JOIN = '~';
const HASH_START = 5381;
const HASH_STEP = 33;
// An email address as typed in the second-person search: something@something.something.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** True when the search text is a whole email address, so it can be looked up exactly. */
export const isEmailAddress = (text) => EMAIL.test(String(text).trim());

/** A short code for a person's id, so an offer's id stays under the database's 40 letters. */
const codeOf = (id) =>
  [...id]
    .reduce((hash, letter) => (hash * HASH_STEP + letter.charCodeAt(0)) >>> 0, HASH_START)
    .toString(36);

/**
 * The id an entry's offer to `person` is kept under. The database allows one offer per id, so
 * each person has their own; someone offered it before several could be keeps the plain one.
 */
export const offerId = (entryId, person) =>
  person.first ? entryId : `${entryId}${OFFER_JOIN}${codeOf(person.id)}`;

/** A saved skill with its people packed again and counted as its new owner sees it. */
function skillFor(skill, people) {
  const { by, level, ...view } = yourView(skill);
  const kept = { ...skill, ...view };
  delete kept.by;
  delete kept.level;
  return {
    ...kept,
    ...(level ? { level } : {}),
    ...(by === ME ? {} : { by }),
    ...packPeople(skill, people),
  };
}

/**
 * The Job or Simulation `record` (syncedRecord) as `reader`, one of its people, keeps it: the same people, with
 * the writer in it and themselves as "me", so each skill counts for them by what they did. With
 * two on the Job their crew position is the other one. Never the patient, which stays on the
 * writer's phone. `writer` and `reader` are { id, name }.
 */
export function copyFor(record, writer, reader) {
  const { people, skills } = peopleForForm(record);
  const others = people
    .filter((person) => person.id !== reader.id)
    .map(({ id, name }) => ({ id, name }));
  const theirPeople = [{ id: writer.id, name: writer.name, from: true }, ...others];
  const rename = (who) => {
    if (who === ME) return writer.id;
    return who === reader.id ? ME : who;
  };
  const isPair = !others.length;
  const copy = {
    v: record.v,
    type: record.type,
    at: record.at,
    ...(record.type === ENTRY_TYPE.JOB
      ? { crew: isPair && record.crew === 'offsider' ? 'oncare' : 'offsider' }
      : { setting: record.setting || '' }),
    people: theirPeople,
    skills: skills.map((skill) =>
      skillFor({ ...skill, ...renamePeople(skill, rename) }, theirPeople),
    ),
    meds: record.meds || [],
    guidelines: record.guidelines || [],
  };
  const learn = learnIds(record.learn);
  if (learn.length) copy.learn = learn;
  if (record.notes) copy.notes = record.notes;
  if (record.lesson) copy.lesson = record.lesson;
  // A debrief (SK-AS), unless the writer kept it to themselves (SK-AT).
  if (record.debriefNotes && !record.debriefPrivate) copy.debriefNotes = record.debriefNotes;
  return copy;
}

/** A skill from someone else's copy, checked: its name and note cut to fit, its people known. */
function cleanSkill(skill, people) {
  const known = typeof skill.id === 'string' && skill.id;
  const { doers, witnesses } = skill;
  return skillFor(
    {
      ...(known ? { id: skill.id } : { name: shortText(skill.name) }),
      complication: shortText(skill.complication),
      doers,
      witnesses,
    },
    people,
  );
}

/**
 * A shared job's body read back as a Job or Simulation record to open in the form, or null when it is not one.
 * It was written by someone else's app, so every part is checked.
 */
export function recordFromShared(body) {
  const record = parseRecord(body ? JSON.stringify(body) : '');
  if (!record || !canHavePeople(record.type)) return null;
  const text = (value) =>
    String(value || '')
      .trim()
      .slice(0, MAX_SKILL_LOG_NOTES);
  const { people, skills } = peopleForForm(record);
  return {
    v: record.v,
    type: record.type,
    at: record.at,
    crew: record.crew === 'offsider' ? 'offsider' : 'oncare',
    setting: SIMULATION_SETTINGS.some(({ id }) => id === record.setting) ? record.setting : '',
    people: peopleFrom(people),
    skills: skills.map((skill) => cleanSkill(skill, people)),
    meds: Array.isArray(record.meds) ? record.meds : [],
    guidelines: Array.isArray(record.guidelines) ? record.guidelines : [],
    learn: record.learn,
    notes: text(record.notes),
    lesson: text(record.lesson),
    debriefNotes: cleanDebriefNotes(record.debriefNotes),
  };
}

/** The names of a shared job's skills and medicines, for its card: "IV cannulation, Adrenaline". */
export function sharedSummary(record, skillName) {
  return record.skills
    .map(skillName)
    .concat(record.meds.map((medicine) => medicine.medicine))
    .join(', ');
}

/**
 * The people the search lists for `text`: linked people whose name holds it (all of them when
 * nothing is typed), never those in `taken` (ids). `people` is [{ person, name }].
 */
export function matchingPeople(people, text, taken) {
  const wanted = String(text).trim().toLowerCase();
  return people.filter(
    (candidate) =>
      !taken.includes(candidate.person) &&
      (!wanted ||
        String(candidate.name || '')
          .toLowerCase()
          .includes(wanted)),
  );
}
