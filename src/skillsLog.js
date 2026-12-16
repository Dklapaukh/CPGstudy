/*
 * The skills log's pure logic (feature 30, docs/skills-log.md): reading and writing entries, the
 * tracker's counts and nudges, and the doses filled in from the CPGs. Takes data, returns
 * results; tested in tests/skillsLog.test.js.
 * Depends on constants.js, quizDoses.js and practiceLevels.js.
 */
import { plainText, blockText, hasDose } from './quizDoses.js';
import { cardIndication } from './practiceLevels.js';
import {
  SKILL_LOG_ENTRY_PREFIX,
  SKILL_LOG_VERSION,
  ENTRY_TYPE,
  SKILL_ROLES,
  DEFAULT_SKILL_ROLE,
  CHILD_BAND,
  CHILD_AGE_BANDS,
  AVERAGE_MONTH_MS,
  MAX_SKILL_LOG_TEXT,
} from './constants.js';

const TYPES = Object.values(ENTRY_TYPE);
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_DAYS = 7;
const MONTH_DAYS = 30;
// The dose-card prompt has a middle part (the indication) only when it has this many parts.
const PROMPT_PARTS_WITH_INDICATION = 3;
const PROMPT_SEPARATOR = ' – ';

/** Free text cut to the most an entry keeps. */
export const shortText = (text) => String(text || '').slice(0, MAX_SKILL_LOG_TEXT);

/** A new entry's id: the prefix, the time and four random letters, under the 40-character limit. */
export function newEntryId(now, random) {
  const letters = Math.floor(random() * 36 ** 4)
    .toString(36)
    .padStart(4, '0');
  return `${SKILL_LOG_ENTRY_PREFIX}${now.toString(36)}${letters}`;
}

/** The skill a logged item counts towards: its list id, or its typed name for one not listed. */
export const skillKey = (item) => (item.id ? item.id : `free:${item.name.trim().toLowerCase()}`);

/**
 * What a Job, Scenario or Simulation entry keeps in the database (SK-K): never the patient.
 * `draft` is the form's state (see skillsLogState.js); returns a plain object.
 */
export function syncedRecord(draft) {
  const record = {
    v: SKILL_LOG_VERSION,
    type: draft.type,
    at: draft.at,
    role: draft.role,
    skills: draft.skills.map((skill) => ({
      ...(skill.id ? { id: skill.id } : { name: shortText(skill.name) }),
      attempts: skill.attempts,
      success: skill.success,
      complication: shortText(skill.complication),
    })),
    guidelines: draft.guidelines.map(({ id, deviated, why }) => ({
      id,
      deviated,
      why: shortText(why),
    })),
  };
  if (draft.type !== ENTRY_TYPE.SIMULATION) record.meds = draft.meds.map(syncedMedicine);
  if (draft.type === ENTRY_TYPE.JOB)
    Object.assign(record, { crew: draft.crew, mentor: draft.mentor });
  if (draft.type === ENTRY_TYPE.SIMULATION) {
    Object.assign(record, { setting: draft.setting, assessor: draft.assessor });
  }
  if (draft.scenarioId) record.scenarioId = draft.scenarioId;
  return record;
}

/** One medicine as an entry keeps it. */
const syncedMedicine = (medicine) => ({
  card: medicine.card,
  medicine: shortText(medicine.medicine),
  indication: shortText(medicine.indication),
  dose: shortText(medicine.dose),
  deviation: medicine.deviation,
  repeated: medicine.repeated,
  authorised: medicine.authorised,
  effect: medicine.effect,
});

/** An entry's note read back, or null when it is empty (deleted) or not a skills-log entry. */
export function parseRecord(note) {
  if (!note) return null;
  try {
    const record = JSON.parse(note);
    if (!record || !TYPES.includes(record.type) || !Array.isArray(record.skills)) return null;
    return { meds: [], guidelines: [], ...record };
  } catch {
    return null; // a note that is not JSON is not a skills-log entry; it is left alone
  }
}

