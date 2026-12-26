/*
 * Two versions of one saved entry made apart (two phones, two windows, or a mentor adding to a
 * learner's list) put together, so neither wipes the other (F13, F33). Each kind of entry has its
 * own rule, by its id; an entry with no rule (a job, a date) keeps the newest version whole.
 * Every rule gets the version both started from (`base`), so something taken off stays off.
 * Pure functions, tested in tests/entryMerge.test.js. Depends on logic.js and constants.js.
 */
import { nextTimestamp } from './logic.js';
import {
  STATUS,
  QUEUE_ENTRY_ID,
  STREAK_ENTRY_ID,
  STREAK_DAYS_KEPT,
  DAYS_OFF_ENTRY_ID,
  DAYS_OFF_MARKED_KEPT,
  GUIDELINE_OF_DAY_ENTRY_ID,
  APP_SETTINGS_ENTRY_ID,
  QUIZ_SETTINGS_ENTRY_ID,
  REMINDER_ENTRY_ID,
  SKILL_LOG_SETTINGS_ID,
  GUIDELINE_QUIZ_ENTRY_PREFIX,
  MEDICINE_TEST_ENTRY_PREFIX,
  DRAW_UP_ENTRY_PREFIX,
  SCENARIO_RUN_ENTRY_PREFIX,
  SCENARIO_RUNS_KEPT,
  MAX_SCENARIO_RECORD,
  QUIZ_ENTRY_PREFIX,
  MAX_QUEUE_SIZE,
  MAX_ENTRY_NOTE_LENGTH,
  GUIDELINE_ID_PREFIX,
  DEBRIEF_ENTRY_PREFIX,
} from './constants.js';

/* ---------- Building blocks. `newer` wins where both changed the same thing. ---------- */

const same = (one, other) => JSON.stringify(one) === JSON.stringify(other);
const asObject = (value) =>
  value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const asList = (value) => (Array.isArray(value) ? value : []);

/** One value: whichever version changed it; the newer when both did. */
const mergeValue = (base, newer, older) => (same(newer, base) ? older : newer);

/** An object, field by field. `mergeField` puts one field together (mergeValue unless given). */
function mergeFields(base, newer, older, mergeField = mergeValue) {
  const [start, one, other] = [base, newer, older].map(asObject);
  const merged = {};
  Object.keys({ ...other, ...one }).forEach((key) => {
    const value = mergeField(start[key], one[key], other[key]);
    if (value !== undefined) merged[key] = value;
  });
  return merged;
}

/**
 * A list: everything either version has, but for what either took off since `base`. `keyOf` tells
 * items apart and `mergeItem` puts together one that both have.
 */
function mergeList(base, newer, older, keyOf = String, mergeItem = mergeValue) {
  const [start, one, other] = [base, newer, older].map(
    (list) => new Map(asList(list).map((item) => [keyOf(item), item])),
  );
  return [...new Set([...one.keys(), ...other.keys()])]
    .filter((key) => (one.has(key) && other.has(key)) || !start.has(key))
    .map((key) => {
      if (!one.has(key)) return other.get(key);
      return other.has(key)
        ? mergeItem(start.get(key), one.get(key), other.get(key))
        : one.get(key);
    });
}

const byDay = (one, other) => one - other;

/* ---------- The rule for each kind of entry ---------- */

/** Learn next: [{ id, done }]. */
const mergeQueue = (base, newer, older) =>
  mergeList(
    base,
    newer,
    older,
    (item) => item.id,
    (start, one, other) => ({ ...one, done: Boolean(one.done || other.done) }),
  ).slice(0, MAX_QUEUE_SIZE);

/** Study streak: { days }. */
const mergeStreak = (base, newer, older) => ({
  days: mergeList(base.days, newer.days, older.days).sort(byDay).slice(-STREAK_DAYS_KEPT),
});

/** Days off: { roster, extraDays }. */
const mergeDaysOff = (base, newer, older) => ({
  roster: mergeValue(base.roster, newer.roster, older.roster) ?? null,
  extraDays: mergeList(base.extraDays, newer.extraDays, older.extraDays)
    .sort(byDay)
    .slice(-DAYS_OFF_MARKED_KEPT),
});

/** Guideline of the day: { days: { day: record } }. */
const mergeGuidelineDays = (base, newer, older) => ({
  days: mergeFields(base.days, newer.days, older.days, (start, one, other) =>
    one && other && (one.done || other.done)
      ? { ...(one.done ? one : other) }
      : mergeValue(start, one, other),
  ),
});

