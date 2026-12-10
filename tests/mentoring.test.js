// Tests for the mentoring space (feature 31, docs/mentoring.md): the items' checks and order
// (src/mentoring/items.js), the Overview cards (src/mentoring/overview.js), and the page
// (mentoring.html) against a fake Supabase that keeps the pair's items.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import {
  KIND,
  itemBody,
  withCheckin,
  debriefHeadings,
  itemsOfKind,
  openCount,
  authorName,
  isWebAddress,
  readableDate,
  todayDate,
  DEBRIEF_TEMPLATE,
  FORM_PROBLEMS,
  MAX_TEXT_LENGTH,
} from '../src/mentoring/items.js';
import { progressCards } from '../src/mentoring/overview.js';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { SUPABASE_SESSION_KEY } from '../src/constants.js';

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
    title: 'RSI',
    detail: '',
    due: '',
    checkins: [],
  });
  assert.equal(
    itemBody(KIND.RESOURCE, { title: 'x', url: 'javascript:alert(1)' }).problem,
    FORM_PROBLEMS.ADDRESS,
  );
  assert.equal(itemBody('nonsense', {}).problem, FORM_PROBLEMS.TEXT_NEEDED);
});

test('a debrief keeps only the headings written under; headings are the pair’s or the template', () => {
  const fields = {
    date: '2026-12-10',
    notes: [
      { heading: 'What went well', text: 'calm scene' },
      { heading: 'CPGs to review', text: '  ' },
    ],
  };
  assert.deepEqual(itemBody(KIND.DEBRIEF, fields).body.notes, [
    { heading: 'What went well', text: 'calm scene' },
  ]);
  assert.equal(
    itemBody(KIND.DEBRIEF, { date: '2026-12-10', notes: [] }).problem,
    FORM_PROBLEMS.NO_NOTES,
  );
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

test('the Overview has a card per study area, with numbers that add up', () => {
  const content = {
    studyGuidelines: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }],
    quizzed: [{ id: 'a' }, { id: 'b' }],
    totalCards: 10,
    scenarios: [{ id: 's1' }, { id: 's2' }],
  };
  const tracker = {
    statuses: { a: 'c', b: 'v' },
    quizzes: { a: { best: 80, last: 80 } },
    flashcards: {
      m: [
        [0, 3],
        [99, 0],
      ],
    },
    scenarios: { s1: { count: 1, runs: [{ at: 1, ratings: [], struggled: [] }] } },
    lastActive: 0,
  };
  const cards = progressCards(tracker, content, 5);
  assert.deepEqual(
    cards.map((card) => [card.title, card.done, card.total, card.percent]),
    [
      ['Guidelines', 1, 4, 25],
      ['Guideline quizzes', 1, 2, 50],
      ['Medicine flashcards', 1, 10, 10],
      ['Scenarios', 1, 2, 50],
    ],
  );
  assert.match(cards[0].detail, /1 complete · 1 for review/);
});

/* ---------- The page ---------- */

const ME = 'user-mentor';
const MENTEE = 'user-mentee';
const FAR_FUTURE = 4000000000000;
const stored = []; // the pair's mentoring_items rows, as the fake database keeps them
const requests = [];
let nextId = 1;

/** The fake Supabase: the mentor's links, the mentee's numbers and the pair's items. */
function fakeSupabase(path, options) {
  const body = options.body ? JSON.parse(options.body) : null;
  const method = options.method || 'GET';
  requests.push({ path, method, body });
  if (path.startsWith('rest/v1/rpc/my_mentor_links')) {
    return reply(200, [{ person: MENTEE, name: 'Kim <b>', relation: 'mentee' }]);
  }
  if (path.startsWith('rest/v1/rpc/viewer_entries')) {
    return reply(200, [{ user_id: MENTEE, id: 'cpg-1', s: 'c', n: '', t: 1 }]);
  }
  if (!path.startsWith('rest/v1/mentoring_items')) return reply(200, []);
  const id = new URLSearchParams(path.split('?')[1]).get('id');
  const found = id && stored.find((row) => `eq.${row.id}` === id);
  if (method === 'POST') {
    stored.push({
      ...body,
      id: `item-${nextId++}`,
      done: false,
      created_by: ME,
      created_at: new Date().toISOString(),
    });
  } else if (method === 'PATCH') Object.assign(found, body);
  else if (method === 'DELETE') stored.splice(stored.indexOf(found), 1);
  else return reply(200, method === 'GET' && path.includes('offset=0') ? stored : []);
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
    url: 'https://example.test/mentoring.html',
    page: 'mentoring.html',
    storage: { [SUPABASE_SESSION_KEY]: JSON.stringify(session) },
    answer: fakeSupabase,
  }));
  doc = dom.window.document;
});

test('page: a mentor sees the mentee by name, the sections and the progress cards', async () => {
  await import('../src/mentoring/main.js');
  await sleep(40);
  assert.equal($('.ms-pair').textContent, 'Mentee: Kim <b>', 'the name is escaped');
  assert.deepEqual(tabNames(), [
    'Overview',
    'To discuss',
    'Sessions',
    'Goals',
    'Debriefs',
    'Resources',
    'My notes',
  ]);
  assert.equal(doc.querySelectorAll('.ms-progress').length, 4);
  assert.ok($(`a[href="manager.html#user-${MENTEE}"]`), 'a link to the full progress page');
  const read = requests.find((request) => request.path.startsWith('rest/v1/mentoring_items'));
  assert.match(read.path, new RegExp(`mentor_id=eq.${ME}&mentee_id=eq.${MENTEE}`));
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
  await sleep(30);
  assert.equal(stored.length, 0);
  assert.match($('.ms-list').textContent, /No goals yet/);
});

test('page: a debrief uses the template headings and warns about patient details', async () => {
  click($('[data-section="debriefs"]'));
  click($('[data-action="add"]'));
  const form = $('form[data-form="debrief"]');
  assert.match(form.textContent, /could identify a patient/);
  const labels = [...form.querySelectorAll('input[type="hidden"]')].map((input) => input.value);
  assert.deepEqual(labels, DEBRIEF_TEMPLATE);
  form.querySelector('[name="note-1"]').value = 'Clear handover';
  submit(form);
  await sleep(30);
  assert.deepEqual(stored[0].body.notes, [{ heading: 'What went well', text: 'Clear handover' }]);
  assert.match($('.ms-list').textContent, /What went well\s*Clear handover/);
});
