// Settings > Account (plan 8.7, F23): change the password, download everything the app holds, delete
// the account and everything this phone keeps for it; and the copy a mentoring partner can save.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { myDataHtml, valueHtml } from '../src/myData.js';
import { newPasswordProblem } from '../src/accountForms.js';
import {
  ACCOUNT_MESSAGES,
  MESSAGES,
  SIGNED_IN_BEFORE_KEY,
  SKILL_PATIENTS_KEY,
  DRAFTS_KEY,
  ROUNDS_KEY,
  SHARED_OUTBOX_KEY,
  UNSENT_BY_ACCOUNT_KEY,
  CUSTOM_SCENARIOS_KEY,
  MENTORING_SEEN_KEY_PREFIX,
  STORAGE_KEY,
  SUPABASE_SESSION_KEY,
} from '../src/constants.js';

const SAM = {
  email: 'sam@example.test',
  password: 'maple-oak-reef',
  userId: 'user-sam',
  name: 'Sam',
};
const OTHER = 'user-other';
const BY_ACCOUNT = [
  SKILL_PATIENTS_KEY,
  DRAFTS_KEY,
  ROUNDS_KEY,
  SHARED_OUTBOX_KEY,
  UNSENT_BY_ACCOUNT_KEY,
  CUSTOM_SCENARIOS_KEY,
];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const database = fakeAccountDatabase([SAM]);
const rows = database.rowsOf(SAM.userId);
rows['cpg-2-1'] = { s: 'c', n: 'Watch the <b>silent</b> chest', t: 1766000000000 };
rows['skill-log-abc'] = {
  s: 'i',
  n: JSON.stringify({
    v: 1,
    type: 'job',
    at: 1766000000000,
    skills: [{ id: 'io', attempts: 2 }],
    meds: [{ medicine: 'Adrenaline', indication: 'Anaphylaxis' }],
    guidelines: [],
    notes: 'Crew swap',
  }),
  t: 1766000000000,
};
const calls = [];
let links = [{ person: 'user-dana', name: 'Dana', relation: 'mentor' }];
let farewells = [];
let newPassword = '';
let isRefused = false;
let isHistoryDown = false;
const downloads = [];

/** The fake Supabase: the accounts, and the tables and functions this test uses. */
function answer(path, options) {
  calls.push({ path, method: options.method });
  if (path === 'auth/v1/user') {
    newPassword = JSON.parse(options.body).password;
    return reply(200, {});
  }
  if (path.startsWith('auth/v1/logout')) return reply(204, null);
  if (path === 'rest/v1/rpc/delete_my_account') {
    return isRefused ? reply(400, { message: 'no' }) : reply(200, true);
  }
  if (path.startsWith('rest/v1/rpc/my_mentor_links')) return reply(200, links);
  if (path.startsWith('rest/v1/farewell_copies')) {
    if (options.method === 'DELETE') farewells = [];
    return reply(200, farewells);
  }
  if (path.startsWith('rest/v1/push_subscriptions')) return reply(200, []);
  if (path.startsWith('rest/v1/shift_colours')) {
    return reply(200, [{ shift: 'green', status: 'confirmed' }]);
  }
  if (path.startsWith('rest/v1/found_people')) return reply(200, [{ person: 'user-tama' }]);
  if (path === 'rest/v1/rpc/crew_people') {
    return reply(200, [
      { person: 'user-tama', name: 'Tama' },
      { person: 'user-kim', name: 'Kim' },
    ]);
  }
  if (path === 'rest/v1/rpc/my_run_offers') {
    return reply(200, [
      { is_sent: false, name: 'Tama', title: 'Netball ankle', run: { at: 5, plus: 'Stayed calm' } },
      { is_sent: true, name: 'Kim', title: 'Long lie', run: null, sent_at: '2026-12-28T00:00:00Z' },
    ]);
  }
  if (path.startsWith('rest/v1/history')) {
    return isHistoryDown
      ? reply(503, null)
      : reply(200, [{ entry_id: 'cpg-2-1', value: 'c', at: 1766000000000 }]);
  }
  if (path.startsWith('rest/v1/mentoring_items')) {
    return reply(200, [
      {
        id: 'i1',
        mentor_id: 'user-dana',
        mentee_id: SAM.userId,
        kind: 'goal',
        body: { title: 'Cannulate first time' },
        done: false,
        created_at: '2026-12-01T00:00:00Z',
      },
    ]);
  }
  const known = database.answer(path, options);
  return known.status === 404 ? reply(200, []) : known;
}

