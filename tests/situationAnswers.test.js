// Tests for leaving out "Which situation is this action for?" questions with more than one right
// answer (GQ-B): src/situationAnswers.js and content/shared-situation-actions.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guidelineData } from '../content/guidelines.js';
import { relatedLinks } from '../content/related.js';
import { sharedSituationActions } from '../content/shared-situation-actions.js';
import { BLOCK } from '../src/constants.js';
import { buildPlay, guidelineQuestions, playContext } from '../src/guidelineQuizPlay.js';
import { isListedAction, sharedActions } from '../src/situationAnswers.js';

const context = playContext(guidelineData.sections, relatedLinks);
const quizzedByNumber = (number) => context.quizzed.find((quizzed) => quizzed.number === number);
const situationQuestions = (number) =>
  guidelineQuestions(quizzedByNumber(number), context).filter(({ kind }) => kind === 'situation');
const isAsked = (number, start) =>
  situationQuestions(number).some(({ line }) => line.startsWith(start));

/** A made-up guideline as the quiz holds it: { title: [action, …] } and its content blocks. */
function madeUp(titlesAndActions) {
  const rounds = Object.entries(titlesAndActions).map(([title, actions]) => ({
    title,
    actions: actions.map((text) => ({ text, blocks: [[BLOCK.BULLET, text, 1]] })),
  }));
  const blocks = rounds.flatMap(({ title, actions }) => [
    [BLOCK.HEADING, title],
    ...actions.flatMap((action) => action.blocks),
  ]);
  return { id: 'made-up', number: '99.9', rounds, guideline: { b: blocks } };
}

const sharedTexts = (quizzed) =>
  [...sharedActions(quizzed, quizzed.rounds, ['adrenaline', 'midazolam', 'clopidogrel'])].map(
    (action) => action.text,
  );

test('an action that is right for another situation too is not asked about', () => {
  const removed = [
    ['2.1', 'Administer an oral steroid'],
    ['2.1', 'Administer a steroid'],
    ['2.1', 'Administer magnesium IV'],
    ['2.1', 'Administer adrenaline IM'],
    ['2.1', 'Administer bronchodilators'],
    ['2.1', 'All treatment for severe asthma'],
    ['2.2', 'Administer 40 mg of prednisone PO'],
    ['2.2', 'Administer a steroid'],
    ['2.2', 'Administer magnesium IV'],
    ['2.7', 'Administer prednisolone syrup PO'],
    ['3.8', 'Cardiovert'],
    ['3.8', 'Administer a ‘dissociative dose‘ of ketamine'],
    ['4.18', 'Administer 1 g cefazolin IV'],
    ['7.3', 'Titrate oxygen flow'],
    ['11.3', 'Cool the patient'],
    ['11.3', 'Administer 0.9% sodium chloride IV'],
    ['11.3', 'Measure the temperature'],
    ['12.3', 'Administer adrenaline IN'],
  ];
  removed.forEach(([number, start]) =>
    assert.equal(isAsked(number, start), false, `${number} ${start}`),
  );
});

test('an action that is right for one situation only is still asked about', () => {
  const kept = [
    ['2.1', 'Administer adrenaline IV'],
    ['2.2', 'Do not administer midazolam'],
    ['2.2', 'Consider 0.5 mg of midazolam IV'],
    ['2.2', 'Administer adrenaline IV in addition'],
    ['2.7', 'Administer 5 mg of nebulised adrenaline'],
    ['3.4', 'Administer 300 mg of clopidogrel PO'],
    ['3.4', 'Administer 75 mg of clopidogrel PO'],
    ['3.4', 'Do not administer enoxaparin IV'],
    ['3.8', 'Administer 300 mg of amiodarone IV'],
    ['3.14', 'If in VF or VT after six shocks'],
    ['12.3', 'Administer tranexamic acid IV'],
  ];
  kept.forEach(([number, start]) =>
    assert.equal(isAsked(number, start), true, `${number} ${start}`),
  );
});

test('leaving questions out keeps the ids of the others: clopidogrel’s two doses', () => {
  const ids = situationQuestions('3.4')
    .filter(({ line }) => /clopidogrel/.test(line))
    .map(({ id }) => id);
  assert.equal(ids.length, 2);
  assert.equal(ids[1], `${ids[0]}-2`);
});

test('a situation that takes in another’s treatment shares it, except a medicine it rules out', () => {
  const byName = madeUp({
    'Severe croup': ['Attach the monitor', 'Administer midazolam IV'],
    'Life-threatening croup': [
      'All treatment for severe croup.',
      'Do not administer midazolam.',
      'Open the airway',
    ],
  });
  assert.deepEqual(sharedTexts(byName), ['All treatment for severe croup.', 'Attach the monitor']);
  const above = madeUp({
    First: ['Attach the monitor', 'Start transport'],
    Second: ['Open the airway', 'Treat as above.'],
  });
  assert.deepEqual(sharedTexts(above), [
    'Treat as above.',
    'Attach the monitor',
    'Start transport',
  ]);
});

test('the same step with another number, route or a “Do not” is a different step', () => {
  const different = madeUp({
    Younger: ['Administer 300 mg of clopidogrel PO', 'Administer adrenaline IM'],
    Older: [
      'Administer 75 mg of clopidogrel PO',
      'Administer adrenaline IV',
      'Do not administer midazolam',
    ],
    Oldest: ['Administer midazolam', 'Start transport'],
  });
  assert.deepEqual(sharedTexts(different), []);
});

test('the checked list: a small rewording still counts, and lines that match nothing are named', (t) => {
  assert.ok(
    isListedAction('Encourage small and frequent feeds.', 'Encourage small, frequent feeds'),
  );
  assert.equal(isListedAction('Encourage small and frequent feeds.', 'Start transport'), false);
  for (const { guideline, line, why } of sharedSituationActions) {
    assert.ok(guideline && line && why, `${guideline} ${line}`);
    const actions = (quizzedByNumber(guideline)?.rounds || []).flatMap((round) => round.actions);
    if (!actions.some(({ text }) => isListedAction(line, text)))
      t.diagnostic(`No longer in guideline ${guideline}, so check its questions: ${line}`);
  }
});

test('every quiz still plays, and a situation question has at least two choices', () => {
  context.quizzed.forEach((quizzed) => {
    const steps = buildPlay(quizzed, context, () => 0.5);
    assert.ok(steps.length > 0, quizzed.title);
    steps
      .filter(({ type }) => type === 'situation')
      .forEach((step) => assert.ok(step.choices.length >= 2, quizzed.title));
  });
  // Cut down to one shared action, so a quiz with no situation question left is played too.
  const bare = { ...quizzedByNumber('2.1'), number: '99.9' };
  bare.rounds = bare.rounds.slice(0, 2).map((round) => ({
    ...round,
    actions: round.actions.filter(({ text }) => /steroid/.test(text)),
  }));
  const steps = buildPlay(bare, context, () => 0.5);
  assert.ok(steps.length > 0);
  assert.ok(steps.every(({ type }) => type !== 'situation'));
});
