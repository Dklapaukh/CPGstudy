/*
 * Behaviour check of first and last names (feature 57, SK-CX, docs/skills-log.md) in a simulated browser with a
 * fake Supabase: an account with one name is asked for the last one, can put that away, and adds it in Settings.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY, NAME_ASK_KEY, MESSAGES } from '../src/constants.js';

const SAM = {
  email: 'sam@example.test',
  password: 'old-password',
  userId: 'user-sam',
  name: 'Sam',
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const database = fakeAccountDatabase([SAM]);
database.rowsOf(SAM.userId).seed = { s: 'i', n: '', t: 1 }; // an account already set up
let isOffline = false;
const saved = []; // each name sent to the account

/** The fake Supabase, noting the names saved. */
function answer(path, options) {
  if (path.startsWith('rest/v1/profiles') && options.method === 'PATCH') {
    if (isOffline) throw new TypeError('Failed to fetch');
    saved.push(JSON.parse(options.body).name);
  }
  return database.answer(path, options);
}

let dom;
let $;
let click;
let submit;
const goTo = async (hash) => {
  dom.window.location.hash = hash;
  await sleep(50);
};

before(async () => {
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer,
  }));
  await import('../src/main.js');
  $('#sign-in-email').value = SAM.email;
  $('#sign-in-password').value = SAM.password;
  submit($('#email-sign-in-form'));
  await sleep(80);
});

test('someone with one name is asked for the last one; Not now puts it away for a week', async () => {
  assert.match($('.name-ask').textContent, /What’s your last name\?/);
  assert.equal($('.name-ask a').getAttribute('href'), '#settings/account');
  click($('[data-action="name-ask-later"]'));
  assert.equal($('.name-ask'), null);
  const { isNameAskDue } = await import('../src/nameAsk.js');
  const days = (count) => Date.now() + count * 24 * 60 * 60 * 1000;
  assert.equal(isNameAskDue(days(6)), false);
  assert.equal(isNameAskDue(days(8)), true);
});

test('Settings has the name open to finish, and saves both parts as one', async () => {
  dom.window.localStorage.removeItem(NAME_ASK_KEY);
  await goTo('#settings/account');
  assert.ok($('[aria-label="Your name"]').open, 'open, as the last name is missing');
  assert.equal($('#change-first-name').value, 'Sam');
  const message = () => $('#change-name-message').textContent;
  submit($('#change-name-form'));
  assert.equal(message(), MESSAGES.LAST_NAME_NEEDED);
  $('#change-last-name').value = ' Te  Ao ';
  isOffline = true;
  submit($('#change-name-form'));
  await sleep(30);
  assert.equal(message(), MESSAGES.NO_SIGNAL);
  assert.equal($('#change-last-name').value, ' Te  Ao ', 'what was typed stays');
  isOffline = false;
  submit($('#change-name-form'));
  await sleep(30);
  assert.equal(message(), 'Name saved.');
  assert.deepEqual(saved, ['Sam Te Ao']);
  await goTo('#settings');
  assert.match($('.settings-account__name').textContent, /Sam Te Ao/);
  await goTo('');
  assert.equal($('.name-ask'), null, 'not asked again');
});
