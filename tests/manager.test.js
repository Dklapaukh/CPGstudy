/*
 * Tests for the manager page: the sums (src/manager/stats.js), the chart markup, and the whole
 * page in a simulated browser (jsdom) with a fake Supabase.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import {
  historyFor,
  statusCounts,
  sectionCounts,
  attemptCounts,
  quizRows,
  flashcardTotals,
  teamRow,
  generalStats,
  weekStart,
  weeklySeries,
  earliestTime,
  dateInputValue,
  parseDateInput,
  MAX_CHART_WEEKS,
  withScenarioRuns,
  scenarioRows,
  scenarioGroups,
  scenarioTotals,
  struggledGuidelines,
  competencyAverages,
} from '../src/manager/stats.js';
import { chartSvg, CHART_KIND } from '../src/manager/chart.js';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { SUPABASE_SESSION_KEY } from '../src/constants.js';

const DAY = 24 * 3600e3;
// Local times, so the tests pass in any time zone. 16 Nov 2026 is a Monday.
const monday = new Date(2026, 10, 16).getTime();
const at = (day, hour = 12) => new Date(2026, 10, day, hour).getTime();

const guidelineList = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
const quizzed = [
  { id: 'a', number: '2.1', title: 'Asthma' },
  { id: 'b', number: '2.2', title: 'COPD' },
];
const sam = {
  label: 'Sam',
  lastActive: at(18),
  statuses: { a: 'c', b: 'v', gone: 'c' },
  marked: {},
  quizzes: {
    a: { best: 90, at: at(3), last: 70, lastAt: at(17) },
    gone: { best: 100, at: at(3), last: 100, lastAt: at(3) },
  },
  flashcards: {
    m1: [
      [10, 3],
      [5, 0],
    ],
    m2: [[20, 6]],
  },
};
const history = [
  [0, 'a', 'v', at(2), 1],
  [0, 'a', 'c', at(10), 0],
  [0, 'quiz-order-a', 90, at(3), 1],
  [0, 'quiz-order-a', 50, at(10), 0],
  [0, 'quiz-order-a', 70, at(17), 0],
  [1, 'b', 'c', at(17), 0],
  [1, 'quiz-order-b', 100, at(17), 0],
];

test('status counts: anything not marked is incomplete; sections are counted one by one', () => {
  assert.deepEqual(statusCounts(guidelineList, sam.statuses), {
    incomplete: 1,
    review: 1,
    complete: 1,
    total: 3,
  });
  const sections = [
    { name: 'One', items: [{ id: 'a' }] },
    { name: 'Two', items: [{ id: 'b' }, { id: 'c' }] },
  ];
  assert.deepEqual(
    sectionCounts(sections, sam.statuses).map((s) => [s.name, s.complete, s.total]),
    [
      ['One', 1, 1],
      ['Two', 0, 2],
    ],
  );
});

test('quizzes: attempts leave out back-filled rows; rows follow guideline order', () => {
  const mine = historyFor(history, 0);
  assert.equal(mine.length, 5);
  assert.equal(historyFor(history, null).length, history.length);
  assert.deepEqual(attemptCounts(mine), { a: 2 });
  assert.deepEqual(quizRows(quizzed, sam.quizzes, mine), [
    {
      id: 'a',
      number: '2.1',
      title: 'Asthma',
      last: 70,
      lastAt: at(17),
      best: 90,
      bestAt: at(3),
      attempts: 2,
    },
  ]);
});

test('flashcards: learnt has an interval of a day or more; due is today or earlier', () => {
  assert.deepEqual(flashcardTotals(sam.flashcards, 415, 10), {
    started: 3,
    learnt: 2,
    due: 2,
    total: 415,
  });
  assert.deepEqual(flashcardTotals({}, 415, 10), { started: 0, learnt: 0, due: 0, total: 415 });
});

test('team row and general numbers', () => {
  assert.deepEqual(teamRow(sam, { studyGuidelines: guidelineList, quizzed }), {
    label: 'Sam',
    incomplete: 1,
    review: 1,
    complete: 1,
    total: 3,
    quizzesDone: 1,
    quizzesTotal: 2,
    scenariosRun: 0,
    scenarioLatest: null,
    lastActive: at(18),
  });
  const general = generalStats(sam, historyFor(history, 0), at(16));
  assert.equal(general.completionsLast7Days, 1);
  assert.equal(general.completionsLast30Days, 1);
  assert.equal(general.quizPlaysRecorded, 2);
  assert.equal(general.averageLatestScore, 85);
  assert.equal(generalStats({ ...sam, quizzes: {} }, [], at(16)).averageBestScore, null);
});

const scenarioList = [
  { id: 'ankle', title: 'Ankle', complexity: 1, load: 'single' },
  { id: 'crash', title: 'Crash', complexity: 3, load: 'several' },
  { id: 'chest', title: 'Chest', complexity: 2, load: 'single' },
];
// Ankle: 5 runs in all, the first two logged before History had runs (only the last 3 kept).
const runner = {
  scenarios: {
    ankle: {
      count: 5,
      runs: [
        { at: at(20), ratings: [3, 3, 3], struggled: [] },
        { at: at(12), ratings: [], struggled: ['g1'] },
        { at: at(4), ratings: [1, 1, null], struggled: ['g1', 'g2'] },
      ],
    },
    crash: { count: 1, runs: [{ at: at(18), ratings: [2, 0, 1], struggled: ['g1'] }] },
    gone: { count: 1, runs: [{ at: at(5), ratings: [3], struggled: ['g9'] }] },
  },
};
const runHistory = [[0, 'scenario-run-ankle', 100, at(20), 0]];

test('scenarios: saved runs fill History gaps; rows show first, latest and change', () => {
  const merged = withScenarioRuns(runHistory, [runner]);
  assert.equal(merged.length, 5, 'the logged run is not added twice');
  assert.deepEqual(
    merged.filter((row) => row[1] === 'scenario-run-ankle').map((row) => row[2]),
    [100, null, 33],
  );
  const rows = scenarioRows(scenarioList, runner, merged);
  assert.deepEqual(
    rows.map((row) => [row.id, row.runs, row.first, row.latest, row.best, row.change]),
    [
      ['ankle', 5, 33, 100, 100, 67],
      ['crash', 1, 33, 33, 33, null],
    ],
  );
  assert.deepEqual(rows[1].struggled, ['g1']);
  assert.deepEqual(scenarioTotals(rows), {
    scenariosRun: 2,
    runs: 6,
    averageFirst: 33,
    averageLatest: 67,
    improved: 1,
    declined: 0,
  });
  const groups = scenarioGroups(scenarioList, rows);
  assert.deepEqual(
    groups.complexity.map((g) => [g.key, g.total, g.run, g.averageFirst, g.averageLatest]),
    [
      ['1', 1, 1, 33, 100],
      ['2', 1, 0, null, null],
      ['3', 1, 1, 33, 33],
    ],
  );
  assert.deepEqual(
    groups.load.map((g) => [g.key, g.run]),
    [
      ['single', 1],
      ['several', 1],
    ],
  );
  assert.deepEqual(scenarioRows(scenarioList, { scenarios: undefined }, []), []);
  const [week] = weeklySeries(merged, monday, at(22, 23));
  assert.deepEqual([week.scenarioCount, week.scenarioAverage], [2, 67]);
});

test('scenarios: competencies are averaged over runs rated on them; outcome runs are left out', () => {
  const run = (rated, ratings) => ({ at: 1, rated, ratings, struggled: [] });
  const tracker = {
    scenarios: {
      a: { count: 2, runs: [run('competencies', [3, 1, null]), run('outcomes', [0, 0, 0])] },
      b: { count: 1, runs: [run('competencies', [3, 2])] },
    },
  };
  const [assessment, problem, differentials, ...rest] = competencyAverages([tracker, {}]);
  assert.deepEqual(assessment, {
    key: 'assessment',
    name: 'Structured assessment',
    rated: 2,
    average: 100,
  });
  assert.deepEqual([problem.rated, problem.average], [2, 50]);
  assert.deepEqual([differentials.rated, differentials.average], [0, null]);
  assert.equal(rest.length, 3);
});

test('scenarios: struggled guidelines are counted over saved runs, most often first', () => {
  const other = {
    scenarios: { crash: { count: 1, runs: [{ at: 1, ratings: [], struggled: ['g2'] }] } },
  };
  assert.deepEqual(struggledGuidelines([runner, other], 2), [
    { id: 'g1', times: 3, people: 1 },
    { id: 'g2', times: 2, people: 2 },
  ]);
});

test('weeks start on Monday, empty weeks are kept, and rows outside the range are left out', () => {
  assert.equal(weekStart(at(22, 23)), monday);
  assert.equal(weekStart(monday), monday);
  assert.equal(weekStart(monday - 1), monday - 7 * DAY);
  const weeks = weeklySeries(history, at(3, 0), at(22, 23));
  assert.deepEqual(
    weeks.map((week) => [new Date(week.weekStart).getDate(), week.completions, week.quizAverage]),
    [
      [2, 0, 90],
      [9, 1, 50],
      [16, 1, 85],
    ],
  );
  assert.equal(weeks[2].quizCount, 2);
  assert.equal(weeklySeries(historyFor(history, 1), at(3, 0), at(22, 23))[0].quizAverage, null);
  assert.equal(weeklySeries([], 0, Date.now()).length, MAX_CHART_WEEKS);
  assert.deepEqual(weeklySeries(history, at(20), at(10)), []);
});

test('date boxes: text to local time and back; bad text is null', () => {
  assert.equal(dateInputValue(at(5)), '2026-11-05');
  assert.equal(parseDateInput('2026-11-05'), new Date(2026, 10, 5).getTime());
  assert.equal(parseDateInput('2026-11-05', true), new Date(2026, 10, 6).getTime() - 1);
  assert.equal(parseDateInput('5 Nov'), null);
  assert.equal(earliestTime(history, 7), at(2));
  assert.equal(earliestTime([], 7), 7);
});

test('chart: one mark per week with a value, escaped text, and gaps left open in a line', () => {
  const points = [
    { label: '2 Nov', value: 80, tip: 'Week of 2 Nov: <b>80%</b>' },
    { label: '9 Nov', value: null, tip: 'no quiz' },
    { label: '16 Nov', value: 60, tip: 'x' },
    { label: '23 Nov', value: 40, tip: 'y' },
  ];
  const line = chartSvg({ points, kind: CHART_KIND.LINE, title: 'A & B', unit: '%', max: 100 });
  assert.equal(line.match(/chart__dot/g).length, 3);
  assert.equal(line.match(/chart__line/g).length, 1);
  assert.ok(line.includes('aria-label="A &amp; B"') && line.includes('&lt;b&gt;80%'));
  assert.ok(line.includes('>100%</text>'));
  const bars = chartSvg({
    points: [
      { label: 'a', value: 0, tip: '' },
      { label: 'b', value: 5, tip: '' },
    ],
    kind: CHART_KIND.BARS,
    title: 't',
  });
  assert.equal(bars.match(/chart__bar/g).length, 1);
  assert.ok(bars.includes('>8</text>')); // the axis tops out at a round number above 5
  assert.equal(/NaN|undefined/.test(bars + line), false);
  assert.equal(/NaN/.test(chartSvg({ points: [], kind: CHART_KIND.BARS, title: 't' })), false);
});

/* ---------- The whole page ---------- */

