// Tests for the mentoring space (feature 31, docs/mentoring.md): the items' checks and order
// (src/mentoring/items.js), the Overview cards (src/mentoring/overview.js), and the page
// (#mentoring in the app, src/mentoring/screen.js) against a fake Supabase that keeps the pair's items.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import {
  KIND,
  itemBody,
  withCheckin,
  withAnswer,
  guidelineLabel,
  timelineEvents,
  debriefHeadings,
  itemsOfKind,
  openCount,
  authorName,
  isWebAddress,
  readableDate,
  todayDate,
  DEBRIEF_TEMPLATE,
  STANDARD_DEBRIEF_QUESTIONS,
  DEBRIEF_QUESTIONS_EDIT_ID,
  debriefQuestionsEdit,
  cleanDebriefQuestionsEdit,
  defaultDebriefQuestions,
  FORM_PROBLEMS,
  MAX_TEXT_LENGTH,
  structureSteps,
} from '../src/mentoring/items.js';
import {
  progressCards,
  scenarioLists,
  scenarioLevel,
  scenariosRunText,
} from '../src/mentoring/overview.js';
import {
  newSections,
  pairRecord,
  withSectionSeen,
  SECTION_OF_KIND,
} from '../src/mentoring/seen.js';
import { readFileSync } from 'node:fs';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { SUPABASE_SESSION_KEY, STORAGE_KEY } from '../src/constants.js';
import { guidelines } from '../src/guidelines.js';

/* ---------- What's new (MS-AC) ---------- */

test('a section is new when the other person changed it since it was opened (MS-AC)', () => {
  const row = (kind, by, at) => ({ kind, updated_by: by, updated_at: at });
  const old = [row('discuss', 'them', '2026-12-10T01:00:00+00:00')];
  const first = pairRecord(undefined, old);
  assert.equal(first.since, '2026-12-10T01:00:00+00:00', 'a first visit starts from now');
  assert.equal(newSections(old, 'me', first).size, 0, 'nothing old is new');
  const items = [
    ...old,
    row('goal', 'them', '2026-12-11T01:00:00+00:00'),
    row('debrief_headings', 'them', '2026-12-11T02:00:00+00:00'),
    row('resource', 'me', '2026-12-11T03:00:00+00:00'),
    row('mentor_note', 'them', '2026-12-11T03:00:00+00:00'),
  ];
  assert.deepEqual([...newSections(items, 'me', first)].sort(), ['debriefs', 'goals']);
  const opened = withSectionSeen(first, items, 'goals');
  assert.deepEqual([...newSections(items, 'me', opened)], ['debriefs']);
  assert.equal(withSectionSeen(opened, items, 'overview'), opened, 'the Overview changes nothing');
  assert.equal(pairRecord(opened, []), opened, 'a kept record is used as it is');
  assert.ok(!('mentor_note' in SECTION_OF_KIND), 'My notes are never new');
  const debrief = { ...row('debrief', 'them', '2026-12-11T05:00:00+00:00'), done: true };
  const isNew = (writer) => newSections([{ ...debrief, created_by: writer }], 'me', opened).size;
  assert.equal(isNew('me'), 0, 'your own debrief, confirmed by them, is not (MS-AL)');
  assert.equal(isNew('them'), 1);
});

/* ---------- Items ---------- */

test('each kind of item keeps its own fields, trimmed, and says what is missing', () => {
  assert.deepEqual(itemBody(KIND.DISCUSS, { text: '  airway  ' }), { body: { text: 'airway' } });
  assert.equal(itemBody(KIND.DISCUSS, { text: ' ' }).problem, FORM_PROBLEMS.TEXT_NEEDED);
  assert.equal(
    itemBody(KIND.MENTOR_NOTE, { text: 'x'.repeat(MAX_TEXT_LENGTH + 1) }).problem,
    FORM_PROBLEMS.TOO_LONG,
  );
  assert.equal(itemBody(KIND.SESSION, { date: 'soon', text: 'x' }).problem, FORM_PROBLEMS.DATE);
  assert.deepEqual(itemBody(KIND.SESSION, { date: '2026-12-11', text: 'ride-along' }).body, {
    date: '2026-12-11',
    text: 'ride-along',
  });
  assert.equal(itemBody(KIND.GOAL, { title: '' }).problem, FORM_PROBLEMS.TITLE_NEEDED);
  assert.deepEqual(itemBody(KIND.GOAL, { title: 'RSI', due: '' }).body, {
    type: 'broad',
    title: 'RSI',
    detail: '',
    due: '',
    checkins: [],
  });
  const smart = { type: 'smart', title: 'RSI', specific: 'Lead one', detail: 'dropped' };
  assert.equal(itemBody(KIND.GOAL, smart).problem, FORM_PROBLEMS.DATE_NEEDED);
  const smartBody = itemBody(KIND.GOAL, { ...smart, due: '2027-02-01' }).body;
  assert.equal(smartBody.specific, 'Lead one');
  assert.equal(smartBody.detail, undefined, 'a SMART goal keeps its parts, not the broad text');
  const steps = [
    { text: ' Airway ', sub: true },
    { text: 'Look', sub: true },
    { text: '', sub: false },
    { text: 'Breathing', sub: false },
  ];
  assert.deepEqual(itemBody(KIND.STRUCTURE, { title: 'Primary survey', steps }).body, {
    title: 'Primary survey',
    steps: [
      { text: 'Airway', sub: false },
      { text: 'Look', sub: true },
      { text: 'Breathing', sub: false },
    ],
  });
  assert.equal(itemBody(KIND.STRUCTURE, { title: 'X', steps: [] }).problem, FORM_PROBLEMS.NO_STEPS);
  assert.equal(
    itemBody(KIND.RESOURCE, { title: 'x', url: 'javascript:alert(1)' }).problem,
    FORM_PROBLEMS.ADDRESS,
  );
  assert.equal(itemBody('nonsense', {}).problem, FORM_PROBLEMS.TEXT_NEEDED);
});

