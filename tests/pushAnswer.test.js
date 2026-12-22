/* Push up to answer, the pure logic (pushAnswer.js): lines, columns, the spring and short answers. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PUSH_KIND,
  PUSHES,
  SURENESS,
  surenessOf,
  levelAt,
  columnAt,
  pushedHeight,
  restingHeights,
  answeredHeights,
  springTowards,
  canPushAnswer,
} from '../src/pushAnswer.js';
import { RATING } from '../src/constants.js';

const { CARDS, LAND } = PUSH_KIND;

test('a card answers past its one line; the land has three lines, the first easy to reach', () => {
  assert.equal(levelAt(CARDS, 117), 0);
  assert.equal(levelAt(CARDS, 118), 1);
  assert.deepEqual(
    [0, 45, 46, 95, 158, 400].map((height) => levelAt(LAND, height)),
    [0, 0, 1, 2, 3, 3],
  );
  for (const kind of [CARDS, LAND]) {
    assert.equal(levelAt(kind, restingHeights(kind, 0)[0]), 0, 'at rest or chosen answers nothing');
    assert.equal(levelAt(kind, pushedHeight(kind, 0)), 0, 'nor does only taking hold of it');
    PUSHES[kind].lines.forEach((line, index) => assert.equal(levelAt(kind, line), index + 1));
  }
});

test('how sure you are gives Hard, Good or Easy (DD-J)', () => {
  assert.deepEqual(
    SURENESS.map(({ label, rating }) => [label, rating]),
    [
      ['A guess', RATING.HARD],
      ['Fairly sure', RATING.GOOD],
      ['Certain', RATING.EASY],
    ],
  );
  assert.equal(surenessOf(3).label, 'Certain');
  assert.equal(surenessOf(0), null);
});

test('the finger is on one of the four cards, even past the edges', () => {
  assert.deepEqual(
    [-0.2, 0, 0.3, 0.5, 0.99, 1.4].map((share) => columnAt(CARDS, share)),
    [0, 0, 1, 2, 3, 3],
  );
  assert.equal(columnAt(LAND, 0.9), 0);
});

test('a push follows the finger, then stiffens past the last line and never sinks', () => {
  assert.equal(pushedHeight(CARDS, 100), 100);
  assert.equal(pushedHeight(CARDS, 158), 128, 'a quarter of the way past the line');
  assert.equal(pushedHeight(CARDS, -50), pushedHeight(CARDS, 0));
});

test('the answer stands past its line and the others rest', () => {
  const heights = answeredHeights(CARDS, 2, 1);
  assert.equal(levelAt(CARDS, heights[2]), 1);
  assert.deepEqual([heights[0], heights[1], heights[3]], [14, 14, 14]);
});

test('the spring gets there and stops, held or let go, even after a long pause', () => {
  for (const isHeld of [true, false]) {
    let part = { height: 14, speed: 0 };
    for (let frame = 0; frame < 200; frame++) part = springTowards(part, 128, 1 / 60, isHeld);
    assert.deepEqual(part, { height: 128, speed: 0 });
    const paused = springTowards({ height: 14, speed: 0 }, 128, 5, isHeld);
    assert.ok(paused.height > 14 && paused.height < 160, 'no jump after a pause');
  }
});

test('only number questions with four short answers are pushed (DD-H)', () => {
  const step = (choices, type = 'number') => ({ type, choices });
  assert.ok(canPushAnswer(step(['1 mg', '10 mg', '150-200 micrograms', '1 g'])));
  assert.ok(!canPushAnswer(step(['1 mg', '10 mg', '5 mg'])));
  assert.ok(!canPushAnswer(step(['1 mg', '10 mg', '5 mg', '1 g'], 'red-flag')));
  assert.ok(!canPushAnswer(step(['1 mg', '10 mg', '5 mg', 'one long answer in many words'])));
});
