/*
 * A link to a screen (a guideline, an activity) opened on a first visit opens that screen in the
 * demo, not the guideline list. Runs the whole app in a simulated browser (jsdom).
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let $;

before(() => {
  ({ $ } = startFakeBrowser({
    url: 'https://example.test/#cpg-1-14',
    answer: fakeAccountDatabase([]).answer,
    isTourSeen: false,
  }));
});

test('a shared guideline link opens that guideline on a first visit, in the demo', async () => {
  await import('../src/main.js');
  await sleep(50);
  assert.ok($('.guideline-body'), 'the guideline is showing');
  assert.match($('#app').textContent, /Care During the Last Days of Life/);
  assert.equal(location.hash, '#cpg-1-14', 'the address keeps the link');
  assert.equal($('.tour'), null, 'the walkthrough does not cover it (feature 60)');
});