test('editors’ default debrief questions replace the standard ones; a bad edit does nothing (MS-AO)', () => {
  const kind = DEBRIEF_QUESTIONS_EDIT_ID;
  const { edit } = debriefQuestionsEdit([' Plan ', '', 'Do', 'Do']);
  assert.deepEqual(edit, { kind, headings: ['Plan', 'Do'] });
  assert.deepEqual(defaultDebriefQuestions(edit), ['Plan', 'Do']);
  assert.equal(debriefQuestionsEdit([...STANDARD_DEBRIEF_QUESTIONS]).edit, null, 'no change');
  assert.equal(debriefQuestionsEdit([' ']).problem, FORM_PROBLEMS.NO_HEADINGS);
  assert.equal(debriefQuestionsEdit(['x'.repeat(121)]).problem, FORM_PROBLEMS.TITLE_TOO_LONG);
  const bad = [undefined, null, {}, { kind, headings: 'Plan' }, { kind, headings: [1, null] }];
  bad.forEach((wrong) => {
    assert.equal(cleanDebriefQuestionsEdit(wrong), null);
    assert.deepEqual(defaultDebriefQuestions(wrong), STANDARD_DEBRIEF_QUESTIONS);
  });
});

test('debrief headings are the pair’s or the template', () => {
  assert.deepEqual(debriefHeadings([]), DEBRIEF_TEMPLATE);
  const own = { kind: KIND.DEBRIEF_HEADINGS, body: { headings: ['Plan', 'Do'] } };
  assert.deepEqual(debriefHeadings([own]), ['Plan', 'Do']);
  assert.deepEqual(itemBody(KIND.DEBRIEF_HEADINGS, { headings: [' A ', '', 'B'] }).body, {
    headings: ['A', 'B'],
  });
  assert.equal(
    itemBody(KIND.DEBRIEF_HEADINGS, { headings: [''] }).problem,
    FORM_PROBLEMS.NO_HEADINGS,
  );
});

test('a to-discuss answer is kept; a guideline reads as its number and title', () => {
  assert.deepEqual(withAnswer({ text: 'Sepsis fluids' }, ' 30 mL/kg ').body, {
    text: 'Sepsis fluids',
    answer: '30 mL/kg',
  });
  assert.equal(withAnswer({ text: 'x' }, ' ').problem, FORM_PROBLEMS.TEXT_NEEDED);
  assert.equal(
    guidelineLabel({ id: 'cpg-12-3', number: '12.3', title: 'Anaphylaxis' }),
    '12.3 Anaphylaxis',
  );
});

test('the timeline has its own entries, debriefs and goals achieved, newest first', () => {
  const items = [
    { kind: KIND.SESSION, body: { date: '2026-12-01', text: 'Ride-along' } },
    { kind: KIND.DEBRIEF, body: { date: '2026-12-05' } },
    { kind: KIND.GOAL, done: true, updated_at: '2026-12-08T01:00:00Z', body: { title: 'RSI' } },
    { kind: KIND.GOAL, done: false, body: { title: 'open' } },
  ];
  assert.deepEqual(
    timelineEvents(items).map((event) => event.text),
    ['Goal achieved: RSI', 'Debriefed a job', 'Ride-along'],
  );
});

test('a check-in is added to the end of a goal', () => {
  const goal = { title: 'RSI', checkins: [{ date: '2026-12-01', text: 'started' }] };
  const { body } = withCheckin(goal, ' halfway ', '2026-12-11');
  assert.deepEqual(body.checkins.at(-1), { date: '2026-12-11', text: 'halfway' });
  assert.equal(body.title, 'RSI');
  assert.equal(withCheckin(goal, '', '2026-12-11').problem, FORM_PROBLEMS.TEXT_NEEDED);
});

