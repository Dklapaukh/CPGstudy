/* Push the land up to say how sure you are, the pure logic (pushAnswer.js): lines and the spring. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LAND,
  SURENESS,
  surenessOf,
  levelAt,
  pushedHeight,
  answeredHeight,
  springTowards,
} from '../src/pushAnswer.js';
import { RATING } from '../src/constants.js';

test('the land has three lines, the first easy to reach', () => {
  assert.deepEqual([0, 45, 46, 95, 158, 400].map(levelAt), [0, 0, 1, 2, 3, 3]);
  assert.equal(levelAt(LAND.rest), 0, 'at rest it answers nothing');
  assert.equal(levelAt(pushedHeight(0)), 0, 'nor does only taking hold of it');
  LAND.lines.forEach((line, index) => {
    assert.equal(levelAt(line), index + 1);
    assert.equal(levelAt(answeredHeight(index + 1)), index + 1);
  });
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

test('a push follows the finger, then stiffens past the last line and never sinks', () => {
  assert.equal(pushedHeight(100), 100);
  assert.equal(pushedHeight(229), 199, 'a quarter of the way past the line');
  assert.equal(pushedHeight(-50), pushedHeight(0));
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
