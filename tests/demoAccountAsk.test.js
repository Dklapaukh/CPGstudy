/*
 * Behaviour check of what the demo asks for an account for (GA-L, docs/get-the-app.md), in a
 * simulated browser: saving a skills-log entry and Learn next. Everything else stays open.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { state } from '../src/state.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'river-stone-path',
  userId: 'user-alex',
  name: 'Alex',
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const database = fakeAccountDatabase([ALEX]);
database.rowsOf(ALEX.userId).seed = { s: 'i', n: '', t: 1 }; // an account already set up
let $;
let click;
let submit;

/** Clicks an element, then lets the app redraw. */
async function tap(selector) {
  assert.ok($(selector), `${selector} is on screen`);
  click($(selector));
  await sleep(30);
}

/** Goes to an address, as a link would. */
async function open(address) {
  location.hash = address;
  await sleep(30);
}

before(async () => {
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    answer: database.answer,
  }));
  await import('../src/main.js');
  await sleep(60);
});

test('Learn next asks the demo to make an account, and adds nothing', async () => {
  assert.equal(state.isAccount, false, 'a first visit is the demo');
  await open('cpg-3-3');
  await tap('[data-action="add-to-queue"]');
  assert.match($('.ask-first').textContent, /Learn next needs an account/);
  assert.equal($('.ask-first__keep').textContent, 'Make an account', 'the filled button');
  await tap('.ask-first [value="keep"]');
  assert.equal($('.ask-first'), null);
  assert.ok($('.guideline-body'), 'still on the guideline');
  assert.equal('review-queue' in state.entries, false);
});

test('saving an entry asks too; what was typed waits for the account', async () => {
  await open('skills');
  await tap('[data-action="skills-log-new"]');
  assert.match($('.skills-log-form').textContent, /saving an entry needs an account/);
  await tap('[data-action="skills-save"]');
  assert.equal($('.ask-first'), null, 'an empty form says what is missing first');
  await tap('[data-action="skills-picker"][data-picker="skill"]');
  await tap('[data-action="skills-toggle-skill"][data-skill="iv"]');
  await tap('.skills-done-bar [data-action="skills-picker"]');
  await tap('[data-action="skills-save"]');
  assert.match($('.ask-first').textContent, /Saving an entry needs an account/);
  assert.equal(
    Object.keys(state.entries).some((id) => id.startsWith('skill-log-')),
    false,
  );
  await tap('.ask-first [value="go"]');
  assert.ok($('#signup-form') || $('[data-action="signup-back"]'), 'Make an account opens');
  await tap('[data-action="signup-back"]');
  assert.ok($('.skills-log-form'), 'Back returns to the entry');

  await open('');
  await tap('[data-action="switch-tracker"]');
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(150);
  assert.equal(state.isAccount, true);
  await open('skills');
  assert.match($('.skills-continue').textContent, /Finish the entry you started/);
  await open('skills-log');
  assert.match($('.skills-log-form').textContent, /IV cannulation/);
  await tap('[data-action="skills-save"]');
  assert.match($('.log-saved h1').textContent, /Entry saved/);
});
