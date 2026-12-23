// The small fixes of group 5 (plan 8.7: F17, F26, F27, F39) that need no signed-in account.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { startFakeBrowser } from './fakeSupabaseBrowser.js';
import { MESSAGES, ANSWER_BY_STORAGE_KEY } from '../src/constants.js';
import { orderBestMatches, isBestMatch, flattenGuidelines } from '../src/logic.js';
import { guidelineData } from '../content/guidelines.js';
import { entryDateProblem } from '../src/skillsLog.js';
import { itemBody, KIND, MAX_TITLE_LENGTH } from '../src/mentoring/items.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let dom;
let doc;
let $;

/** Opens an address of the app and waits for it to be drawn. */
async function open(hash) {
  dom.window.location.hash = hash;
  await sleep(30);
}

before(async () => {
  ({ dom, $ } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [ANSWER_BY_STORAGE_KEY]: 'moving' },
    answer: () => undefined,
    other: () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' }),
  }));
  doc = dom.window.document;
  await import('../src/main.js');
  await sleep(50);
});

test('F27: the demo notice is on every tab, and the demo never says "Saved"', async () => {
  for (const hash of ['', '#activities', '#skills', '#mentoring']) {
    await open(hash);
    assert.match($('.demo-banner').textContent, /trying the demo/, `on ${hash || 'Guidelines'}`);
    assert.equal(doc.querySelectorAll('[data-action="show-signup"]').length, 1, 'offered once');
  }
  const { updateSyncStatus } = await import('../src/sync.js');
  await open('#medicine-test');
  updateSyncStatus();
  assert.equal($('.sync-status').textContent, MESSAGES.DEMO_NOT_KEPT);
});

test('F17: a study-only line on every activity and on the Skill tracker', async () => {
  const screens = [
    'quiz',
    'medicine-test',
    'draw-up',
    'guideline-quiz',
    'pick-guideline',
    'scenarios',
    'scenario-netball-ankle',
    'skills',
  ];
  for (const hash of screens) {
    await open(`#${hash}`);
    assert.equal($('.study-only')?.textContent, MESSAGES.STUDY_ONLY, `on #${hash}`);
  }
});

test('F26: one name for one thing', () => {
  const files = readdirSync('src', { recursive: true }).filter((name) => name.endsWith('.js'));
  for (const name of files) {
    const code = readFileSync(join('src', name), 'utf8').replace(/^\s*(\/\*|\*|\/\/).*$/gm, '');
    assert.doesNotMatch(code, /['"`>][^'"`\n]*(Guidelines to learn|Locked in|Manager view)/, name);
    assert.doesNotMatch(code, /push the land/, `${name}: plain words`);
  }
  assert.match(readFileSync('manager.html', 'utf8'), /<title>Manager page/);
  assert.match(readFileSync('editor.html', 'utf8'), /<title>Editor page/);
});

test('F27: a search puts whole words first ("rsi" before Cardioversion)', () => {
  const best = (text) =>
    orderBestMatches(
      flattenGuidelines(guidelineData).filter((guideline) => isBestMatch(guideline, text)),
      text,
    ).map(({ n }) => n);
  assert.equal(best('rsi')[0], '9.3');
  assert.equal(best('rsi').at(-1), '3.11');
  assert.equal(best('stemi').at(-1) === '3.16', false, 'a title starting with it comes first');
  assert.equal(best('14.3')[0], '14.3', 'a number keeps its order');
});

test('F39: an entry can’t be dated ahead, decades back or left empty', () => {
  const now = Date.UTC(2026, 11, 23);
  assert.equal(entryDateProblem(now, now), '');
  assert.equal(entryDateProblem(Date.UTC(1995, 5, 1), now), '');
  assert.match(entryDateProblem(now + 86400000, now), /hasn’t happened/);
  assert.match(entryDateProblem(Date.UTC(202, 1, 1), now), /too long ago/);
  assert.match(entryDateProblem(NaN, now), /choose the date/);
});

test('F39: long mentoring text is never cut unseen', () => {
  const long = 'a'.repeat(MAX_TITLE_LENGTH + 1);
  assert.match(itemBody(KIND.GOAL, { title: long }).problem, /too long/);
  assert.match(
    itemBody(KIND.STRUCTURE, { title: long, steps: [{ text: 'x' }] }).problem,
    /too long/,
  );
  assert.match(itemBody(KIND.DEBRIEF_HEADINGS, { headings: [long] }).problem, /too long/);
  assert.equal(itemBody(KIND.GOAL, { title: long.slice(1) }).problem, undefined);
});

test('F39: a full box says so, and stops saying so once there is room', () => {
  const box = doc.createElement('textarea');
  box.maxLength = 5;
  doc.body.append(box);
  const type = (text) => {
    box.value = text;
    box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  };
  type('abcde');
  assert.match($('.box-full-note').textContent, /full \(5 characters\)/);
  type('abc');
  assert.equal($('.box-full-note'), null);
  box.remove();
});

test('F39: the screen is drawn afresh when a new day has begun', async () => {
  await open('#activities');
  const mark = doc.createElement('i');
  $('.activities-screen').append(mark);
  const realNow = Date.now;
  Date.now = () => realNow() + 24 * 60 * 60 * 1000;
  doc.dispatchEvent(new dom.window.Event('visibilitychange'));
  Date.now = realNow;
  assert.equal(mark.isConnected, false, 'yesterday’s screen has gone');
});
