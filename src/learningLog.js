/*
 * The learning log's pure logic (feature 30, SK-AB, docs/skills-log.md): an optional record laid
 * out like Te Kaunihera's CPD template, never claiming what counts. Entries are synced entries
 * of the skills log (type 'learning'); the APC year runs 1 April to 31 March. Takes data,
 * returns results; tested in tests/learningLog.test.js. Depends on constants.js.
 */
import {
  SKILL_LOG_ENTRY_PREFIX,
  SKILL_LOG_SETTINGS_ID,
  SKILL_LOG_VERSION,
  LEARNING_TYPE,
  LEARNING_DOMAINS,
  LEARNING_STEP_MINUTES,
  LEARNING_MAX_MINUTES,
  REFLECTION_PROMPTS,
  MAX_LEARNING_TEXT,
  MAX_SKILL_LOG_TEXT,
  APC_YEAR_START_MONTH,
  TARGET_MONTHS,
} from './constants.js';

const MINUTES_PER_HOUR = 60;
const TITLE_LENGTH = 120;

export const LEARNING_PROBLEMS = {
  TITLE: 'Please give it a title.',
  TIME: 'Please add the time it took.',
  DOMAIN: 'Please pick a domain.',
  DATE: 'Please pick a date.',
};

const clean = (text, most) =>
  String(text ?? '')
    .trim()
    .slice(0, most);

/** Minutes rounded to the nearest 15, between 0 and the most an entry keeps. */
export function roundedMinutes(minutes) {
  const value = Math.round(Number(minutes) / LEARNING_STEP_MINUTES) * LEARNING_STEP_MINUTES;
  return Number.isFinite(value) ? Math.min(LEARNING_MAX_MINUTES, Math.max(0, value)) : 0;
}