let dom;
let $;
let click;
let submit;

/** Types into a box by its id. */
const type = (id, text) => ($(`#${id}`).value = text);

before(async () => {
  const keptByBoth = JSON.stringify({ [SAM.userId]: { a: 1 }, [OTHER]: { b: 2 } });
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: {
      [SIGNED_IN_BEFORE_KEY]: '1',
      ...Object.fromEntries(BY_ACCOUNT.map((name) => [name, keptByBoth])),
      [`${MENTORING_SEEN_KEY_PREFIX}${SAM.userId}`]: '{}',
    },
    answer,
  }));
  dom.window.localStorage.setItem(DRAFTS_KEY, JSON.stringify({ [OTHER]: { b: 2 } }));
  dom.window.localStorage.setItem(UNSENT_BY_ACCOUNT_KEY, JSON.stringify({ [OTHER]: { b: 2 } }));
  URL.createObjectURL = (blob) => {
    downloads.push(blob);
    return 'blob:made';
  };
  URL.revokeObjectURL = () => {};
  await import('../src/main.js');
  type('sign-in-email', SAM.email);
  type('sign-in-password', SAM.password);
  submit($('#email-sign-in-form'));
  await sleep(80);
  dom.window.location.hash = '#settings/account';
  await sleep(50);
});

test('a new password is checked before it is sent', () => {
  assert.equal(newPasswordProblem('', 'long-enough'), MESSAGES.PASSWORD_NEEDED);
  assert.equal(newPasswordProblem('old-password', 'short'), MESSAGES.PASSWORD_TOO_SHORT);
  assert.equal(
    newPasswordProblem('same-password', 'same-password'),
    ACCOUNT_MESSAGES.SAME_PASSWORD,
  );
  assert.equal(newPasswordProblem('old-password', 'new-password'), '');
});

test('Change password needs the one now, then changes it and ends the other sign-ins', async () => {
  type('current-password', 'not-it');
  type('new-password', 'new-long-password');
  submit($('#change-password-form'));
  await sleep(30);
  assert.equal($('#change-password-message').textContent, ACCOUNT_MESSAGES.WRONG_PASSWORD);
  assert.equal(newPassword, '', 'nothing changed');
  type('current-password', SAM.password);
  submit($('#change-password-form'));
  await sleep(30);
  assert.deepEqual(
    calls.filter(({ method }) => method === 'DELETE').map(({ path }) => path.split('?')[0]),
    ['rest/v1/notice_phones', 'rest/v1/push_subscriptions'],
    'the account’s other phones get no more notifications',
  );
  assert.equal(newPassword, 'new-long-password');
  assert.equal($('#change-password-message').textContent, ACCOUNT_MESSAGES.CHANGED);
  assert.equal($('#new-password').value, '', 'the boxes are emptied');
  assert.ok(calls.some(({ path }) => path === 'auth/v1/logout?scope=others'));
});