test('lists are ordered for their section: open first, then by date', () => {
  const item = (id, kind, body, done = false, created = id) => ({
    id,
    kind,
    body,
    done,
    created_at: `2026-12-0${created}`,
  });
  const items = [
    item('1', KIND.GOAL, { title: 'late', due: '2027-03-01' }),
    item('2', KIND.GOAL, { title: 'no date', due: '' }),
    item('3', KIND.GOAL, { title: 'soon', due: '2027-01-01' }),
    item('4', KIND.GOAL, { title: 'done', due: '2026-01-01' }, true),
    item('5', KIND.SESSION, { date: '2026-12-01' }),
    item('6', KIND.SESSION, { date: '2026-12-09' }),
    item('7', KIND.DISCUSS, { text: 'old' }),
    item('8', KIND.DISCUSS, { text: 'new' }),
  ];
  const titles = itemsOfKind(items, KIND.GOAL).map((goal) => goal.body.title);
  assert.deepEqual(titles, ['soon', 'late', 'no date', 'done']);
  assert.deepEqual(
    itemsOfKind(items, KIND.SESSION).map((one) => one.id),
    ['6', '5'],
  );
  assert.deepEqual(
    itemsOfKind(items, KIND.DISCUSS).map((one) => one.id),
    ['8', '7'],
  );
  assert.equal(openCount(items, KIND.GOAL), 3);
});

test('names, addresses and dates read as people expect', () => {
  const other = { id: 'b', name: 'Ben' };
  assert.equal(authorName({ created_by: 'a' }, 'a', other), 'You');
  assert.equal(authorName({ created_by: 'b' }, 'a', other), 'Ben');
  assert.equal(authorName({ created_by: null }, 'a', other), '');
  assert.ok(isWebAddress('https://www.stjohn.org.nz/'));
  assert.equal(isWebAddress('data:text/html,hi'), false);
  assert.equal(readableDate('2026-12-11'), '11 Dec 2026');
  assert.equal(readableDate('nonsense'), '');
  assert.equal(todayDate(new Date(2026, 0, 5)), '2026-01-05');
});

/* ---------- Overview ---------- */

test('the Overview has guidelines and medicines complete; Scenarios lists run and not run', () => {
  const content = {
    studyGuidelines: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }],
    medicines: [{ id: 'm1' }, { id: 'm2' }],
    scenarios: [
      { id: 's1', title: 'Netball ankle' },
      { id: 's2', title: 'Chest pain' },
    ],
  };
  const tracker = {
    statuses: { a: 'c', b: 'v', m1: 'c' },
    scenarios: { s1: { count: 2, runs: [{ at: 5, ratings: [], struggled: [] }] } },
  };
  const cards = progressCards(tracker, content);
  assert.deepEqual(
    cards.map((card) => [card.title, card.done, card.total, card.percent, card.detail]),
    [
      ['Guidelines complete', 1, 4, 25, '1 for review'],
      ['Medicines complete', 1, 2, 50, '0 for review'],
    ],
  );
  const lists = scenarioLists(tracker, content.scenarios);
  assert.deepEqual(
    lists.run.map((row) => [row.id, row.runs, row.lastAt]),
    [['s1', 2, 5]],
  );
  assert.deepEqual(lists.notRun, [{ id: 's2', title: 'Chest pain' }]);
  // The Scenarios card's summary: every scenario run, of all of them.
  assert.equal(scenariosRunText(lists), '1 of 2 run');
  assert.equal(scenariosRunText(null), '…', 'before the progress loads');
});

