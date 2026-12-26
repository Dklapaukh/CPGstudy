/*
 * Two versions of an entry put together (src/entryMerge.js; F13, F33): two phones, two windows,
 * and a mentor adding to a learner's list.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeVersions, mergeRemote, mergeWindow } from '../src/entryMerge.js';

const entry = (value, t, s = 'i') => ({
  s,
  n: typeof value === 'string' ? value : JSON.stringify(value),
  t,
});
const merged = (id, base, one, other) =>
  JSON.parse(mergeVersions(id, entry(base, 0), entry(one, 10), entry(other, 20)).n);
const queued = (...ids) => ids.map((id) => ({ id, done: false }));

test('Learn next keeps what each phone added, and what either took off stays off', () => {
  assert.deepEqual(
    merged('review-queue', queued('a', 'b'), queued('a', 'b', 'c'), queued('b', 'd')),
    queued('b', 'd', 'c'),
  );
  const ticked = [{ id: 'a', done: true }];
  assert.deepEqual(merged('review-queue', queued('a'), ticked, queued('a', 'b')), [
    { id: 'a', done: true },
    { id: 'b', done: false },
  ]);
});

test('streak days, days off and the guideline of the day are joined', () => {
  assert.deepEqual(merged('study-streak', { days: [1] }, { days: [1, 3] }, { days: [1, 2] }), {
    days: [1, 2, 3],
  });
  assert.deepEqual(
    merged(
      'study-days-off',
      { roster: null, extraDays: [5, 6] },
      { roster: { pattern: '4x4', shift: 'red' }, extraDays: [5, 6] },
      { roster: null, extraDays: [6, 7] },
    ),
    { roster: { pattern: '4x4', shift: 'red' }, extraDays: [6, 7] },
  );
  const done = { id: 'cpg-1-1', done: true };
  assert.deepEqual(
    merged('guideline-of-day', { days: {} }, { days: { 4: done } }, { days: { 4: { id: 'x' } } }),
    { days: { 4: done } },
  );
});

test('scores keep the best of both, and scenario runs are all counted', () => {
  assert.deepEqual(
    merged(
      'quiz-order-cpg-1-1',
      {},
      { best: 90, at: 1, last: 90, lastAt: 1 },
      { best: 50, at: 2, last: 50, lastAt: 2 },
    ),
    { best: 90, at: 1, last: 50, lastAt: 2 },
  );
  assert.deepEqual(
    merged(
      'draw-up-cpg-17-1',
      {},
      { levels: { emt: { best: 80, at: 1 } } },
      { levels: { emt: { best: 60, at: 2 }, icp: { best: 40, at: 2 } } },
    ),
    { levels: { icp: { best: 40, at: 2 }, emt: { best: 80, at: 1 } } },
  );
  const run = (at) => ({ at, struggled: [] });
  assert.deepEqual(
    merged(
      'scenario-run-fall',
      { count: 1, runs: [run(1)] },
      { count: 2, runs: [run(2), run(1)] },
      { count: 2, runs: [run(3), run(1)] },
    ),
    { count: 3, runs: [run(3), run(2), run(1)] },
  );
});

test('quiz cards and settings are joined field by field; a card studied twice keeps the newer', () => {
  assert.deepEqual(merged('quiz-cpg-17-1', { a: [1] }, { a: [1], b: [2] }, { a: [9], c: [3] }), {
    a: [9],
    c: [3],
    b: [2],
  });
  assert.deepEqual(merged('quiz-settings', { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 3 }), {
    x: 2,
    y: 3,
  });
});

test('a guideline marked on one phone and noted on another keeps both', () => {
  const both = mergeVersions(
    'cpg-1-2',
    { s: 'i', n: '' },
    { s: 'c', n: '', t: 10 },
    { s: 'i', n: 'my note', t: 20 },
  );
  assert.deepEqual(both, { s: 'c', n: 'my note' });
});

test('a waiting change is joined with what another phone sent, and still waits to be sent', () => {
  const base = { s: 'i', n: JSON.stringify(queued('a')) };
  const mine = entry(queued('a', 'b'), 100);
  const result = mergeRemote(
    { 'review-queue': mine },
    { 'review-queue': { ...mine, base } },
    { 'review-queue': entry(queued('a', 'c'), 50) },
    200,
  );
  assert.deepEqual(JSON.parse(result.entries['review-queue'].n), queued('a', 'b', 'c'));
  assert.equal(result.pending['review-queue'].n, result.entries['review-queue'].n);
  assert.ok(result.pending['review-queue'].t > 100);
  assert.equal(result.changed, true);
});

test('an edit made on a slow clock still replaces the version it was made from', () => {
  const change = { ...entry('new', 5, 'c'), base: { s: 'i', n: 'old' } };
  const result = mergeRemote(
    { 'cpg-1-2': entry('new', 5, 'c') },
    { 'cpg-1-2': change },
    { 'cpg-1-2': entry('old', 900) },
    1000,
  );
  assert.equal(result.entries['cpg-1-2'].n, 'new');
  assert.ok(result.pending['cpg-1-2'].t > 900);
});

test('a job changed on two phones keeps the newest whole, and says so', () => {
  const base = { s: 'i', n: '{"v":1}' };
  const result = mergeRemote(
    { 'skill-log-1': entry({ v: 2 }, 10) },
    { 'skill-log-1': { ...entry({ v: 2 }, 10), base } },
    { 'skill-log-1': entry({ v: 3 }, 20) },
    30,
  );
  assert.equal(result.entries['skill-log-1'].n, '{"v":3}');
  assert.deepEqual(result.pending, {});
  assert.deepEqual(result.replaced, ['skill-log-1']);
});

test('another window’s unsent work is taken in, and work it already sent never comes back', () => {
  const mine = { 'cpg-1-1': entry('mine', 10) };
  const theirs = { 'cpg-1-2': entry('theirs', 12), 'cpg-1-1': entry('old', 5) };
  const result = mergeWindow(mine, {}, { entries: theirs, pending: theirs });
  assert.deepEqual(result.entries, { ...mine, 'cpg-1-2': theirs['cpg-1-2'] });
  assert.deepEqual(Object.keys(result.pending), ['cpg-1-2']);
});

test('two windows that both changed Learn next keep both changes', () => {
  const base = { s: 'i', n: JSON.stringify(queued('a')) };
  const mine = entry(queued('a', 'b'), 10);
  const theirs = entry(queued('a', 'c'), 9);
  const result = mergeWindow(
    { 'review-queue': mine },
    { 'review-queue': { ...mine, base } },
    { entries: { 'review-queue': theirs }, pending: { 'review-queue': { ...theirs, base } } },
  );
  assert.deepEqual(JSON.parse(result.pending['review-queue'].n), queued('a', 'b', 'c'));
});

test('mergeRemote: newest time wins and ties keep the local entry', () => {
  const local = { a: { s: 'c', n: 'mine', t: 10 } };
  const older = mergeRemote(local, {}, { a: { s: 'i', n: 'theirs', t: 5 } });
  assert.deepEqual(older.entries.a, local.a);
  assert.equal(older.changed, false);
  const tie = mergeRemote(local, {}, { a: { s: 'i', n: 'theirs', t: 10 } });
  assert.deepEqual(tie.entries.a, local.a);
  const newer = mergeRemote(
    local,
    {},
    {
      a: { s: 'v', n: 'theirs', t: 11 },
    },
  );
  assert.deepEqual(newer.entries.a, { s: 'v', n: 'theirs', t: 11 });
  assert.equal(newer.changed, true);
});

test('mergeRemote: new entries are added with defaults and do not change the input', () => {
  const local = {};
  const merged = mergeRemote(local, {}, { z: { t: 3 } });
  assert.deepEqual(merged.entries.z, { s: 'i', n: '', t: 3 });
  assert.equal(merged.changed, true);
  assert.deepEqual(local, {});
});

test('mergeRemote: a newer time with the same content is not a visible change', () => {
  const local = { a: { s: 'c', n: 'x', t: 1 } };
  const merged = mergeRemote(local, {}, { a: { s: 'c', n: 'x', t: 2 } });
  assert.equal(merged.changed, false);
  assert.equal(merged.entries.a.t, 2);
});

test('a debrief’s entry made again on one phone keeps the private notes written on another (SK-CO)', () => {
  const id = 'skill-log-d0123456789abcdef';
  const note = (fields) => JSON.stringify({ type: 'job', skills: [], ...fields });
  const base = { s: 'i', n: note({ notes: 'shared' }) };
  const written = { s: 'i', n: note({ notes: 'shared', privateNotes: 'mine' }), t: 5 };
  const madeAgain = { s: 'i', n: note({ notes: 'shared', confirmed: true }), t: 9 };
  for (const start of [base, null]) {
    const { n } = mergeVersions(id, start, madeAgain, written);
    assert.deepEqual(
      JSON.parse(n),
      JSON.parse(note({ notes: 'shared', privateNotes: 'mine', confirmed: true })),
    );
  }
});
