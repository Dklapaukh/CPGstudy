/*
 * Saying how sure you are in the Medicines quiz, in the simulated browser (feature 37): the land by
 * finger and by the keyboard's buttons, the "Answer by" setting, and Tapping's own layout (DD-Z).
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { ANSWER_BY_STORAGE_KEY } from '../src/constants.js';

let dom;
let doc;
let $;
let click;
let state;
const $$ = (selector) => [...doc.querySelectorAll(selector)];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const PAD_WIDTH = 360; // the same as the drawing's, so a pixel is a unit

/** Opens an address in the app. */
async function open(hash) {
  dom.window.location.hash = hash;
  await sleep(30);
}

/** Fires a pointer event at a place on the screen. */
const pointer = (type, target, clientX, clientY) =>
  target.dispatchEvent(new dom.window.MouseEvent(type, { clientX, clientY, bubbles: true }));

/** Pushes the land up by `up` pixels, and lets go (or is cancelled). Returns the words under it. */
function push(up, ending = 'pointerup') {
  const pad = $('[data-push]');
  pad.getBoundingClientRect = () => ({ left: 0, width: PAD_WIDTH });
  const x = PAD_WIDTH / 2;
  pointer('pointerdown', pad, x, 600);
  pointer('pointermove', dom.window, x, 600 - up / 2);
  pointer('pointermove', dom.window, x, 600 - up);
  const tip = $('.push-tip').textContent;
  pointer(ending, dom.window, x, 600 - up);
  return tip;
}

before(async () => {
  ({ dom, $, click } = startFakeBrowser({
    url: 'https://example.test/',
    answer: () => reply(200, []),
  }));
  doc = dom.window.document;
  await import('../src/main.js');
  ({ state } = await import('../src/state.js'));
  await sleep(50);
});

test('Guideline quiz questions are plain buttons, whatever Answer by says (DD-AA)', async () => {
  const { startGuidelineQuiz } = await import('../src/guidelineQuizState.js');
  const { renderGuidelineQuizScreen } = await import('../src/views/guidelineQuizView.js');
  await open('#guideline-quiz');
  startGuidelineQuiz('cpg-2-1');
  const { steps } = state.guidelineQuiz;
  state.guidelineQuiz.index = steps.findIndex((step) => step.kind === 'choice');
  renderGuidelineQuizScreen();
  const step = steps[state.guidelineQuiz.index];
  assert.equal($$('.choice-button').length, step.choices.length);
  assert.equal($('.push-pad'), null);
  click($$('.choice-button')[step.choices.indexOf(step.answer)]);
  assert.match($('.round-bar__verdict').textContent, /Right/, 'one tap answers');
  state.guidelineQuiz = null;
});

test('the Medicines quiz: the push says how sure, then Missed it or Got it by that (DD-J)', async () => {
  await open('#quiz');
  assert.match($('.quiz-help').textContent, /drag the mountain up/);
  click($('[data-action="quiz-start"]'));
  assert.equal($('.quiz-answer'), null);
  assert.equal($('[data-action="quiz-show-answer"]'), null);
  push(0);
  assert.equal(state.quiz.revealed, false, 'a tap answers nothing (DD-Z)');
  push(20);
  assert.equal(state.quiz.revealed, false, 'nor does a push below the first line');
  push(150, 'pointercancel');
  assert.equal(state.quiz.revealed, false, 'nor one the phone takes over');
  assert.equal(push(130), 'Fairly sure. Let go to see the answer.');
  assert.ok($('.quiz-answer'));
  assert.equal($('.push-said').textContent, 'You said: Fairly sure');
  assert.equal(doc.activeElement, $('.quiz-card'), 'the answer is read out');
  const ratings = $$('.rating-button').map((button) => button.dataset.rating);
  assert.deepEqual(ratings, ['again', 'good']);
  click($('[data-rating="good"]'));
  assert.equal(state.quiz.ratings.good, 1, 'saved as the rating it always was');
  assert.ok($('[data-push]'), 'the next card starts again');
  for (const [level, rating] of [
    [1, 'hard'],
    [3, 'easy'],
  ]) {
    click($(`[data-action="quiz-sure"][data-level="${level}"]`));
    assert.ok($(`.rating-button[data-rating="${rating}"]`), `the button for level ${level}`);
    click($('[data-rating="again"]'));
  }
  assert.equal(state.quiz.ratings.again, 2);
  click($('[data-action="quiz-end"]'));
  click($('[data-action="quiz-finish-done"]'));
});