test('the mentoring styles have no stray text, so the phone cards stay two to a row', () => {
  // A broken line once made the browser drop the two-column rule (owner, 11 Dec 2026).
  const css = readFileSync(new URL('../styles/mentoring.css', import.meta.url), 'utf8');
  const outsideComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!outsideComments.includes('*/'), 'no comment end without its start');
  assert.ok(!/\\\d/.test(outsideComments), 'no left-over replacement text such as \\1');
  assert.match(css, /\.ms-cards \{\s*display: grid;\s*grid-template-columns: repeat\(2,/);
});

test('a structure saved as lines reads as steps; sub-steps are kept (MS-T)', () => {
  assert.deepEqual(structureSteps({ text: 'D\n\n R ' }), [
    { text: 'D', sub: false },
    { text: 'R', sub: false },
  ]);
  assert.deepEqual(structureSteps({ steps: [{ text: 'A' }, { text: 'a', sub: true }, null] }), [
    { text: 'A', sub: false },
    { text: 'a', sub: true },
  ]);
});

test('the scenario level starts on the mentee’s last level and recommends the next (MS-U)', () => {
  const scenarios = [
    { id: 'easy', title: 'Easy', complexity: 1, load: 'single', levels: ['student', 'grad'] },
    { id: 'hard', title: 'Hard', complexity: 3, load: 'single', levels: ['grad'] },
    { id: 'set', title: 'Set', complexity: 2, load: 'single', levels: ['grad'] },
  ];
  const sets = { student: [], grad: ['set'], supervised: [], paramedic: [], icp: [] };
  const run = (level, at) => ({ count: 1, runs: [{ at, level }] });
  const tracker = { scenarios: { set: run('grad', 9), easy: run('student', 3) } };
  const level = scenarioLevel(tracker, scenarios, sets);
  assert.deepEqual(level.levels, ['student', 'grad']);
  assert.equal(level.level, 'grad', 'the level of the newest run');
  assert.deepEqual(
    level.done.map((scenario) => scenario.id),
    ['set', 'easy'],
  );
  assert.equal(level.total, 3);
  assert.equal(level.recommended.id, 'hard');
  const picked = scenarioLevel(tracker, scenarios, sets, 'student');
  assert.equal(picked.level, 'student');
  assert.equal(picked.recommended, null, 'every Level 1 scenario is done');
  assert.equal(scenarioLevel({}, scenarios, sets).level, 'student', 'no runs: the lowest');
  assert.equal(scenarioLevel({}, [], { student: [] }), null);
});

/* ---------- The page ---------- */

const ME = 'user-mentor';
const MENTEE = 'user-mentee';
const FAR_FUTURE = 4000000000000;
const SPACE_READ = 'rest/v1/mentoring_items?select=*'; // the space itself, not the tab's dot
const stored = []; // the pair's mentoring_items rows, as the fake database keeps them
const requests = [];
let nextId = 1;
// As the database stamps a row; never the same twice.
const stampedNow = () => `${new Date().toISOString().slice(0, -1)}${nextId++}Z`;

/** The fake Supabase: the mentor's links, the mentee's numbers and the pair's items. */
function fakeSupabase(path, options) {
  const body = options.body ? JSON.parse(options.body) : null;
  const method = options.method || 'GET';
  requests.push({ path, method, body });
  if (path.startsWith('rest/v1/rpc/my_mentor_links')) {
    return reply(200, [{ person: MENTEE, name: 'Kim <b>', relation: 'mentee' }]);
  }
  if (path === 'rest/v1/rpc/add_to_learn') return reply(200, body.guideline_ids.length);
  if (path.startsWith('rest/v1/profiles')) return reply(200, [{ name: 'Dana' }]);
  if (path.startsWith('rest/v1/rpc/viewer_entries')) {
    return reply(200, [{ user_id: MENTEE, id: 'cpg-1', s: 'c', n: '', t: 1 }]);
  }
  if (!path.startsWith('rest/v1/mentoring_items')) return reply(200, []);
  const query = new URLSearchParams(path.split('?')[1]);
  const id = query.get('id');
  const kind = query.get('kind');
  const rows = kind ? stored.filter((row) => kind.includes(row.kind)) : stored;
  const isAsRead = (row) => [null, `eq.${row.updated_at}`].includes(query.get('updated_at'));
  const found = id && stored.find((row) => `eq.${row.id}` === id && isAsRead(row));
  if (method === 'POST') {
    stored.push({
      ...body,
      id: `item-${nextId++}`,
      done: false,
      created_by: ME,
      created_at: new Date().toISOString(),
      updated_by: ME,
      updated_at: stampedNow(),
    });
  } else if (method === 'PATCH') {
    if (!found) return reply(200, []); // changed since it was read (F33)
    Object.assign(found, body, { updated_by: ME, updated_at: stampedNow() });
    return reply(200, [{ id: found.id }]);
  } else if (method === 'DELETE') stored.splice(stored.indexOf(found), 1);
  else return reply(200, method === 'GET' && path.includes('offset=0') ? rows : []);
  return reply(201, null);
}

let dom;
let doc;
let $;
let click;
let submit;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tabNames = () => [...doc.querySelectorAll('.ms-tab')].map((tab) => tab.textContent.trim());

before(() => {
  const accessToken = fakeToken({ sub: ME, exp: FAR_FUTURE / 1000 });
  const session = { accessToken, refreshToken: 'r', userId: ME, expiresAt: FAR_FUTURE };
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/#mentoring',
    storage: {
      [SUPABASE_SESSION_KEY]: JSON.stringify(session),
      [STORAGE_KEY]: JSON.stringify({ c: ME, l: 'Dana', a: 1, s: {}, p: {} }),
    },
    answer: fakeSupabase,
  }));
  doc = dom.window.document;
});

test('page: a mentor sees the mentee by name, the sections and the progress cards', async () => {
  await import('../src/main.js');
  await sleep(40);
  assert.equal($('.ms-pair').textContent, 'Mentee: Kim <b>', 'the name is escaped');
  assert.deepEqual(tabNames(), [
    'Overview',
    'To discuss',
    'Timeline',
    'Goals',
    'Debriefs',
    'Skill checks',
    'Verbal scenarios',
    'Structure',
    'Resources',
    'My notes',
  ]);
  assert.equal(doc.querySelectorAll('.ms-list-row--stat').length, 2);
  assert.equal($('a[href^="manager.html"]'), null, 'no manager page link (MV-N)');
  const read = requests.find((request) => request.path.startsWith(SPACE_READ));
  assert.match(read.path, new RegExp(`mentor_id=eq.${ME}&mentee_id=eq.${MENTEE}`));
});

