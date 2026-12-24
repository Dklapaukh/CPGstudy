/* A guideline's Done date outlasts To revisit (src/markedState.js, SK-BG), in a fake browser. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser } from './fakeSupabaseBrowser.js';

const DAY_MS = 24 * 60 * 60 * 1000;
startFakeBrowser({ url: 'https://example.test/', storage: {}, answer: () => null });
const { state } = await import('../src/state.js');
const { applyAutoReview } = await import('../src/settingsState.js');
const { doneTime, saveDoneTime } = await import('../src/markedState.js');

test('a Done date is kept when the chosen days move the guideline to To revisit', () => {
  const doneAt = Date.now() - 2000 * DAY_MS;
  state.entries = {
    'app-settings': { s: 'i', n: '{"reviewAfterDays":180}', t: 5 },
    'cpg-1-1': { s: 'c', n: '', t: doneAt },
    'marked-cpg-1-1': { s: 'i', n: String(doneAt), t: doneAt },
  };
  assert.equal(doneTime('cpg-1-1'), doneAt, 'read from the marked date before it is kept');
  assert.equal(applyAutoReview(), 1);
  assert.equal(state.entries['cpg-1-1'].s, 'v');
  assert.equal(doneTime('cpg-1-1'), doneAt);
});

test('marked only To revisit is not Done, and Undo can take a Done date back', () => {
  state.entries = {
    'cpg-1-2': { s: 'v', n: '', t: 5 },
    'marked-cpg-1-2': { s: 'i', n: '5', t: 5 },
  };
  assert.equal(doneTime('cpg-1-2'), 0);
  saveDoneTime('cpg-1-2', Date.now());
  assert.ok(doneTime('cpg-1-2') > 0);
  saveDoneTime('cpg-1-2', 0);
  assert.equal(doneTime('cpg-1-2'), 0);
});