test('Download my data: one page with everything, or none at all', async () => {
  dom.window.location.hash = '#settings/privacy';
  await sleep(50);
  isHistoryDown = true;
  click($('[data-action="account-download"]'));
  await sleep(60);
  assert.equal($('#download-data-message').textContent, ACCOUNT_MESSAGES.NOT_COLLECTED);
  assert.equal(downloads.length, 0, 'never a file with parts missing');
  isHistoryDown = false;
  click($('[data-action="account-download"]'));
  await sleep(60);
  assert.equal(downloads.length, 1);
  const page = await downloads[0].text();
  for (const text of [
    SAM.email,
    'Exacerbation of Asthma',
    'Watch the &lt;b&gt;silent&lt;/b&gt; chest',
    'Crew swap',
    'Adrenaline',
    'Cannulate first time',
    'With Dana (your mentor)',
    '<b>Shift colour:</b> green, confirmed',
    '<b>People you found by email:</b> Tama',
    'Stayed calm',
    '<b>Sent to:</b> Kim',
    'Patient details are not in this file',
  ]) {
    assert.ok(page.includes(text), `the page has ${text}`);
  }
  assert.doesNotMatch(page, /<script|https?:\/\//, 'it loads nothing');
});

test('the data page names fields, dates and guidelines in words, and escapes what others wrote', () => {
  assert.equal(valueHtml('cpg-2-1'), '2.1 Exacerbation of Asthma');
  assert.match(valueHtml({ at: 1766000000000 }), /<b>Date:<\/b> .*2025/);
  assert.equal(valueHtml({ from_name: '<img>' }), '<ul><li><b>From:</b> &lt;img&gt;</li></ul>');
  const none = {
    account: { name: 'A', email: 'a@b.c' },
    entries: {},
    spaces: [],
    scenarios: [],
    sharedJobs: [],
    history: [],
    roles: [],
    phones: [],
    noticePhones: [],
  };
  assert.match(myDataHtml(none, String), /Nothing saved/, 'an empty account still makes a page');
});

test('Delete my account names who shares the mentoring, and needs the word typed', async () => {
  dom.window.location.hash = '#settings/account';
  await sleep(50);
  assert.match($('#delete-account-form').parentElement.textContent, /you share with Dana/);
  const { redrawMentors } = await import('../src/views/settingsView.js');
  $('#delete-account-mentoring').textContent = ''; // drawn before the links were read
  redrawMentors();
  assert.match($('#delete-account-mentoring').textContent, /Dana.*both of you.*30 days/);
  submit($('#delete-account-form'));
  assert.equal($('#delete-account-message').textContent, ACCOUNT_MESSAGES.TYPE_WORD);
  assert.ok(!calls.some(({ path }) => path.endsWith('delete_my_account')), 'nothing sent');
  isRefused = true;
  type('delete-account-word', 'delete');
  submit($('#delete-account-form'));
  await sleep(30);
  assert.equal($('#delete-account-message').textContent, ACCOUNT_MESSAGES.NOT_DELETED);
  assert.ok(dom.window.localStorage.getItem(SUPABASE_SESSION_KEY), 'still signed in');
  isRefused = false;
});

test('a partner who has gone leaves a record to save, on Mentoring, with a dot on its tab', async () => {
  const { readFarewells } = await import('../src/farewells.js');
  const { redrawMentoringNews } = await import('../src/navigation.js');
  farewells = [
    {
      id: 'f1',
      other_name: 'Kim',
      was_mentor: false,
      items: [{ kind: 'session', body: { date: '2026-12-01', text: 'IO practice' }, done: false }],
      delete_after: '2027-01-22T00:00:00Z',
    },
  ];
  links = [];
  await readFarewells(redrawMentoringNews);
  assert.ok($('.tab-bar a[href="#mentoring"] .tab-bar__dot'), 'the tab has a dot');
  dom.window.location.hash = '#mentoring';
  await sleep(60);
  assert.match($('.ms-farewell').textContent, /Kim has deleted their account.*22 Jan 2027/s);
  click($('[data-action="farewell-save"]'));
  assert.match(await downloads.at(-1).text(), /IO practice/);
  click($('[data-action="farewell-delete"]'));
  await sleep(20);
  click($('.ask-first__go'));
  await sleep(40);
  assert.equal($('.ms-farewell'), null, 'deleted early');
});

test('deleting the account clears what this phone keeps for it, and leaves the other person’s', async () => {
  dom.window.location.hash = '#settings/account';
  await sleep(50);
  type('delete-account-word', 'DELETE');
  submit($('#delete-account-form'));
  await sleep(60);
  assert.ok($('#email-sign-in-form'), 'back at sign-in');
  const { localStorage } = dom.window;
  assert.equal(localStorage.getItem(STORAGE_KEY), null);
  assert.equal(localStorage.getItem(SUPABASE_SESSION_KEY), null);
  assert.equal(localStorage.getItem(`${MENTORING_SEEN_KEY_PREFIX}${SAM.userId}`), null);
  for (const name of BY_ACCOUNT) {
    const kept = JSON.parse(localStorage.getItem(name));
    assert.deepEqual(Object.keys(kept), [OTHER], `${name}: only the other person’s is left`);
  }
});