/** Every skills-log entry in a tracker's entries, newest first: [{ entryId, ...record }]. */
export function logEntriesFrom(entries) {
  return Object.entries(entries)
    .filter(([id]) => id.startsWith(SKILL_LOG_ENTRY_PREFIX))
    .map(([entryId, entry]) => ({ entryId, record: parseRecord(entry.n) }))
    .filter(({ record }) => record)
    .map(({ entryId, record }) => ({ entryId, ...record }))
    .sort((a, b) => b.at - a.at);
}

/** The role of the newest entry, remembered for the next one (SK-D), or the default. */
export const lastRole = (logEntries) => (logEntries[0] ? logEntries[0].role : DEFAULT_SKILL_ROLE);

/** The 1.1 practice level a role works in (SK-P). */
export function levelForRole(roleId) {
  const role = SKILL_ROLES.find((candidate) => candidate.id === roleId);
  return role ? role.level : SKILL_ROLES.find((r) => r.id === DEFAULT_SKILL_ROLE).level;
}

/** Each skill's history: key -> { name?, counts by type, lastAny, lastReal, firstAny }. */
export function skillActivity(logEntries) {
  const activity = {};
  logEntries.forEach((entry) => {
    entry.skills.forEach((item) => {
      const key = skillKey(item);
      const record = activity[key] || newActivity(item);
      record.counts[entry.type] += 1;
      record.lastAny = Math.max(record.lastAny, entry.at);
      record.firstAny = Math.min(record.firstAny, entry.at);
      if (entry.type === ENTRY_TYPE.JOB) record.lastReal = Math.max(record.lastReal, entry.at);
      activity[key] = record;
    });
  });
  return activity;
}

/** An empty history for one skill. */
function newActivity(item) {
  const counts = Object.fromEntries(TYPES.map((type) => [type, 0]));
  return { name: item.id ? '' : item.name, counts, lastAny: 0, lastReal: 0, firstAny: Infinity };
}

/** How many skills were logged of each type, for the tiles: { job, scenario, sim }. */
export function typeTotals(logEntries) {
  const totals = Object.fromEntries(TYPES.map((type) => [type, 0]));
  logEntries.forEach((entry) => {
    totals[entry.type] += entry.skills.length;
  });
  return totals;
}

/** Whole months between two times. */
export const monthsBetween = (earlier, later) => Math.floor((later - earlier) / AVERAGE_MONTH_MS);

/**
 * The skills worth a refresh (SK-J, SK-N), longest first: [{ key, kind, months }]. Only skills
 * logged at least once are nudged. kind 'refresh': nothing of any type for nudgeAfterMonths;
 * 'real': logged lately but not done on a patient for realUseAfterMonths (or never, once the
 * first log is that old).
 */
export function needsAttention(activity, now, settings) {
  return Object.entries(activity)
    .map(([key, record]) => attentionOf(key, record, now, settings))
    .filter(Boolean)
    .sort((a, b) => b.months - a.months);
}

/** One skill's nudge, or null. */
function attentionOf(key, record, now, { nudgeAfterMonths, realUseAfterMonths }) {
  const sinceAny = monthsBetween(record.lastAny, now);
  if (sinceAny >= nudgeAfterMonths) return { key, kind: 'refresh', months: sinceAny };
  const sinceReal = monthsBetween(record.lastReal || record.firstAny, now);
  if (sinceReal >= realUseAfterMonths) {
    return { key, kind: 'real', months: sinceReal, never: !record.lastReal };
  }
  return null;
}

/** "today", "yesterday", "3 days ago", "2 weeks ago", "4 months ago", or "never" for 0. */
export function timeAgo(time, now) {
  if (!time) return 'never';
  const days = Math.floor((now - time) / DAY_MS);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < WEEK_DAYS * 2) return `${days} days ago`;
  if (days < MONTH_DAYS * 2) return `${Math.floor(days / WEEK_DAYS)} weeks ago`;
  return `${monthsBetween(time, now)} months ago`;
}