test('page: a mentor’s new space offers two things to set up, or to skip (MS-AN)', async () => {
  const words = () => $('.ms-set-up')?.textContent || '';
  assert.match(words(), /Choose your debrief structure[\s\S]*Add a structure you use/);
  click($('.ms-set-up [data-section="debriefs"]'));
  const form = $('form[data-form="debrief_headings"]');
  assert.equal(form.querySelector('[name="heading-0"]').value, DEBRIEF_TEMPLATE[0]);
  form.querySelector('[name="heading-0"]').value = 'The story';
  submit(form);
  await sleep(30);
  assert.equal($('form[data-form="debrief_headings"]'), null, 'the form closes once saved');
  const card = $('.ms-open-card[data-kind="debrief_headings"]');
  assert.match(card.textContent, /Our debrief structure[\s\S]*The story[\s\S]*Change/);
  click(card);
  assert.ok($('form[data-form="debrief_headings"]'), 'the whole card opens the form');
  click($('[data-action="cancel-add"]'));
  click($('.ms-tab[data-section="overview"]'));
  assert.match(words(), /Done ✓/, 'what is done is ticked');
  click($('.ms-set-up [data-section="structure"]'));
  assert.ok($('[data-action="add"][data-kind="structure"]'), 'the other row opens Structure');
  click($('.ms-tab[data-section="overview"]'));
  click($('[data-action="skip-set-up"]'));
  assert.equal($('.ms-set-up'), null);
  const { s: entries } = JSON.parse(dom.window.localStorage.getItem(STORAGE_KEY));
  assert.match(JSON.stringify(entries), /mentoringSetUpSkipped/, 'kept with the account');
  stored.length = 0; // the tests below start from an empty space
  doc.dispatchEvent(new dom.window.Event('visibilitychange'));
  await sleep(40);
});

test('page: a goal is added, checked in on, achieved and deleted', async () => {
  click($('[data-section="goals"]'));
  click($('[data-action="add"]'));
  submit($('form[data-form="goal"]'));
  assert.equal($('.ms-problem').textContent, FORM_PROBLEMS.TITLE_NEEDED);
  $('form[data-form="goal"] [name="title"]').value = 'Confident with RSI';
  submit($('form[data-form="goal"]'));
  await sleep(30);
  const posted = requests.findLast((request) => request.method === 'POST');
  assert.deepEqual(
    [posted.body.mentor_id, posted.body.mentee_id, posted.body.kind, posted.body.body.title],
    [ME, MENTEE, 'goal', 'Confident with RSI'],
  );
  assert.match($('.ms-list').textContent, /Confident with RSI[\s\S]*Added by You/);
  assert.match($('.ms-tab[data-section="goals"]').textContent, /1/, 'open goals counted');

  $('form[data-form="checkin"] [name="text"]').value = 'Two done on shift';
  submit($('form[data-form="checkin"]'));
  await sleep(30);
  assert.match($('.ms-checkins').textContent, /Two done on shift/);

  click($('[data-action="toggle-done"]'));
  await sleep(30);
  assert.equal(stored[0].done, true);
  assert.match($('[data-action="toggle-done"]').textContent, /Achieved/);

  click($('[data-action="delete"]'));
  assert.match(
    $('dialog.ask-first').textContent,
    /Delete this for both of you/,
    'asks first (UR-M)',
  );
  click($('.ask-first__keep'));
  await sleep(10);
  assert.equal(stored.length, 1, 'Keep leaves it');
  assert.equal($('dialog.ask-first'), null, 'the box closes');
  click($('[data-action="delete"]'));
  click($('.ask-first__go'));
  await sleep(30);
  assert.equal(stored.length, 0);
  assert.match($('.ms-list').textContent, /No goals yet/);
});

test('page: a goal the mentee changed meanwhile is not replaced unseen (F33)', async () => {
  const goal = {
    id: 'shared-goal',
    kind: 'goal',
    body: { title: 'Cannulation', checkins: [] },
    done: false,
    created_by: ME,
    updated_by: ME,
    updated_at: '2026-12-01T00:00:00Z',
    created_at: new Date().toISOString(),
  };
  stored.push(goal);
  dom.window.location.hash = '#guidelines';
  await sleep(20);
  dom.window.location.hash = '#mentoring/goals';
  await sleep(40);
  click($('[data-action="edit"][data-id="shared-goal"]'));
  Object.assign(goal, {
    body: { title: 'By the mentee', checkins: [] },
    updated_at: '2026-12-02T00:00:00Z',
  });
  const form = $('form[data-form="goal"]');
  form.querySelector('[name="title"]').value = 'By the mentor';
  submit(form);
  await sleep(40);
  assert.equal(goal.body.title, 'By the mentee');
  assert.match($('.ms-problem').textContent, /changed since you opened it/);
  assert.equal(form.querySelector('[name="title"]').value, 'By the mentor', 'what was typed stays');
  submit(form);
  await sleep(40);
  assert.equal(goal.body.title, 'By the mentor', 'a second Save replaces it');
  stored.splice(stored.indexOf(goal), 1);
});