const now = Date.now();
const MANAGER = { email: 'rua@example.test', password: 'right-password', userId: 'user-rua' };
const SAM_ID = 'user-sam';
const ALEX_ID = 'user-alex';
const requests = [];
let signalWorks = true;
let signInEnded = false; // when true, the database refuses every token and renewal
const entry = (userId, id, n, status = 'i') => ({ user_id: userId, id, s: status, n, t: now });
const tokens = {
  access_token: fakeToken({ sub: MANAGER.userId, exp: 4000000000 }),
  refresh_token: 'r1',
  expires_in: 3600,
};

// What the database holds for Sam (statuses, one medicine's cards, two scenario runs) and Alex.
const entryRows = [
  entry(SAM_ID, 'cpg-2-1', '', 'c'),
  entry(SAM_ID, 'cpg-2-2', '', 'v'),
  entry(SAM_ID, 'quiz-m1', JSON.stringify({ a: [10, 3, 0, 0, 0, 0], b: [5, 0, 0, 0, 0, 0] })),
  entry(SAM_ID, 'quiz-m2', JSON.stringify({ a: [20, 6, 0, 0, 0, 0] })),
  entry(
    SAM_ID,
    'scenario-run-netball-ankle',
    JSON.stringify({
      count: 2,
      runs: [
        { at: now - DAY, ratings: [3, 3, 3], struggled: ['cpg-2-1'] },
        { at: now - DAY - 1000, ratings: [1, 1, 1], struggled: [] },
      ],
    }),
  ),
];
const historyRows = [
  { user_id: SAM_ID, entry_id: 'cpg-2-1', value: 'c', at: now - DAY, source: '' },
  { user_id: SAM_ID, entry_id: 'quiz-order-cpg-2-1', value: '75', at: now - DAY, source: '' },
  {
    user_id: SAM_ID,
    entry_id: 'scenario-run-netball-ankle',
    value: '100',
    at: now - DAY,
    source: '',
  },
];
const tables = {
  'rest/v1/roles': [{ role: 'manager' }],
  'rest/v1/profiles': [
    { id: MANAGER.userId, name: 'Rua' },
    { id: SAM_ID, name: 'Sam <2026>' },
    { id: ALEX_ID, name: 'Alex' },
    { id: 'user-kim', name: 'Kim' }, // Rua's mentee, not in the team: not shown (MV-N)
  ],
  'rest/v1/rpc/viewer_entries': [...entryRows, entry('user-kim', 'cpg-2-1', '', 'c')],
  'rest/v1/history': historyRows,
  'rest/v1/team_members': [{ member_id: SAM_ID }, { member_id: ALEX_ID }],
  'rest/v1/rpc/shifts_to_confirm': [
    {
      person: SAM_ID,
      name: 'Sam <2026>',
      email: null,
      shift: 'green',
      status: 'waiting',
      confirmed_by: '',
    },
    {
      person: ALEX_ID,
      name: 'Alex',
      email: null,
      shift: 'brown',
      status: 'confirmed',
      confirmed_by: 'Kim <b>',
    },
  ],
};

