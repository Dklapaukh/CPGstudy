// Tests for Today's study (src/todayStudy.js): the Medicines quiz first, then Learn next
// guidelines, then a random guideline that stays the same all day (plan 14 item 18, NV-O).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickTodayStudy, TODAY_STUDY } from '../src/todayStudy.js';

const QUIZZED = ['1.1', '2.1', '3.1', '4.2'];

/** A pick with the given changes to a day where nothing was played. */
const pick = (changes) =>
  pickTodayStudy({
    medicineCards: 0,
    learnNextIds: [],
    quizzedIds: QUIZZED,
    playedToday: () => false,
    day: 20000,
    ...changes,
  });

test('the Medicines quiz comes first while cards are waiting', () => {
  assert.deepEqual(pick({ medicineCards: 18, learnNextIds: ['2.1'] }), {
    kind: TODAY_STUDY.MEDICINES,
    cards: 18,
  });
});

test('then the first Learn next guideline that has a quiz and was not played today', () => {
  const played = new Set(['2.1']);
  assert.deepEqual(
    pick({ learnNextIds: ['9.9', '2.1', '4.2'], playedToday: (id) => played.has(id) }),
    { kind: TODAY_STUDY.LEARN_NEXT, guidelineId: '4.2' },
    '9.9 has no quiz and 2.1 was played today',
  );
});

test('then a random guideline not played today, the same one all day', () => {
  const first = pick({});
  assert.equal(first.kind, TODAY_STUDY.RANDOM);
  assert.ok(QUIZZED.includes(first.guidelineId));
  assert.deepEqual(pick({}), first, 'redrawing does not change it');
  const after = pick({ playedToday: (id) => id === first.guidelineId });
  assert.notEqual(after.guidelineId, first.guidelineId, 'once played, another is picked');
  assert.equal(pick({ playedToday: () => true }), null, 'every guideline played today');
});
