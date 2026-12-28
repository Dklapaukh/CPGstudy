/*
 * Manager page: markup for its three screens (sign in, team, one person). Each function takes
 * prepared numbers and returns text; main.js puts it on the page and handles the clicks.
 * All names and labels are typed by people, so they are escaped before they reach the page.
 * Depends on logic.js, constants.js, staffPage.js and chart.js.
 */
import { warningHtml, studyAppHref, STUDY_APP_LINK_HTML } from '../staffPage.js';
import { escapeHtml, formatUpdatedDate } from '../logic.js';
import {
  SCENARIO_COMPLEXITY,
  SCENARIO_HASH_PREFIX,
  RUN_FOR_MARKER,
  APP_NAME,
  QUIZ_MASTERED_INTERVAL_DAYS,
} from '../constants.js';
import { chartSvg, CHART_KIND } from './chart.js';

const NO_VALUE = '–';

const dateText = (milliseconds) => (milliseconds > 0 ? formatUpdatedDate(milliseconds) : NO_VALUE);
const shortDate = (milliseconds) =>
  new Date(milliseconds).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' });
const numberCells = (values) =>
  values.map((value) => `<td class="stats-table__number">${value}</td>`).join('');

/** The green banner at the top of every screen: a Study app link, then any other buttons. */
export function coverHtml(subtitle, buttonsHtml = '', pageName = 'Manager page') {
  return `<header class="cover manager-cover">
    <div class="top-bar"><b class="tracker-label">${escapeHtml(pageName)}</b>
      <div class="top-bar__buttons">${STUDY_APP_LINK_HTML}${buttonsHtml}</div></div>
    <h1>${APP_NAME}</h1>
    <p>EAS Clinical Practice Guidelines</p>
    <small>${escapeHtml(subtitle)}</small>
  </header>`;
}

const SIGNED_IN_BUTTONS =
  '<button class="switch-button" type="button" data-action="refresh">Refresh</button>' +
  '<button class="switch-button" type="button" data-action="sign-out">Sign out</button>';

/**
 * Number cells that carry their column's heading, so a phone can show each row as a card with
 * the labels beside the numbers (MV-Q). `headings` are text, in the same order as `values`.
 */
const labelledCells = (headings, values) =>
  values
    .map(
      (value, index) =>
        `<td class="stats-table__number" data-label="${escapeHtml(headings[index])}">${value}</td>`,
    )
    .join('');

const TEAM_HEADINGS = [
  'Person',
  'Incomplete',
  'For review',
  'Complete',
  'Guideline quizzes done',
  'Verbal scenarios run',
  'Last active',
];
// The team table's column names, shortened for a phone's person cards (MV-Q).
const TEAM_PHONE_LABELS = [
  'Incomplete',
  'Review',
  'Complete',
  'Quizzes',
  'Verbal scenarios',
  'Last active',
];

