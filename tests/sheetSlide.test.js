/*
 * When the log form slides (SK-CB, src/views/sheetSlide.js): up as it opens, down as it closes.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { sheetMove, drawWithSlide } from '../src/views/sheetSlide.js';
import { SKILL_LOG_HASH as FORM } from '../src/constants.js';

test('the form slides up from the screens it is opened from, and down to them', () => {
  ['skills', 'skills/entries', 'mentoring/debriefs', 'scenario-netball-ankle'].forEach((screen) => {
    assert.equal(sheetMove(screen, FORM), 'up', screen);
    assert.equal(sheetMove(FORM, screen), 'down', screen);
  });
  assert.equal(sheetMove('skills-saved', FORM), 'up', 'Change this entry');
});

test('nothing slides at the start, on a redraw, once saved or for a guideline read from the form', () => {
  assert.equal(sheetMove(null, FORM), '');
  assert.equal(sheetMove(FORM, FORM), '');
  assert.equal(sheetMove(FORM, 'skills-saved'), '');
  assert.equal(sheetMove(FORM, 'cpg-3-14'), '');
  assert.equal(sheetMove('cpg-3-14', FORM), '');
  assert.equal(sheetMove('skills', 'skills/stats'), '');
});

/** Runs `check` with a browser that can slide, asking for less motion or not. */
function inBrowser(isLessMotion, check) {
  const slides = [];
  const root = { dataset: {} };
  globalThis.document = {
    documentElement: root,
    startViewTransition(draw) {
      slides.push(root.dataset.sheet);
      draw();
      return { ready: Promise.resolve(), finished: Promise.resolve() };
    },
  };
  globalThis.window = { matchMedia: () => ({ matches: isLessMotion }) };
  try {
    return check(slides, root);
  } finally {
    delete globalThis.document;
    delete globalThis.window;
  }
}

test('the screen is always drawn, and slides unless less motion is asked for', async () => {
  let drawn = 0;
  const draw = () => (drawn += 1);
  const root = inBrowser(false, (slides, element) => {
    drawWithSlide('up', draw);
    drawWithSlide('', draw);
    assert.deepEqual(slides, ['up']);
    return element;
  });
  await new Promise((done) => setTimeout(done, 0));
  assert.equal(root.dataset.sheet, undefined, 'tidied up after');
  inBrowser(true, (slides) => {
    drawWithSlide('down', draw);
    assert.deepEqual(slides, []);
  });
  assert.equal(drawn, 3);
});
