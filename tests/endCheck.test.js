/*
 * Ending a round asks first once it has answers (endCheck.js, NV-M).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  askOrEnd,
  dropEndQuestions,
  guidelineQuizHasAnswers,
  medicineTestHasAnswers,
  sortQuizHasAnswers,
} from '../src/endCheck.js';
import { state } from '../src/state.js';
import { endQuestionHtml } from '../src/views/endQuestion.js';

test('a guideline quiz has answers once a round is marked or a choice picked, until finished', () => {
  const fresh = { index: 0, marked: null, picked: null, finished: false };
  assert.equal(guidelineQuizHasAnswers(fresh), false);
  assert.equal(guidelineQuizHasAnswers({ ...fresh, marked: { score: 1 } }), true);
  assert.equal(guidelineQuizHasAnswers({ ...fresh, picked: 0 }), true);
  assert.equal(guidelineQuizHasAnswers({ ...fresh, index: 2 }), true);
  assert.equal(guidelineQuizHasAnswers({ ...fresh, index: 2, finished: true }), false);
  assert.equal(guidelineQuizHasAnswers(null), false);
  assert.equal(guidelineQuizHasAnswers({ ...fresh, placed: [0, 1], discarded: [] }), false);
  assert.equal(guidelineQuizHasAnswers({ ...fresh, placed: [1, 0], discarded: [] }), true);
  assert.equal(guidelineQuizHasAnswers({ ...fresh, placed: [0], discarded: [1] }), true);
});

test('a Medicine test has answers once a question is checked, until finished', () => {
  const fresh = { index: 0, checked: false, finished: false };
  assert.equal(medicineTestHasAnswers(fresh), false);
  assert.equal(medicineTestHasAnswers({ ...fresh, checked: true }), true);
  assert.equal(medicineTestHasAnswers({ ...fresh, index: 1 }), true);
  assert.equal(medicineTestHasAnswers({ ...fresh, ticked: [2] }), true);
  assert.equal(medicineTestHasAnswers({ ...fresh, index: 5, finished: true }), false);
});

test('a Pick the guideline round has answers once a piece is placed, until checked', () => {
  assert.equal(sortQuizHasAnswers({ placed: [null, null], checked: false }), false);
  assert.equal(sortQuizHasAnswers({ placed: [0, null], checked: false }), true);
  assert.equal(sortQuizHasAnswers({ placed: [0, 1], checked: true }), false);
});

test('End asks once on a round with answers, then ends; without answers it ends at once', () => {
  let ended = 0;
  const end = () => ended++;
  const round = { placed: [1], checked: false };
  assert.equal(askOrEnd(round, sortQuizHasAnswers, end), false);
  assert.equal(round.endAsked, true);
  assert.equal(ended, 0, 'the first press only asks');
  assert.equal(askOrEnd(round, sortQuizHasAnswers, end), true);
  assert.equal(ended, 1, 'the second press ends');
  assert.equal(askOrEnd({ placed: [null], checked: false }, sortQuizHasAnswers, end), true);
  assert.equal(ended, 2, 'nothing to lose: ends without asking');
});

test('dropping the question clears it from every round and skips missing ones', () => {
  const rounds = [{ endAsked: true }, null, { endAsked: true }];
  dropEndQuestions(rounds);
  assert.equal(rounds[0].endAsked, false);
  assert.equal(rounds[2].endAsked, false);
});

test('End offers an account to keep the round; the demo, which keeps nothing, only warns', () => {
  const html = () => endQuestionHtml('medicine-test', 'test-keep', '');
  state.isAccount = true;
  assert.match(html(), /Keep this test for later\?/);
  assert.match(html(), /data-action="round-keep-for-later" data-round="medicine-test"/);
  state.isAccount = false;
  assert.match(html(), /End now\? This test won't be saved\./);
  assert.doesNotMatch(html(), /round-keep-for-later/);
});
