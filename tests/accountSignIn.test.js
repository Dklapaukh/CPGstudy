/*
 * Supabase sign-in (feature 25) in a simulated browser (jsdom) with a fake Supabase: the trial
 * link, Make an account with email (name, shift), syncing entries, signing out and a refused
 * sign-in.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { scenarios } from '../content/scenarios.js';
import {
  SUPABASE_SESSION_KEY,
  DAYS_OFF_ENTRY_ID,
  MENTORING_SEEN_KEY_PREFIX,
} from '../src/constants.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const requests = [];
const savedRows = [];
let menteeRunWorks = false;
const customRows = [];
// A scenario Kim wrote and ran with this person (CS-A): a bank scenario under another id.
const KIMS_SCENARIO = {
  ...scenarios.find((scenario) => scenario.id === 'netball-ankle'),
  id: 'kims-own-ab12',
  title: 'Kim’s own',
};

const token = fakeToken({ sub: 'user-1', exp: 4000000000, user_metadata: { name: 'Alex' } });
const tokens = { access_token: token, refresh_token: 'r1', expires_in: 3600 };

/** The fake Supabase: sign-up, sign-in, entries, the profile and the mentoring functions. */
function fakeSupabase(path, options) {
  const body = options.body ? JSON.parse(options.body) : null;
  requests.push({ path, method: options.method, body, headers: options.headers });
  if (path === 'auth/v1/signup') return reply(200, { ...tokens, user: { id: 'user-1' } });
  if (path.startsWith('auth/v1/token?grant_type=password')) {
    return body.password === 'right-password'
      ? reply(200, tokens)
      : reply(400, { error_code: 'invalid_credentials' });
  }
  if (path === 'auth/v1/logout') return reply(204, null);
  if (path.startsWith('rest/v1/entries?select')) return reply(200, savedRows);
  if (path.startsWith('rest/v1/entries?on_conflict')) {
    savedRows.push(...body);
    return reply(201, null);
  }
  if (path.startsWith('rest/v1/profiles')) return reply(200, [{ name: 'Alex' }]);
  if (path.startsWith('rest/v1/rpc/my_mentor_links')) {
    return reply(200, [{ person: 'mentee-1', name: 'Sam', relation: 'mentee' }]);
  }
  if (path === 'rest/v1/mentoring_items') return reply(201, null);
  if (path.startsWith('rest/v1/mentoring_items?select')) {
    // Sam added something to discuss after this phone last opened the space (MS-AC).
    return reply(
      200,
      path.includes('offset=0')
        ? [
            {
              mentor_id: 'user-1',
              mentee_id: 'mentee-1',
              kind: 'discuss',
              updated_by: 'mentee-1',
              updated_at: '2099-01-01T00:00:00+00:00',
            },
          ]
        : [],
    );
  }
  // Custom scenarios (CS-A): saved, read back and deleted; Kim's is read by id.
  if (path === 'rest/v1/custom_scenarios' && options.method === 'POST') {
    customRows.unshift({ ...body, status: 'new' });
    return reply(201, null);
  }
  if (path.startsWith('rest/v1/custom_scenarios?select')) return reply(200, customRows);
  if (path.startsWith('rest/v1/custom_scenarios?id=eq.') && options.method === 'DELETE') {
    const id = decodeURIComponent(path.split('id=eq.')[1]);
    customRows.splice(
      customRows.findIndex((row) => row.id === id),
      1,
    );
    return reply(204, null);
  }
  if (path === 'rest/v1/rpc/custom_scenarios_by_id') {
    return reply(
      200,
      body.wanted.includes(KIMS_SCENARIO.id)
        ? [{ id: KIMS_SCENARIO.id, scenario: KIMS_SCENARIO }]
        : [],
    );
  }
  // Run codes (CS-B): ANNE42 is Kim's.
  if (path === 'rest/v1/rpc/new_run_code') return reply(200, 'HJK234');
  if (path === 'rest/v1/rpc/run_code_name')
    return reply(200, body.run_code === 'ANNE42' ? 'Kim' : null);
  if (path === 'rest/v1/rpc/add_run_by_code') {
    return reply(200, body.run_code === 'ANNE42' ? 'Kim' : null);
  }
  if (path === 'rest/v1/rpc/add_mentee_run') {
    return menteeRunWorks ? reply(204, null) : reply(400, { message: 'refused' });
  }
  return reply(404, null);
}

let $;
let click;
let submit;