test('page: a debrief is written on the skills log form; the mentor confirms the mentee’s (SK-AK)', async () => {
  click($('[data-section="debriefs"]'));
  const add = $('.ms-section a.ms-button--main');
  assert.equal(add.getAttribute('href'), `#skills-debrief/new/${ME}:${MENTEE}`);
  assert.equal(add.dataset.action, 'follow', 'a tap is not taken by the card around it');
  assert.match($('.ms-section').textContent, /both your skills logs/);
  assert.equal($('form[data-form="debrief"]'), null, 'no form of its own any more');
  const first = guidelines[0];
  stored.push({
    id: 'item-debrief',
    mentor_id: ME,
    mentee_id: MENTEE,
    kind: 'debrief',
    body: {
      date: '2026-12-17',
      notes: [{ heading: 'What went well', text: 'Clear handover' }],
      guidelines: [first.id],
      log: {
        at: 1797471000000,
        savedAt: Date.now(),
        onCare: 'mentee',
        roles: { mentee: 'graduate' },
        skills: [
          { id: 'iv', attempts: 2, success: true, complication: '', level: 'help', by: 'mentee' },
          { id: 'ecg', attempts: 1, success: true, complication: '', by: 'mentor' },
        ],
        meds: [
          { medicine: 'Aspirin', indication: 'Chest pain', dose: '300 mg PO', note: 'Chewed' },
        ],
        guidelines: [{ id: first.id, deviated: false, why: '' }],
        learn: [first.id, guidelines[1].id],
      },
    },
    done: false,
    created_by: MENTEE,
    created_at: new Date().toISOString(),
    updated_by: MENTEE,
  });
  doc.dispatchEvent(new dom.window.Event('visibilitychange'));
  await sleep(40);
  const card = $('.ms-list .ms-card');
  assert.match(card.textContent, /On care: Kim <b>/, 'names escaped');
  assert.doesNotMatch(card.textContent, /Graduate/, 'no job titles (AC-J)');
  assert.match(
    card.textContent,
    /IV cannulation · Kim <b>, supervised by you \(2 attempts, successful\)/,
  );
  assert.match(card.textContent, /12-lead ECG · You/);
  assert.match(card.textContent, /Aspirin · Chest pain · Chewed/);
  assert.doesNotMatch(card.textContent, /300 mg/, 'an older dose is not shown (SK-AN)');
  assert.match(card.textContent, /What went well\s*Clear handover/);
  const change = card.querySelector('a[href*="skills-debrief"]');
  assert.equal(change.getAttribute('href'), `#skills-debrief/item-debrief/${ME}:${MENTEE}`);
  assert.match(change.textContent, /add my patient details/, 'the mentor didn’t write it');
  assert.ok($(`.ms-guidelines a[href="#${first.id}"]`), 'the guideline opens in the study app');
  assert.match(card.textContent, /Guidelines used.*Learn next/s, 'both lists (SK-AL)');

  click(card.querySelector('[data-action="confirm-debrief"]'));
  await sleep(30);
  const saved = stored.find((row) => row.id === 'item-debrief');
  assert.equal(saved.done, true);
  assert.match($('.ms-list .ms-card').textContent, /Confirmed ✓/);

  click($('[data-action="add-to-learn"][data-who="both"]'));
  await sleep(30);
  const added = requests.filter((request) => request.path === 'rest/v1/rpc/add_to_learn');
  assert.deepEqual(
    added.map((request) => request.body.person),
    [MENTEE, ME],
  );
  assert.deepEqual(added[0].body.guideline_ids, [first.id, guidelines[1].id], 'those to learn');
  assert.match(
    $('.ms-page [role="status"]').textContent,
    /added to Kim <b>’s Learn next.*added to your Learn next/,
  );
});

test('page: a to-discuss item gets its answer, which ticks it off', async () => {
  click($('[data-section="discuss"]'));
  click($('[data-action="add"]'));
  $('form[data-form="discuss"] [name="text"]').value = 'Sepsis fluids';
  submit($('form[data-form="discuss"]'));
  await sleep(30);
  click($('[data-action="answer"]'));
  $('form[data-form="answer"] [name="text"]').value = 'Check the CPG together';
  submit($('form[data-form="answer"]'));
  await sleep(30);
  const item = stored.find((row) => row.kind === 'discuss');
  assert.deepEqual([item.body.answer, item.done], ['Check the CPG together', true]);
  assert.match($('.ms-answer').textContent, /Check the CPG together/);
});

test('page: Scenarios lists the mentee’s runs with a link to run one for them', async () => {
  click($('[data-section="scenarios"]'));
  assert.match($('main').textContent, /Kim <b> has run 0 of \d+/);
  const link = $('.ms-rows a');
  assert.match(link.getAttribute('href'), new RegExp(`^#scenario-.+/for/${MENTEE}$`));
});

test('page: Scenarios has level chips and a recommended scenario (MS-U)', async () => {
  click($('.ms-tab[data-section="scenarios"]'));
  assert.ok(doc.querySelectorAll('.ms-chips .ms-chip').length > 0, 'level chips');
  assert.equal(
    $('.ms-chip[aria-pressed="true"]').textContent.trim(),
    'Level 1',
    'no runs: Level 1',
  );
  assert.match($('.ms-recommended a').getAttribute('href'), new RegExp(`/for/${MENTEE}$`));
  const second = doc.querySelectorAll('.ms-chips .ms-chip')[1];
  click(second);
  assert.equal($('.ms-chip[aria-pressed="true"]').textContent.trim(), 'Level 2');
});