/** One table. `headings` are text; `rows` are ready-made cell markup; `extraClass` is optional. */
function tableHtml(caption, headings, rows, extraClass = '') {
  const body = rows.map((row) => `<tr>${row}</tr>`).join('');
  const head = headings.map((heading) => `<th scope="col">${escapeHtml(heading)}</th>`).join('');
  return `<div class="table-wrap"><table class="stats-table ${extraClass}">
    <caption class="visually-hidden">${escapeHtml(caption)}</caption>
    <thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

const weekName = (week) => `Week of ${shortDate(week.weekStart)}`;

/** Chart points, one per week: `valueOf(week)` is the height, `tipOf(week)` the hover text. */
function weeklyPoints(weeks, valueOf, tipOf) {
  return weeks.map((week) => ({
    label: shortDate(week.weekStart),
    value: valueOf(week),
    tip: `${weekName(week)}: ${tipOf(week)}`,
  }));
}

/** The From and To date boxes, with the two quick-range buttons. */
function dateRangeHtml(range) {
  return `<div class="date-range">
      <label class="date-range__field">From
        <input class="date-range__input" type="date" id="range-from" value="${range.from}"></label>
      <label class="date-range__field">To
        <input class="date-range__input" type="date" id="range-to" value="${range.to}"></label>
      <button class="range-button" type="button" data-action="range-recent">Last 12 weeks</button>
      <button class="range-button" type="button" data-action="range-all">All dates</button>
    </div>`;
}

/** The weekly numbers as a table, for screen readers and anyone who wants the figures. */
function weeklyTableHtml(weeks, subject) {
  const rows = weeks.map(
    (week) =>
      `<th scope="row">${escapeHtml(shortDate(week.weekStart))}</th>` +
      numberCells([week.completions, week.quizCount, week.scenarioCount]),
  );
  const headings = ['Week of', 'Marked complete', 'Quizzes played', 'Verbal scenario runs'];
  return tableHtml(`Study by week, ${subject}`, headings, rows);
}

/**
 * The date range boxes and the charts with their table. `range` is { from, to } as date-box
 * text; `weeks` is the output of weeklySeries; `subject` names whose numbers they are.
 */
export function overTimeHtml(range, weeks, subject) {
  const barsHtml = (title, valueOf, unit) => `<h3 class="chart-title">${title}, by week</h3>
    ${chartSvg({
      points: weeklyPoints(weeks, valueOf, (week) => `${valueOf(week)} ${unit}`),
      kind: CHART_KIND.BARS,
      title: `${title} by week, ${subject}`,
    })}`;
  return `${dateRangeHtml(range)}
    ${barsHtml('Guidelines marked complete', (week) => week.completions, 'marked complete')}
    ${barsHtml('Guideline quizzes played', (week) => week.quizCount, 'played')}
    ${barsHtml('Verbal scenarios run', (week) => week.scenarioCount, 'run')}
    <p class="stats-note">Weeks start on Monday. Dates before the manager view was switched on come
      from the saved marked dates and each quiz’s best and latest plays, so earlier plays in
      between are not counted.</p>
    <details class="chart-data"><summary>Show these numbers as a table</summary>
    ${weeklyTableHtml(weeks, subject)}</details>`;
}

/** One person's line of the team table (a card on a phone): their name, then their numbers. */
const teamRowHtml = (row) =>
  `<th scope="row"><a class="person-link" href="#person-${row.index}">` +
  `${escapeHtml(row.label)}</a></th>` +
  labelledCells(TEAM_PHONE_LABELS, [
    row.incomplete,
    row.review,
    row.complete,
    `${row.quizzesDone} of ${row.quizzesTotal}`,
    row.scenariosRun,
    escapeHtml(dateText(row.lastActive)),
  ]);

/**
 * A signed-in page of the manager view (MV-S): the header, any message, then `body` (ready-made
 * markup) in the page. `viewer` is { name, message }.
 */
export const staffPageHtml = (viewer, body) =>
  `${coverHtml(`Signed in as ${viewer.name}`, SIGNED_IN_BUTTONS)}
  <main class="page-padding">${warningHtml(viewer.message)}${body}</main>`;

/**
 * The Team page's body: a line per person (a card on a phone), or `nobodyHtml` when there is
 * nobody to show. `rows` is one teamRow per tracker with its `index`.
 */
export function teamBodyHtml(rows, nobodyHtml) {
  if (rows.length === 0) return nobodyHtml;
  return `<section class="stats-section team-section"><h2 class="section-title">Team</h2>
    ${tableHtml('Progress of each person', TEAM_HEADINGS, rows.map(teamRowHtml), 'team-table')}
    <p class="stats-note">Guideline counts leave out the Medicines section, which has its own
      numbers on each person’s page. Tap a name for detail. Last active is the last time
      anything was saved on the tracker.</p></section>`;
}

/** A scenario's name as a link that opens it in the study app, in a new tab so this page stays put. */
const scenarioLinkHtml = (scenario, userId) => {
  // With their account id, Finish in the app starts on saving the run to them (MV-M).
  const forThem = userId ? `${RUN_FOR_MARKER}${userId}` : '';
  const href = studyAppHref(`#${SCENARIO_HASH_PREFIX}${scenario.id}${forThem}`);
  return `<a class="person-link" target="_blank" rel="noopener" href="${escapeHtml(href)}">${escapeHtml(scenario.title)}</a>`;
};

const presentationText = (scenario) =>
  escapeHtml(SCENARIO_COMPLEXITY[scenario.complexity]?.short || NO_VALUE);

/**
 * The person screen's Scenarios section, kept short (MV-K): the scenarios they have run with their
 * runs, then the ones not run yet (folded). Each name opens the scenario in the study app.
 * `scenarios` is { rows, notRun } from main.js.
 */
function personScenariosHtml({ rows, notRun, userId }) {
  const runLines = rows.map(
    (row) =>
      `<th scope="row">${scenarioLinkHtml(row, userId)}</th>` +
      numberCells([row.runs, escapeHtml(dateText(row.lastAt))]),
  );
  const runTable = rows.length
    ? tableHtml('Verbal scenarios they have run', ['Verbal scenario', 'Runs', 'Last run'], runLines)
    : '<p class="subtitle">No verbal scenarios run yet.</p>';
  const notRunItems = notRun
    .map(
      (scenario) =>
        `<li>${scenarioLinkHtml(scenario, userId)} · ${presentationText(scenario)}</li>`,
    )
    .join('');
  const notRunList = notRun.length
    ? `<details class="chart-data"><summary>Not run yet (${notRun.length})</summary>
        <ul class="scenario-not-run">${notRunItems}</ul></details>`
    : '';
  return `${runTable}${notRunList}
    <p class="stats-note">Tap a scenario to run it in the study app on this phone. At Finish, the
      run is saved to them${userId ? '' : ' (choose them under “Save this run to”)'}.</p>`;
}

