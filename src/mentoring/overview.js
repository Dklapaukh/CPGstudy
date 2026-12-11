/*
 * The mentoring space's progress numbers (feature 31, docs/mentoring.md): the Overview's two
 * cards (guidelines and medicines complete, MS-L) and the Scenarios section's lists, worked out
 * from the mentee's tracker as the manager page builds it (manager/supabaseStats.js). Pure
 * functions, tested without a browser. Depends on manager/stats.js.
 */
import { statusCounts, scenarioRows } from '../manager/stats.js';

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
