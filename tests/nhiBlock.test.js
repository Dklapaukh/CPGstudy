/*
 * An NHI number typed in the app is never saved, sent or kept on the phone (feature 53, docs/nhi-block.md),
 * in a simulated browser with a fake Supabase: the log form, guideline notes and comments, a verbal
 * scenario's Finish form and Write your own. Mentoring and the editor page are in their own tests.
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY, SKILL_LOG_ENTRY_PREFIX } from '../src/constants.js';
import { state } from '../src/state.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'river-stone-path',
  userId: 'user-alex',
  name: 'Alex',
};
const NHI = 'ZZZ0016'; // kept for tests by Health NZ
const NOTE_ID = 'cpg-1-2';
const database = fakeAccountDatabase([ALEX]);
const stored = database.rowsOf(ALEX.userId);
stored.seed = { s: 'i', n: '', t: 1 };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let $;
let click;
let dom;

async function open(hash) {
  dom.window.location.hash = hash;
  await sleep(60);
}
async function tap(selector) {
  assert.ok($(selector), `${selector} is on the screen`);
  click($(selector));
  await sleep(60);
}
function typeInto(selector, value) {
  const box = $(selector);
  assert.ok(box, `${selector} is on the screen`);
  box.focus();
  box.value = value;
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
}

/** The pop-up is up, with one way on; taps it. */
async function goBackFromPopUp() {
  assert.match(
    $('.ask-first').textContent,
    /This looks like an NHI number\. Take it out to save\./,
  );
  assert.equal($('.ask-first').querySelectorAll('button').length, 1, 'no "Save anyway"');
  await tap('.ask-first button');
  assert.equal($('.ask-first'), null);
}
const loggedEntries = () =>
  Object.keys(state.entries).filter((id) => id.startsWith(SKILL_LOG_ENTRY_PREFIX));
/** Everything on this phone and in the database, as text. */
const everythingKept = () => JSON.stringify([{ ...dom.window.localStorage }, stored]);

before(async () => {
  let submit;
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer: database.answer,
  }));
  await import('../src/main.js');
  await sleep(50);
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(100);
});

beforeEach(() => $('.ask-first')?.remove());

test('the log form won’t save an NHI; the rest of the entry stays, and it is not kept in the draft', async () => {
  await open('skills');
  await tap('[data-action="skills-log-new"]');
  await tap('[data-action="skills-picker"][data-picker="skill"]');
  await tap('[data-action="skills-toggle-skill"][data-skill="iv"]');
  await tap('.skills-done-bar [data-action="skills-picker"]');
  typeInto('[data-skills-text="complication"]', `Blew for ${NHI} twice`);
  await sleep(1200); // the draft is kept on the phone, and a sync has had time to run
  assert.match(everythingKept(), /Blew for twice/, 'the draft is kept without it');
  assert.doesNotMatch(everythingKept(), new RegExp(NHI));
  await tap('[data-action="skills-save"]');
  await goBackFromPopUp();
  const box = $('[data-skills-text="complication"]');
  assert.equal(box.value, `Blew for ${NHI} twice`, 'still there to take out');
  assert.equal(dom.window.document.activeElement, box);
  assert.equal(box.value.slice(box.selectionStart, box.selectionEnd), NHI, 'selected');
  assert.equal(loggedEntries().length, 0);
  typeInto('[data-skills-text="complication"]', 'Blew twice');
  await tap('[data-action="skills-save"]');
  assert.equal($('.ask-first'), null);
  assert.equal(loggedEntries().length, 1, 'saved once it is out');
});

test('a guideline note is kept without the NHI; the pop-up comes on leaving the box', async () => {
  await open(NOTE_ID);
  await tap('#note-prompt');
  typeInto('#notes-input', `Seen with ${NHI} today`);
  assert.equal(state.entries[NOTE_ID].n, 'Seen with today');
  assert.match($('#updated-date').textContent, /without the NHI number/);
  await sleep(1200);
  assert.equal($('#notes-input').value, `Seen with ${NHI} today`, 'a sync leaves the box alone');
  $('#notes-input').blur();
  await sleep(400);
  await goBackFromPopUp();
  assert.equal(dom.window.document.activeElement, $('#notes-input'));
  await open('skills'); // leaves at once
  await sleep(400);
  assert.equal($('.ask-first'), null, 'nobody is held up');
  await open(NOTE_ID);
  assert.equal($('#notes-input').value, 'Seen with today');
  assert.equal(stored[NOTE_ID].n, 'Seen with today');
});

test('a comment on a point with an NHI stays in its panel', async () => {
  click($('.bullet-row .comment-button'));
  typeInto('#comment-panel-input', `As ${NHI}`);
  for (const button of ['[data-action="save-comment"]', '#comment-panel-report']) {
    await tap(button);
    await goBackFromPopUp();
    assert.equal($('#comment-panel').hidden, false);
    assert.equal($('#comment-panel-input').value, `As ${NHI}`);
  }
  await tap('[data-action="cancel-comment"]');
  assert.equal($('#notes-input').value, 'Seen with today');
});

test('a scenario’s Finish form won’t save an NHI', async () => {
  await open('scenario-long-lie');
  await tap('[data-action="scenario-finish"]');
  typeInto('#scenario-debrief-plus', `Like ${NHI}`);
  await tap('[data-action="scenario-finish-save"]');
  await goBackFromPopUp();
  assert.equal(state.entries['scenario-run-long-lie'], undefined);
  typeInto('#scenario-debrief-plus', 'Calm lead');
  await tap('[data-action="scenario-finish-save"]');
  assert.match(state.entries['scenario-run-long-lie'].n, /Calm lead/);
});

test('Write your own won’t send an NHI, nor keep it in the half-written form', async () => {
  await open('write-scenario');
  $('#custom-made-up').checked = true;
  $('#custom-made-up').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  typeInto('[data-draft="title"]', `Fall ${NHI}`);
  await sleep(800);
  await tap('[data-action="custom-scenario-save"]');
  await goBackFromPopUp();
  assert.equal($('[data-draft="title"]').value, `Fall ${NHI}`);
  assert.equal(state.customDraft.title, `Fall ${NHI}`, 'the open form is as typed');
  assert.doesNotMatch(everythingKept(), new RegExp(NHI));
});
