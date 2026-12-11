/*
 * The mentoring space's progress numbers (feature 31, docs/mentoring.md): the Overview's two
 * cards (guidelines and medicines complete, MS-L) and the Scenarios section's lists, worked out
 * from the mentee's tracker as the manager page builds it (manager/supabaseStats.js), and the
 * mentee's scenario level with its recommended scenario, as the study app's Scenarios screen
 * (MS-U, SC-X). Pure functions, tested without a browser. Depends on manager/stats.js,
 * scenarioLogic.js and constants.js.
 */
import { statusCounts, scenarioRows } from '../manager/stats.js';
import { levelOrder, levelsInUse, latestLevel, nextScenarios } from '../scenarioLogic.js';
import { SCENARIO_LEVELS } from '../constants.js';

const percentOf = (part, whole) => (whole ? Math.round((100 * part) / whole) : 0);

/** One card: { title, done, total, percent, detail } from status counts. */
function statusCard(title, counts) {
  return {
    title,
    done: counts.complete,
    total: counts.total,
    percent: percentOf(counts.complete, counts.total),
    detail: `${counts.review} for review`,
  };
}

/**
 * The Overview cards for one tracker: guidelines complete, then medicines complete. `content`
 * is { studyGuidelines, medicines }.
 */
export function progressCards(tracker, content) {
  return [
    statusCard('Guidelines complete', statusCounts(content.studyGuidelines, tracker.statuses)),
    statusCard('Medicines complete', statusCounts(content.medicines, tracker.statuses)),
  ];
}

/**
 * The Scenarios section (MS-Q): { run, notRun }. run is [{ id, title, runs, latest, lastAt }],
 * most recently run first; notRun is [{ id, title }] in the content's order.
 */
export function scenarioLists(tracker, scenarios) {
  const run = scenarioRows(scenarios, tracker, []).map((row) => ({
    id: row.id,
    title: row.title,
    runs: row.runs,
    latest: row.latest,
    lastAt: row.lastAt,
  }));
  const ran = new Set(run.map((row) => row.id));
  const notRun = scenarios
    .filter((scenario) => !ran.has(scenario.id))
    .map(({ id, title }) => ({ id, title }));
  return { run, notRun };
}

/** The Scenarios card's summary (owner, 11 Dec 2026): "2 of 40 run", or '…' before it loads. */
export const scenariosRunText = (lists) =>
  lists ? `${lists.run.length} of ${lists.run.length + lists.notRun.length} run` : '…';

/** The levels shown as chips, as the study app: those with a benchmark set or a scenario. */
export function levelsShown(scenarios, sets) {
  const inUse = levelsInUse(scenarios);
  return Object.keys(SCENARIO_LEVELS).filter(
    (key) => (sets[key] || []).length || inUse.includes(key),
  );
}

/**
 * The mentee's scenario level (MS-U), as the study app's Scenarios screen works it out: the
 * level picked here, else the level saved with the mentee's newest run, else the lowest. Gives
 * { levels, level, done, total, recommended } where done is the level's scenarios run (in the
 * level's order) and recommended the first not run (null when all are), or null when there
 * are no levels. `sets` is the benchmark sets by level (scenarioSets.js liveSets).
 */
export function scenarioLevel(tracker, scenarios, sets, picked = '') {
  const levels = levelsShown(scenarios, sets);
  if (!levels.length) return null;
  const saved = tracker.scenarios || {};
  const level =
    [picked, latestLevel(Object.values(saved))].find((key) => levels.includes(key)) || levels[0];
  const order = levelOrder(scenarios, level, sets[level] || []);
  const isDone = (scenario) => Boolean(saved[scenario.id]);
  const [recommended = null] = nextScenarios(order, isDone, 1);
  return { levels, level, done: order.filter(isDone), total: order.length, recommended };
}
