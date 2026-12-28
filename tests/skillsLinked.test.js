/*
 * Behaviour check of jobs that stay linked once added (SK-BX, docs/skills-log.md) in a simulated
 * browser with a fake Supabase: the other person's change is offered, taken or left; a change here
 * is said to go to them; a supervisor who added the job has confirmed it; and a debrief whose
 * mentoring link went before this phone read it still arrives in Skills (SK-BY).
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY } from '../src/constants.js';
import { copyFor, versionFor } from '../src/sharedJobs.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'river-stone',
  userId: 'user-alex',
  name: 'Alex',
};
const DANA = { id: 'user-dana', name: 'Dana' };
const ME = { id: ALEX.userId, name: ALEX.name };
const AT = new Date('2026-12-24T09:00').getTime();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const accounts = fakeAccountDatabase([ALEX]);
const stored = accounts.rowsOf(ALEX.userId);

/** Alex's job, supervised by Dana, who has added it. */
const job = (attempts = 1) => ({
  v: 1,
  type: 'job',
  at: AT,
  savedAt: Date.now(), // still open to change (feature 51)
  crew: 'oncare',
  people: [{ ...DANA, first: true }],
  skills: [
    {
      id: 'iv',
      attempts,
      success: true,
      complication: 'my note',
      level: 'supervised',
      doers: [[0, 1, attempts, 1]],
    },
  ],
  meds: [],
  guidelines: [],
});
stored['skill-log-a1'] = { s: 'i', n: JSON.stringify(job()), t: 1 };
/** Alex's job as Dana keeps it, sent back for Alex to compare. */
const danasVersion = (record) => versionFor(copyFor(record, ME, DANA), DANA, ME);
const link = {
  id: 'link-1',
  entry_id: 'skill-log-a1',
  other_id: DANA.id,
  other_name: 'Dana',
  their_body: danasVersion(job()),
  their_version: 1,
  seen: 0,
  updated_at: '2026-12-25T00:00:00Z',
};
const ITEM_ID = '3f2c9a10-55aa-4b7e-9c1d-0123456789ab';
const kept = [
  {
    item_id: ITEM_ID,
    other_name: 'Moa',
    item: {
      id: ITEM_ID,
      kind: 'debrief',
      mentor_id: 'user-moa',
      mentee_id: ALEX.userId,
      body: {
        date: '2026-12-20',
        notes: [{ heading: 'What happened', text: 'Long extrication' }],
        guidelines: [],
        log: {
          at: AT - 1e8,
          onCare: 'mentee',
          skills: [
            { id: 'ecg', doers: [{ who: 'mentee', by: 'mentor', attempts: 1, success: true }] },
          ],
          meds: [],
          guidelines: [],
        },
      },
      done: true,
      created_by: 'user-moa',
      updated_by: 'user-moa',
    },
  },
];
const calls = [];
let skew = 0; // how far this phone's clock has been moved on
const realNow = Date.now;
Date.now = () => realNow() + skew;

/** The fake Supabase: Alex's account, the one linked job and the kept debrief. */
function answer(path, options) {
  if (path.startsWith('rest/v1/kept_debriefs')) {
    if (options.method === 'DELETE') kept.length = 0;
    return reply(200, [...kept]);
  }
  if (path.startsWith('rest/v1/mentoring_items') || path.startsWith('rest/v1/shared_jobs')) {
    return reply(200, []);
  }
  if (!path.startsWith('rest/v1/rpc/')) return accounts.answer(path, options);
  const name = path.slice('rest/v1/rpc/'.length).split('?')[0];
  const args = options.body ? JSON.parse(options.body) : {};
  calls.push([name, args]);
  if (name === 'linked_jobs') return reply(200, [{ ...link }]);
  return reply(200, []);
}

let $;
let click;
let dom;
const callsOf = (name) => calls.filter(([called]) => called === name).map(([, args]) => args);
const withText = (selector, text) =>
  [...dom.window.document.querySelectorAll(selector)].find((element) =>
    element.textContent.includes(text),
  );
async function tap(element, wait = 60) {
  assert.ok(element, 'the element to tap is on screen');
  click(element);
  await sleep(wait);
}
/** Has Dana's app send another version, then this phone read it (as after 15 seconds). */
async function danaChanges(record) {
  Object.assign(link, {
    their_body: danasVersion(record),
    their_version: link.their_version + 1,
    updated_at: `2026-12-25T00:00:0${link.their_version}Z`,
  });
  skew += 20000;
  location.hash = 'activities';
  await sleep(30);
  location.hash = 'skills';
  await sleep(80);
}

before(async () => {
  let submit;
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer,
  }));
  await import('../src/main.js');
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(150);
  location.hash = 'skills';
  await sleep(80);
});

/** The card asking about a linked job; the late debrief's message (SK-CH) is another. */
const changeAsk = () => {
  const button = $('[data-action="skills-linked-open"]');
  return button && button.closest('.skills-debrief-ask');
};

test('a supervisor who added the job has confirmed what they supervised', async () => {
  assert.equal(changeAsk(), null, 'they say the same: nothing to ask');
  assert.deepEqual(callsOf('see_linked_job')[0], {
    job: 'link-1',
    version: 1,
    taken: callsOf('see_linked_job')[0].taken,
  });
  const row = withText('.skills-entry', 'With Dana');
  assert.match(row.textContent, /Confirmed by Dana ✓/);
  await tap(row);
  assert.match($('.skills-footer--after').textContent, /IV cannulation: confirmed by Dana ✓/);
  assert.equal($('[data-action="skills-check"]'), null, 'nothing left to ask a mentor for');
  await tap($('.log-header__close'));
});