/** The guidelines table of the person screen: one line for all sections, then one each. */
function guidelinesHtml(overall, sections) {
  const line = (name, counts) =>
    `<th scope="row">${escapeHtml(name)}</th>` +
    numberCells([counts.incomplete, counts.review, counts.complete, counts.total]);
  return tableHtml(
    'Guidelines by section',
    ['Section', 'Incomplete', 'For review', 'Complete', 'Total'],
    [line('All sections (without Medicines)', overall), ...sections.map((s) => line(s.name, s))],
  );
}

/** The guideline quizzes table of the person screen. `quizzesTotal` is how many quizzes exist. */
function quizzesHtml(quizRows, quizzesTotal) {
  const rows = quizRows.map(
    (row) =>
      `<th scope="row">${escapeHtml(`${row.number} ${row.title}`)}</th>` +
      numberCells([escapeHtml(dateText(row.lastAt)), row.attempts]),
  );
  const table = rows.length
    ? tableHtml('Guideline quizzes completed', ['Guideline', 'Last played', 'Plays counted'], rows)
    : '';
  return `<p class="subtitle">${quizRows.length} of ${quizzesTotal} quizzes completed.</p>${table}
    <p class="stats-note">Plays are counted only from the day the manager view was switched on.</p>`;
}

/** A row of labelled numbers. `tiles` is [[label, value], …]. */
function tilesHtml(tiles) {
  const items = tiles
    .map(
      ([label, value]) =>
        `<div class="stat-tile"><dt class="stat-tile__label">${escapeHtml(label)}</dt>` +
        `<dd class="stat-tile__value">${escapeHtml(String(value))}</dd></div>`,
    )
    .join('');
  return `<dl class="stat-tiles">${items}</dl>`;
}

/**
 * A section folded into an accordion (MV-L): its title is the tap target; closed at first.
 * `id` keeps it open across a redraw; `body` is ready-made markup.
 */
const accordionHtml = (id, title, body) =>
  `<details class="stats-section accordion" id="${id}"><summary>` +
  `<h2 class="section-title">${escapeHtml(title)}</h2></summary>${body}</details>`;

/**
 * The person screen (MV-K): a few headline numbers and their scenarios first; everything else
 * folded under "More detail". `person` is { label, overall, sections, quizRows, quizzesTotal,
 * medicines, flashcards, scenarios, general } from main.js; `overTime` is ready-made chart markup.
 */
export function personHtml(viewer, person, overTime, staffHtml = '') {
  const { overall, medicines, flashcards, general, scenarios } = person;
  const medicinesBody = `${tilesHtml([
    ['Medicines incomplete', medicines.incomplete],
    ['Medicines for review', medicines.review],
    ['Medicines complete', medicines.complete],
    ['Flashcards learnt', `${flashcards.learnt} of ${flashcards.total}`],
    ['Flashcards due today', flashcards.due],
  ])}
    <p class="stats-note">A flashcard counts as learnt once it has been remembered often enough to
      come back ${QUIZ_MASTERED_INTERVAL_DAYS} or more days later. ${flashcards.started}
      flashcards have been started.</p>`;
  const generalBody = tilesHtml([
    ['Marked complete, last 7 days', general.completionsLast7Days],
    ['Marked complete, last 30 days', general.completionsLast30Days],
    ['Quiz plays counted', general.quizPlaysRecorded],
  ]);
  return `${coverHtml(`Signed in as ${viewer.name}`, SIGNED_IN_BUTTONS)}
    <main class="page-padding">${warningHtml(viewer.message)}
    <a class="back-link" href="#team">‹ Team</a>
    <h2 class="person-name">${escapeHtml(person.label)}</h2>
    <section class="stats-section"><h2 class="section-title">Progress</h2>
      ${tilesHtml([
        ['Guidelines complete', `${overall.complete} of ${overall.total}`],
        ['Guidelines for review', overall.review],
        ['Guideline quizzes done', `${person.quizRows.length} of ${person.quizzesTotal}`],
        ['Flashcards learnt', `${flashcards.learnt} of ${flashcards.total}`],
        ['Verbal scenarios run', `${scenarios.rows.length} of ${scenarios.total}`],
        ['Last active', dateText(general.lastActive)],
      ])}
      <p class="stats-note">Guideline counts leave out the Medicines section. Scores aren’t
        shown: only the person can see their own.</p></section>
    ${staffHtml}
    <div class="accordions">
    ${accordionHtml('fold-scenarios', 'Verbal scenarios', personScenariosHtml(scenarios))}
    ${accordionHtml('fold-guidelines', 'Guidelines', guidelinesHtml(overall, person.sections))}
    ${accordionHtml('fold-quizzes', 'Guideline quizzes', quizzesHtml(person.quizRows, person.quizzesTotal))}
    ${accordionHtml('fold-medicines', 'Medicines', medicinesBody)}
    ${accordionHtml('fold-general', 'General', generalBody)}
    ${accordionHtml('fold-over-time', 'Over time', overTime)}
    </div></main>`;
}
