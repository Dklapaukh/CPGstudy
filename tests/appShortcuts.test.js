// Tests for the shortcuts on the app's own icon (feature 54, SK-CR, src/appShortcuts.js): the manifest
// names them, and each address opens its form over the screen it belongs to. As a mentor.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import {
  SUPABASE_SESSION_KEY,
  STORAGE_KEY,
  LOG_JOB_SHORTCUT,
  ADD_DEBRIEF_SHORTCUT,
} from '../src/constants.js';

const ME = 'user-mentor';
const FAR_FUTURE = 4000000000000;
const KIM = { person: 'user-kim', name: 'Kim', relation: 'mentee' };
const LEE = { person: 'user-lee', name: 'Lee', relation: 'mentor' };
let links = [KIM];

/** The fake Supabase: whoever is linked, and nothing in any space. */
const fakeSupabase = (path) =>
  reply(200, path.startsWith('rest/v1/rpc/my_mentor_links') ? links : []);

let dom;
let $;
let click;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const hash = () => dom.window.location.hash;
const go = async (address) => {
  dom.window.location.hash = address;
  await sleep(120);
};
/** Closes the open form. */
const close = async () => {
  click($('.log-header__close'));
  await sleep(80);
};

before(async () => {
  const accessToken = fakeToken({ sub: ME, exp: FAR_FUTURE / 1000 });
  const session = { accessToken, refreshToken: 'r', userId: ME, expiresAt: FAR_FUTURE };
  ({ dom, $, click } = startFakeBrowser({
    url: `https://example.test/#${LOG_JOB_SHORTCUT}`,
    storage: {
      [SUPABASE_SESSION_KEY]: JSON.stringify(session),
      [STORAGE_KEY]: JSON.stringify({ c: ME, l: 'Sam', a: 1, s: {}, p: {} }),
    },
    answer: fakeSupabase,
  }));
  await import('../src/main.js');
  await sleep(120);
});

test('the manifest names both shortcuts, each with an icon that is there', () => {
  const { shortcuts } = JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
  assert.deepEqual(
    shortcuts.map(({ name, url }) => [name, url]),
    [
      ['Log a job', `./#${LOG_JOB_SHORTCUT}`],
      ['Add a debrief', `./#${ADD_DEBRIEF_SHORTCUT}`],
    ],
  );
  shortcuts
    .flatMap(({ icons }) => icons)
    .forEach(({ src }) => assert.ok(readFileSync(src).length > 0));
});

test('Log a job opens the form as the app starts, and Close leads to Skills', async () => {
  assert.equal(hash(), '#skills-log');
  assert.ok($('.skills-log-form'));
  await close();
  assert.equal(hash(), '#skills');
});

test('Add a debrief opens the form for the one person linked, and Close leads to Debriefs', async () => {
  await go(ADD_DEBRIEF_SHORTCUT);
  assert.equal(hash(), '#skills-log');
  assert.match($('#app').textContent, /Kim/);
  await close();
  assert.equal(hash(), '#mentoring/debriefs');
});

test('with several people linked it stops at Debriefs, where the person is picked', async () => {
  links = [KIM, LEE];
  await go('skills'); // so Mentoring is opened afresh and reads who is linked now
  await go(ADD_DEBRIEF_SHORTCUT);
  assert.equal(hash(), '#mentoring/debriefs');
  assert.ok($('.ms-select'));
});