test('a change of theirs is offered, checked in the form, and taken', async () => {
  await danaChanges(job(2));
  const ask = changeAsk();
  assert.match(ask.textContent, /Dana\s+changed the job on 24 Dec.*Changed: IV cannulation/s);
  assert.doesNotMatch(withText('.skills-entry', 'With Dana').textContent, /Confirmed/, 'not now');
  await tap(withText('.skills-debrief-ask button', 'Check and update'));
  assert.match($('.skills-from-scenario').textContent, /Dana’s change is filled in/);
  assert.equal($('.skills-stepper span').textContent, '2 attempts');
  assert.equal($('[data-skills-text="complication"]').value, 'my note', 'my own note stays');
  assert.match($('.skills-save-status').textContent, /changes are not saved/);
  await tap($('[data-action="skills-save"]'));
  assert.match($('.log-saved').textContent, /confirmed by Dana/, 'and so confirmed again');
  assert.doesNotMatch($('.log-saved').textContent, /offered your change/);
  await tap($('[data-action="skills-saved-done"]'));
  assert.equal(changeAsk(), null);
  assert.deepEqual(callsOf('see_linked_job').at(-1), {
    job: 'link-1',
    version: 2,
    taken: callsOf('see_linked_job').at(-1).taken,
  });
  assert.equal(callsOf('share_job').at(-1).job.skills[0].attempts, 2);
});

test('a change can be left; a change here is offered to them', async () => {
  await danaChanges(job(3));
  await tap(withText('.skills-debrief-ask button', 'Leave mine'));
  assert.equal(changeAsk(), null);
  assert.deepEqual(callsOf('see_linked_job').at(-1), {
    job: 'link-1',
    version: 3,
    taken: callsOf('see_linked_job').at(-1).taken,
  });
  await tap(withText('.skills-entry', 'With Dana'));
  await tap($('[data-action="skills-attempts"][data-step="-1"]'));
  await tap($('[data-action="skills-save"]'));
  assert.match($('.log-saved').textContent, /Dana will be offered your change/);
  await tap($('[data-action="skills-saved-done"]'));
});

test('what is written later is offered too, put with your own; private notes never go (SK-CO)', async () => {
  await tap(withText('.skills-entry', 'With Dana'));
  assert.match(
    $('.skills-form-written, #skills-form-written').parentElement.textContent,
    /Shared with Dana/,
  );
  await tap($('[data-action="skills-note-open"][data-field="notes"]'));
  await tap($('[data-action="skills-note-open"][data-field="privateNotes"]'));
  const type = (field, text) => {
    const box = $(`[data-skills-text="${field}"]`);
    box.value = text;
    box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  };
  type('notes', 'Alex: allergic to latex');
  type('privateNotes', 'ask about my nerves');
  const privateBox = $('.log-note--private');
  assert.match(privateBox.textContent, /Private notes.*Only you see these/s);
  assert.ok(
    privateBox.querySelector('.log-note__lock'),
    'a padlock, and a colour of its own (SK-CP)',
  );
  assert.equal(
    dom.window.document.querySelectorAll('.log-note--private').length,
    1,
    'on no note that is shared',
  );
  await tap($('[data-action="skills-save"]'));
  await tap($('[data-action="skills-saved-done"]'));
  const sent = callsOf('share_job').at(-1).job;
  assert.equal(sent.notes, 'Alex: allergic to latex');
  assert.doesNotMatch(JSON.stringify(calls), /nerves/);
  await sleep(1000);
  assert.match(stored['skill-log-a1'].n, /nerves/, 'kept in my own log');

  await danaChanges({ ...job(3), notes: 'Dana: wife called us' });
  assert.match(changeAsk().textContent, /Changed:.*the notes/);
  await tap(withText('.skills-debrief-ask button', 'Check and update'));
  assert.equal(
    $('[data-skills-text="notes"]').value,
    'Alex: allergic to latex\nDana: wife called us',
  );
  assert.equal($('[data-skills-text="privateNotes"]').value, 'ask about my nerves');
  assert.match($('.skills-from-scenario').textContent, /What you added is still here/);
  await tap($('[data-action="skills-save"]'));
  await tap($('[data-action="skills-saved-done"]'));
  assert.equal(changeAsk(), null);
});

test('their first change never undoes mine made since they added it (SK-CO)', async () => {
  // As the database gives it: what Dana added, before either changed anything.
  const { codesOf } = await import('../src/linkedJobs.js');
  Object.assign(link, { taken: codesOf(job(1), ALEX.userId), seen: link.their_version });
  stored['skill-log-a1'] = { s: 'i', n: JSON.stringify(job(3)), t: Date.now() + 1e7 };
  const { syncNow } = await import('../src/sync.js');
  await syncNow();
  await danaChanges({ ...job(1), notes: 'Dana: warm' });
  assert.match(changeAsk().textContent, /Changed: the notes\./, 'not the attempts');
  await tap(withText('.skills-debrief-ask button', 'Check and update'));
  assert.equal($('.skills-stepper span').textContent, '3 attempts');
  await tap($('[data-action="skills-save"]'));
  await tap($('[data-action="skills-saved-done"]'));
  const seen = callsOf('see_linked_job').at(-1);
  assert.ok(seen.taken.length > 5, 'and the database keeps what was taken in, for my other phone');
});

test('a debrief from a mentoring link that went first still arrives in Skills (SK-BY)', async () => {
  const row = withText('.skills-entry', 'Moa');
  assert.ok(row, 'the job is in Skills');
  assert.ok(withText('.skills-debrief-ask', 'Moa logged a debrief'), 'and is told about (SK-CH)');
  assert.match(row.textContent, /12-lead ECG/);
  assert.match(row.textContent, /Confirmed by your mentor/);
  assert.equal(kept.length, 0, 'the database keeps it no longer');
});
