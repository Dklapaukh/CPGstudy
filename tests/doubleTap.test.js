/* The second tap of a double tap is ignored (F30, src/doubleTap.js). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { isSecondTap, ignoreSecondTaps } from '../src/doubleTap.js';

const tap = (time, x = 10, action = 'next') => ({ time, x, y: 10, action });

test('a second tap is soon after the first and close to it', () => {
  assert.equal(isSecondTap(null, tap(0)), false);
  assert.equal(isSecondTap(tap(0), tap(200, 12, 'answer')), true);
  assert.equal(isSecondTap(tap(0), tap(200)), true, 'the same button too, or it is undone');
  assert.equal(isSecondTap(tap(0), tap(500)), false, 'later is meant');
  assert.equal(isSecondTap(tap(0), tap(200, 200)), false, 'elsewhere is meant');
  assert.equal(isSecondTap(tap(0, 10, 'skills-attempts'), tap(200, 10, 'skills-attempts')), false);
});

test('two items never go for one double tap, and key presses always count', () => {
  const { window } = new JSDOM('<ul><li><button data-action="remove">×</button></ul>');
  const { document } = window;
  let removed = 0;
  ignoreSecondTaps(document);
  document.addEventListener('click', () => (removed += 1));
  const press = (detail) =>
    document
      .querySelector('button')
      .dispatchEvent(new window.MouseEvent('click', { bubbles: true, detail, clientX: 5 }));
  press(1);
  press(2);
  assert.equal(removed, 1);
  press(0);
  press(0);
  assert.equal(removed, 3);
});
