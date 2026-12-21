/*
 * Jobs logged with a second person (feature 30, docs/skills-log.md, owner 21 Dec 2026): the
 * writer's Job as the other person sees it, and that copy checked as it comes back. Pure
 * functions, tested in tests/sharedJobs.test.js. A shared job is a shared_jobs row
 * { id, from_name, body, updated_at }: its body is the other person's record, ready to save.
 * Depends on skillsLog.js and constants.js.
 */
import { parseRecord, shortText, learnIds, cleanDebriefNotes } from './skillsLog.js';
import {
  ENTRY_TYPE,
  SKILL_LEVELS,
  SUPERVISOR_LEVEL,
  WITNESSED_LEVEL,
  MAX_SKILL_ATTEMPTS,
  MAX_SKILL_LOG_NOTES,
} from './constants.js';

// The step a skill the other person did gets in their copy when the writer was mentoring them.
const MENTORED_LEVEL = 'supervised';
// The longest name kept for the person a job was logged with (as profiles.name).
const MAX_NAME_LETTERS = 60;
// An email address as typed in the second-person search: something@something.something.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** True when the search text is a whole email address, so it can be looked up exactly. */
export const isEmailAddress = (text) => EMAIL.test(String(text).trim());

/**
 * The second person as an entry keeps it: { id, name }, with `from: true` when they logged the job
 * and this is the copy they offered (so it is never offered back), or null.
 */
export function partnerOf(value) {
  if (!value || typeof value.id !== 'string' || !value.id) return null;
  return {
    id: value.id,
    name: String(value.name || '').slice(0, MAX_NAME_LETTERS),
    ...(value.from === true ? { from: true } : {}),
  };
}

/**
 * The Job `record` (syncedRecord, with who did each skill) as the second person keeps it: their
 * crew position is the other one; on care and supervised becomes the offsider mentoring and back;
 * the skills they did are theirs ("Did it, supervised" when the writer supervised them), and the
 * ones the writer did they supervised (when the writer was supervised) or witnessed. Never the
 * patient, which stays on the writer's phone. `writer` is { id, name }.
 */
export function partnerRecord(record, writer) {
  const writerMentoring = record.crew === 'offsider' && record.mentoring !== false;
  const writerSupervised = record.crew !== 'offsider' && record.supervised === true;
  const theirSkill = (skill) => {
    const { by, level, ...rest } = skill;
    if (by === 'other') {
      return { ...rest, ...(level === SUPERVISOR_LEVEL ? { level: MENTORED_LEVEL } : {}) };
    }
    return { ...rest, level: writerSupervised ? SUPERVISOR_LEVEL : WITNESSED_LEVEL, by: 'other' };
  };
  const copy = {
    v: record.v,
    type: ENTRY_TYPE.JOB,
    at: record.at,
    crew: record.crew === 'offsider' ? 'oncare' : 'offsider',
    skills: record.skills.map(theirSkill),
    meds: record.meds || [],
    guidelines: record.guidelines || [],
    partner: { ...partnerOf(writer), from: true },
  };
  if (writerMentoring) copy.supervised = true;
  if (record.crew !== 'offsider') copy.mentoring = writerSupervised;
  const learn = learnIds(record.learn);
  if (learn.length) copy.learn = learn;
  if (record.notes) copy.notes = record.notes;
  if (record.lesson) copy.lesson = record.lesson;
  // A debrief (SK-AS), unless the writer kept it to themselves (SK-AT).
  if (record.debriefNotes && !record.debriefPrivate) copy.debriefNotes = record.debriefNotes;
  return copy;
}

/** A skill from someone else's copy, checked: known level, whole attempts, short text. */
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
    ...(skill.by === 'other' ? { by: 'other' } : {}),
  };
}

/**
 * A shared job's body read back as a Job record to open in the form, or null when it is not one.
 * It was written by someone else's app, so every part is checked.
 */
export function recordFromShared(body) {
  const record = parseRecord(body ? JSON.stringify(body) : '');
  if (!record || record.type !== ENTRY_TYPE.JOB) return null;
  const text = (value) =>
    String(value || '')
      .trim()
      .slice(0, MAX_SKILL_LOG_NOTES);
  return {
    ...record,
    crew: record.crew === 'offsider' ? 'offsider' : 'oncare',
    skills: record.skills.map(cleanSkill),
    meds: Array.isArray(record.meds) ? record.meds : [],
    guidelines: Array.isArray(record.guidelines) ? record.guidelines : [],
    supervised: record.supervised === true,
    mentoring: record.mentoring === true,
    partner: partnerOf(record.partner),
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
 * The people the second-person search lists for `text`: linked people whose name holds it (all of
 * them when nothing is typed), never the learner. `people` is [{ person, name }].
 */
export function matchingPeople(people, text, me) {
  const wanted = String(text).trim().toLowerCase();
  return people.filter(
    (candidate) =>
      candidate.person !== me &&
      (!wanted ||
        String(candidate.name || '')
          .toLowerCase()
          .includes(wanted)),
  );
}
