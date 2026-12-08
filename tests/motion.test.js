// Tests for the one-off animation marks that survive a redraw (src/motion.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markJustChanged, takeJustChanged, justChangedClass } from '../src/motion.js';

test('a marked change is taken once, then forgotten', () => {
  markJustChanged('status-complete');
  assert.equal(takeJustChanged('status-complete'), true);
  assert.equal(takeJustChanged('status-complete'), false);
});

test('justChangedClass adds the class only on the first drawing after the mark', () => {
  assert.equal(justChangedClass('queue-count', 'queue-row__count--just-added'), '');
  markJustChanged('queue-count');
  assert.equal(
    justChangedClass('queue-count', 'queue-row__count--just-added'),
    ' queue-row__count--just-added',
  );
  assert.equal(justChangedClass('queue-count', 'queue-row__count--just-added'), '');
});
