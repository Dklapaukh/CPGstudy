// Tests for Guideline of the day (src/guidelineOfDay.js): the New Zealand day, the shuffled
// runs with no repeats, the 2-week offer, "Give me another" and the saved days.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  guidelineOfDayNumber,
  runOrder,
  guidelineForDay,
  reviewedLately,
  anotherGuideline,
  guidelineOfDayCard,
  parseGuidelineOfDay,
  withDayRecord,
  doneOnDay,
  GUIDELINE_OF_DAY_STATE,
} from '../src/guidelineOfDay.js';
import { guidelineOfDayIds } from '../content/guideline-of-day.js';
import { retiredMedicineIds } from '../content/retired-medicines.js';
import { guidelines } from '../src/guidelines.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const dayOf = (isoDate) => Date.parse(`${isoDate}T00:00:00Z`) / DAY_MS;
const FIRST = dayOf('2026-12-13');
const IDS = Array.from({ length: 12 }, (_, index) => `g${index}`);
const never = () => 0;

test('the day turns over at 06:00 New Zealand time, summer and winter', () => {
  // 13 Dec 2026 is summer time (UTC+13): 06:00 NZ is 17:00 UTC on 12 Dec.
  assert.equal(guidelineOfDayNumber(Date.parse('2026-12-12T16:59:00Z')), dayOf('2026-12-12'));
  assert.equal(guidelineOfDayNumber(Date.parse('2026-12-12T17:00:00Z')), dayOf('2026-12-13'));
  // 1 Jul 2027 is winter time (UTC+12): 06:00 NZ is 18:00 UTC on 30 Jun.
  assert.equal(guidelineOfDayNumber(Date.parse('2027-06-30T17:59:00Z')), dayOf('2027-06-30'));
  // The mornings the clocks change (F39): still 06:00 by the clock on the wall.
  assert.equal(guidelineOfDayNumber(Date.parse('2027-04-03T17:59:00Z')), dayOf('2027-04-03'));
  assert.equal(guidelineOfDayNumber(Date.parse('2027-04-03T18:00:00Z')), dayOf('2027-04-04'));
  assert.equal(guidelineOfDayNumber(Date.parse('2027-09-25T16:59:00Z')), dayOf('2027-09-25'));
  assert.equal(guidelineOfDayNumber(Date.parse('2027-09-25T17:00:00Z')), dayOf('2027-09-26'));
  assert.equal(guidelineOfDayNumber(Date.parse('2027-06-30T18:00:00Z')), dayOf('2027-07-01'));
});

test('each run uses every guideline once, so none repeats until the run is done', () => {
  for (let run = -2; run < 6; run += 1) {
    assert.deepEqual([...runOrder(IDS, run)].sort(), [...IDS].sort());
  }
  const firstRun = Array.from({ length: IDS.length }, (_, index) =>
    guidelineForDay(IDS, FIRST + index),
  );
  assert.equal(new Set(firstRun).size, IDS.length);
});

test('runs are shuffled differently and never repeat a guideline across the join', () => {
  assert.notDeepEqual(runOrder(IDS, 0), runOrder(IDS, 1));
  for (let day = FIRST - 50; day < FIRST + 400; day += 1) {
    assert.notEqual(guidelineForDay(IDS, day), guidelineForDay(IDS, day + 1));
  }
});

test('the pick is the same every time for a day and empty without a list', () => {
  assert.equal(guidelineForDay(IDS, FIRST + 30), guidelineForDay([...IDS], FIRST + 30));
  assert.equal(guidelineForDay([], FIRST), null);
});

test('the list holds every guideline once, all but the retired medicines (GD-22, GD-37, Z27)', () => {
  assert.equal(new Set(guidelineOfDayIds).size, guidelineOfDayIds.length);
  const expected = guidelines.map((g) => g.id).filter((id) => !retiredMedicineIds.includes(id));
  assert.deepEqual([...guidelineOfDayIds].sort(), expected.sort());
});

test('reviewed lately means within the last 14 days', () => {
  const now = Date.parse('2026-12-20T00:00:00Z');
  assert.equal(reviewedLately(0, now), false);
  assert.equal(reviewedLately(now - 13 * DAY_MS, now), true);
  assert.equal(reviewedLately(now - 14 * DAY_MS, now), false);
});

test('the card offers a guideline reviewed lately, otherwise it is ready', () => {
  const now = Date.parse('2026-12-20T00:00:00Z');
  const day = FIRST + 3;
  const todayId = guidelineForDay(IDS, day);
  const ready = guidelineOfDayCard({ ids: IDS, day, now, reviewedAt: never });
  assert.equal(ready.state, GUIDELINE_OF_DAY_STATE.READY);
  assert.equal(ready.id, todayId);
  const reviewedAt = (id) => (id === todayId ? now - 2 * DAY_MS : 0);
  const offer = guidelineOfDayCard({ ids: IDS, day, now, reviewedAt });
  assert.equal(offer.state, GUIDELINE_OF_DAY_STATE.OFFER);
  assert.equal(offer.reviewedAt, now - 2 * DAY_MS);
  assert.equal(guidelineOfDayCard({ ids: [], day, now, reviewedAt: never }), null);
});

test('a saved record keeps the day’s guideline; done once saved done or reviewed that day', () => {
  const card = { ids: IDS, day: FIRST, now: 0, reviewedAt: never };
  const other = guidelineOfDayCard({ ...card, saved: { id: 'g5', other: true } });
  assert.deepEqual(other, { state: 'ready', id: 'g5', isOther: true, reviewedAt: 0 });
  const done = guidelineOfDayCard({ ...card, saved: { id: 'g5', done: true, score: 80 } });
  assert.equal(done.state, 'done');
  // Marked Complete at 09:00 NZ on the first day: done, not offered (GD-34).
  const markedToday = () => Date.parse('2026-12-12T20:00:00Z');
  const today = guidelineOfDayCard({ ...card, now: markedToday() + 1000, reviewedAt: markedToday });
  assert.equal(today.state, 'done');
});

test('"Give me another" avoids today and anything reviewed lately, the same all day', () => {
  const now = Date.parse('2026-12-20T00:00:00Z');
  const reviewedAt = (id) => (['g1', 'g2', 'g3'].includes(id) ? now - DAY_MS : 0);
  const choice = { ids: IDS, day: FIRST, now, reviewedAt, todayId: 'g0' };
  const picked = anotherGuideline(choice);
  assert.ok(!['g0', 'g1', 'g2', 'g3'].includes(picked));
  assert.equal(anotherGuideline(choice), picked);
  const allLately = () => now - DAY_MS;
  const fallback = anotherGuideline({ ...choice, ids: ['g0', 'g1'], reviewedAt: allLately });
  assert.equal(fallback, 'g1');
  assert.equal(anotherGuideline({ ...choice, ids: ['g0'] }), null);
});

test('saved days survive bad notes and keep only the newest 90', () => {
  assert.deepEqual(parseGuidelineOfDay('nonsense'), {});
  const note = '{"days":{"5":{"id":"g1","done":true,"score":75,"x":1},"x":{"id":"g2"},"6":{}}}';
  assert.deepEqual(parseGuidelineOfDay(note), { 5: { id: 'g1', done: true, score: 75 } });
  let days = {};
  for (let day = 1; day <= 95; day += 1) days = withDayRecord(days, day, { id: 'g1' });
  assert.equal(Object.keys(days).length, 90);
  assert.ok(!days[5] && days[6] && days[95]);
  assert.equal(doneOnDay({ 7: { id: 'g1', done: true } }, 7), true);
  assert.equal(doneOnDay({ 7: { id: 'g1' } }, 7), false);
});
