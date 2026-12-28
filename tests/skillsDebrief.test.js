/*
 * Behaviour check of mentoring debriefs in the Skills tab (feature 30, SK-AK, docs/skills-log.md)
 * in a simulated browser with a fake Supabase that keeps a mentor link and its debriefs: a
 * debrief the mentor wrote reaches the mentee's log, the mentee adds their patient details on
 * their phone, and a debrief written on the form is saved for both.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY, SKILL_PATIENTS_KEY } from '../src/constants.js';
import { debriefEntryId } from '../src/debriefLog.js';
import { DEBRIEF_TEMPLATE } from '../src/mentoring/items.js';
import { state } from '../src/state.js';

const KIM = {
  email: 'kim@example.test',
  password: 'river-stone-path',
  userId: 'user-kim',
  name: 'Kim',
};
const DANA = 'user-dana';
const OLD_ID = '0a1b2c3d-1111-4222-8333-444455556666';
const AT = new Date('2026-12-17T14:30').getTime();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The pair's debriefs as the mentoring space keeps them; the first written by Dana, the mentor.
const items = [
  {
    id: OLD_ID,
    kind: 'debrief',
    mentor_id: DANA,
    mentee_id: KIM.userId,
    body: {
      date: '2026-12-17',
      notes: [{ heading: 'What happened', text: 'Chest pain, STEMI' }],
      guidelines: ['cpg-3-3', 'cpg-3-14'],
      log: {
        at: AT,
        savedAt: Date.now(), // still open to change (feature 51)
        onCare: 'mentee',
        roles: { mentor: 'paramedic' },
        skills: [
          {
            id: 'iv',
            attempts: 1,
            success: true,
            complication: '',
            level: 'supervised',
            by: 'mentee',
          },
          { id: 'ecg', attempts: 1, success: true, complication: '', by: 'mentor' },
        ],
        meds: [],
        guidelines: [
          { id: 'cpg-3-3', deviated: false, why: '' },
          { id: 'cpg-3-14', deviated: false, why: '' },
        ],
      },
    },
    done: true,
    created_by: DANA,
    updated_by: DANA,
  },
];
const LATE_ITEM = structuredClone(items[0]);
let isReplyLost = false; // the item is saved, but the phone never hears so
const itemRequests = [];
const shareRequests = []; // share_job calls: none for a debrief with a mentor
const learnRequests = []; // add_to_learn calls (AC-H)
const links = [{ person: DANA, name: 'Dana', relation: 'mentor' }];
const keptDebriefs = []; // kept_debriefs rows: debriefs whose link has gone (SK-BY)
const accounts = fakeAccountDatabase([KIM]);
accounts.rowsOf(KIM.userId).seed = { s: 'i', n: '', t: 1 }; // an account already set up

/** The fake Supabase: Kim's account and entries, her link to Dana, and the pair's items. */
function answer(path, options) {
  const method = options.method || 'GET';
  if (path.startsWith('rest/v1/rpc/my_mentor_links')) {
    return reply(200, links);
  }
  if (path.startsWith('rest/v1/mentor_links') && method === 'DELETE') {
    // The database deletes the pair's space with the link.
    links.splice(0, links.length, ...links.filter(({ person }) => person !== DANA));
    items.splice(0, items.length, ...items.filter((item) => item.mentor_id !== DANA));
    return reply(204, null);
  }
  if (path.startsWith('rest/v1/kept_debriefs')) {
    if (method === 'DELETE') keptDebriefs.splice(0);
    return reply(200, /offset=[1-9]/.test(path) ? [] : [...keptDebriefs]);
  }
  if (path.startsWith('rest/v1/rpc/crew_for_job')) {
    return reply(200, [{ person: DANA, name: 'Dana' }]);
  }
  if (path.startsWith('rest/v1/rpc/share_job')) shareRequests.push(options.body);
  if (path.startsWith('rest/v1/rpc/add_to_learn')) {
    learnRequests.push(JSON.parse(options.body));
    return reply(200, 1);
  }
  if (!path.startsWith('rest/v1/mentoring_items')) return accounts.answer(path, options);
  const body = options.body ? JSON.parse(options.body) : null;
  itemRequests.push({ path, method, body });
  const id = new URLSearchParams(path.split('?')[1]).get('id');
  const found = id && items.find((item) => `eq.${item.id}` === id);
  if (method === 'POST' && items.some((item) => item.id === body.id)) return reply(409, {});
  if (method === 'POST') items.push({ ...body, created_by: KIM.userId, updated_by: KIM.userId });
  else if (method === 'PATCH') Object.assign(found, body, { updated_by: KIM.userId });
  else if (method === 'DELETE') items.splice(items.indexOf(found), 1);
  else {
    const kind = path.includes('kind=eq.debrief') ? ['debrief'] : ['debrief', 'debrief_headings'];
    const offset = Number(new URLSearchParams(path.split('?')[1]).get('offset') || 0);
    return reply(200, offset ? [] : items.filter((item) => kind.includes(item.kind)));
  }
  if (method === 'POST' && isReplyLost) throw new TypeError('Failed to fetch');
  return reply(201, null);
}

