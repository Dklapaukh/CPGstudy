/* Push the land up to say how sure you are, the pure logic (pushAnswer.js): lines and the spring. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LAND,
  SURENESS,
  surenessOf,
  levelAt,
  feltLevel,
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

test('a line is felt once each time a finger crosses it, either way (MO-M)', () => {
  /** How often the phone ticks as the land stands at each height in turn. */
  const ticks = (heights) => {
    let felt = 0;
    return heights.filter((height) => {
      const now = feltLevel(felt, height);
      const isCrossed = now !== felt;
      felt = now;
      return isCrossed;
    }).length;
  };
  assert.equal(ticks([36, 45, 46, 60, 94]), 1, 'up over the first');
  assert.equal(ticks([36, 50, 100, 160, 199]), 3, 'all three');
  assert.equal(ticks([50, 100, 160, 100, 50, 36]), 6, 'and back over them');
  assert.equal(ticks([36, 160]), 1, 'a jump over several at once is one tick');
  assert.equal(ticks([46, 45, 46, 44, 47, 45]), 1, 'a finger trembling on a line');
  assert.equal(ticks([46, 40, 46]), 3, 'gone back over it, then up again');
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
