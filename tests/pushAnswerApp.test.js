/*
 * Answering by moving in the simulated browser (feature 37, Phase 3): the push pads of the Guideline
 * quiz and the Medicines quiz by finger, buttons and keyboard focus, and the "Answer by" setting.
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

/** Pushes the pad up by `up` pixels from column `column` of four, and lets go (or is cancelled). */
function push(up, column = 0, ending = 'pointerup') {
  const pad = $('[data-push]');
  pad.getBoundingClientRect = () => ({ left: 0, width: PAD_WIDTH });
  const x = (PAD_WIDTH / 4) * (column + 0.5);
  pointer('pointerdown', pad, x, 600);
  pointer('pointermove', dom.window, x, 600 - up / 2);
  pointer('pointermove', dom.window, x, 600 - up);
  const tip = $('.push-tip').textContent;
  pointer(ending, dom.window, x, 600 - up);
  return tip;
}

/** Starts a quiz with number questions and goes to its first one that can be pushed. */
async function openNumberQuestion() {
  const { startGuidelineQuiz } = await import('../src/guidelineQuizState.js');
  const { canPushAnswer } = await import('../src/pushAnswer.js');
  const { renderGuidelineQuizScreen } = await import('../src/views/guidelineQuizView.js');
  await open('#guideline-quiz');
  for (let tries = 0; tries < 50; tries++) {
    startGuidelineQuiz('cpg-2-1');
    const { steps } = state.guidelineQuiz;
    const index = steps.findIndex((step) => step.kind === 'choice' && canPushAnswer(step));
    if (index < 0) continue;
    state.guidelineQuiz.index = index;
    renderGuidelineQuizScreen();
    return steps[index];
  }
  throw new Error('no number question found');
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

test('a number question is answered by pushing a card past the line', async () => {
  const step = await openNumberQuestion();
  const right = step.choices.indexOf(step.answer);
  assert.equal($$('[data-push="cards"] .push-card').length, 4, 'a card for each answer');
  assert.equal($$('.choice-button').length, 0);
  assert.match(push(60, right), /^Pull a card up/, 'below the line letting go answers nothing');
  assert.equal(state.guidelineQuiz.picked, null);
  push(150, right, 'pointercancel');
  assert.equal(state.guidelineQuiz.picked, null, 'nor does a push the phone takes over');
  assert.equal(push(150, right), `Let go to answer ${step.answer}.`);
  assert.equal(state.guidelineQuiz.picked, right);
  assert.match($('.quiz-verdict').textContent, /^\s*Right/);
  assert.match($('.push-button--right').textContent, /✓/, 'said without colour');
  assert.equal($('[data-push]'), null, 'answered: it cannot be pushed again');
  assert.ok($('.line-sheet'), 'the guideline’s line follows as before');
  assert.equal(doc.activeElement, $('[data-action="guideline-quiz-next"]'));
});

test('the same question by buttons: choose, change your mind, then Answer', async () => {
  const step = await openNumberQuestion();
  const right = step.choices.indexOf(step.answer);
  const wrong = (right + 1) % 4;
  const buttons = $$('.push-button');
  assert.ok($('.push-confirm').disabled, 'nothing chosen yet');
  click(buttons[right]);
  click(buttons[wrong]);
  assert.equal(state.guidelineQuiz.picked, null, 'a tap only chooses');
  assert.equal($$('.push-button')[wrong], buttons[wrong], 'not redrawn, so the focus stays');
  assert.deepEqual(
    buttons.map((button) => button.getAttribute('aria-pressed')),
    [0, 1, 2, 3].map((index) => String(index === wrong)),
  );
  assert.equal($('.push-confirm').textContent, `Answer ${step.choices[wrong]}`);
  click($('.push-confirm'));
  assert.equal(state.guidelineQuiz.picked, wrong);
  assert.match($('.quiz-verdict').textContent, /Wrong: the answer is/);
  assert.match($('.push-button--wrong').textContent, /✗/);
  click($('[data-action="guideline-quiz-next"]'));
  assert.equal(state.guidelineQuiz.chosen ?? null, null);
  state.guidelineQuiz = null;
});

test('the Medicines quiz: the push says how sure, then Missed it or Got it by that (DD-J)', async () => {
  await open('#quiz');
  assert.match($('.quiz-help').textContent, /push the land up/);
  click($('[data-action="quiz-start"]'));
  assert.equal($('.quiz-answer'), null);
  assert.equal($('[data-action="quiz-show-answer"]'), null);
  push(20);
  assert.equal(state.quiz.revealed, false, 'below the first line nothing shows');
  assert.equal(push(130), 'Fairly sure. Let go to see the answer.');
  assert.ok($('.quiz-answer'));
  assert.equal($('.push-said').textContent, 'You said: Fairly sure');
  assert.equal(doc.activeElement, $('.quiz-card'), 'the answer is read out');
  const ratings = $$('.rating-button').map((button) => button.dataset.rating);
  assert.deepEqual(ratings, ['again', 'good']);
  click($('[data-rating="good"]'));
  assert.equal(state.quiz.ratings.good, 1, 'saved as the rating it always was');
  assert.ok($('[data-push="land"]'), 'the next card starts again');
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

test('Settings › Study: Answer by starts on Moving; Tapping brings the buttons back (DD-K, DD-L)', async () => {
  await open('#settings');
  const pressed = () => $('[data-answer-by][aria-pressed="true"]').textContent;
  assert.equal(pressed(), 'Moving');
  click($('[data-answer-by="tapping"]'));
  assert.equal(pressed(), 'Tapping');
  assert.equal(dom.window.localStorage.getItem(ANSWER_BY_STORAGE_KEY), 'tapping');
  const step = await openNumberQuestion();
  assert.equal($$('.choice-button').length, step.choices.length);
  assert.equal($('.push-pad'), null);
  state.guidelineQuiz = null;
  await open('#quiz');
  click($('[data-action="quiz-start"]'));
  click($('[data-action="quiz-show-answer"]'));
  assert.equal($$('.rating-button').length, 4, 'today’s four ratings');
  assert.equal($('.push-pad'), null);
  state.quiz = null;
});