test('page: the Overview rows open their sections; + adds something to discuss (MS-S)', async () => {
  click($('.ms-tab[data-section="overview"]'));
  click($('.ms-list-row[data-section="scenarios"] .ms-muted'));
  assert.equal($('.ms-tab[aria-current="page"]').dataset.section, 'scenarios');
  click($('.ms-tab[data-section="overview"]'));
  click($('.ms-plus[data-kind="discuss"]'));
  assert.equal($('.ms-tab[aria-current="page"]').dataset.section, 'discuss');
  assert.ok($('form[data-form="discuss"]'), 'the add form is open');
});

test('page: Charcoal, with icons on the tabs; no pickers left (MS-W, MS-X)', async () => {
  click($('.ms-tab[data-section="overview"]'));
  assert.ok(!$('[data-action="design"]'), 'the design picker has gone (MS-W)');
  assert.ok(!$('[data-action="header-colour"]'), 'the header colour picker has gone (MS-X)');
  assert.ok(!$('[data-action="phone-nav"]'), 'the phone navigation picker has gone (MS-X)');
  assert.ok(!$('.ms-menu-button'), 'no Sections button (MS-X)');
  assert.ok($('.ms-tab[data-section="goals"] svg'), 'each tab has its icon');
  assert.ok($('.ms-list-row--stat.family--guidelines svg'), "the study app's guideline icon");
});

test('page: the header has the study app’s Settings button, not Refresh or Sign out', async () => {
  click($('.ms-tab[data-section="overview"]'));
  const settings = $('.ms-header a.settings-button');
  assert.equal(settings.getAttribute('href'), '#settings', "the app's Settings");
  assert.equal(settings.getAttribute('aria-label'), 'Settings');
  assert.ok(!$('[data-action="refresh"]'), 'no Refresh button');
  assert.ok(!$('[data-action="sign-out"]'), 'no Sign out button (it is in Settings)');
  assert.match(
    $('.ms-section-card[data-section="scenarios"] .ms-muted').textContent,
    /^\d+ of \d+ run$/,
  );
});

test('page: coming back to the page reads the space again, unless a form is open', async () => {
  click($('.ms-tab[data-section="overview"]'));
  const reads = () => requests.filter((request) => request.path.startsWith(SPACE_READ)).length;
  const before = reads();
  doc.dispatchEvent(new dom.window.Event('visibilitychange'));
  await sleep(40);
  assert.ok(reads() > before, 'read again on return');
  click($('.ms-plus[data-kind="discuss"]'));
  const withForm = reads();
  doc.dispatchEvent(new dom.window.Event('visibilitychange'));
  await sleep(40);
  assert.equal(reads(), withForm, 'not while something is being typed');
  assert.ok($('form[data-form="discuss"]'), 'the form is still open');
});

test('page: on a phone the Overview is home, with a card per section (MS-X)', async () => {
  click($('.ms-tab[data-section="overview"]'));
  // A card per section but the Overview, and "‹ Home" back to the Overview.
  const cards = [...doc.querySelectorAll('.ms-overview__cards .ms-section-card')];
  assert.deepEqual(
    cards.map((card) => card.dataset.section),
    [
      'discuss',
      'timeline',
      'goals',
      'debriefs',
      'checks',
      'scenarios',
      'structure',
      'resources',
      'notes',
    ],
  );
  assert.ok(!$('.ms-home-link'), 'no Home button on the home itself');
  // Each card has a colour of its own: the study app's for Scenarios, a tone for the rest.
  const colours = cards.map((card) => card.className.match(/(family|ms-tone)--\w+/)?.[0]);
  assert.equal(colours[5], 'family--scenarios');
  assert.ok(colours.every(Boolean), 'every card has a colour');
  assert.equal(new Set(colours).size, colours.length, 'no two cards share one');
  click($('.ms-overview__cards [data-section="goals"] .ms-muted'));
  assert.equal($('.ms-tab[aria-current="page"]').dataset.section, 'goals');
  assert.equal(dom.window.location.hash, '#mentoring/goals', 'a section has its own address');
  click($('.ms-home-link'));
  await sleep(60);
  assert.equal($('.ms-tab[aria-current="page"]').dataset.section, 'overview');
});

test('page: a structure is rows, with sub-steps and more rows added in place (MS-T)', async () => {
  click($('.ms-tab[data-section="structure"]'));
  click($('[data-action="add"]'));
  const form = $('form[data-form="structure"]');
  form.querySelector('[name="step-0"]').value = 'Airway';
  // Adding with no name asks for one and keeps every row typed (owner, 11 Dec 2026).
  submit(form);
  assert.equal($('.ms-problem').textContent, FORM_PROBLEMS.TITLE_NEEDED);
  assert.equal($('form[data-form="structure"]'), form, 'the same form, not redrawn');
  assert.equal(form.querySelector('[name="step-0"]').value, 'Airway', 'the rows stay');
  form.querySelector('[name="title"]').value = 'Primary survey';
  form.querySelector('[name="step-1"]').value = 'Look in the mouth';
  form.querySelector('[name="sub-1"]').checked = true;
  click(form.querySelector('[data-action="add-step"]'));
  const last = form.querySelectorAll('.ms-step-row').length - 1;
  form.querySelector(`[name="step-${last}"]`).value = 'Breathing';
  assert.equal(form.querySelector('[name="step-0"]').value, 'Airway', 'typed text stays');
  submit(form);
  await sleep(30);
  const saved = stored.find((row) => row.kind === 'structure');
  assert.deepEqual(saved.body.steps, [
    { text: 'Airway', sub: false },
    { text: 'Look in the mouth', sub: true },
    { text: 'Breathing', sub: false },
  ]);
  assert.match($('.ms-steps').textContent, /Airway\s*Look in the mouth\s*Breathing/);
  assert.ok($('.ms-substeps'), 'the sub-step is nested');
});