let $;
let click;
let dom;
const $$ = (selector) => [...dom.window.document.querySelectorAll(selector)];
const withText = (selector, text) =>
  $$(selector).find((element) => element.textContent.includes(text));
const pressed = (selector) =>
  $$(selector)
    .filter((element) => element.getAttribute('aria-pressed') === 'true')
    .map((element) => element.textContent.trim());

/** What each person did for each skill, by the selects on the form. */
const parts = () => $$('[data-skills-part]').map((select) => select.selectedOptions[0].textContent);

/** Sets a person's part in the skill at `index`. */
async function setPartOf(index, who, value) {
  const select = $(`[data-skills-part="${who}"][data-index="${index}"]`);
  select.value = value;
  select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  await sleep(20);
}

/** Types into a text box. */
function typeInto(box, text) {
  box.value = text;
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
}

/** Clicks an element, then lets the app redraw (and read the fake database). */
async function tap(element, wait = 30) {
  assert.ok(element, 'the element to tap is on screen');
  click(element);
  await sleep(wait);
}

before(async () => {
  let submit;
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer,
  }));
  await import('../src/main.js');
  $('#sign-in-email').value = KIM.email;
  $('#sign-in-password').value = KIM.password;
  submit($('#email-sign-in-form'));
  await sleep(120);
});

test('a debrief the mentor wrote is in the mentee’s log, confirmed, with a dot (SK-AK)', async () => {
  const skillsTab = withText('.tab-bar__tab', 'Skills');
  assert.ok(skillsTab.querySelector('.tab-bar__dot'), 'the Skills tab has a dot');
  location.hash = 'skills';
  await sleep(60);
  const entry = $('.skills-entry');
  assert.match(entry.textContent, /IV cannulation/);
  assert.match(entry.textContent, /Debrief with Dana/);
  assert.match(entry.textContent, /Confirmed by your mentor ✓/);
  assert.match($('.skills-debrief-ask').textContent, /Dana logged a debrief\s+with you/);
});

test('the mentee adds their patient details on the phone; nothing shared changes', async () => {
  await tap(withText('.skills-debrief-ask button', 'Add patient details'), 80);
  assert.equal($('.skills-form__title').textContent, 'Debrief with Dana');
  assert.deepEqual(pressed('[data-action="skills-crew"]'), ['On care'], 'Kim was on care');
  assert.deepEqual(parts(), [
    'Did it, supervised by Dana',
    'Supervising',
    'Witnessed it',
    'Did it',
  ]);
  assert.equal($('[data-skills-text="debrief-note"]').value, 'Chest pain, STEMI');
  assert.match($('.skills-check').textContent, /Confirmed by Dana/);
  await tap($('[data-action="skills-patient"][data-field="ageBand"][data-value="65-plus"]'));
  const writesBefore = itemRequests.filter((request) => request.method !== 'GET').length;
  await tap($('[data-action="skills-save"]'), 60);
  await tap($('[data-action="skills-saved-done"]'), 60);
  assert.equal(
    itemRequests.filter((request) => request.method !== 'GET').length,
    writesBefore,
    'only the patient changed, so the debrief stays confirmed',
  );
  assert.ok($('.skills-home'), 'Done goes back to Skills');
  assert.equal($('.skills-debrief-ask'), null, 'asked no more');
  const onPhone = JSON.parse(localStorage.getItem(SKILL_PATIENTS_KEY))[KIM.userId];
  assert.equal(onPhone[debriefEntryId(OLD_ID)].ageBand, '65-plus');
});

