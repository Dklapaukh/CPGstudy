/*
 * The Skill tracker's table (feature 30, SK-BF, docs/skills-log.md): how often, and when last, each
 * medicine, skill and guideline in the log was used. Takes data, returns results; tested in
 * tests/practiceTable.test.js. A "use" is on a job: a skill you did (not only supervised or
 * witnessed), a medicine or a guideline logged. Each job counts once, as repeat doses are not logged.
 * Depends on skillsLog.js and constants.js.
 */
import { skillKey, isWatchedSkill, isNotYours, monthsBetween } from './skillsLog.js';
import { ENTRY_TYPE, PRACTICE_KIND, PRACTICE_SORT, AVERAGE_MONTH_MS } from './constants.js';

/** A medicine's key: its guideline's id, or for one typed by hand its name. */
export const medicineKey = (medicine) =>
  medicine.medicineId || `free:${medicine.medicine.trim().toLowerCase()}`;

/** What an entry holds of each kind: [{ key, name, isUse (when the entry is a job) }]. */
const ITEMS_OF = {
  [PRACTICE_KIND.MEDICINE]: (entry) =>
    entry.meds.map((medicine) => ({
      key: medicineKey(medicine),
      name: medicine.medicine,
      isUse: true,
    })),
  [PRACTICE_KIND.SKILL]: (entry) =>
    entry.skills
      .filter((item) => !isNotYours(item))
      .map((item) => ({ key: skillKey(item), name: item.name, isUse: !isWatchedSkill(item) })),
  [PRACTICE_KIND.GUIDELINE]: (entry) =>
    entry.guidelines.map(({ id }) => ({ key: id, name: id, isUse: true })),
};

/** The entries that hold an item, newest first as `logEntries` is. */
export const entriesWith = (kind, key, logEntries) =>
  logEntries.filter((entry) => ITEMS_OF[kind](entry).some((item) => item.key === key));

/**
 * A row per item: [{ key, name, jobs, allJobs, lastUsed, lastSimulated }]. `listed` ([{ key,
 * name }]) are always there, used or not; anything else logged joins them. `jobs` counts those
 * since `since`, `allJobs` every one; the dates are of all time (0 for never). Simulated is on a
 * manikin or talked through.
 */
export function practiceRows(kind, logEntries, listed, since = 0) {
  const rows = new Map();
  const rowOf = ({ key, name }) => {
    if (!rows.has(key)) {
      rows.set(key, { key, name: name || key, jobs: 0, allJobs: 0, lastUsed: 0, lastSimulated: 0 });
    }
    return rows.get(key);
  };
  listed.forEach(rowOf);
  logEntries.forEach((entry) => {
    const isJob = entry.type === ENTRY_TYPE.JOB;
    const counted = new Set();
    ITEMS_OF[kind](entry).forEach((item) => {
      const row = rowOf(item);
      if (!isJob) row.lastSimulated = Math.max(row.lastSimulated, entry.at);
      if (!isJob || !item.isUse || counted.has(item.key)) return;
      counted.add(item.key);
      row.allJobs += 1;
      if (entry.at >= since) row.jobs += 1;
      row.lastUsed = Math.max(row.lastUsed, entry.at);
    });
  });
  return [...rows.values()];
}

/** Compares rows so that those that pass `test` come first. */
const firstIf = (test) => (a, b) => Number(test(b)) - Number(test(a));

/** How each sort compares two rows; rows it can't tell apart keep their order. */
const COMPARE = {
  [PRACTICE_SORT.MOST]: [
    (a, b) => b.jobs - a.jobs,
    (a, b) => b.lastUsed - a.lastUsed,
    (a, b) => b.lastSimulated - a.lastSimulated,
  ],
  // What was never used comes after what was: most items never are, and would bury the rest.
  [PRACTICE_SORT.LEAST]: [
    firstIf((row) => row.allJobs > 0),
    (a, b) => a.jobs - b.jobs,
    (a, b) => a.lastUsed - b.lastUsed,
  ],
  [PRACTICE_SORT.LONGEST]: [firstIf((row) => row.lastUsed > 0), (a, b) => a.lastUsed - b.lastUsed],
};

/** The rows in the order of a sort (PRACTICE_SORT). */
export const sortedRows = (rows, sort) =>
  [...rows].sort((a, b) => COMPARE[sort].reduce((result, compare) => result || compare(a, b), 0));

/** The rows whose name has every word of `text`. */
export function matchingRows(rows, text) {
  const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((row) => words.every((word) => row.name.toLowerCase().includes(word)));
}

/** What a medicine was given for (SK-BA): [{ indication, jobs }], most jobs first ('' for none). */
export function indicationCounts(key, logEntries, since = 0) {
  const counts = new Map();
  logEntries
    .filter((entry) => entry.type === ENTRY_TYPE.JOB && entry.at >= since)
    .forEach((entry) => {
      const given = entry.meds.filter((medicine) => medicineKey(medicine) === key);
      new Set(given.map((medicine) => medicine.indication || '')).forEach((indication) =>
        counts.set(indication, (counts.get(indication) || 0) + 1),
      );
    });
  return [...counts]
    .map(([indication, jobs]) => ({ indication, jobs }))
    .sort((a, b) => b.jobs - a.jobs);
}

/**
 * The guidelines past their review interval (SK-BH): [{ key, kind: 'review', months, target,
 * never }], longest first. `intervals` is { guideline id: months }; `reviewedAt(id)` is when it was
 * last reviewed (0 for never).
 */
export function reviewsDue(intervals, reviewedAt, now) {
  return Object.entries(intervals)
    .map(([key, target]) => ({ key, target, last: reviewedAt(key) }))
    .filter(({ last, target }) => !last || last + target * AVERAGE_MONTH_MS <= now)
    .map(({ key, target, last }) => ({
      key,
      kind: 'review',
      target,
      months: last ? monthsBetween(last, now) : Infinity,
      never: !last,
    }))
    .sort((a, b) => b.months - a.months || 0);
}