/** Skill tracker settings: { targets: { skill: months } }. */
const mergeSkillSettings = (base, newer, older) => ({
  ...mergeFields(base, newer, older),
  targets: mergeFields(base.targets, newer.targets, older.targets),
});

/** The better of two best scores { best, at }; the first when equal. */
const betterScore = (one, other) => (!one || (other && other.best > one.best) ? other : one);

/** A guideline quiz: { best, at, last, lastAt }. */
function mergeQuizScore(base, newer, older) {
  const { best, at } = betterScore(newer, older);
  const latest = (older.lastAt || 0) > (newer.lastAt || 0) ? older : newer;
  return { ...latest, best, at };
}

/** Medicine test and Draw up the dose: { levels: { level: { best, at } } }. */
const mergeLevelScores = (base, newer, older) => ({
  levels: mergeFields(base.levels, newer.levels, older.levels, (start, one, other) =>
    betterScore(one, other),
  ),
});

/** A scenario's runs: { count, runs }, newest first, as many as are kept and fit. */
function mergeRuns(base, newer, older) {
  const count = (newer.count || 0) + (older.count || 0) - (base.count || 0);
  const all = new Map([...asList(older.runs), ...asList(newer.runs)].map((run) => [run.at, run]));
  let runs = [...all.values()].sort((one, other) => other.at - one.at).slice(0, SCENARIO_RUNS_KEPT);
  while (runs.length > 1 && JSON.stringify({ count, runs }).length > MAX_SCENARIO_RECORD) {
    runs = runs.slice(0, -1);
  }
  return { count: Math.max(count, runs.length), runs };
}

/**
 * A debrief's entry, which each phone makes from the debrief: only this person's own part differs.
 * It reached this log when the first of their phones had it (feature 51).
 */
function mergeDebriefEntry(base, newer, older) {
  const merged = mergeFields(base, newer, older);
  const times = [newer.addedAt, older.addedAt].filter(Number.isFinite);
  return times.length ? { ...merged, addedAt: Math.min(...times) } : merged;
}

const RULES_BY_ID = {
  [QUEUE_ENTRY_ID]: mergeQueue,
  [STREAK_ENTRY_ID]: mergeStreak,
  [DAYS_OFF_ENTRY_ID]: mergeDaysOff,
  [GUIDELINE_OF_DAY_ENTRY_ID]: mergeGuidelineDays,
  [APP_SETTINGS_ENTRY_ID]: mergeFields,
  [QUIZ_SETTINGS_ENTRY_ID]: mergeFields,
  [REMINDER_ENTRY_ID]: mergeFields,
  [SKILL_LOG_SETTINGS_ID]: mergeSkillSettings,
};
// Tried in order: 'quiz-order-' before 'quiz-', which starts the same.
const RULES_BY_PREFIX = [
  // Each phone makes it from the debrief; the private notes in it are only this person's (SK-CO).
  [DEBRIEF_ENTRY_PREFIX, mergeDebriefEntry],
  [GUIDELINE_QUIZ_ENTRY_PREFIX, mergeQuizScore],
  [MEDICINE_TEST_ENTRY_PREFIX, mergeLevelScores],
  [DRAW_UP_ENTRY_PREFIX, mergeLevelScores],
  [SCENARIO_RUN_ENTRY_PREFIX, mergeRuns],
  [QUIZ_ENTRY_PREFIX, mergeFields], // each card's schedule by its key
];

/** The rule for an entry's note, or undefined when the newest note is kept whole. */
const ruleFor = (id) =>
  RULES_BY_ID[id] || (RULES_BY_PREFIX.find(([prefix]) => id.startsWith(prefix)) || [])[1];

/** A note's JSON, or null when it has none. */
function parsed(note) {
  try {
    const value = JSON.parse(note);
    return value && typeof value === 'object' ? value : null;
  } catch {
    return null; // an empty or damaged note has nothing to put together
  }
}

/** Two notes put together by the entry's rule; the newer one when there is no rule. */
function mergeNotes(id, base, newer, older) {
  if (newer === base) return older;
  if (older === base || older === newer) return newer;
  const rule = ruleFor(id);
  const [one, other] = [parsed(newer), parsed(older)];
  if (!rule || !one || !other) return newer;
  const note = JSON.stringify(rule(parsed(base) || {}, one, other));
  return note.length > MAX_ENTRY_NOTE_LENGTH ? newer : note;
}

