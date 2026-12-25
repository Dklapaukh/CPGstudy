/*
 * Leaving a round (NV-T, docs/navigation.md) in the simulated browser: the "‹ Back" at the top and the
 * phone's Back both do what End does, wherever the round was started from.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';

let dom;
let $;
let click;
let state;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Opens an address in the app. */
async function open(hash) {
  dom.window.location.hash = hash;
  await sleep(30);
}

/** The phone's Back button. */
async function phoneBack() {
  dom.window.history.back();
  await sleep(60);
}

/** The "‹ Back" at the top of a round. */
async function topBack() {
  click($('button.back-link'));
  await sleep(60);
}

/** Answers the first question of the guideline quiz now on. */
function answerOne() {
  const check = $('[data-action="guideline-quiz-check"]');
  click(check || $('[data-action="guideline-quiz-pick"]'));
}

before(async () => {
  ({ dom, $, click } = startFakeBrowser({
    url: 'https://example.test/',
    answer: () => reply(200, []),
  }));
  await import('../src/main.js');
  ({ state } = await import('../src/state.js'));
  await sleep(50);
});

for (const [name, back] of [
  ['the Back at the top', topBack],
  ['the phone’s Back', phoneBack],
]) {
  test(`${name}: a quiz opened from a guideline asks once answered, then returns there`, async () => {
    await open('');
    await open('#cpg-3-8');
    click($('[data-action="quiz-this-guideline"]'));
    await sleep(30);
    await back();
    assert.equal(dom.window.location.hash, '#cpg-3-8', 'nothing answered: straight back');
    assert.equal(state.guidelineQuiz, null);

    click($('[data-action="quiz-this-guideline"]'));
    await sleep(30);
    answerOne();
    await back();
    assert.ok($('.end-question'), 'answered: it asks first');
    assert.equal(dom.window.location.hash, '#guideline-quiz');
    click($('[data-action="guideline-quiz-keep"]'));
    assert.equal($('.end-question'), null);
    assert.ok(state.guidelineQuiz, 'Keep going keeps the round');
    await back();
    await back();
    assert.ok($('.end-question'), 'Back again leaves it asking (NV-U)');
    assert.equal(dom.window.location.hash, '#guideline-quiz');
    click($('.end-question [data-goes-back]'));
    await sleep(60);
    assert.equal(dom.window.location.hash, '#cpg-3-8', 'only End ends it');
    assert.ok($('.guideline-body'));
    assert.equal(state.guidelineQuiz, null);
    await phoneBack();
    assert.equal(dom.window.location.hash, '', 'and Back never returns to the quiz');
  });

  test(`${name}: Today’s study’s round ends the same way as one started on its own screen`, async () => {
    await open('#activities');
    const { startGuidelineQuiz } = await import('../src/guidelineQuizState.js');
    startGuidelineQuiz('cpg-3-8'); // as Today's study does, before its screen opens
    await open('#guideline-quiz');
    answerOne();
    await back();
    assert.ok($('.end-question'));
    await back();
    assert.ok($('.end-question'), 'Back again leaves it asking (NV-U)');
    click($('.end-question [data-action="guideline-quiz-end"]'));
    await sleep(60);
    assert.equal(state.guidelineQuiz, null);
    assert.ok($('[data-action="guideline-quiz-random"]'), 'its start screen');
    await phoneBack();
    assert.equal(dom.window.location.hash, '#activities');
  });

  test(`${name}: the Medicines quiz ends as End session does, never asking`, async () => {
    await open('#activities');
    await open('#quiz');
    click($('[data-action="quiz-start"]'));
    await back();
    assert.ok($('[data-action="quiz-start"]'), 'no card answered: the start screen');
    click($('[data-action="quiz-start"]'));
    click($('[data-action="quiz-sure"]'));
    click($('[data-rating="again"]'));
    await back();
    assert.ok($('.quiz-finish'), 'its summary');
    await phoneBack();
    assert.ok($('[data-action="quiz-start"]'), 'and Back leaves the summary');
    await phoneBack();
    assert.equal(dom.window.location.hash, '#activities');
  });
}