test('page: what the other person changed shows as New until its section is opened (MS-AC)', async () => {
  click($('.ms-tab[data-section="overview"]'));
  assert.ok(!$('.ms-new'), 'nothing is new to start with');
  stored.push({
    id: `item-${nextId++}`,
    kind: 'discuss',
    body: { text: 'Fluids in burns' },
    done: false,
    created_by: MENTEE,
    created_at: '2099-01-01T00:00:00+00:00',
    updated_by: MENTEE,
    updated_at: '2099-01-01T00:00:00+00:00',
  });
  doc.dispatchEvent(new dom.window.Event('visibilitychange'));
  await sleep(40);
  const newOn = () =>
    [...doc.querySelectorAll('.ms-new')].map(
      (label) => label.closest('[data-section]').dataset.section,
    );
  assert.ok(newOn().includes('discuss'), 'To discuss says New');
  assert.ok(newOn().every((section) => section === 'discuss'));
  click($('.ms-tab[data-section="discuss"]'));
  click($('.ms-tab[data-section="overview"]'));
  assert.ok(!$('.ms-new'), 'opening it clears New');
});

test('page: Save a summary shows everything shared, ready to print, without My notes (MS-AE)', async () => {
  stored.push({
    id: `item-${nextId++}`,
    kind: 'mentor_note',
    body: { text: 'Private worry about confidence' },
    done: false,
    created_by: ME,
    created_at: new Date().toISOString(),
  });
  click($('.ms-tab[data-section="overview"]'));
  click($('[data-action="section"][data-section="summary"]'));
  await sleep(20);
  assert.equal(location.hash, '#mentoring/summary');
  const summary = $('.ms-summary');
  assert.ok(summary, 'the summary shows');
  const parts = [...summary.querySelectorAll('.ms-summary__part h2')].map((h) => h.textContent);
  assert.deepEqual(parts, [
    'Progress',
    'Timeline',
    'Goals',
    'Debriefs',
    'To discuss',
    'Structure',
    'Resources',
  ]);
  assert.match(
    summary.textContent,
    /Mentor: Dana · Mentee: Kim <b>/,
    'both names, as typed, escaped',
  );
  assert.match(summary.textContent, /Primary survey/, 'structures are in it');
  assert.match(summary.textContent, /12-lead ECG · Dana/, 'a debrief’s skills, by name');
  assert.match(summary.textContent, /Fluids in burns/, 'to-discuss items are in it');
  assert.doesNotMatch(summary.textContent, /Private worry/, 'My notes never are');
  assert.ok(
    !summary.querySelector('[data-action="add-to-learn"], [data-action="edit"]'),
    'no item buttons',
  );
  let printed = false;
  dom.window.print = () => {
    printed = true;
  };
  click($('[data-action="print"]'));
  assert.ok(printed, 'Print or save as PDF opens printing');
  click($('.ms-summary [data-section="overview"]'));
  assert.ok($('.ms-overview'), 'Back returns to the Overview');
});

test('page: a skill check from the mentee is confirmed by the mentor only (SK-AE)', async () => {
  stored.push({
    id: 'item-check',
    mentor_id: ME,
    mentee_id: MENTEE,
    kind: 'skill_check',
    body: {
      entryId: 'skill-log-x',
      date: '2026-12-17',
      type: 'Job',
      role: 'Graduate',
      skills: [{ name: 'IV cannulation', level: 'Did it, supervised', attempts: 2, success: true }],
    },
    done: false,
    created_by: MENTEE,
    created_at: new Date().toISOString(),
  });
  click($('.ms-tab[data-section="overview"]'));
  doc.dispatchEvent(new dom.window.Event('visibilitychange'));
  await sleep(40);
  click($('.ms-tab[data-section="checks"]'));
  const card = $('.ms-card');
  assert.match(card.textContent, /IV cannulation · Did it, supervised · 2 attempts, successful/);
  assert.equal(card.querySelector('[data-action="edit"]'), null, 'nothing to change in a check');
  assert.equal($('.ms-section [data-action="add"]'), null, 'only the mentee sends checks');
  click(card.querySelector('[data-action="toggle-done"]'));
  await sleep(30);
  assert.equal(stored.find((row) => row.id === 'item-check').done, true);
  assert.equal(SECTION_OF_KIND.skill_check, 'checks');
});