/** Whether an entry has parts that can be put together: one with a rule, or a guideline's mark and notes. */
const isMergeable = (id) => Boolean(ruleFor(id)) || id.startsWith(GUIDELINE_ID_PREFIX);

/**
 * Two versions of entry `id`, { s, n, t } each, made apart from `base` ({ s, n }; none when not
 * known): { s, n } put together. An entry that cannot be is the newer one whole.
 */
export function mergeVersions(id, base, one, other) {
  const [newer, older] = one.t >= other.t ? [one, other] : [other, one];
  if (!isMergeable(id)) return { s: newer.s, n: newer.n };
  const start = base || { s: STATUS.INCOMPLETE, n: '' };
  return {
    s: mergeValue(start.s, newer.s, older.s),
    n: mergeNotes(id, start.n, newer.n, older.n),
  };
}

const sameText = (one, other) => one.s === other.s && one.n === other.n;

/**
 * What a waiting change becomes now that the database holds `theirs`: sent as it is when that is
 * what it was made from, else both put together. Returns `theirs` when nothing is left to send.
 */
function resolveChange(id, change, theirs, now) {
  if (sameText(change, theirs)) return theirs;
  const isUnchangedThere = Boolean(change.base) && sameText(change.base, theirs);
  const merged = isUnchangedThere ? change : mergeVersions(id, change.base, change, theirs);
  if (sameText(merged, theirs)) return theirs;
  const isAsItWas = sameText(merged, change) && change.t > theirs.t;
  const t = isAsItWas ? change.t : nextTimestamp(Math.max(change.t, theirs.t), now);
  return { s: merged.s, n: merged.n, t };
}

/**
 * This phone's entries and waiting changes with the database's `remote` entries brought in. A
 * waiting change is put together with what the database holds and waits to be sent; anything else
 * keeps the newest. Returns { entries, pending, changed, replaced }: `changed` when something
 * visible differs, `replaced` the ids of entries changed in both places that cannot be put
 * together, where only the newest was kept.
 */
export function mergeRemote(local, waiting, remote, now) {
  const entries = { ...local };
  const pending = { ...waiting };
  const replaced = [];
  let changed = false;
  Object.entries(remote).forEach(([id, saved]) => {
    const theirs = { s: saved.s || STATUS.INCOMPLETE, n: saved.n || '', t: saved.t || 0 };
    const mine = entries[id];
    const change = pending[id];
    if (!change && mine && theirs.t <= mine.t) return;
    const result = change ? resolveChange(id, change, theirs, now) : theirs;
    if (change) {
      const wasChangedThere = change.base && !sameText(change.base, theirs);
      if (wasChangedThere && !sameText(change, theirs) && !isMergeable(id)) replaced.push(id);
      if (result === theirs) delete pending[id];
      else pending[id] = { ...result, base: { s: theirs.s, n: theirs.n } };
    }
    if (!mine || !sameText(mine, result)) changed = true;
    entries[id] = result;
  });
  return { entries, pending, changed, replaced };
}

/**
 * This window's entries and waiting changes with those another window of the same account saved
 * on this phone, { entries, pending } (F13). A change the other window has already sent is not
 * brought back: this window then holds the same edit or a newer one.
 */
export function mergeWindow(local, waiting, saved) {
  const entries = { ...local };
  const pending = { ...waiting };
  Object.entries(saved.entries).forEach(([id, theirs]) => {
    const mine = entries[id];
    const [change, theirChange] = [pending[id], saved.pending[id]];
    if (mine && (sameText(mine, theirs) || (theirs.t <= mine.t && !(change && theirChange))))
      return;
    if (!mine || !change) {
      entries[id] = theirs;
      if (theirChange) pending[id] = theirChange;
      return;
    }
    const base = (theirChange || change).base;
    const merged = mergeVersions(id, change.base, mine, theirs);
    if (sameText(merged, mine)) return;
    if (sameText(merged, theirs)) {
      entries[id] = theirs;
      if (theirChange) pending[id] = theirChange;
      else delete pending[id];
      return;
    }
    entries[id] = { ...merged, t: Math.max(mine.t, theirs.t) + 1 };
    pending[id] = { ...entries[id], base };
  });
  return { entries, pending };
}
