/*
 * The bar at the foot of every round (NV-X, views/roundBar.js) and the way back from a finish screen
 * (NV-Y), in the simulated browser: one row of buttons at every step, greyed until it can be used.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { ANSWER_BY_STORAGE_KEY } from '../src/constants.js';

let dom;
let $;
let click;
let state;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const act = (action) => `[data-action="${action}"]`;

/** Opens an address in the app. */
async function open(hash) {
  dom.window.location.hash = hash;
  await sleep(30);
}

/** The bar now: its main button's words, whether it can be used, and its top line. */
function bar() {
  assert.equal(dom.window.document.querySelectorAll('.round-bar').length, 1, 'one bar');
  assert.equal($('.tab-bar'), null, 'in place of the tab bar');
  assert.ok($('.quiz-screen').compareDocumentPosition($('.round-bar')) & 4, 'after the content');
  const main = $('.round-bar__main');
  return [main?.textContent, main && !main.disabled, $('.round-bar__words').textContent];
}

/** Puts away the first finish of the day's celebration. */
function dropCelebration() {
  if ($('.streak-celebration')) click($('.streak-celebration__button'));
}

/** On a finish screen: the top link names the start screen, and goes there with no step left behind. */
async function checkWayBack(title, startSelector) {
  dropCelebration();
  assert.equal($('.round-bar'), null, 'no bar on the finish screen');
  assert.ok($('.tab-bar'));
  assert.equal($('.back-link').textContent, `‹ ${title}`);
  click($('.back-link'));
  await sleep(60);
  assert.ok($(startSelector), 'its start screen');
  assert.equal($('.back-link').textContent, '‹ Activities');
  dom.window.history.back();
  await sleep(60);
  assert.equal(dom.window.location.hash, '#activities', 'and Back goes on to Activities');
}

before(async () => {
  ({ dom, $, click } = startFakeBrowser({
    url: 'https://example.test/',
    answer: () => reply(200, []),
  }));
  await import('../src/main.js');
  ({ state } = await import('../src/state.js'));
  await sleep(50);
  await open('activities');
});

test('Medicine test: Check, Next greyed until answered, See score on the last, then the way back', async () => {
  await open('medicine-test');
  assert.equal($('.round-bar'), null, 'none on the start screen');
  click($(act('test-start')));
  const total = state.medicineTest.questions.length;
  for (let i = 1; i <= total; i++) {
    const next = i === total ? 'See score' : 'Next';
    const isTick = Boolean($(act('test-tick')));
    assert.deepEqual(bar(), [isTick ? 'Check' : next, isTick, `Question ${i} of ${total}`]);
    click($(act(isTick ? 'test-check' : 'test-pick')));
    const [text, isReady, words] = bar();
    assert.deepEqual([text, isReady], [next, true]);
    assert.match(words, /^(✓ Right|✗ Not quite)/);
    assert.equal($('.round-bar__verdict').getAttribute('role'), 'status', 'read out');
    assert.equal($('.round-bar__main').getAttribute('aria-describedby'), $('.round-bar__words').id);
    click($(act('test-next')));
  }
  await checkWayBack('Medicine test', act('test-start'));
});

/** Starts the round of one medicine of Draw up the dose. */
function startDrawUpOf(medicineId) {
  $('#draw-up-choice').value = medicineId;
  click($(act('draw-up-medicine')));
}

test('Draw up the dose: by hand, Ready to give, Check and Next share the place', async () => {
  await open('draw-up');
  startDrawUpOf('cpg-14-7'); // Atropine
  while (!state.drawUp.finished) {
    assert.deepEqual(bar().slice(0, 2), ['Ready to give', false]);
    click($(act('draw-up-size')));
    click($(act('draw-up-ampoule')));
    assert.deepEqual(bar().slice(0, 2), ['Ready to give', false]);
    click($(act('draw-up-more')));
    assert.deepEqual(bar().slice(0, 2), ['Ready to give', true]);
    click($(act('draw-up-ready')));
    assert.deepEqual(bar().slice(0, 2), ['Check', false]);
    click($(act('draw-up-less')));
    assert.deepEqual(bar().slice(0, 2), ['Check', true]);
    click($(act('draw-up-check')));
    assert.equal(bar()[1], true);
    click($(act('draw-up-next')));
  }
  assert.equal($(act('draw-up-again')).textContent, 'Go again');
  await checkWayBack('Draw up the dose', act('draw-up-mixed'));
});

