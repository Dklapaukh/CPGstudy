/* The skills log's entries by day and month (SK-CS, src/entryDays.js). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { byDay, calendarView, dayOf, firstDays, monthGrid, shiftMonth } from '../src/entryDays.js';

const at = (...parts) => new Date(...parts).getTime();
const NOW = at(2026, 11, 27, 16);
const entries = [
  { entryId: 'late', at: at(2026, 11, 19, 23, 59) },
  { entryId: 'early', at: at(2026, 11, 19, 0, 0) },
  { entryId: 'before', at: at(2026, 11, 18, 23, 59) },
  { entryId: 'october', at: at(2026, 9, 3, 12) },
];
const days = byDay(entries);
const NOTHING_CHOSEN = { month: '', day: '' };

test('entries are grouped by the phone’s own day, in their order', () => {
  assert.equal(dayOf(at(2026, 0, 5)), '2026-01-05');
  assert.deepEqual(
    days.map(({ day, entries: onDay }) => [day, onDay.map(({ entryId }) => entryId)]),
    [
      ['2026-12-19', ['late', 'early']],
      ['2026-12-18', ['before']],
      ['2026-10-03', ['october']],
    ],
  );
});

test('a short list ends with a whole day', () => {
  assert.equal(firstDays(days, 1).length, 1, 'both entries of the first day');
  assert.equal(firstDays(days, 3).length, 2);
  assert.equal(firstDays(days, 10).length, 3);
});

test('a month starts on its weekday, from Monday, and has its own length', () => {
  assert.equal(monthGrid('2026-12').blanks, 1, '1 December 2026 is a Tuesday');
  assert.equal(monthGrid('2026-12').days.length, 31);
  assert.equal(monthGrid('2026-11').blanks, 6, '1 November 2026 is a Sunday');
  assert.equal(monthGrid('2028-02').days.at(-1), '2028-02-29', 'a leap year');
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2026-01', -1), '2025-12');
});

test('the calendar opens on the newest entry, and its arrows stop at the ends', () => {
  assert.deepEqual(calendarView(days, NOTHING_CHOSEN, NOW), {
    month: '2026-12',
    day: '2026-12-19',
    before: '2026-11',
    after: '',
  });
  assert.deepEqual(
    calendarView(days, { month: '2026-11', day: '' }, NOW),
    { month: '2026-11', day: '', before: '2026-10', after: '2026-12' },
    'a month with nothing in it',
  );
  const october = calendarView(days, { month: '2026-10', day: '2026-12-18' }, NOW);
  assert.equal(october.day, '2026-10-03', 'a day of another month is not kept');
  assert.equal(october.before, '');
  assert.equal(calendarView(days, { month: '', day: '2026-12-18' }, NOW).day, '2026-12-18');
  assert.equal(calendarView([], NOTHING_CHOSEN, NOW).month, '2026-12');
});
