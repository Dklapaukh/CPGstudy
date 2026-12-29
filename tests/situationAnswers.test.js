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
    ['2.1', 'Follow the patient’s asthma action plan'],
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
    ['3.8', 'Administer 300 mg of amiodarone IV'],
    ['3.8', 'Administer a further 150 mg of amiodarone IV'],
    ['3.8', 'Cardiovert'],
    ['3.8', 'Administer a ‘dissociative dose‘ of ketamine'],
    ['4.18', 'Administer 1 g cefazolin IV'],
    ['2.2', 'Follow the patient’s COPD action plan'],
    ['7.3', 'Clamp and cut the cord at 2-3 minutes'],
    ['7.3', 'Titrate oxygen flow'],
    ['11.1', 'Assess for signs or symptoms of hypothermia'],
    ['11.3', 'Cool the patient'],
    ['11.3', 'Administer 0.9% sodium chloride IV:'],
    ['5.1', 'Administer midazolam if droperidol is ineffective'],
    ['5.1', 'Administer droperidol if olanzapine'],
    ['11.4', 'Keep the patient supine'],
    ['11.4', 'Gain IV access'],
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
    ['3.8', 'Administer 10 mmol (2.5 g) of magnesium IV'],
    ['3.14', 'If in VF or VT after six shocks'],
    ['11.1', 'Assess for signs or symptoms of aspiration'],
    ['11.3', 'Administer 0.9% sodium chloride IV if the patient has moderate hyperthermia'],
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

test('the checked list: a small rewording still counts', () => {
  assert.ok(
    isListedAction('Encourage small and frequent feeds.', 'Encourage small, frequent feeds'),
  );
  assert.equal(isListedAction('Encourage small and frequent feeds.', 'Start transport'), false);
  sharedSituationActions.forEach(({ guideline, line, why }) =>
    assert.ok(guideline && line && why, `${guideline} ${line}`),
  );
});

test('a route within the other line’s routes is the same step', () => {
  const routes = madeUp({
    First: ['Administer adrenaline IV', 'Attach the monitor'],
    Second: ['Administer adrenaline IV or IO', 'Start transport'],
    Third: ['Administer adrenaline IM', 'Open the airway'],
  });
  assert.deepEqual(sharedTexts(routes), ['Administer adrenaline IV']);
});

test('references: “as described above”, “Treat as for”, and on an indented line', () => {
  const references = [
    'All treatment for severe croup as described above.',
    'Treat as for severe croup.',
  ];
  references.forEach((reference) => {
    // Another situation in between, so that "above" alone would be the wrong one.
    const quizzed = madeUp({
      'Severe croup': ['Attach the monitor', 'Start transport'],
      Stridor: ['Sit the patient up', 'Call for help'],
      'Life-threatening croup': [reference, 'Open the airway'],
    });
    assert.deepEqual(sharedTexts(quizzed), [reference, 'Attach the monitor', 'Start transport']);
  });
  const indented = madeUp({
    'Severe croup': ['Attach the monitor', 'Start transport'],
    'Life-threatening croup': ['Open the airway', 'Do the following:'],
  });
  indented.rounds[1].actions[1].blocks.push([BLOCK.BULLET, 'All treatment for severe croup.', 2]);
  assert.deepEqual(sharedTexts(indented), ['Attach the monitor', 'Start transport']);
});

test('ruling out one route of a medicine leaves its other routes shared', () => {
  const ruledOut = madeUp({
    'Severe croup': ['Administer midazolam IV', 'Administer midazolam IM'],
    'Life-threatening croup': ['All treatment for severe croup.', 'Do not administer midazolam IM'],
  });
  assert.deepEqual(sharedTexts(ruledOut), [
    'All treatment for severe croup.',
    'Administer midazolam IV',
  ]);
});

test('“if another medicine is ineffective” is no part of the step', () => {
  const clause = madeUp({
    First: ['Administer midazolam if clopidogrel is ineffective', 'Attach the monitor'],
    Second: ['Administer 2 mg of midazolam IV', 'Start transport'],
  });
  assert.deepEqual(sharedTexts(clause), ['Administer midazolam if clopidogrel is ineffective']);
});

test('“Withhold” and “should not be administered” mean the same as “Do not administer”', () => {
  const given = { First: ['Administer midazolam', 'Attach the monitor'] };
  ['Withhold midazolam', 'Midazolam should not be administered'].forEach((text) => {
    assert.deepEqual(sharedTexts(madeUp({ ...given, Second: [text, 'Start transport'] })), []);
    const both = madeUp({
      First: ['Do not administer midazolam', 'Attach the monitor'],
      Second: [text, 'Start transport'],
    });
    assert.deepEqual(sharedTexts(both), ['Do not administer midazolam', text]);
  });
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
