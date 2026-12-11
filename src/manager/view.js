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
  SCENARIO_LOADS,
  SCENARIO_HASH_PREFIX,
  RUN_FOR_MARKER,
} from '../constants.js';
import { chartSvg, CHART_KIND } from './chart.js';

const PERCENT_MAX = 100;
const NO_VALUE = '–';

const dateText = (milliseconds) => (milliseconds > 0 ? formatUpdatedDate(milliseconds) : NO_VALUE);
const percentText = (value) => (value === null ? NO_VALUE : `${value}%`);
const shortDate = (milliseconds) =>
  new Date(milliseconds).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' });
const numberCells = (values) =>
  values.map((value) => `<td class="stats-table__number">${value}</td>`).join('');

/** The green banner at the top of every screen: a Study app link, then any other buttons. */
export function coverHtml(subtitle, buttonsHtml = '', pageName = 'Manager view') {
  return `<header class="cover manager-cover">
    <div class="top-bar"><b class="tracker-label">${escapeHtml(pageName)}</b>
      <div class="top-bar__buttons">${STUDY_APP_LINK_HTML}${buttonsHtml}</div></div>
    <h1>Emergency Ambulance Service</h1>
    <p>Clinical Practice Guidelines</p>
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

// The team table's column names, shortened for a phone's person cards (MV-Q).
const TEAM_PHONE_LABELS = [
  'Incomplete',
  'Review',
  'Complete',
  'Quizzes',
  'Scenarios',
  'Scenario score',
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
      numberCells([
        week.completions,
        week.quizCount,
        percentText(week.quizAverage),
        week.scenarioCount,
        percentText(week.scenarioAverage),
      ]),
  );
  const headings = [
    'Week of',
    'Marked complete',
    'Quiz scores saved',
    'Average quiz score',
    'Scenario runs',
    'Average scenario score',
  ];
  return tableHtml(`Completions and quiz scores by week, ${subject}`, headings, rows);
}

/**
 * The date range boxes and the charts with their table. `range` is { from, to } as date-box
 * text; `weeks` is the output of weeklySeries; `subject` names whose numbers they are.
 */
export function overTimeHtml(range, weeks, subject) {
  const completions = weeklyPoints(
    weeks,
    (week) => week.completions,
    (week) => `${week.completions} marked complete`,
  );
  const scores = weeklyPoints(
    weeks,
    (week) => week.quizAverage,
    (week) =>
      week.quizCount === 0
        ? 'no quiz'
        : `average ${week.quizAverage}% over ${week.quizCount} quiz scores`,
  );
  const scenarioScores = weeklyPoints(
    weeks,
    (week) => week.scenarioAverage,
    (week) =>
      week.scenarioAverage === null
        ? 'no rated scenario'
        : `average ${week.scenarioAverage}% over ${week.scenarioCount} scenario runs`,
  );
  const percentChart = (points, title) =>
    chartSvg({ points, kind: CHART_KIND.LINE, title, unit: '%', max: PERCENT_MAX });
  return `${dateRangeHtml(range)}
    <h3 class="chart-title">Guidelines marked complete, by week</h3>
    ${chartSvg({
      points: completions,
      kind: CHART_KIND.BARS,
      title: `Guidelines marked complete by week, ${subject}`,
    })}
    <h3 class="chart-title">Average guideline quiz score, by week</h3>
    ${percentChart(scores, `Average guideline quiz score by week, ${subject}`)}
    <h3 class="chart-title">Average scenario score, by week</h3>
    ${percentChart(scenarioScores, `Average scenario score by week, ${subject}`)}
    <p class="stats-note">Weeks start on Monday. A week with no dot had no quiz or no rated
      scenario. Dates before
      the manager view was switched on come from the saved marked dates and best and latest
      quiz scores, so earlier plays in between are not shown.</p>
    <details class="chart-data"><summary>Show these numbers as a table</summary>
    ${weeklyTableHtml(weeks, subject)}</details>`;
}

/**
 * The team screen. `viewer` is { name, role, message }; `rows` is one teamRow per tracker with
 * its `index`; `scenarios` is { totals, groups, struggled, competencies } for the whole team; `overTime` is
 * ready-made markup for the charts. With Supabase sign-in, `viewer.nobodyHtml` is what to show
 * when nobody is shared with them; `extras` is { mentors, owner }: the Mentors section, shown
 * under the team table, and the owner's People and roles and password reset, shown last.
 */
export function teamHtml(viewer, rows, scenarios, overTime, extras = { mentors: '', owner: '' }) {
  const header =
    coverHtml(`Signed in as ${viewer.name}`, SIGNED_IN_BUTTONS) +
    `<div class="page-padding">${warningHtml(viewer.message)}</div>`;
  if (rows.length === 0) {
    return `${header}<main class="page-padding">${viewer.nobodyHtml}${extras.mentors}${extras.owner}</main>`;
  }
  const headings = [
    'Person',
    'Incomplete',
    'For review',
    'Complete',
    'Guideline quizzes done',
    'Scenarios run',
    'Scenario score',
    'Last active',
  ];
  const tableRows = rows.map(
    (row) =>
      `<th scope="row"><a class="person-link" href="#person-${row.index}">` +
      `${escapeHtml(row.label)}</a></th>` +
      labelledCells(TEAM_PHONE_LABELS, [
        row.incomplete,
        row.review,
        row.complete,
        `${row.quizzesDone} of ${row.quizzesTotal}`,
        row.scenariosRun,
        percentText(row.scenarioLatest),
        escapeHtml(dateText(row.lastActive)),
      ]),
  );
  return `${header}<main class="page-padding">
    <section class="stats-section team-section"><h2 class="section-title">Team</h2>
    ${tableHtml('Progress of each person', headings, tableRows, 'team-table')}
    <p class="stats-note">Guideline counts leave out the Medicines section, which has its own
      numbers on each person’s page. Tap a name for detail. Last active is the last time
      anything was saved on the tracker. Scenario score is the average of each scenario’s
      latest rated run.</p></section>
    ${extras.mentors}${teamScenariosHtml(scenarios)}
    <section class="stats-section"><h2 class="section-title">Over time</h2>${overTime}</section>
    ${extras.owner}</main>`;
}

/** The complexity and scene load table: runs, and average first and latest scores. */
function scenarioGroupsHtml(groups, isTeam) {
  const line = (labels) => (group) =>
    `<th scope="row">${escapeHtml(labels[group.key].name)}</th>` +
    numberCells([
      isTeam ? group.run : `${group.run} of ${group.total}`,
      percentText(group.averageFirst),
      percentText(group.averageLatest),
    ]);
  return tableHtml(
    'Scenario scores by complexity and scene load',
    ['Group', isTeam ? 'Scenario runs by people' : 'Scenarios run', 'First score', 'Latest score'],
    [...groups.complexity.map(line(SCENARIO_COMPLEXITY)), ...groups.load.map(line(SCENARIO_LOADS))],
  );
}

/** Guidelines ticked as struggled. `struggled` is [{ name, times, people }]. */
function struggledHtml(struggled, isTeam) {
  if (!struggled.length) return '<p class="subtitle">No guidelines ticked as struggled yet.</p>';
  const rows = struggled.map(
    (item) =>
      `<th scope="row">${escapeHtml(item.name)}</th>` +
      numberCells(isTeam ? [item.times, item.people] : [item.times]),
  );
  return tableHtml(
    'Guidelines most often struggled with in scenarios',
    isTeam ? ['Guideline', 'Times ticked', 'People'] : ['Guideline', 'Times ticked'],
    rows,
  );
}

/** Scenario tiles: how many were run and how scores moved from first to latest. */
function scenarioTilesHtml(totals, scenariosTotal) {
  return tilesHtml([
    [
      'Scenarios run',
      scenariosTotal ? `${totals.scenariosRun} of ${scenariosTotal}` : totals.scenariosRun,
    ],
    ['Runs recorded', totals.runs],
    ['Average first score', percentText(totals.averageFirst)],
    ['Average latest score', percentText(totals.averageLatest)],
    ['Scores up since first run', totals.improved],
    ['Scores down since first run', totals.declined],
  ]);
}

/** The six competencies (SC-R): how many runs rated each, and its average. */
function competenciesHtml(competencies) {
  if (!competencies.some((competency) => competency.rated)) {
    return '<p class="subtitle">No run rated on the competencies yet.</p>';
  }
  return tableHtml(
    'Competencies',
    ['Competency', 'Runs rated', 'Average'],
    competencies.map(
      (competency) =>
        `<th scope="row">${escapeHtml(competency.name)}</th>` +
        numberCells([competency.rated, percentText(competency.average)]),
    ),
  );
}

const SCENARIO_SCORE_NOTE = `A run’s score is its ratings (Not done 0, Talked through 1,
  Prompted 2, Independent 3) of the six competencies, or of the scenario’s outcomes for runs
  before 26 Nov 2026, as a percentage of the most possible, counting only those rated.
  Competencies are averaged over the last 3 runs of each scenario. First and latest are a scenario’s first and latest rated runs, so the gap between them
  is the trend. Scores compare best when the same mentor rates.`;

/** The Scenarios section of the team screen. */
function teamScenariosHtml({ totals, groups, struggled, competencies }) {
  return `<section class="stats-section"><h2 class="section-title">Scenarios</h2>
    ${scenarioTilesHtml(totals, 0)}
    ${competenciesHtml(competencies)}
    ${scenarioGroupsHtml(groups, true)}
    <h3 class="chart-title">Guidelines most often struggled with</h3>
    ${struggledHtml(struggled, true)}
    <p class="stats-note">${SCENARIO_SCORE_NOTE} Struggled guidelines are counted over each
      person’s last 3 runs of each scenario.</p></section>`;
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
 * own scores, then the ones not run yet (folded). Each name opens the scenario in the study app.
 * `scenarios` is { rows, notRun } from main.js.
 */
function personScenariosHtml({ rows, notRun, userId }) {
  const runLines = rows.map(
    (row) =>
      `<th scope="row">${scenarioLinkHtml(row, userId)}</th>` +
      numberCells([row.runs, percentText(row.latest), escapeHtml(dateText(row.lastAt))]),
  );
  const runTable = rows.length
    ? tableHtml('Scenarios they have run', ['Scenario', 'Runs', 'Latest', 'Last run'], runLines)
    : '<p class="subtitle">No scenarios run yet.</p>';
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

/**
 * The detail of the person screen's scenarios, inside "More detail": score tiles, competencies,
 * groups and the guidelines struggled with. `scenarios` is { totals, groups, rows, struggled,
 * competencies, total }; each row also has `struggledNames`.
 */
function personScenarioDetailHtml({ totals, groups, rows, struggled, competencies, total }) {
  const struggledLines = rows
    .filter((row) => row.struggledNames.length)
    .map(
      (row) =>
        `<th scope="row">${escapeHtml(row.title)}</th>` +
        `<td>${escapeHtml(row.struggledNames.join(', '))}</td>`,
    );
  const lastRunTable = struggledLines.length
    ? tableHtml('Struggled with in the latest run', ['Scenario', 'Guidelines'], struggledLines)
    : '';
  return `    ${scenarioTilesHtml(totals, total)}
    ${competenciesHtml(competencies)}
    ${scenarioGroupsHtml(groups, false)}
    <h3 class="chart-title">Guidelines struggled with</h3>
    ${struggledHtml(struggled, false)}
    ${lastRunTable}
    <p class="stats-note">${SCENARIO_SCORE_NOTE} Debrief notes stay on the tracker and are not
      shown here.</p>`;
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
      numberCells([
        `${row.last}%`,
        escapeHtml(dateText(row.lastAt)),
        `${row.best}%`,
        escapeHtml(dateText(row.bestAt)),
        row.attempts,
      ]),
  );
  const table = rows.length
    ? tableHtml(
        'Guideline quizzes completed',
        ['Guideline', 'Most recent', 'On', 'Highest', 'On', 'Plays counted'],
        rows,
      )
    : '';
  return `<p class="subtitle">${quizRows.length} of ${quizzesTotal} quizzes completed.</p>${table}
    <p class="stats-note">Plays are counted only from the day the manager view was switched on.
      Before that the app kept just the best and the most recent score of each quiz.</p>`;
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
export function personHtml(viewer, person, overTime) {
  const { overall, medicines, flashcards, general, scenarios } = person;
  const medicinesBody = `${tilesHtml([
    ['Medicines incomplete', medicines.incomplete],
    ['Medicines for review', medicines.review],
    ['Medicines complete', medicines.complete],
    ['Flashcards learnt', `${flashcards.learnt} of ${flashcards.total}`],
    ['Flashcards due today', flashcards.due],
  ])}
    <p class="stats-note">A flashcard counts as learnt while its next review is a day or more
      after its last answer (it was answered Hard, Good or Easy). ${flashcards.started}
      flashcards have been started.</p>`;
  const generalBody = tilesHtml([
    ['Marked complete, last 7 days', general.completionsLast7Days],
    ['Marked complete, last 30 days', general.completionsLast30Days],
    ['Average highest quiz score', percentText(general.averageBestScore)],
    ['Quiz plays counted', general.quizPlaysRecorded],
  ]);
  return `${coverHtml(`Signed in as ${viewer.name}`, SIGNED_IN_BUTTONS)}
    <main class="page-padding">${warningHtml(viewer.message)}
    <a class="back-link" href="#">‹ Team</a>
    <h2 class="person-name">${escapeHtml(person.label)}</h2>
    <section class="stats-section"><h2 class="section-title">Progress</h2>
      ${tilesHtml([
        ['Guidelines complete', `${overall.complete} of ${overall.total}`],
        ['Guidelines for review', overall.review],
        ['Guideline quizzes done', `${person.quizRows.length} of ${person.quizzesTotal}`],
        ['Average quiz score', percentText(general.averageLatestScore)],
        ['Flashcards learnt', `${flashcards.learnt} of ${flashcards.total}`],
        ['Scenarios run', `${scenarios.totals.scenariosRun} of ${scenarios.total}`],
        ['Average scenario score', percentText(scenarios.totals.averageLatest)],
        ['Last active', dateText(general.lastActive)],
      ])}
      <p class="stats-note">Guideline counts leave out the Medicines section. Average scores are
        of the most recent quiz or scenario run.</p></section>
    <div class="accordions">
    ${accordionHtml('fold-scenarios', 'Scenarios', personScenariosHtml(scenarios))}
    ${accordionHtml('fold-guidelines', 'Guidelines', guidelinesHtml(overall, person.sections))}
    ${accordionHtml('fold-quizzes', 'Guideline quizzes', quizzesHtml(person.quizRows, person.quizzesTotal))}
    ${accordionHtml('fold-medicines', 'Medicines', medicinesBody)}
    ${accordionHtml('fold-scenario-scores', 'Scenario scores', personScenarioDetailHtml(scenarios))}
    ${accordionHtml('fold-general', 'General', generalBody)}
    ${accordionHtml('fold-over-time', 'Over time', overTime)}
    </div></main>`;
}