test('a new debrief from Mentoring: done by either, saved once for both, waits for the mentor', async () => {
  location.hash = `skills-debrief/new/${DANA}:${KIM.userId}`;
  await sleep(80);
  assert.equal($('.skills-form__title').textContent, 'Debrief with Dana');
  assert.equal($('.skills-type'), null, 'a debrief is a Job');
  assert.deepEqual(
    $$('[data-skills-text="debrief-note"]').map(
      (box) => box.closest('label').firstChild.textContent,
    ),
    DEBRIEF_TEMPLATE,
    'the pair’s structure (the template here)',
  );
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="io"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="cpr"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  await setPartOf(1, DANA, 'did');
  await setPartOf(1, 'me', 'witnessed');
  const box = $('[data-skills-text="debrief-note"]');
  box.value = 'Arrest at the gym';
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await tap($('[data-action="skills-learn-toggle"][data-guideline="cpg-3-14"]'));
  await tap($('[data-action="skills-save"]'), 60);
  await tap($('[data-action="skills-saved-done"]'), 60);
  assert.deepEqual(
    learnRequests,
    [{ person: DANA, guideline_ids: ['cpg-3-14'] }],
    'the guidelines to learn go into Dana’s Learn next too (AC-H)',
  );
  const posted = itemRequests.find((request) => request.method === 'POST');
  assert.equal(posted.body.kind, 'debrief');
  assert.equal(posted.body.done, false, 'a mentee’s debrief waits for the mentor');
  assert.deepEqual(
    posted.body.body.log.skills.map(({ id, doers }) => [id, doers[0].who, doers[0].by]),
    [
      ['io', 'mentee', 'mentor'],
      ['cpr', 'mentor', ''],
    ],
  );
  assert.deepEqual(posted.body.body.notes, [
    { heading: DEBRIEF_TEMPLATE[0], text: 'Arrest at the gym' },
  ]);
  const entry = JSON.parse(localStorage.getItem('cpg-tracker') || 'null');
  assert.equal(entry, null, 'nothing else kept by name');
});

test('the new debrief is in the mentee’s own log: IO done, CPR observed', async () => {
  location.hash = 'skills';
  await sleep(60);
  const newest = $('.skills-entry');
  assert.match(newest.textContent, /IO access, CPR/);
  assert.match(newest.textContent, /Debrief with Dana/);
  assert.doesNotMatch(newest.textContent, /Confirmed/);
  const factsOf = async (skill) => {
    location.hash = `skills/skill/${skill}`;
    await sleep(40);
    return $('.skills-facts').textContent;
  };
  assert.match(await factsOf('io'), /Last used on a job.*today/s, 'done by you');
  assert.match(await factsOf('cpr'), /on a jobNone logged/, 'witnessed is not used (SK-AW)');
  location.hash = 'skills';
  await sleep(40);
});

test('a debrief deleted in the form goes from the mentoring space and the log', async () => {
  await tap($('.skills-entry'), 80);
  assert.equal($('.skills-form__title').textContent, 'Debrief with Dana');
  const deleting = tap($('[data-action="skills-delete"]'));
  await sleep(20);
  assert.match(
    $('dialog.ask-first').textContent,
    /from your mentoring space, your skills log and Dana’s/,
  );
  click(withText('.ask-first__form button', 'Delete'));
  await deleting;
  await sleep(60);
  assert.ok(itemRequests.some((request) => request.method === 'DELETE'));
  assert.equal(items.length, 1);
  assert.equal($$('.skills-entry').length, 1, 'the old debrief stays');
});

test('a mentor saving a mentee’s debrief confirms it, with nothing else changed (SK-AK)', async () => {
  links.push({ person: 'user-sam', name: 'Sam', relation: 'mentee' });
  items.push({
    id: 'sam-debrief',
    kind: 'debrief',
    mentor_id: KIM.userId,
    mentee_id: 'user-sam',
    body: {
      date: '2026-12-10',
      notes: [],
      guidelines: [],
      log: {
        at: AT - 7 * 24 * 3600 * 1000,
        savedAt: Date.now(),
        onCare: 'mentee',
        roles: { mentee: 'graduate' },
        skills: [{ id: 'iv', attempts: 1, success: true, complication: '', by: 'mentee' }],
        meds: [],
        guidelines: [],
      },
    },
    done: false,
    created_by: 'user-sam',
    updated_by: 'user-sam',
  });
  location.hash = `skills-debrief/sam-debrief/${KIM.userId}:user-sam`;
  await sleep(80);
  assert.equal($('.skills-form__title').textContent, 'Debrief with Sam');
  assert.deepEqual(pressed('[data-action="skills-crew"]'), ['Offsider'], 'Sam was on care');
  assert.match($('.skills-check').textContent, /Saving confirms/);
  await tap($('[data-action="skills-save"]'), 60);
  await tap($('[data-action="skills-saved-done"]'), 60);
  const patched = itemRequests.findLast((request) => request.method === 'PATCH');
  assert.equal(patched.body.done, true);
  assert.equal(items.find((item) => item.id === 'sam-debrief').updated_by, KIM.userId);
});