/** "2 h 30 min", "45 min", "0 min". */
export function hoursText(minutes) {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/** The template's domain ids among `ids`, in the template's order (SK-AH: one or more). */
export const knownDomains = (ids) =>
  LEARNING_DOMAINS.map((domain) => domain.id).filter((id) => (ids || []).includes(id));

/** The first problem with a draft, or ''. */
export function learningProblem(draft) {
  if (!clean(draft.title, TITLE_LENGTH)) return LEARNING_PROBLEMS.TITLE;
  if (!Number.isFinite(draft.at)) return LEARNING_PROBLEMS.DATE;
  if (!roundedMinutes(draft.minutes)) return LEARNING_PROBLEMS.TIME;
  if (!knownDomains(draft.domains).length) return LEARNING_PROBLEMS.DOMAIN;
  return '';
}

/** What a learning entry keeps in the database: the template's fields and the reflection. */
export function learningRecord(draft) {
  const reflection = Object.fromEntries(
    REFLECTION_PROMPTS.map(({ id }) => [
      id,
      clean((draft.reflection || {})[id], MAX_LEARNING_TEXT),
    ]),
  );
  return {
    v: SKILL_LOG_VERSION,
    type: LEARNING_TYPE,
    at: draft.at,
    title: clean(draft.title, TITLE_LENGTH),
    provider: clean(draft.provider, MAX_SKILL_LOG_TEXT),
    minutes: roundedMinutes(draft.minutes),
    domains: knownDomains(draft.domains),
    culture: Boolean(draft.culture),
    certificate: Boolean(draft.certificate),
    description: clean(draft.description, MAX_LEARNING_TEXT),
    reflection,
    guidelines: (draft.guidelines || []).filter((id) => typeof id === 'string'),
    ...(draft.from ? { from: draft.from } : {}),
  };
}

/** A learning entry's note read back, or null when it is empty or something else. */
export function parseLearning(note) {
  if (!note) return null;
  try {
    const record = JSON.parse(note);
    if (!record || record.type !== LEARNING_TYPE || !Number.isFinite(record.at)) return null;
    // An entry saved before SK-AH has one `domain`.
    const domains = record.domains || (record.domain ? [record.domain] : []);
    const { domain: _single, ...rest } = record; // eslint-disable-line no-unused-vars
    return { reflection: {}, guidelines: [], ...rest, domains };
  } catch {
    return null; // not JSON: not a learning entry
  }
}

/** Every learning entry in a tracker's entries, newest first: [{ entryId, ...record }]. */
export function learningEntriesFrom(entries) {
  return Object.entries(entries)
    .filter(([id]) => id.startsWith(SKILL_LOG_ENTRY_PREFIX) && id !== SKILL_LOG_SETTINGS_ID)
    .map(([entryId, entry]) => ({ entryId, record: parseLearning(entry.n) }))
    .filter(({ record }) => record)
    .map(({ entryId, record }) => ({ entryId, ...record }))
    .sort((a, b) => b.at - a.at);
}

/**
 * The APC year a time falls in: { start, end, label } with start 1 April and end the next
 * 1 April (exclusive), in the phone's own time zone; label "2026–27".
 */
export function apcYearOf(time) {
  const date = new Date(time);
  const startYear =
    date.getMonth() >= APC_YEAR_START_MONTH ? date.getFullYear() : date.getFullYear() - 1;
  return {
    start: new Date(startYear, APC_YEAR_START_MONTH, 1).getTime(),
    end: new Date(startYear + 1, APC_YEAR_START_MONTH, 1).getTime(),
    label: `${startYear}–${String(startYear + 1).slice(2)}`,
  };
}

/** The APC year `offset` years before (negative) or after the one `time` falls in. */
export function apcYearShifted(time, offset) {
  const year = apcYearOf(time);
  const date = new Date(year.start);
  return apcYearOf(new Date(date.getFullYear() + offset, APC_YEAR_START_MONTH, 2).getTime());
}

/** The learning entries in an APC year. */
export const entriesInYear = (learning, year) =>
  learning.filter((entry) => entry.at >= year.start && entry.at < year.end);

/** The year's totals in minutes: { minutes, culture, count }. */
export function yearTotals(learning) {
  return learning.reduce(
    (totals, entry) => ({
      minutes: totals.minutes + entry.minutes,
      culture: totals.culture + (entry.culture ? entry.minutes : 0),
      count: totals.count + 1,
    }),
    { minutes: 0, culture: 0, count: 0 },
  );
}

/** A domain's name by id. */
export const domainName = (id) =>
  (LEARNING_DOMAINS.find((domain) => domain.id === id) || { name: '' }).name;

/** An entry's domains by name, joined with `separator`. */
export const domainNames = (ids, separator) => knownDomains(ids).map(domainName).join(separator);

/** "17 Dec 2026", in New Zealand English. */
const dayText = (time) =>
  new Date(time).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' });

/** One CSV cell, quoted when it holds a comma, a quote or a line break. */
const csvCell = (value) => {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const CSV_HEADINGS = [
  'Title',
  'Provider',
  'Date',
  'Domains',
  'Relates to culture',
  'Certificate',
  'Time (hours)',
  'Description',
  ...REFLECTION_PROMPTS.map((prompt) => prompt.label),
];

/** The year's entries as CSV in the template's columns, oldest first. */
export function learningCsv(learning) {
  const rows = [...learning]
    .sort((a, b) => a.at - b.at)
    .map((entry) => [
      entry.title,
      entry.provider,
      dayText(entry.at),
      domainNames(entry.domains, '; '),
      entry.culture ? 'Yes' : 'No',
      entry.certificate ? 'Yes' : 'No',
      (entry.minutes / MINUTES_PER_HOUR).toFixed(2),
      entry.description,
      ...REFLECTION_PROMPTS.map(({ id }) => entry.reflection[id] || ''),
    ]);
  return [CSV_HEADINGS, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
}

/* ---------- The learner's own settings for the log (SK-Z, SK-AB) ---------- */

/** The settings entry read back: { targets: { skillKey: months }, learningTarget: { hours, culture } }. */
export function parseLogSettings(note) {
  const empty = { targets: {}, learningTarget: { hours: 0, culture: 0 } };
  if (!note) return empty;
  try {
    const saved = JSON.parse(note) || {};
    const targets = Object.fromEntries(
      Object.entries(saved.targets || {}).filter(([, months]) => TARGET_MONTHS.includes(months)),
    );
    const target = saved.learningTarget || {};
    return {
      targets,
      learningTarget: { hours: wholeHours(target.hours), culture: wholeHours(target.culture) },
    };
  } catch {
    return empty; // unreadable: no targets, which the learner can set again
  }
}

/** A target in whole hours, 0 to 200; 0 means none. */
export function wholeHours(value) {
  const hours = Math.round(Number(value));
  return Number.isFinite(hours) ? Math.min(200, Math.max(0, hours)) : 0;
}

/** The settings entry's note. */
export const logSettingsNote = (settings) => JSON.stringify({ v: SKILL_LOG_VERSION, ...settings });