before(() => {
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/CPGstudy/',
    // This phone last opened the space with Sam long ago (MS-AC).
    storage: {
      [`${MENTORING_SEEN_KEY_PREFIX}user-1`]: JSON.stringify({
        'user-1:mentee-1': { since: '2000-01-01T00:00:00+00:00', sections: {} },
      }),
    },
    answer: fakeSupabase,
  }));
});

test('a first visit opens the demo without any backend', async () => {
  await import('../src/main.js');
  await sleep(30);
  assert.ok($('.guideline-row'), 'the demo’s guideline list is showing');
  assert.equal(requests.length, 0);
});

test('Make an account asks name, shift, email and password, then opens the account', async () => {
  click($('.demo-banner [data-action="get-the-app"]'));
  assert.ok($('[data-action="google-sign-in"]'), 'Google is offered');
  assert.equal($('#signup-shift').value, '', 'the shift starts as Skip for now (UR-O)');
  $('#signup-first-name').value = 'Alex';
  $('#signup-last-name').value = 'Example';
  $('#signup-email').value = 'alex@example.com';
  $('#signup-password').value = 'long-password';
  submit($('#email-signup-form'));
  assert.match(
    $('.warning-message').textContent,
    /ATP you’re studying to/,
    'the shift may be skipped',
  );
  assert.equal($('#signup-email').value, 'alex@example.com', 'the email is kept');
  $('#signup-password').value = 'long-password';
  $('#signup-shift').value = '4:4:red';
  $('#signup-level').value = 'all';
  submit($('#email-signup-form'));
  await sleep(30);
  const signup = requests.find((request) => request.path === 'auth/v1/signup');
  assert.deepEqual(signup.body.data, { name: 'Alex Example' }, 'the name goes with the account');
  assert.ok(localStorage.getItem(SUPABASE_SESSION_KEY), 'the session is kept on the phone');
  assert.equal($('#old-passcode'), null, 'no old passcode step any more (SB-P)');
});

test('the new account uploads the shift with the sign-in token', async () => {
  await sleep(50);
  assert.ok($('.guideline-row'), 'the guideline list is showing');
  const save = requests.find((request) => request.path.startsWith('rest/v1/entries?on_conflict'));
  assert.ok(save, 'the waiting shift was saved');
  assert.equal(save.headers.Authorization, `Bearer ${token}`);
  assert.ok(save.body.some((entry) => entry.id === DAYS_OFF_ENTRY_ID));
  assert.match(savedRows[0].n, /"shift":"red"/);
  const tabs = [...document.querySelectorAll('.tab-bar a')].map((tab) =>
    tab.textContent.replace(' (new)', ''),
  );
  assert.deepEqual(
    tabs,
    ['Guidelines', 'Activities', 'Skills', 'Mentoring'],
    'a mentor has Mentoring',
  );
  assert.ok($('.tab-bar a[href="#mentoring"]'));
  await sleep(30);
  const read = requests.find((request) =>
    request.path.startsWith('rest/v1/mentoring_items?select=mentor_id'),
  );
  assert.match(read.path, /updated_by=neq\.user-1/, 'only what the other person changed');
  const mentoring = $('.tab-bar a[href="#mentoring"]');
  assert.ok(mentoring.querySelector('.tab-bar__dot'), 'the Mentoring tab has a dot');
  assert.match(mentoring.textContent, /\(new\)/, 'and says so in words');
});