/** The fake Supabase: sign-in for the manager, and the tables the page reads. */
function fakeSupabase(path, options) {
  if (!signalWorks) throw new Error('offline');
  const body = options.body ? JSON.parse(options.body) : null;
  requests.push({ path, headers: options.headers, body });
  if (path.startsWith('auth/v1/token?grant_type=password')) {
    return body.password === MANAGER.password
      ? reply(200, tokens)
      : reply(400, { error_code: 'invalid_credentials' });
  }
  if (path.startsWith('auth/v1/token?grant_type=refresh_token')) return reply(400, { error: 'x' });
  if (path === 'auth/v1/logout') return reply(204, null);
  if (signInEnded) return reply(401, null);
  if (path === 'rest/v1/rpc/confirm_shift') return reply(200, body.is_right); // 'no' finds none here
  const table = Object.keys(tables).find((name) => path.startsWith(`${name}?`));
  return table ? reply(200, tables[table]) : reply(200, []);
}

let dom;
let doc;
let $;
let click;
let submit;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

before(() => {
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/manager.html',
    page: 'manager.html',
    answer: fakeSupabase,
  }));
  doc = dom.window.document;
});

/** Types an email and password into the sign-in form and sends them. */
async function signIn(password) {
  $('#staff-email').value = MANAGER.email;
  $('#staff-password').value = password;
  submit($('#staff-sign-in-form'));
  await sleep(30);
}