test('Draw up the dose: from a pre-filled syringe, Draw it up, Check and Next share the place', async () => {
  await open('draw-up');
  startDrawUpOf('cpg-14-12'); // Enoxaparin
  assert.deepEqual(bar().slice(0, 2), ['Draw it up', false]);
  click($(act('draw-up-prepare')));
  assert.deepEqual(bar().slice(0, 2), ['Draw it up', true]);
  click($(act('draw-up-syringe')));
  assert.deepEqual(bar().slice(0, 2), ['Check', false]);
  click($(act('draw-up-more')));
  assert.deepEqual(bar().slice(0, 2), ['Check', true]);
  click($(act('draw-up-check')));
  assert.equal(bar()[1], true);
  click($(act('draw-up-end')));
  click($('.end-question [data-action="draw-up-end"]'));
  await sleep(60);
  dom.window.history.back(); // to Activities, where the next test starts
  await sleep(60);
});

test('Guideline quiz: a wrong answer says so in the bar, and the answer in the page', async () => {
  await open('guideline-quiz');
  click($(act('guideline-quiz-random')));
  while (!state.guidelineQuiz.finished) {
    const { steps, index } = state.guidelineQuiz;
    const step = steps[index];
    const next = index === steps.length - 1 ? 'See score' : 'Next';
    if (step.kind === 'order') {
      assert.deepEqual(bar(), ['Check', true, `Step ${index + 1} of ${steps.length}`]);
      click($(act('guideline-quiz-check')));
      assert.match(bar()[2], /^(✓ Right|✗ Not quite), \d+ of \d+ right$/);
    } else if (step.kind === 'tick') {
      assert.deepEqual(bar(), ['Check', true, `Step ${index + 1} of ${steps.length}`]);
      click($(act('guideline-quiz-check')));
      assert.equal(bar()[2], '✗ Not quite', 'nothing ticked; the page names those missed');
    } else {
      assert.deepEqual(bar().slice(0, 2), [next, false]);
      const wrong = step.choices.findIndex((choice) => choice !== step.answer);
      click($(`${act('guideline-quiz-pick')}[data-choice="${wrong}"]`));
      const answer = `The answer is ${step.answer.replace(/\.$/, '')}.`;
      assert.equal(bar()[2], `✗ Not quite. ${answer}`, 'read out with it');
      assert.equal($('.quiz-verdict').textContent, answer);
    }
    assert.deepEqual(bar().slice(0, 2), [next, true]);
    click($(act('guideline-quiz-next')));
  }
  await checkWayBack('Guideline quiz', act('guideline-quiz-random'));
});

test('Pick the guideline: Check is greyed until every piece is placed, then the score is at the top', async () => {
  await open('pick-guideline');
  click($(`${act('sort-start')}[data-count="3"]`));
  const total = state.sortQuiz.items.length;
  assert.equal(
    dom.window.document.querySelectorAll('.sort-waiting__size').length,
    total,
    'every piece is laid out unseen, so the names never move',
  );
  for (let i = 1; i <= total; i++) {
    assert.deepEqual(bar(), ['Check', false, `Piece ${i} of ${total}`]);
    click($(act('sort-place')));
  }
  assert.equal(bar()[1], true);
  assert.ok($('.sort-placed'), 'the piece’s place says they are all placed');
  assert.match($('.sort-target__number').textContent, new RegExp(` · ${total} pieces$`));
  click($(act('sort-check')));
  assert.ok($('.quiz-finished').compareDocumentPosition($('.sort-boxes')) & 4, 'score first');
  await checkWayBack('Pick the guideline', act('sort-start'));
});

