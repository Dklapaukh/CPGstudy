/*
 * The manager page's numbers from Supabase (feature 25, docs/supabase.md): turns the rows of
 * viewer_entries(), profiles and history into the { trackers, history } that stats.js and view.js
 * work from. Pure functions, tested without a browser. Depends on constants.js and queue.js.
 */
import { DEBRIEF_RATING_TOP, QUEUE_ENTRY_ID, RECOMMENDED_ENTRY_ID } from '../constants.js';
import { parseQueue } from '../queue.js';

const PREFIX = {
  MARKED: 'marked-',
  GUIDELINE_QUIZ: 'quiz-order-',
  FLASHCARDS: 'quiz-',
  SCENARIO_RUN: 'scenario-run-',
};
const QUIZ_SETTINGS_ID = 'quiz-settings';
const BACKFILL_SOURCE = 'back-fill';
const MARKED_STATUSES = new Set(['v', 'c']);
// The name shown for an account that has not set one.
export const UNNAMED = 'No name yet';

/** JSON from a note, or null when it is not JSON. */
function parsed(note) {
  try {
    return JSON.parse(note);
  } catch {
    return null; // a note edited by hand: no numbers, as the app treats it
  }
}

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

/** A guideline quiz note's scores { best, at, last, lastAt }, or null (quizScore_). */
export function quizScore(note) {
  const saved = parsed(note);
  if (!saved || !isNumber(saved.best)) return null;
  const hasLast = isNumber(saved.last);
  return {
    best: saved.best,
    at: Number(saved.at) || 0,
    last: hasLast ? saved.last : saved.best,
    lastAt: Number(hasLast ? saved.lastAt : saved.at) || 0,
  };
}

/** A rating 0 to DEBRIEF_RATING_TOP, or null. */
const cleanRating = (rating) =>
  Number.isInteger(rating) && rating >= 0 && rating <= DEBRIEF_RATING_TOP ? rating : null;

/** A scenario note's numbers { count, runs } (scenarioRecord_). Bad data gives no runs. */
export function scenarioRecord(note) {
  const saved = parsed(note);
  const runs = (saved && Array.isArray(saved.runs) ? saved.runs : [])
    .filter((run) => run && isNumber(run.at))
    .map((run) => ({
      at: run.at,
      rated: run.rated === 'competencies' ? 'competencies' : 'outcomes',
      ratings: (Array.isArray(run.ratings) ? run.ratings : []).map(cleanRating),
      struggled: (Array.isArray(run.struggled) ? run.struggled : []).filter(
        (id) => typeof id === 'string',
      ),
    }));
  const count = saved && Number.isInteger(saved.count) ? Math.max(saved.count, runs.length) : 0;
  return { count: count || runs.length, runs };
}

/** A medicine's flashcards as [[due day, interval], …] (flashcardNumbers_). Bad data gives []. */
export function flashcardNumbers(note) {
  const stored = parsed(note);
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return [];
  return Object.values(stored)
    .filter((values) => Array.isArray(values) && values.length === 6 && values.every(isNumber))
    .map((values) => [values[0], values[1]]);
}

/** Adds one entry row { id, s, n, t } to a tracker's numbers (addEntryToStats_). */
function addEntry(tracker, row) {
  const { id, s: status, n: note } = row;
  tracker.lastActive = Math.max(tracker.lastActive, Number(row.t) || 0);
  if (id.startsWith(PREFIX.MARKED)) {
    const markedAt = Number(note);
    if (markedAt > 0) tracker.marked[id.slice(PREFIX.MARKED.length)] = markedAt;
  } else if (id.startsWith(PREFIX.GUIDELINE_QUIZ)) {
    const score = quizScore(note);
    if (score) tracker.quizzes[id.slice(PREFIX.GUIDELINE_QUIZ.length)] = score;
  } else if (id.startsWith(PREFIX.SCENARIO_RUN)) {
    const record = scenarioRecord(note);
    if (record.runs.length) tracker.scenarios[id.slice(PREFIX.SCENARIO_RUN.length)] = record;
  } else if (id.startsWith(PREFIX.FLASHCARDS)) {
    const cards = id === QUIZ_SETTINGS_ID ? [] : flashcardNumbers(note);
    if (cards.length) tracker.flashcards[id.slice(PREFIX.FLASHCARDS.length)] = cards;
  } else if (id === QUEUE_ENTRY_ID) {
    tracker.toLearn = parseQueue(note); // their Learn next list, set from this page too (MV-S)
  } else if (id === RECOMMENDED_ENTRY_ID) {
    tracker.recommendedNote = note; // scenarios recommended to them (MV-S)
  } else if (MARKED_STATUSES.has(status)) {
    tracker.statuses[id] = status; // a guideline; one not listed is Incomplete
  }
}

/** A history value as the page reads it: a number for scores, null for an unrated run. */
function historyValue(entryId, value) {
  if (entryId.startsWith(PREFIX.GUIDELINE_QUIZ)) return Number(value);
  if (entryId.startsWith(PREFIX.SCENARIO_RUN)) return value === '' ? null : Number(value);
  return String(value);
}

/** An empty tracker for one person, filled in from their entries. */
const newTracker = (person) => ({
  userId: person.id,
  label: String(person.name || '').trim() || UNNAMED,
  lastActive: 0,
  statuses: {},
  marked: {},
  quizzes: {},
  flashcards: {},
  scenarios: {},
  toLearn: [],
  recommendedNote: '',
});

/**
 * The page's { trackers, history } from Supabase rows. `people` is [{ id, name }] (everyone the
 * viewer may see, not the viewer), `entries` the rows of viewer_entries() and `historyRows` the
 * history table's rows. A tracker is one person; history rows name it by its number in the list.
 */
export function statsFromSupabase(people, entries, historyRows) {
  const indexes = new Map();
  const trackers = people.map((person, index) => {
    indexes.set(person.id, index);
    return newTracker(person);
  });
  entries.forEach((row) => {
    const index = indexes.get(row.user_id);
    if (index !== undefined) addEntry(trackers[index], row);
  });
  const history = historyRows
    .filter((row) => indexes.has(row.user_id))
    .map((row) => [
      indexes.get(row.user_id),
      row.entry_id,
      historyValue(row.entry_id, row.value),
      Number(row.at) || 0,
      row.source === BACKFILL_SOURCE ? 1 : 0,
    ]);
  return { trackers, history };
}

/**
 * What the signed-in person may do on the page, from their own roles rows:
 * { isManager, isOwner, role } with role 'manager' or '' (neither). Mentors use the mentoring
 * space, not this page (MV-N).
 */
export function viewerRole(roleRows) {
  const roles = new Set(roleRows.map((row) => row.role));
  const isManager = roles.has('manager');
  return { isManager, isOwner: roles.has('owner'), role: isManager ? 'manager' : '' };
}
