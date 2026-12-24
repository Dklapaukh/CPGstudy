/* A box opened by a button slides up above the phone's keyboard (SK-CC, src/aboveKeyboard.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { isUnderKeyboard, typeIn } from '../src/aboveKeyboard.js';

test('a box is under the keyboard when it ends below what can be seen', () => {
  assert.equal(isUnderKeyboard(840, { offsetTop: 0, height: 508 }), true);
  assert.equal(isUnderKeyboard(508, { offsetTop: 0, height: 508 }), false);
  assert.equal(isUnderKeyboard(700, { offsetTop: 300, height: 508 }), false, 'already moved up');
});

/** Opens a box ending at `bottom`, then a keyboard leaving 508 px; returns the box's slides. */
function slidesWhenKeyboardOpens(t, { bottom, isLessMotion = false, leavesFirst = false }) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const visualViewport = Object.assign(new EventTarget(), { offsetTop: 0, height: 844 });
  const slides = [];
  globalThis.window = { visualViewport, matchMedia: () => ({ matches: isLessMotion }) };
  globalThis.document = { activeElement: null };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
  });
  const box = {
    focus: () => (document.activeElement = box),
    scrollIntoView: (options) => slides.push(options),
    getBoundingClientRect: () => ({ bottom }),
  };
  typeIn(box);
  if (leavesFirst) document.activeElement = null;
  visualViewport.height = 508;
  visualViewport.dispatchEvent(new Event('resize'));
  t.mock.timers.tick(1500);
  visualViewport.dispatchEvent(new Event('resize')); // later, the screen is left alone
  return slides.slice(1); // the first is the plain move into view, before the keyboard
}

test('a box the keyboard covers slides to the middle, once', (t) => {
  const slides = slidesWhenKeyboardOpens(t, { bottom: 840 });
  assert.deepEqual(slides, [{ block: 'center', behavior: 'smooth' }]);
});

test('with less motion it is put there at once', (t) => {
  const slides = slidesWhenKeyboardOpens(t, { bottom: 840, isLessMotion: true });
  assert.deepEqual(slides, [{ block: 'center', behavior: 'auto' }]);
});

test('a box already in sight, or no longer typed in, is left where it is', (t) => {
  assert.deepEqual(slidesWhenKeyboardOpens(t, { bottom: 400 }), []);
  t.mock.timers.reset();
  assert.deepEqual(slidesWhenKeyboardOpens(t, { bottom: 840, leavesFirst: true }), []);
});