test('page: a wrong password shows the message; the right one shows the team table', async () => {
  await import('../src/manager/main.js');
  await sleep(20);
  await signIn('nope');
  assert.match($('.warning-message').textContent, /don’t match an account/);
  await signIn(MANAGER.password);
  const read = requests.find((request) => request.path.startsWith('rest/v1/rpc/viewer_entries'));
  assert.equal(read.headers.Authorization, `Bearer ${tokens.access_token}`, 'asked as the manager');
  // Home (MV-S): a card per section; a manager has no Reset a password.
  assert.deepEqual(
    [...doc.querySelectorAll('.home-card')].map((card) => card.getAttribute('href')),
    ['#team', '#overall', '#mentors', '#shifts'],
  );
  assert.match($('.home-card[href="#team"]').textContent, /2 people/);
  dom.window.location.hash = '#mentors';
  await sleep(20);
  assert.ok($('[aria-label="Mentors"] #assign-mentor'), 'the manager can still link mentors');
  dom.window.location.hash = '#overall';
  await sleep(20);
  assert.equal(doc.querySelectorAll('svg.chart').length, 3);
  dom.window.location.hash = '#team';
  await sleep(20);
  assert.ok($('.back-link[href="#"]'), '‹ Home');
  const rows = [...doc.querySelectorAll('.stats-table tbody tr')];
  assert.deepEqual(
    rows.slice(0, 2).map((row) => row.querySelector('th').textContent),
    ['Alex', 'Sam <2026>'],
  );
  assert.equal($('main').textContent.includes('Kim'), false, 'a mentee outside the team');
  // On a phone each row is a card, its numbers labelled from these (MV-Q).
  const labels = [...rows[0].querySelectorAll('td')].map((cell) => cell.dataset.label);
  assert.deepEqual(labels.slice(0, 3), ['Incomplete', 'Review', 'Complete']);
  assert.equal(doc.querySelector('.person-link[href="#person-0"]').textContent, 'Sam <2026>');
  assert.match(rows[1].textContent, /1\s*1\s*\d+ of \d+/);
  assert.match(rows[1].textContent, /1\s*100%/, 'scenarios run and latest score');
  const teamTitles = [...doc.querySelectorAll('.section-title')].map((t) => t.textContent);
  assert.equal(teamTitles.includes('Scenarios'), false, 'scenarios are on person pages only');
});