test('a mentor runs a scenario for their mentee and saves it to them (MV-M)', async () => {
  // Opened from Sam's page in the manager view: Finish starts on saving to Sam.
  window.HTMLElement.prototype.scrollIntoView = () => {}; // jsdom draws nothing to scroll
  location.hash = 'scenario-netball-ankle/for/mentee-1';
  await sleep(40);
  assert.equal(location.hash, '#scenario-netball-ankle', 'the address is tidied');
  click($('[data-action="scenario-finish"]'));
  assert.equal($('#scenario-run-for').value, 'mentee-1');
  assert.deepEqual(
    [...document.querySelectorAll('#scenario-run-for option')].map((option) => option.textContent),
    ['Me', 'Sam', 'Someone else'],
  );
  $('input[name="rating-0"][value="3"]').checked = true;
  const savesBefore = savedRows.length;
  click($('[data-action="scenario-finish-save"]'));
  await sleep(30);
  assert.match($('#scenario-queue-message').textContent, /not saved yet/, 'a refusal says so');
  assert.ok($('#scenario-run-for'), 'the form stays to try again');
  menteeRunWorks = true;
  click($('[data-action="scenario-finish-save"]'));
  await sleep(30);
  const call = requests.findLast((request) => request.path === 'rest/v1/rpc/add_mentee_run');
  assert.equal(call.body.mentee, 'mentee-1');
  assert.equal(call.body.scenario, 'netball-ankle');
  assert.deepEqual(call.body.run.ratings.slice(0, 1), [3]);
  assert.match($('#scenario-queue-message').textContent, /Run saved to Sam\. Score 100%/);
  assert.ok($('#scenario-what-next'));
  // The run goes on the pair's Timeline (MS-AD).
  const timeline = requests.findLast((request) => request.path === 'rest/v1/mentoring_items');
  assert.equal(timeline.method, 'POST');
  assert.equal(timeline.body.mentor_id, 'user-1');
  assert.equal(timeline.body.mentee_id, 'mentee-1');
  assert.equal(timeline.body.kind, 'session');
  assert.match(timeline.body.body.text, /^Ran .+ together, 100%$/);
  assert.match(timeline.body.body.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.match($('#scenario-queue-message').textContent, /Added to your Timeline together/);
  assert.ok(
    !$('#scenario-what-next a[href="#mentoring/scenarios"]'),
    'no Back to Mentoring when the run was opened from the manager page',
  );
  await sleep(1100); // past the sync delay
  assert.ok(
    !savedRows.slice(savesBefore).some((row) => row.id.startsWith('scenario-run-')),
    'nothing is saved to the mentor’s own progress',
  );
});

test('a run opened from the mentoring space leads back to it (MS-AD)', async () => {
  location.hash = 'mentoring/scenarios';
  await sleep(40);
  location.hash = 'scenario-netball-ankle/for/mentee-1';
  await sleep(40);
  click($('[data-action="scenario-finish"]'));
  $('input[name="rating-0"][value="3"]').checked = true;
  click($('[data-action="scenario-finish-save"]'));
  await sleep(30);
  const back = $('#scenario-what-next a[href="#mentoring/scenarios"]');
  assert.ok(back, 'Back to Mentoring is offered');
  assert.equal(back.textContent.trim(), '‹ Back to Mentoring');
  location.hash = 'activities'; // later visits lead home as usual
  await sleep(20);
});

test('the learner shows their run code on the Scenarios screen (CS-B)', async () => {
  location.hash = 'scenarios';
  await sleep(30);
  assert.match(
    $('.scenario-run-code-card').textContent,
    /Anyone can run a verbal scenario with you/,
  );
  click($('[data-action="run-code-show"]'));
  await sleep(30);
  assert.equal($('.scenario-run-code-shown').textContent, 'HJK234');
  assert.match($('.scenario-run-code-card').textContent, /Lasts until/);
  assert.equal($('[data-action="run-code-show"]').textContent, 'New code');
});

test('anyone saves a run to someone else by their code (CS-B)', async () => {
  location.hash = 'scenario-netball-ankle';
  await sleep(30);
  click($('[data-action="scenario-finish"]'));
  assert.ok(!$('#scenario-run-code'), 'no code box until Someone else is picked');
  const choice = $('#scenario-run-for');
  choice.value = 'code';
  choice.dispatchEvent(new Event('change', { bubbles: true }));
  const box = $('#scenario-run-code');
  assert.ok(box, 'the code box appears');
  box.value = 'zzzzzz';
  box.dispatchEvent(new Event('input', { bubbles: true }));
  await sleep(30);
  assert.match($('#scenario-run-code-name').textContent, /No one has that code/);
  $('input[name="rating-0"][value="3"]').checked = true;
  click($('[data-action="scenario-finish-save"]'));
  await sleep(30);
  assert.match($('#scenario-queue-message').textContent, /No one has that code.*not saved yet/);
  assert.ok($('#scenario-run-code'), 'the form stays to try again');
  $('#scenario-run-code').value = 'anne 42';
  $('#scenario-run-code').dispatchEvent(new Event('input', { bubbles: true }));
  await sleep(30);
  assert.equal($('#scenario-run-code-name').textContent, 'Saving to Kim.');
  const savesBefore = savedRows.length;
  click($('[data-action="scenario-finish-save"]'));
  await sleep(30);
  const call = requests.findLast((request) => request.path === 'rest/v1/rpc/add_run_by_code');
  assert.equal(call.body.run_code, 'ANNE42');
  assert.equal(call.body.scenario, 'netball-ankle');
  assert.deepEqual(call.body.run.ratings.slice(0, 1), [3]);
  assert.match($('#scenario-queue-message').textContent, /Run saved to Kim\. Score 100%/);
  assert.ok($('#scenario-what-next'));
  assert.ok(!$('[data-action="skills-from-scenario"]'), 'not offered for these Skills');
  await sleep(1100); // past the sync delay
  assert.ok(
    !savedRows.slice(savesBefore).some((row) => row.id.startsWith('scenario-run-')),
    'nothing is saved to the runner’s own progress',
  );
});

test('who a run is for can be chosen first, on the Scenarios screen (CS-H)', async () => {
  location.hash = 'activities';
  await sleep(20);
  location.hash = 'scenarios';
  await sleep(30);
  const choose = (value) => {
    $('#scenario-run-for').value = value;
    $('#scenario-run-for').dispatchEvent(new Event('change', { bubbles: true }));
  };
  assert.equal($('#scenario-run-for').value, '', 'yourself, until chosen');
  choose('code');
  $('#scenario-run-code').value = 'anne42';
  $('#scenario-run-code').dispatchEvent(new Event('input', { bubbles: true }));
  await sleep(30);
  assert.equal($('#scenario-run-code-name').textContent, 'Saving to Kim.');
  location.hash = 'scenario-netball-ankle';
  await sleep(30);
  click($('[data-action="scenario-finish"]'));
  assert.equal($('#scenario-run-for').value, 'code');
  assert.equal($('#scenario-run-code').value, 'ANNE42', 'nothing to type again');
  assert.equal($('#scenario-run-code-name').textContent, 'Saving to Kim.');
  choose('mentee-1');
  assert.equal($('#scenario-run-for').value, 'mentee-1', 'changed on the Finish form');
  click($('[data-action="scenario-finish-cancel"]'));
  location.hash = 'scenarios';
  await sleep(30);
  choose('mentee-1');
  location.hash = 'scenario-netball-ankle';
  await sleep(30);
  click($('[data-action="scenario-finish"]'));
  assert.equal($('#scenario-run-for').value, 'mentee-1', 'a mentee too');
  click($('[data-action="scenario-finish-cancel"]'));
  location.hash = 'activities';
  await sleep(20);
  location.hash = 'scenarios';
  await sleep(30);
  assert.equal($('#scenario-run-for').value, '', 'leaving Verbal scenarios goes back to you');
});

test('Write your own: the full form, the made-up tick, then it opens to run (CS-A)', async () => {
  location.hash = 'scenarios';
  await sleep(30);
  click($('a[href="#write-scenario"]'));
  location.hash = 'write-scenario';
  await sleep(30);
  assert.ok($('#custom-suggest').checked, 'suggested for the bank unless unticked');
  const type = (path, value) => {
    const box = $(`[data-draft="${path}"]`);
    box.value = value;
    box.dispatchEvent(new Event('input', { bubbles: true }));
  };
  type('title', 'Fall at the marae');
  type('suburb', 'Ōtaki');
  click($('[data-action="draft-add-patient"]'));
  assert.equal($('[data-draft="title"]').value, 'Fall at the marae', 'typing survives a redraw');
  click($('[data-action="draft-remove-patient"][data-index="1"]'));
  click($('[data-action="custom-scenario-save"]'));
  await sleep(20);
  assert.match($('.warning-message').textContent, /It’s made up/, 'the made-up tick comes first');
  const madeUp = $('#custom-made-up');
  madeUp.checked = true;
  madeUp.dispatchEvent(new Event('change', { bubbles: true }));
  click($('[data-action="custom-scenario-save"]'));
  await sleep(20);
  assert.match($('.warning-message').textContent, /Story: This can’t be empty/);
  type('story', 'A kuia slipped on wet steps.');
  type('intention', 'Falls in the elderly.');
  type('outcomes', 'Checks for a head injury\nAsks why she fell');
  type('guidelines', '1.17, 12.9');
  ['history', 'medications', 'allergies', 'social'].forEach((field) =>
    type(`patients.0.${field}`, 'Nil'),
  );
  ['gcs', 'rr', 'spo2', 'hr', 'bp', 'temp', 'bgl', 'pain'].forEach((key) =>
    type(`patients.0.vitals.${key}`, '–'),
  );
  click($('[data-action="custom-scenario-save"]'));
  await sleep(40);
  const saved = requests.findLast((request) => request.path === 'rest/v1/custom_scenarios');
  assert.equal(saved.method, 'POST');
  assert.match(saved.body.id, /^fall-at-the-marae-[a-z0-9]{4}$/);
  assert.equal(saved.body.suggested, true);
  assert.equal(saved.body.scenario.title, 'Fall at the marae');
  assert.deepEqual(saved.body.scenario.guidelines, ['cpg-1-17', 'cpg-12-9']);
  assert.equal(location.hash, `#scenario-${saved.body.id}`, 'it opens to run');
  assert.match(
    $('.scenario-custom-card').textContent,
    /Your own scenario\. Suggested for the bank/,
  );
  assert.ok($('[data-action="scenario-finish"]'), 'run like any other');
  location.hash = 'scenarios';
  await sleep(40);
  assert.match($('.scenario-fold').parentNode.textContent, /Your own \(1\)/);
});

test('a custom scenario someone ran with you is read by its id (CS-A)', async () => {
  const { state } = await import('../src/state.js');
  state.entries['scenario-run-kims-own-ab12'] = { s: 'i', n: '{"count":1,"runs":[]}', t: 1 };
  location.hash = 'activities';
  await sleep(20);
  location.hash = 'scenarios';
  await sleep(40);
  const asked = requests.findLast(
    (request) => request.path === 'rest/v1/rpc/custom_scenarios_by_id',
  );
  assert.deepEqual(asked.body.wanted, ['kims-own-ab12']);
  assert.ok($('a[href="#scenario-kims-own-ab12"]'), 'listed under Your own');
  location.hash = 'scenario-kims-own-ab12';
  await sleep(30);
  assert.match($('.scenario-custom-card').textContent, /someone wrote and ran with you/);
  assert.ok(!$('[data-action="custom-scenario-delete"]'), 'only its writer deletes it');
});

test('the writer deletes their own scenario after asking (CS-A)', async () => {
  const id = customRows[0].id;
  location.hash = `scenario-${id}`;
  await sleep(30);
  click($('[data-action="custom-scenario-delete"]'));
  await sleep(10);
  click($('.ask-first__go'));
  await sleep(40);
  const removed = requests.findLast((request) => request.method === 'DELETE');
  assert.equal(removed.path, `rest/v1/custom_scenarios?id=eq.${id}`);
  assert.equal(location.hash, '#scenarios');
  assert.ok(!$(`a[href="#scenario-${id}"]`), 'gone from Your own');
});

test('Settings opened from Mentoring leads back to it (owner, 11 Dec 2026)', async () => {
  location.hash = 'mentoring';
  await sleep(40);
  location.hash = 'settings';
  await sleep(20);
  const back = $('.back-link');
  assert.equal(back.textContent, '‹ Mentoring');
  assert.equal(back.getAttribute('href'), '#mentoring');
  assert.equal($('.tab-bar a[aria-current="page"]').textContent, 'Mentoring');
  location.hash = 'activities';
  await sleep(20);
  location.hash = 'settings';
  await sleep(20);
  assert.equal($('.back-link').textContent, '‹ Activities');
});

test('Settings has Sign out, which goes back to the sign-in screen', async () => {
  location.hash = 'settings';
  await sleep(20);
  assert.equal($('[data-action="show-old-passcode"]'), null, 'no old passcode button (SB-P)');
  const { state } = await import('../src/state.js');
  state.pendingChanges = { 1.1: { s: 'c', n: '', t: 5 } };
  click($('[data-action="account-sign-out"]'));
  assert.match($('dialog.ask-first').textContent, /haven’t uploaded yet/, 'asks first (UR-M)');
  click($('.ask-first__keep'));
  await sleep(10);
  assert.ok($('[data-action="account-sign-out"]'), 'Stay keeps the account open');
  click($('[data-action="account-sign-out"]'));
  click($('.ask-first__go'));
  await sleep(20);
  assert.ok($('#email-sign-in-form'), 'the sign-in screen shows');
  assert.equal(localStorage.getItem(SUPABASE_SESSION_KEY), null, 'the session is forgotten');
  assert.ok(requests.some((request) => request.path === 'auth/v1/logout'));
});

test('"Ask the owner to reset it" asks for the email first', async () => {
  $('#sign-in-email').value = '';
  click($('[data-action="ask-password-reset"]'));
  await sleep(20);
  assert.match($('.warning-message').textContent, /Type the email you sign in with/);
});

test('a wrong password is refused with a plain message; the right one opens the account', async () => {
  $('#sign-in-email').value = 'alex@example.com';
  $('#sign-in-password').value = 'wrong-password';
  submit($('#email-sign-in-form'));
  await sleep(20);
  assert.match($('.warning-message').textContent, /don’t match an account/);
  assert.equal($('#sign-in-email').value, 'alex@example.com');
  $('#sign-in-password').value = 'right-password';
  submit($('#email-sign-in-form'));
  await sleep(30);
  assert.ok($('.guideline-row'), 'an account with progress opens straight away');
});