/** The headings of the form's sections and of the rows in them, in order. */
const sections = () =>
  $$('.skills-log-form :is(.skills-label > span, .log-fold > span:first-child, .log-note h3)').map(
    (label) => label.textContent,
  );

test('one form: + Log with a mentor and the debrief shared is the same as Mentoring’s (SK-AS)', async () => {
  location.hash = `skills-debrief/new/${DANA}:${KIM.userId}`;
  await sleep(80);
  const fromMentoring = sections();
  const basics = $('.skills-basics-section').textContent.replace(/\s+/g, ' ');
  location.hash = 'skills';
  await sleep(60);
  state.skillDraft = null;
  await tap($('[data-action="skills-log-new"]'));
  assert.equal($('[data-skills-text="debrief-note"]'), null, 'a button at first, on every Job');
  await tap($('[data-action="skills-note-open"][data-field="debrief"]'));
  assert.equal($$('[data-skills-text="debrief-note"]').length, DEBRIEF_TEMPLATE.length);
  assert.equal($('[data-action="skills-debriefing"]'), null, 'nobody to share it with yet');
  await tap($('[data-action="skills-picker"][data-picker="person"]'), 60);
  await tap(withText('[data-action="skills-pick-person"]', 'Dana'));
  assert.equal($('[data-action="skills-debriefing"]').getAttribute('aria-checked'), 'false');
  await tap($('[data-action="skills-picker"][data-picker="skill"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="iv"]'));
  await tap($('[data-action="skills-toggle-skill"][data-skill="cpr"]'));
  await tap($('.skills-done-bar [data-action="skills-picker"]'));
  await setPartOf(1, 'me', 'witnessed');
  await setPartOf(1, DANA, 'did');
  await tap($('[data-action="skills-debriefing"]'), 60);
  assert.deepEqual(sections(), fromMentoring, 'the same sections in the same order');
  assert.match(basics, /Also\s+on this job\s*Dana/);
  assert.match($('.skills-basics-section').textContent, /Saved for both of you/);
  typeInto($('[data-skills-text="debrief-note"]'), 'Fall at home');
  await tap($('[data-action="skills-note-open"][data-field="notes"]'));
  typeInto($('[data-skills-text="notes"]'), 'Good handover');
  await tap($('[data-action="skills-note-open"][data-field="quotes"]'));
  typeInto($('[data-skills-text="quote"]'), 'I bounced');
  // Not shared, then shared again: a plain Job between, and what was typed stays.
  await tap($('[data-action="skills-debriefing"]'), 60);
  assert.match($('.skills-basics-section').textContent, /asked to add it/, 'a plain Job again');
  assert.equal($('[data-skills-text="debrief-note"]').value, 'Fall at home');
  assert.deepEqual(state.skillDraft.skills[1].witnesses, ['me'], 'who did what stays');
  await tap($('[data-action="skills-debriefing"]'), 60);
  assert.equal($('[data-skills-text="debrief-note"]').value, 'Fall at home');
  await tap($('[data-action="skills-save"]'), 80);
  assert.match(
    $('.log-saved').textContent,
    /It’s in Dana’s Skills and in Mentoring › Debriefs too/,
  );
  await tap($('[data-action="skills-saved-done"]'), 60);
  const posted = itemRequests.findLast((request) => request.method === 'POST').body;
  assert.equal(posted.kind, 'debrief');
  assert.equal(posted.mentor_id, DANA);
  assert.deepEqual(posted.body.notes, [{ heading: DEBRIEF_TEMPLATE[0], text: 'Fall at home' }]);
  assert.equal(posted.body.log.notes, 'Good handover', 'Additional notes are kept beside it');
  assert.deepEqual(posted.body.log.quotes, [{ text: 'I bounced' }], 'and quotes (SK-BW)');
  assert.deepEqual(shareRequests, [], 'straight into both logs, not offered as well');
  assert.ok($('.skills-home'), 'back on the Skills home');
  assert.match($('.skills-entry').textContent, /Debrief with Dana/);
});

