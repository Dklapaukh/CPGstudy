/* The Skill tracker's table (src/practiceTable.js, SK-BF): counts, orders and review intervals. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  practiceRows,
  sortedRows,
  matchingRows,
  indicationCounts,
  reviewsDue,
} from '../src/practiceTable.js';
import {
  ENTRY_TYPE,
  PRACTICE_KIND,
  PRACTICE_SORT,
  SUPERVISOR_LEVEL,
  AVERAGE_MONTH_MS,
} from '../src/constants.js';

const NOW = new Date(2026, 11, 23).getTime();
const monthsAgo = (months) => NOW - months * AVERAGE_MONTH_MS;
const entry = (type, at, parts) => ({ type, at, skills: [], meds: [], guidelines: [], ...parts });
const fentanyl = (indication) => ({ medicineId: 'cpg-x', medicine: 'Fentanyl', indication });

test('a skill counts each job you did it on once; supervising and simulating are not uses', () => {
  const entries = [
    entry(ENTRY_TYPE.JOB, monthsAgo(1), { skills: [{ id: 'io' }, { id: 'io' }] }),
    entry(ENTRY_TYPE.JOB, monthsAgo(2), { skills: [{ id: 'iv', level: SUPERVISOR_LEVEL }] }),
    entry(ENTRY_TYPE.SIMULATION, monthsAgo(3), { skills: [{ id: 'iv' }] }),
    entry(ENTRY_TYPE.JOB, monthsAgo(14), { skills: [{ id: 'io' }] }),
  ];
  const listed = [
    { key: 'io', name: 'IO' },
    { key: 'iv', name: 'IV' },
    { key: 'cric', name: 'Cric' },
  ];
  const [io, iv, cric] = practiceRows(PRACTICE_KIND.SKILL, entries, listed, monthsAgo(12));
  assert.deepEqual([io.jobs, io.allJobs, io.lastUsed], [1, 2, monthsAgo(1)]);
  assert.deepEqual([iv.jobs, iv.lastUsed, iv.lastSimulated], [0, 0, monthsAgo(3)]);
  assert.deepEqual([cric.allJobs, cric.lastUsed], [0, 0]);
});

test('least used and longest ago put what was never used last', () => {
  const row = (name, jobs, lastUsed) => ({
    key: name,
    name,
    jobs,
    allJobs: lastUsed ? Math.max(jobs, 1) : 0,
    lastUsed,
    lastSimulated: 0,
  });
  const rows = [row('never', 0, 0), row('often', 9, 90), row('once', 1, 50), row('old', 0, 10)];
  const order = (sort) => sortedRows(rows, sort).map(({ name }) => name);
  assert.deepEqual(order(PRACTICE_SORT.MOST), ['often', 'once', 'old', 'never']);
  assert.deepEqual(order(PRACTICE_SORT.LEAST), ['old', 'once', 'often', 'never']);
  assert.deepEqual(order(PRACTICE_SORT.LONGEST), ['old', 'once', 'often', 'never']);
  assert.deepEqual(
    matchingRows(rows, ' OFT ').map(({ name }) => name),
    ['often'],
  );
});

test('a medicine’s jobs are counted by indication; one typed by hand has a row of its own', () => {
  const entries = [
    entry(ENTRY_TYPE.JOB, NOW, { meds: [fentanyl('Pain'), fentanyl('RSI')] }),
    entry(ENTRY_TYPE.JOB, NOW, { meds: [fentanyl('Pain'), { medicine: 'Salt ' }] }),
    entry(ENTRY_TYPE.SCENARIO, NOW, { meds: [fentanyl('Pain')] }),
  ];
  const rows = practiceRows(PRACTICE_KIND.MEDICINE, entries, []);
  assert.deepEqual(
    rows.map(({ key, jobs }) => [key, jobs]),
    [
      ['cpg-x', 2],
      ['free:salt', 1],
    ],
  );
  assert.deepEqual(indicationCounts('cpg-x', entries), [
    { indication: 'Pain', jobs: 2 },
    { indication: 'RSI', jobs: 1 },
  ]);
});

test('a guideline is due once its interval has passed since its review, or with none (SK-BH)', () => {
  const reviewed = { a: monthsAgo(8), b: monthsAgo(2), c: 0 };
  const due = reviewsDue({ a: 6, b: 6, c: 12 }, (id) => reviewed[id], NOW);
  assert.deepEqual(
    due.map(({ key, never }) => [key, never]),
    [
      ['c', true],
      ['a', false],
    ],
  );
});