test('Medicines quiz: how sure and the ratings are in the bar; by moving only once the answer shows', async () => {
  await open('quiz');
  click($(act('quiz-start')));
  assert.equal(bar()[2], 'How sure are you?');
  const buttons = () => [...dom.window.document.querySelectorAll('.round-bar__row button')];
  assert.deepEqual(buttons(), [], 'nothing to tap until the land is pushed');
  click($(act('quiz-sure')));
  assert.equal(bar()[2], 'How did it go?');
  assert.deepEqual(
    buttons().map((button) => button.querySelector('span').textContent),
    ['Missed it', 'Got it'],
  );
  click(buttons()[0]);
  click($('.round-bar__end'));
  await checkWayBack('Medicines quiz', act('quiz-start'));
  dom.window.localStorage.setItem(ANSWER_BY_STORAGE_KEY, 'tapping');
  const { saveAnswerBy } = await import('../src/answerBy.js');
  saveAnswerBy('tapping');
  await open('quiz');
  click($(act('quiz-start')));
  assert.equal(buttons().length, 3);
  assert.equal(
    $('.round-bar__row [role="group"]').getAttribute('aria-labelledby'),
    'round-question',
  );
  click(buttons()[2]);
  assert.equal(buttons().length, 4);
});

/** A tap by a finger at a place, as the browser reports it. */
const tapAt = (selector) =>
  $(selector).dispatchEvent(
    new dom.window.MouseEvent('click', { bubbles: true, detail: 1, clientX: 190, clientY: 800 }),
  );

test('a second tap in the same place skips nothing: sure, Draw it up and Check', async () => {
  state.quiz = null;
  await open('activities');
  await open('quiz');
  click($(act('quiz-start')));
  const cards = state.quiz.queue.length;
  await sleep(400);
  tapAt('.sure-button');
  tapAt('.rating-button');
  assert.equal(state.quiz.queue.length, cards);
  assert.equal(state.quiz.answered, 0, 'no rating given');
  click($('.round-bar__end'));

  await open('draw-up');
  startDrawUpOf('cpg-14-12');
  click($(act('draw-up-prepare')));
  await sleep(400);
  tapAt('.round-bar__main'); // Draw it up
  state.drawUp.marks = 1;
  $('.round-bar__main').disabled = false;
  tapAt('.round-bar__main'); // Check, had it been ready
  assert.equal(state.drawUp.checked, false);
  await sleep(400);
  tapAt('.round-bar__main'); // Check
  assert.equal(state.drawUp.checked, true);
  tapAt('.round-bar__main'); // Next
  assert.equal(state.drawUp.checked, true, 'still on its answer');
});

test('End’s question takes the bar’s place; the main button’s place never ends the round', async () => {
  click($('.round-bar__end'));
  assert.ok($('.round-bar--asking .end-question'));
  assert.equal($('.round-bar__main'), null);
  const last = () => $('.end-question__buttons').lastElementChild.textContent;
  assert.equal(last(), 'Keep going', 'the demo');
  click($(act('draw-up-keep')));
  assert.ok($('.round-bar__main'), 'the bar is back');
  state.isAccount = true;
  click($('.round-bar__end'));
  assert.equal(last(), 'Keep for later');
  state.isAccount = false;
  click($('.end-question [data-action="draw-up-end"]'));
  assert.equal(state.drawUp, null);
});

test('the screen a round can use ends at the bar', async () => {
  const { screenFoot } = await import('../src/views/roundBar.js');
  assert.equal(screenFoot(), dom.window.innerHeight, 'no bar: the foot of the screen');
  await open('medicine-test');
  click($(act('test-start')));
  $('.round-bar').getBoundingClientRect = () => ({ top: 500, height: 121 });
  assert.equal(screenFoot(), 500);
});
