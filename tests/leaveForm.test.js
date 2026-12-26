/*
 * Leaving the log form (SK-CJ, src/leaveForm.js) in a simulated browser with a fake Supabase: an
 * empty entry is dropped, Close and Back ask about one with something in it, and pulling the form
 * down keeps a draft.
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY, DRAFTS_KEY } from '../src/constants.js';
import { state } from '../src/state.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'river-stone-path',
  userId: 'user-alex',
  name: 'Alex',
};
const database = fakeAccountDatabase([ALEX]);
database.rowsOf(ALEX.userId).seed = { s: 'i', n: '', t: 1 };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let $;
let click;
let dom;

async function tap(selector) {
  assert.ok($(selector), `${selector} is on the screen`);
  click($(selector));
  await sleep(60);
}

/** The phone's Back button. */
async function back() {
  dom.window.history.back();
  await sleep(120);
}

/** The words on the question's buttons, in order. */
const choices = () =>
  [...dom.window.document.querySelectorAll('.ask-first button')].map((button) =>
    button.textContent.trim(),
  );

const choose = (value) => tap(`.ask-first button[value="${value}"]`);
const keptDraft = () => (JSON.parse(localStorage.getItem(DRAFTS_KEY)) || {})[ALEX.userId]?.skill;

function typeInto(selector, value) {
  $(selector).value = value;
  $(selector).dispatchEvent(new dom.window.Event('input', { bubbles: true }));
}

const openNew = () => tap('[data-action="skills-log-new"]');

/** Opens a new entry and adds a skill to it. */
async function openWithSkill() {
  await openNew();
  await tap('[data-action="skills-picker"][data-picker="skill"]');
  await tap('[data-action="skills-toggle-skill"][data-skill="iv"]');
  await tap('.skills-done-bar [data-action="skills-picker"]');
}

/** Pulls the form down by `distance` pixels from `selector`, slowly, and lets go. */
async function pull(selector, distance) {
  const fire = (type, y, time) => {
    const event = new dom.window.Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'touches', { value: [{ clientX: 100, clientY: y }] });
    Object.defineProperty(event, 'timeStamp', { value: time });
    $(selector).dispatchEvent(event);
  };
  fire('touchstart', 20, 0);
  fire('touchmove', 20 + distance / 2, 1000);
  fire('touchmove', 20 + distance, 2000);
  fire('touchend', 20 + distance, 2000);
  await sleep(80);
}

before(async () => {
  let submit;
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer: database.answer,
  }));
  await import('../src/main.js');
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(80);
  location.hash = 'skills';
  await sleep(40);
});

beforeEach(() => {
  assert.ok($('.skills-home'), 'each test starts on the Skills home');
  state.skillDraft = null;
});

test('an empty entry is dropped without asking, by Close and by Back', async () => {
  await openNew();
  await tap('[data-action="skills-type"][data-type="sim"]');
  await tap('.log-header__close');
  assert.equal($('.ask-first'), null);
  assert.ok($('.skills-home'));
  assert.equal(state.skillDraft, null);
  await openNew();
  await back();
  assert.ok($('.skills-home'));
  assert.equal(state.skillDraft, null);
  assert.equal($('.skills-continue'), null, 'nothing to finish');
});

test('Close on one with something in it asks, and Keep writing stays', async () => {
  await openWithSkill();
  await tap('.log-header__close');
  assert.deepEqual(choices(), ['Save entry as it is', 'Keep as a draft', 'Keep writing', 'Delete']);
  await choose('stay');
  assert.ok($('.skills-log-form'));
  await tap('.log-header__close');
  await choose('draft');
  assert.ok($('.skills-continue'), 'the Skills home offers to finish it');
  assert.equal(keptDraft().skills[0].id, 'iv', 'on the phone');
  await openNew();
  assert.match($('.skills-items').textContent, /IV cannulation/, '+ Log goes back to it');
  await tap('.log-header__close');
  await choose('drop');
  assert.ok($('.skills-home'));
  assert.equal(state.skillDraft, null);
  assert.equal(keptDraft(), undefined);
});

test('Back asks the same, with the form still there; the choice then goes back', async () => {
  await openWithSkill();
  await back();
  assert.equal(choices().length, 4);
  assert.ok($('.skills-log-form'), 'the form stays under the question');
  assert.equal(location.hash, '#skills-log');
  await back();
  assert.equal($('.ask-first'), null, 'Back again puts the question away');
  assert.ok($('.skills-log-form'));
  await back();
  await choose('drop');
  await sleep(60);
  assert.ok($('.skills-home'));
  assert.equal(state.skillDraft, null);
});

test('with only a working impression there is not enough to save, so that is not offered', async () => {
  await openNew();
  typeInto('[data-skills-text="complaint"]', 'Chest pain');
  await tap('.log-header__close');
  assert.deepEqual(choices(), ['Keep as a draft', 'Keep writing', 'Delete']);
  await choose('drop');
});

test('pulled down, the form keeps a draft unasked; a short pull springs back', async () => {
  await openWithSkill();
  await pull('.log-header', 40);
  assert.ok($('.skills-log-form'));
  assert.equal($('.sheet-under'), null, 'tidied up');
  assert.equal($('#app').style.transform, '');
  await pull('.log-header', 400);
  assert.equal($('.ask-first'), null);
  assert.ok($('.skills-home'));
  assert.equal($('#app').style.transform, '');
  assert.equal(keptDraft().skills[0].id, 'iv');
  state.skillDraft = null;
  await openNew();
  await pull('.log-header', 400);
  assert.equal(state.skillDraft, null, 'an empty one is dropped');
});

test('scrolled down, only the header pulls the form', async () => {
  await openNew();
  Object.defineProperty(dom.window, 'scrollY', { value: 300, configurable: true });
  await pull('.skills-patient', 400);
  assert.ok($('.skills-log-form'), 'the page scrolls instead');
  Object.defineProperty(dom.window, 'scrollY', { value: 0, configurable: true });
  await pull('.skills-patient', 400);
  assert.ok($('.skills-home'), 'at its top, anywhere does');
});

test('Save entry as it is saves; a saved entry asks only once changed, in its own words', async () => {
  await openWithSkill();
  await tap('.log-header__close');
  await choose('save');
  assert.ok($('.log-saved'));
  await tap('[data-action="skills-saved-done"]');
  await sleep(60);
  await tap('.skills-entry');
  await tap('.log-header__close');
  assert.equal($('.ask-first'), null, 'unchanged');
  assert.equal(state.skillDraft, null);
  await tap('.skills-entry');
  await tap('[data-action="skills-attempts"][data-step="1"]');
  await back();
  assert.deepEqual(choices(), [
    'Save my changes',
    'Keep my changes as a draft',
    'Keep writing',
    'Undo my changes',
  ]);
  await choose('drop');
  await sleep(60);
  await tap('.skills-entry');
  assert.match($('.skills-stepper').textContent, /1 attempt/, 'the saved entry is as it was');
  await tap('.log-header__close');
});

test('a guideline opened from the form keeps the entry, unasked', async () => {
  await openWithSkill();
  location.hash = 'cpg-3-14';
  await sleep(60);
  assert.equal($('.ask-first'), null);
  await back();
  assert.match($('.skills-items').textContent, /IV cannulation/);
  await tap('.log-header__close');
  await choose('drop');
});
