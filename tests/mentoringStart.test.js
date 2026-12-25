// Tests for Start mentoring (feature 31, MS-AF, docs/mentoring.md): the Mentoring tab for
// someone signed in with nobody linked yet: a card shows a mentor's code, another takes one.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { SUPABASE_SESSION_KEY, STORAGE_KEY, MENTOR_CODE_MESSAGES } from '../src/constants.js';

const ME = 'user-new';
const FAR_FUTURE = 4000000000000;
const requests = [];
let loseReply = false; // the next code is used, but its reply never reaches the phone
let isOffline = false; // no code can be made
let links = []; // the account's mentor links, as the fake database keeps them

/** The fake Supabase: no links until the right mentor code is added. */
function fakeSupabase(path, options) {
  const body = options.body ? JSON.parse(options.body) : null;
  requests.push({ path, body });
  if (path.startsWith('rest/v1/rpc/my_mentor_links')) return reply(200, links);
  if (path === 'rest/v1/rpc/new_mentor_code') {
    if (isOffline) throw new TypeError('Failed to fetch');
    return reply(200, 'K7Q2MX');
  }
  if (path === 'rest/v1/rpc/add_mentor') {
    if (body.mentor_code !== 'ABC123' || links.length) return reply(200, null); // works once
    links = [{ person: 'user-mentor', name: 'Dana', relation: 'mentor' }];
    if (loseReply) throw new TypeError('Failed to fetch');
    return reply(200, 'Dana');
  }
  return reply(200, []);
}

let $;
let forgetMentorCode;
let click;
let submit;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const card = (side) => $(`[data-action="start-side"][data-side="${side}"]`);
const titles = () =>
  ['mentor', 'learner'].map((side) => card(side).querySelector('span').firstChild.textContent);
const codesMade = () =>
  requests.filter(({ path }) => path === 'rest/v1/rpc/new_mentor_code').length;

before(() => {
  const accessToken = fakeToken({ sub: ME, exp: FAR_FUTURE / 1000 });
  const session = { accessToken, refreshToken: 'r', userId: ME, expiresAt: FAR_FUTURE };
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/#mentoring',
    storage: {
      [SUPABASE_SESSION_KEY]: JSON.stringify(session),
      [STORAGE_KEY]: JSON.stringify({ c: ME, l: 'New', a: 1, s: {}, p: {} }),
    },
    answer: fakeSupabase,
  }));
});

test('nobody linked: Start mentoring, with the tab bar', async () => {
  await import('../src/main.js');
  ({ forgetMentorCode } = await import('../src/mentorEvents.js'));
  await sleep(40);
  assert.match($('.ms-start h2').textContent, /Start mentoring/);
  assert.deepEqual(titles(), ['I’m a mentor', 'I’m a learner']);
  assert.equal($('.passcode-display'), null);
  assert.equal($('#add-mentor-form'), null, 'neither card is open yet (MS-AM)');
  assert.ok($('.tab-bar a[aria-current="page"]'), 'the tab bar shows, Mentoring current');
});

test('I’m a mentor shows a one-time code, the same one when opened again (MS-AM)', async () => {
  click(card('mentor'));
  assert.match($('.ms-start').textContent, /Getting your code/);
  await sleep(30);
  assert.equal($('.passcode-display').textContent, 'K7Q2MX');
  assert.equal(card('mentor').getAttribute('aria-expanded'), 'true');
  assert.ok($('.ms-start [data-action="refresh"]'));
  click(card('mentor'));
  assert.equal($('.passcode-display'), null, 'tapped again, it closes');
  click(card('mentor'));
  await sleep(30);
  assert.equal($('.passcode-display').textContent, 'K7Q2MX');
  assert.equal(codesMade(), 1, 'a new code would stop the one already given out');
});

test('no signal: the mentor’s card offers to try again', async () => {
  forgetMentorCode();
  click(card('mentor')); // closes
  isOffline = true;
  click(card('mentor'));
  await sleep(30);
  isOffline = false;
  assert.equal($('.passcode-display'), null);
  click($('[data-action="show-code"]'));
  await sleep(30);
  assert.equal($('.passcode-display').textContent, 'K7Q2MX');
});

test('I’m a learner shows the box, ready to type in, and keeps what was typed (MS-AM)', () => {
  click(card('learner'));
  assert.equal($('.passcode-display'), null, 'one card open at a time');
  assert.equal($('#mentor-code').ownerDocument.activeElement, $('#mentor-code'));
  $('#mentor-code').value = 'ABC';
  click(card('mentor'));
  click(card('learner'));
  assert.equal($('#mentor-code').value, 'ABC');
  $('#mentor-code').value = '';
});

test('Add my mentor: empty and wrong codes say so; the right one opens the shared space', async () => {
  submit($('#add-mentor-form'));
  await sleep(20);
  assert.equal($('.ms-problem').textContent, MENTOR_CODE_MESSAGES.CODE_NEEDED);
  $('#mentor-code').value = 'WRONG1';
  submit($('#add-mentor-form'));
  await sleep(30);
  assert.equal($('.ms-problem').textContent, MENTOR_CODE_MESSAGES.CODE_NOT_FOUND);
  // The code works but its reply is lost; sent again it is used up, yet the space opens (F39).
  loseReply = true;
  $('#mentor-code').value = ' ABC123 ';
  submit($('#add-mentor-form'));
  await sleep(30);
  assert.ok($('#add-mentor-form'), 'still waiting to be tried again');
  loseReply = false;
  $('#mentor-code').value = ' ABC123 ';
  submit($('#add-mentor-form'));
  await sleep(60);
  const call = requests.findLast((request) => request.path === 'rest/v1/rpc/add_mentor');
  assert.deepEqual(call.body, { mentor_code: 'ABC123' }, 'the code is trimmed');
  assert.equal($('.ms-start'), null, 'Start mentoring has gone');
  assert.match($('.ms-pair').textContent, /Dana/, 'the space with Dana is open');
});