test('one debrief is saved for two taps, or when the first reply is lost (F30)', async () => {
  const before = items.length;
  const { openDebrief, saveDebrief } = await import('../src/debriefState.js');
  assert.equal(await openDebrief(`skills-debrief/new/${DANA}:${KIM.userId}`), '');
  location.hash = 'skills-log';
  await sleep(40);
  typeInto($('[data-skills-text="debrief-note"]'), 'Good teamwork');
  isReplyLost = true;
  await assert.rejects(saveDebrief());
  isReplyLost = false;
  const save = $('[data-action="skills-save"]');
  click(save);
  assert.equal(save.textContent, 'Saving…');
  click(save);
  await sleep(80);
  assert.equal(items.length, before + 1);
});

test('removing the mentor deletes the debriefs, but the jobs stay whole in Skills (SK-BU)', async () => {
  const { removeMentorLink } = await import('../src/mentorEvents.js');
  const jobs = Object.keys(state.entries).filter((id) => id.startsWith('skill-log-d')).length;
  const button = dom.window.document.createElement('button');
  Object.assign(button.dataset, { person: DANA, relation: 'mentor', name: 'Dana' });
  const removing = removeMentorLink(button, () => {});
  await sleep(20);
  assert.match($('dialog.ask-first').textContent, /jobs you logged together stay in your Skills/);
  click(withText('.ask-first__form button', 'Remove'));
  await removing;
  assert.equal(
    links.some(({ person }) => person === DANA),
    false,
    'the link has gone',
  );
  location.hash = 'skills';
  await sleep(60);
  const old = $(`[data-entry="${debriefEntryId(OLD_ID)}"]`);
  assert.match(old.textContent, /IV cannulation.*Debrief with Dana.*Confirmed by your mentor/s);
  assert.equal(
    Object.entries(state.entries).filter(([id, { n }]) => id.startsWith('skill-log-d') && n).length,
    jobs - 1,
    'every job is still there but the one deleted before',
  );
  await tap(old, 60);
  assert.equal($('.skills-form__title').textContent, 'Edit entry · Job');
  assert.deepEqual(parts(), [
    'Did it, supervised by Dana',
    'Supervising',
    'Witnessed it',
    'Did it',
  ]);
  assert.equal($('[data-skills-text="debrief-note"]').value, 'Chest pain, STEMI');
  assert.deepEqual(
    pressed('[data-action="skills-patient"][data-field="ageBand"]'),
    ['65+'],
    'the patient details are still on this phone',
  );
  await tap($('[data-action="skills-save"]'), 60);
  await tap($('[data-action="skills-saved-done"]'), 60);
  assert.deepEqual(shareRequests, [], 'never offered to Dana again');
});

test('a debrief that arrives after the link was removed says so, with a dot, until Open or OK (SK-CH)', async () => {
  const { syncDebriefs, lateDebriefs } = await import('../src/debriefState.js');
  const lateRow = (item_id, writer) => ({
    item_id,
    other_name: 'Dana',
    item: {
      ...structuredClone(LATE_ITEM),
      id: item_id,
      created_by: writer,
    },
  });
  const ids = ['1', '2', '3'].map((digit) => `${digit}f1b2c3d-1111-4222-8333-444455556666`);
  keptDebriefs.push(lateRow(ids[0], DANA), lateRow(ids[1], DANA), lateRow(ids[2], KIM.userId));
  location.hash = 'activities';
  await sleep(40);
  const { redrawAfterDebriefs } = await import('../src/navigation.js');
  await syncDebriefs(redrawAfterDebriefs, true);
  assert.match($('.tab-bar a[href="#skills"]').textContent, /\(new\)/, 'the tab has its dot');
  location.hash = 'skills';
  await sleep(40);
  const cards = () =>
    $$('.skills-debrief-ask').filter((card) => /was removed/.test(card.textContent));
  assert.equal(cards().length, 2, 'not for one Kim wrote herself');
  assert.match(
    cards()[0].textContent.replace(/\s+/g, ' '),
    /^Dana logged a debrief with you before your mentoring link was removed\. It’s in your entries\. ?Open ?OK$/,
  );
  await syncDebriefs(redrawAfterDebriefs, true); // the database lets go of them; the message stays
  assert.equal(cards().length, 2);
  const [first, second] = lateDebriefs().map(({ entryId }) => entryId);
  await tap($(`[data-action="skills-late-ok"][data-entry="${first}"]`), 40);
  assert.equal(cards().length, 1);
  await tap($(`.skills-debrief-ask [data-action="skills-edit"][data-entry="${second}"]`), 60);
  assert.equal($('.skills-form__title').textContent, 'Edit entry · Job');
  assert.deepEqual(lateDebriefs(), [], 'opened, so not said again');
});
