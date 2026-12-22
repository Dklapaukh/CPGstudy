// Tests for Start mentoring (feature 31, MS-AF, docs/mentoring.md): the mentoring page for
// someone signed in with nobody linked yet shows a mentor code or takes their mentor's code.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { SUPABASE_SESSION_KEY, MENTOR_CODE_MESSAGES } from '../src/constants.js';

const ME = 'user-new';
const FAR_FUTURE = 4000000000000;
const requests = [];
let links = []; // the account's mentor links, as the fake database keeps them

/** The fake Supabase: no links until the right mentor code is added. */
function fakeSupabase(path, options) {
  const body = options.body ? JSON.parse(options.body) : null;
  requests.push({ path, body });
  if (path.startsWith('rest/v1/rpc/my_mentor_links')) return reply(200, links);
  if (path === 'rest/v1/rpc/new_mentor_code') return reply(200, 'K7Q2MX');
  if (path === 'rest/v1/rpc/add_mentor') {
    if (body.mentor_code !== 'ABC123') return reply(200, null);
    links = [{ person: 'user-mentor', name: 'Dana', relation: 'mentor' }];
    return reply(200, 'Dana');
  }
  return reply(200, []);
}

let $;
let click;
let submit;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

before(() => {
  const accessToken = fakeToken({ sub: ME, exp: FAR_FUTURE / 1000 });
  const session = { accessToken, refreshToken: 'r', userId: ME, expiresAt: FAR_FUTURE };
  ({ $, click, submit } = startFakeBrowser({
    url: 'https://example.test/mentoring.html',
    page: 'mentoring.html',
    storage: { [SUPABASE_SESSION_KEY]: JSON.stringify(session) },
    answer: fakeSupabase,
  }));
});

test('nobody linked: Start mentoring, with the tab bar', async () => {
  await import('../src/mentoring/main.js');
  await sleep(40);
  assert.match($('.ms-start h2').textContent, /Start mentoring/);
  assert.ok($('[data-action="show-code"]'), 'a mentor can show their code');
  assert.ok($('#add-mentor-form'), 'a mentee can type one');
  assert.ok($('.tab-bar a[aria-current="page"]'), 'the tab bar shows, Mentoring current');
});

test('Show my code shows a one-time code and a Refresh for once the mentee has typed it', async () => {
  click($('[data-action="show-code"]'));
  await sleep(30);
  assert.equal($('.passcode-display').textContent, 'K7Q2MX');
  assert.ok($('.ms-start [data-action="refresh"]'));
});

test('Add my mentor: empty and wrong codes say so; the right one opens the shared space', async () => {
  submit($('#add-mentor-form'));
  await sleep(20);
  assert.equal($('.ms-problem').textContent, MENTOR_CODE_MESSAGES.CODE_NEEDED);
  $('#mentor-code').value = 'WRONG1';
  submit($('#add-mentor-form'));
  await sleep(30);
  assert.equal($('.ms-problem').textContent, MENTOR_CODE_MESSAGES.CODE_NOT_FOUND);
  $('#mentor-code').value = ' ABC123 ';
  submit($('#add-mentor-form'));
  await sleep(60);
  const call = requests.findLast((request) => request.path === 'rest/v1/rpc/add_mentor');
  assert.deepEqual(call.body, { mentor_code: 'ABC123' }, 'the code is trimmed');
  assert.equal($('.ms-start'), null, 'Start mentoring has gone');
  assert.match($('.ms-pair').textContent, /Dana/, 'the space with Dana is open');
});

test('the page asks for every file it needs at once, and no other (MS-AG)', () => {
  const needed = new Set();
  const follow = (file) => {
    if (needed.has(file)) return;
    needed.add(file);
    const source = readFileSync(file, 'utf8');
    for (const [, path] of source.matchAll(/^(?:import|export)[^;]*?from\s+'(\.[^']+)'/gm)) {
      follow(join(dirname(file), path));
    }
  };
  follow('src/mentoring/main.js');
  needed.delete('src/mentoring/main.js'); // the page's own script tag
  const page = readFileSync('mentoring.html', 'utf8');
  const asked = [...page.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map(([, file]) => file);
  assert.deepEqual(asked, [...needed].sort());
});