/** The ids most recently logged first, without repeats, at most `limit`. */
export function recentIds(logEntries, listName, idOf, limit) {
  const seen = [];
  logEntries.forEach((entry) => {
    (entry[listName] || []).forEach((item) => {
      const id = idOf(item);
      if (id && !seen.includes(id)) seen.push(id);
    });
  });
  return seen.slice(0, limit);
}

/* ---------- Medicines (SK-G) ---------- */

/** The guideline a dose card's indication comes from: its own, or the medicine's. */
export function cardGuidelineId(card) {
  const match = /^dose-(cpg-\d+-\d+)/.exec(card.key);
  return match ? match[1] : card.medicineId;
}

/** A dose card's indication as a short label; a card with no indication is the usual dose. */
export function cardIndicationLabel(card) {
  const hasMiddle = card.prompt.split(PROMPT_SEPARATOR).length >= PROMPT_PARTS_WITH_INDICATION;
  return hasMiddle ? cardIndication(card) : 'Usual dose';
}

/**
 * The adult dose lines of a dose card that a level may give (lines another level's only are
 * left out), as text: what the form offers to fill in.
 */
export function adultDoseLines(card) {
  return card.answerBlocks
    .map((block, index) => ({ text: blockText(block), other: (card.otherLevelLines || [])[index] }))
    .filter(({ text, other }) => !other && hasDose(text))
    .map(({ text }) => text);
}

/**
 * The 7.2 paediatric drug tables: { heading: [{ name, dose, volume }] }, one list per weight
 * heading ("10 kg / 1 year"). Rows with no dose ("-") and the "Other drugs" title rows are left
 * out; the tables before the first weight heading (dilutions) are not dose tables.
 */
export function paediatricDoseTables(guideline) {
  const tables = {};
  let heading = '';
  guideline.b.forEach((block) => {
    if (block[0] === 'h') heading = plainText(block[1]);
    if (block[0] !== 'tbl' || !/kg/.test(heading)) return;
    tables[heading] = (tables[heading] || []).concat(block[1].map(tableRow).filter(Boolean));
  });
  return tables;
}

/** One row of a 7.2 dose table, or null for a title row or a row with no dose. */
function tableRow(row) {
  const [name, dose, volume] = row.map((cell) => plainText(cell ? cell.t : ''));
  if (!name || !dose || dose === '-' || /^dose$/i.test(dose)) return null;
  return { name, dose, volume: volume === '-' ? '' : volume };
}

/** The first word of a medicine's name, lowercased, as the 7.2 rows start ("Lignocaine 1%"). */
const nameWord = (medicineName) => medicineName.toLowerCase().split(/[\s,(]+/)[0];

/**
 * A child's dose lines for one medicine from the 7.2 table of their band: "Fentanyl IN: 10 mcg
 * (0.2 ml undiluted)". [] when the band has no table (14-15 years) or the medicine no row.
 */
export function childDoseLines(tables, childBandId, medicineName) {
  const band = CHILD_AGE_BANDS.find((candidate) => candidate.id === childBandId);
  const rows = band && band.table ? tables[band.table] || [] : [];
  const word = nameWord(medicineName);
  return rows
    .filter((row) =>
      row.name
        .toLowerCase()
        .split(/[\s/]+/)
        .includes(word),
    )
    .map((row) => `${row.name}: ${row.dose}${row.volume ? ` (${row.volume})` : ''}`);
}

/** True when the patient's age band takes child doses from the 7.2 tables (not 14-15 years). */
export function takesChildDoses(patient) {
  if (!patient || patient.ageBand !== CHILD_BAND) return false;
  const band = CHILD_AGE_BANDS.find((candidate) => candidate.id === patient.childBand);
  return Boolean(band && band.table);
}