test('page: a person page has every part, and the date range redraws the charts', async () => {
  dom.window.location.hash = '#person-0';
  await sleep(20);
  assert.equal($('.person-name').textContent, 'Sam <2026>');
  const titles = [...doc.querySelectorAll('.section-title')].map((title) => title.textContent);
  assert.deepEqual(titles, [
    'Progress',
    'Set their study',
    'Verbal scenarios',
    'Guidelines',
    'Guideline quizzes',
    'Medicines',
    'Verbal scenario scores',
    'General',
    'Over time',
  ]);
  // Headline numbers and their scenarios first; the rest folded under "More detail" (MV-K).
  assert.match($('main').textContent, /Verbal scenarios run\s*1 of \d+/);
  // Every section after Progress is a closed accordion (MV-L).
  const folds = [...doc.querySelectorAll('details.accordion')];
  assert.equal(folds.length, 7);
  assert.ok(folds.every((fold) => !fold.open));
  assert.ok($('#fold-over-time .chart'), 'the charts are in the Over time accordion');
  $('#fold-over-time').open = true;
  assert.match($('main').textContent, /Flashcards learnt\s*2 of \d+/);
  assert.equal(doc.querySelectorAll('.chart__bar').length, 1);
  assert.equal(doc.querySelectorAll('.chart__dot').length, 2, 'a quiz dot and a scenario dot');
  assert.match($('main').textContent, /Netball ankle\s*2\s*100%/);
  assert.equal($('main').textContent.includes('secret'), false);
  // A mentor opens a scenario they ran, or one they have not, in the study app.
  const scenarioLink = [...doc.querySelectorAll('main a')].find(
    (a) => a.textContent === 'Netball ankle',
  );
  assert.match(scenarioLink.getAttribute('href'), /^\.\/#scenario-netball-ankle\/for\/./);
  assert.ok(doc.querySelectorAll('.scenario-not-run a').length > 0, 'scenarios not run yet');
  assert.equal(doc.querySelector('main a[href="./#scenarios"]'), null, 'no link to my own list');
  assert.ok(doc.querySelector('.top-bar a[href="./"]'), 'Study app link in the header');
  $('#range-to').value = dateInputValue(now - 30 * DAY);
  $('#range-to').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.equal(doc.querySelectorAll('.chart__bar').length, 0);
  assert.equal($('#fold-over-time').open, true, 'a redraw keeps an open accordion open');
  click($('[data-action="range-all"]'));
  assert.equal(doc.querySelectorAll('.chart__bar').length, 1);
});

test('page: a manager adds to Learn next and recommends a scenario (MV-S)', async () => {
  dom.window.location.hash = '#person-0';
  await sleep(20);
  assert.ok(!$('[data-action="delete-open"]'), 'only the owner deletes accounts');
  const firstLabel = $('#learn-guidelines option').value;
  $('#learn-search').value = firstLabel;
  click($('[data-action="add-to-learn"]'));
  await sleep(30);
  const added = requests.findLast((request) => request.path.startsWith('rest/v1/rpc/add_to_learn'));
  assert.deepEqual(added.body, { person: SAM_ID, guideline_ids: ['cpg-1-1'] });
  $('#learn-search').value = 'not a guideline';
  click($('[data-action="add-to-learn"]'));
  await sleep(20);
  assert.match($('.study-card .warning-message').textContent, /Choose a guideline/);
  const scenarioId = $('#recommend-scenario option:nth-child(2)').value;
  $('#recommend-scenario').value = scenarioId;
  click($('[data-action="recommend"]'));
  await sleep(30);
  const sent = requests.findLast((request) =>
    request.path.startsWith('rest/v1/rpc/recommend_scenario'),
  );
  assert.deepEqual(sent.body, { person: SAM_ID, scenario: scenarioId, keep: true });
});

test('page: a manager confirms a shift colour, or says it is not right (SK-CL)', async () => {
  dom.window.location.hash = '';
  await sleep(20);
  const card = [...doc.querySelectorAll('.home-card')].find((link) =>
    link.textContent.includes('Shift colours'),
  );
  assert.match(card.textContent, /1 to confirm/);
  dom.window.location.hash = card.getAttribute('href');
  await sleep(20);
  const rows = [...doc.querySelectorAll('.shift-colour')];
  assert.match(rows[0].textContent, /Sam <2026>\s*Green/, 'the name as typed, never as markup');
  assert.match(
    rows[1].textContent,
    /Alex\s*Brown.*Confirmed by Kim <b>/s,
    'who confirmed them (SK-CN)',
  );
  assert.equal(rows[1].querySelectorAll('button').length, 1, 'only to take it back');
  const answered = () =>
    requests.findLast((request) => request.path.startsWith('rest/v1/rpc/confirm_shift')).body;
  click(rows[0].querySelector('[data-right="true"]'));
  await sleep(40);
  assert.deepEqual(answered(), { person: SAM_ID, colour: 'green', is_right: true });
  click(doc.querySelector('.shift-colour [data-right="false"]'));
  await sleep(40);
  assert.equal(answered().is_right, false);
  assert.match($('.warning-message').textContent, /changed since/, 'the answer that finds none');
  dom.window.location.hash = '#person-0';
  await sleep(20);
});

test('page: a failed refresh keeps the numbers; sign out clears them and the sign-in', async () => {
  signalWorks = false;
  click($('[data-action="refresh"]'));
  await sleep(20);
  assert.match($('.warning-message').textContent, /Couldn’t reach the server/);
  assert.ok($('.person-name'));
  assert.ok(localStorage.getItem(SUPABASE_SESSION_KEY), 'still signed in');
  click($('[data-action="sign-out"]'));
  assert.ok($('#staff-sign-in-form'));
  assert.equal(localStorage.getItem(SUPABASE_SESSION_KEY), null);
  assert.equal(doc.body.textContent.includes('Sam'), false);
});

test('page: a sign-in the database no longer accepts signs out and says to sign in again', async () => {
  signalWorks = true;
  await signIn(MANAGER.password);
  assert.ok($('.stats-table') || $('.person-name'), 'signed in again');
  signInEnded = true;
  click($('[data-action="refresh"]'));
  await sleep(30);
  assert.match($('.warning-message').textContent, /sign in again/i);
  assert.ok($('#staff-sign-in-form'));
});
