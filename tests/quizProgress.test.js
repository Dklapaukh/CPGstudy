// Tests for Medicines quiz progress (src/quizProgress.js): mastery per medicine, the nearest
// milestones, what a session gained and when study comes back; and the finish screen's
// count-up (src/views/countUp.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  medicineMastery,
  totalMastered,
  nearestMilestones,
  masteryGained,
  nextStudy,
} from '../src/quizProgress.js';
import { countUpValue } from '../src/views/countUp.js';

const MASTERED = 21;
const SETTINGS = { newMedicinesPerDay: 2, reviewsPerDay: 30 };

/** Cards for medicines given as { id: count }, with ids such as "a1", "a2". */
function cardsFor(counts) {
  return Object.entries(counts).flatMap(([medicineId, count]) =>
    Array.from({ length: count }, (_, index) => ({ id: `${medicineId}${index + 1}`, medicineId })),
  );
}

/** A schedule with an interval and due day (the rest is not read here). */
const schedule = (interval, due) => ({ interval, due, ease: 2.5, reps: 1, lapses: 0, first: 0 });

test('medicineMastery counts mastered cards per medicine, in card order', () => {
  const cards = cardsFor({ a: 3, b: 2 });
  const schedules = { a1: schedule(21, 50), a2: schedule(5, 30), b1: schedule(40, 60) };
  const mastery = medicineMastery(cards, schedules, MASTERED);
  assert.deepEqual(mastery, [
    { medicineId: 'a', total: 3, mastered: 1 },
    { medicineId: 'b', total: 2, mastered: 1 },
  ]);
  assert.equal(totalMastered(mastery), 2);
});

test('nearestMilestones: the started medicine with fewest left and the next 25', () => {
  const mastery = [
    { medicineId: 'a', total: 9, mastered: 7 },
    { medicineId: 'b', total: 4, mastered: 3 },
    { medicineId: 'c', total: 2, mastered: 0 }, // not started on, so not named
    { medicineId: 'd', total: 30, mastered: 30 }, // done
    { medicineId: 'e', total: 20, mastered: 0 },
  ];
  assert.deepEqual(nearestMilestones(mastery, 25), {
    medicine: { medicineId: 'b', left: 1 },
    cards: { target: 50, left: 10 },
  });
  const allDone = [{ medicineId: 'a', total: 3, mastered: 3 }];
  assert.deepEqual(nearestMilestones(allDone, 25), { medicine: null, cards: null });
  const fewCards = [{ medicineId: 'a', total: 10, mastered: 0 }];
  assert.deepEqual(nearestMilestones(fewCards, 25).cards, { target: 10, left: 10 }, 'capped');
});

test('masteryGained: new mastered cards and medicines completed this session only', () => {
  const before = [
    { medicineId: 'a', total: 2, mastered: 1 },
    { medicineId: 'b', total: 2, mastered: 2 },
  ];
  const after = [
    { medicineId: 'a', total: 2, mastered: 2 },
    { medicineId: 'b', total: 2, mastered: 2 },
  ];
  assert.deepEqual(masteryGained(before, after), { newlyMastered: 1, completedIds: ['a'] });
  const forgotten = [{ medicineId: 'a', total: 2, mastered: 0 }];
  assert.deepEqual(masteryGained(before, forgotten), { newlyMastered: 0, completedIds: [] });
});

test('nextStudy: tomorrow with its new medicines, or the next day a review is due', () => {
  const today = 100;
  const cards = cardsFor({ a: 2, b: 3 });
  const tomorrowSchedules = { a1: schedule(1, 101), a2: schedule(4, 104) };
  assert.deepEqual(nextStudy(cards, tomorrowSchedules, today, SETTINGS), {
    inDays: 1,
    cards: 4, // a1 due, and medicine b's 3 new cards
    newMedicines: 1,
  });
  const allStarted = {
    a1: schedule(4, 104),
    a2: schedule(4, 104),
    b1: schedule(9, 109),
    b2: schedule(4, 104),
    b3: schedule(4, 104),
  };
  assert.deepEqual(nextStudy(cards, allStarted, today, SETTINGS), {
    inDays: 4,
    cards: 4,
    newMedicines: 0,
  });
  assert.equal(nextStudy([], {}, today, SETTINGS), null);
});

test('countUpValue eases from 0 to the target and stops there', () => {
  assert.equal(countUpValue(24, 0, 700), 0);
  assert.ok(countUpValue(24, 350, 700) > 12, 'eases out: past half way at half time');
  assert.equal(countUpValue(24, 700, 700), 24);
  assert.equal(countUpValue(24, 9999, 700), 24);
});
