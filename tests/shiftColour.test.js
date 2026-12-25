/*
 * Behaviour check of shift colours in Settings (SK-CL, SK-CN, docs/skills-log.md) in a simulated browser
 * with a fake Supabase: whether yours is confirmed, and confirming a colleague by their whole email.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY } from '../src/constants.js';

const ALEX = {
  email: 'alex@example.test',
  password: 'river-stone',
  userId: 'user-alex',
  name: 'Alex',
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const accounts = fakeAccountDatabase([ALEX]);
const roster = { roster: { pattern: '4:4', shift: 'green' }, extraDays: [] };
accounts.rowsOf(ALEX.userId)['study-days-off'] = { s: 'i', n: JSON.stringify(roster), t: 1 };
let mine = { shift: 'green', status: 'waiting' };
let said = 'confirmed';
const asked = [];

function answer(path, options) {
  if (path.startsWith('rest/v1/shift_colours')) return reply(200, [mine]);
  if (path === 'rest/v1/rpc/confirm_on_my_shift') {
    if (said === 'offline') throw new TypeError('Failed to fetch');
    if (said === 'broken') return reply(500, { message: 'no' });
    asked.push(JSON.parse(options.body).address);
    return reply(200, said);
  }
  return accounts.answer(path, options);
}

let $;
let submit;
let skew = 0; // this phone's clock moved on, as it is read again only after a few seconds
const realNow = Date.now;
Date.now = () => realNow() + skew;
const openRoster = async () => {
  skew += 6000;
  location.hash = 'settings';
  await sleep(40);
  location.hash = 'settings/notifications';
  await sleep(80);
};
const confirmColleague = async (address) => {
  $('#shift-colleague').value = address;
  submit($('#shift-colleague-form'));
  await sleep(60);
  return $('#shift-colleague-message').textContent;
};

before(async () => {
  ({ $, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer,
  }));
  await import('../src/main.js');
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(150);
});

test('until your shift is confirmed it says so, and you can confirm nobody', async () => {
  await openRoster();
  assert.match($('.settings-notify').textContent, /Not confirmed yet/);
  assert.equal($('#shift-colleague-form'), null);
});

test('once confirmed, you confirm a colleague by their whole email, and are told how it went', async () => {
  mine = { ...mine, status: 'confirmed' };
  await openRoster();
  assert.match($('.settings-notify').textContent, /Your shift is confirmed/);
  assert.match(await confirmColleague('sam'), /whole email/);
  assert.deepEqual(asked, [], 'a name is never sent');
  assert.match(await confirmColleague(' sam@example.nz '), /sam@example.nz is confirmed/);
  assert.deepEqual(asked, ['sam@example.nz']);
  assert.equal($('#shift-colleague').value, '', 'ready for the next one');
  said = 'no-account';
  assert.match(await confirmColleague('no@example.nz'), /No account has that email/);
  assert.equal($('#shift-colleague').value, 'no@example.nz', 'to put right');
  said = 'not-yet';
  assert.match(await confirmColleague('kim@example.nz'), /haven’t chosen Green/);
  said = 'offline';
  assert.match(await confirmColleague('kim@example.nz'), /signal|connection|internet/i);
});

test('what is typed stays while the rest is redrawn; the last answer goes by the next visit', async () => {
  said = 'broken';
  assert.match(await confirmColleague('kim@example.nz'), /went wrong/, 'not the signal’s fault');
  said = 'confirmed';
  const box = $('#shift-colleague');
  box.value = 'half@typed';
  box.dispatchEvent(new window.Event('input', { bubbles: true }));
  const partTime = $('#roster-part-time');
  partTime.value = '1';
  partTime.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(40);
  assert.equal($('#shift-colleague').value, 'half@typed');
  await openRoster();
  assert.equal($('#shift-colleague-message').textContent, '');
});

test('changing colour and back does not go on saying confirmed', async () => {
  await openRoster();
  for (const colour of ['red', 'green']) {
    const shift = $('#roster-shift');
    shift.value = colour;
    shift.dispatchEvent(new window.Event('change', { bubbles: true }));
    await sleep(30);
  }
  assert.match($('.settings-notify').textContent, /Not confirmed yet/);
});

test('a colour just changed is not shown as confirmed', async () => {
  mine = { shift: 'red', status: 'confirmed' }; // what the database still has
  await openRoster();
  assert.match($('.settings-notify').textContent, /Not confirmed yet/);
});
