// Tests for the one-off animation marks that survive a redraw (src/motion.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markJustChanged, takeJustChanged, justChangedClass } from '../src/motion.js';
import { progressShare, progressBarHtml } from '../src/views/progressBar.js';
import { glideOffset } from '../src/views/glide.js';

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

test('the progress bar fills from where it was last drawn, and a new play starts empty', () => {
  assert.equal(progressShare(3, 10), 0.3);
  assert.equal(progressShare(5, 0), 0, 'no steps: empty, not a division by zero');
  assert.equal(progressShare(12, 10), 1);
  assert.match(progressBarHtml('test', 1, 4), /--progress-from:0\.25;--progress:0\.25/);
  assert.match(progressBarHtml('test', 2, 4), /--progress-from:0\.25;--progress:0\.5/);
  assert.match(progressBarHtml('test', 2, 4), /--progress-from:0\.5;--progress:0\.5/, 'no move');
  assert.match(progressBarHtml('test', 0, 6), /--progress-from:0;--progress:0"/, 'new play');
});

test('a card glides from its old place by the difference, and not at all when it has not moved', () => {
  assert.deepEqual(glideOffset({ left: 10, top: 200 }, { left: 10, top: 140 }), { x: 0, y: 60 });
  assert.equal(glideOffset({ left: 10, top: 140 }, { left: 10.4, top: 140.5 }), null);
});