test('the phone ticks as a finger passes a line, not for a mouse, a button or the land settling (MO-M)', async () => {
  const ticks = [];
  dom.window.navigator.vibrate = (time) => ticks.push(time);
  /** Pushes past two lines with a finger or a mouse. */
  const pushWith = (pointerType) => {
    const pad = $('[data-push]');
    pad.getBoundingClientRect = () => ({ left: 0, width: PAD_WIDTH });
    const fire = (type, target, clientY) => {
      const event = new dom.window.MouseEvent(type, { clientX: 180, clientY, bubbles: true });
      Object.defineProperty(event, 'pointerType', { value: pointerType });
      target.dispatchEvent(event);
    };
    fire('pointerdown', pad, 600);
    for (const up of [20, 50, 60, 100, 110]) fire('pointermove', dom.window, 600 - up);
    fire('pointerup', dom.window, 490);
  };
  click($('[data-action="quiz-practise"]'));
  pushWith('mouse');
  assert.equal(ticks.length, 0, 'not for a mouse');
  click($$('.rating-button')[1]);
  click($('[data-action="quiz-sure"]'));
  click($$('.rating-button')[1]);
  assert.equal(ticks.length, 0, 'nor for buttons');
  pushWith('touch');
  assert.equal(ticks.length, 2, 'one for each line');
  await sleep(50);
  assert.equal(ticks.length, 2, 'none as the land settles');
  click($$('.rating-button')[1]);
  dom.window.navigator.vibrate = () => {
    throw new Error('not allowed');
  };
  pushWith('touch');
  assert.ok($('.quiz-answer'), 'refused: it still answers');
  delete dom.window.navigator.vibrate;
  state.quiz = null;
  await open('#activities');
  await open('#quiz');
});

test('Pick the guideline: one tick as each piece is placed, by tap or drag, and none for marks (MO-M)', async () => {
  const ticks = [];
  dom.window.navigator.vibrate = (time) => ticks.push(time);
  await open('#pick-guideline');
  click($('[data-action="sort-start"]'));
  assert.equal(ticks.length, 0);
  click($('[data-action="sort-place"]'));
  assert.equal(ticks.length, 1, 'placed by a tap');
  /** Drags the current piece and lets go over `target`. */
  const dragOver = (target) => {
    doc.elementFromPoint = () => target;
    pointer('pointerdown', $('[data-sort-drag]'), 100, 100);
    pointer('pointermove', dom.window, 100, 200);
    pointer('pointerup', dom.window, 100, 200);
  };
  dragOver(doc.body);
  assert.equal(ticks.length, 1, 'let go beside the boxes, it is not placed');
  dragOver($('[data-sort-drop]'));
  assert.equal(ticks.length, 2, 'placed by a drag');
  click($('[data-action="sort-take-back"]'));
  assert.equal(ticks.length, 2, 'not when taken back');
  while ($('[data-action="sort-place"]')) click($('[data-action="sort-place"]'));
  const placed = ticks.length;
  click($('[data-action="sort-check"]'));
  assert.equal(ticks.length, placed, 'never for right or wrong');
  delete doc.elementFromPoint;
  delete dom.window.navigator.vibrate;
  state.sortQuiz = null;
  await open('#quiz');
});

test('practice is pushed too, and saves nothing (DD-W)', async () => {
  const savedBefore = JSON.stringify(state.entries);
  click($('[data-action="quiz-practise"]'));
  push(200);
  assert.equal($('.push-said').textContent, 'You said: Certain');
  assert.deepEqual(
    $$('.rating-button').map((button) => button.textContent.trim()),
    ['Missed it', 'Got it'],
  );
  assert.equal($('.rating-interval'), null, 'practice has no dates');
  click($$('.rating-button')[1]);
  assert.equal(state.quiz.ratings.good, 1);
  assert.equal(JSON.stringify(state.entries), savedBefore);
  state.quiz = null;
});

test('Quiz settings: Answer by starts on Moving; Tapping asks how sure by buttons (DD-K, DD-L, DD-Z)', async () => {
  await open('#activities');
  await open('#quiz');
  const pressed = () => $('[data-answer-by][aria-pressed="true"]').textContent;
  assert.equal(pressed(), 'Moving');
  click($('[data-answer-by="tapping"]'));
  assert.equal(pressed(), 'Tapping');
  assert.equal(dom.window.localStorage.getItem(ANSWER_BY_STORAGE_KEY), 'tapping');
  await open('#quiz');
  assert.match($('.quiz-help').textContent, /tap how sure you are/);
  click($('[data-action="quiz-start"]'));
  assert.equal($('.push-pad'), null);
  assert.equal($('.quiz-answer'), null);
  assert.deepEqual(
    $$('.sure-button').map((button) => button.textContent),
    ['A guess', 'Fairly sure', 'Certain'],
  );
  click($$('.sure-button')[2]);
  assert.ok($('.quiz-answer'), 'then the answer shows');
  assert.equal($('.push-said').textContent, 'You said: Certain');
  assert.deepEqual(
    $$('.rating-button').map((button) => button.dataset.rating),
    ['again', 'hard', 'good', 'easy'],
    'and the usual four ratings (DD-Z)',
  );
  state.quiz = null;
});
