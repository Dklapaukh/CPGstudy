// Tests for the right answers of "Under which headings does this guideline give this instruction?" (GQ-E):
// src/situationAnswers.js and content/shared-situation-actions.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guidelineData } from '../content/guidelines.js';
import { relatedLinks } from '../content/related.js';
import { sharedSituationActions } from '../content/shared-situation-actions.js';
import { BLOCK } from '../src/constants.js';
import {
  buildPlay,
  guidelineQuestions,
  leadInLines,
  playContext,
} from '../src/guidelineQuizPlay.js';
import { tickQuestionHtml } from '../src/views/quizMarkup.js';
import { isListedAction, situationAnswers, LEFT_OUT } from '../src/situationAnswers.js';

const context = playContext(guidelineData.sections, relatedLinks);
const quizzedByNumber = (number) => context.quizzed.find((quizzed) => quizzed.number === number);
const situationQuestions = (number) =>
  guidelineQuestions(quizzedByNumber(number), context).filter(({ kind }) => kind === 'situation');
const questionAbout = (number, start) =>
  situationQuestions(number).find(({ line }) => line.startsWith(start));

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

const MEDICINES = ['adrenaline', 'midazolam', 'clopidogrel'];
/** The answers of a made-up guideline as { action: [titles] or why it is left out }. */
const answersOf = (quizzed, listed = []) =>
  Object.fromEntries(
    [...situationAnswers(quizzed, quizzed.rounds, MEDICINES, listed)].map(
      ([{ text }, { titles, leftOut }]) => [text, leftOut || titles],
    ),
  );
/** The actions of a made-up guideline that are right for more than one situation. */
const sharedTexts = (quizzed) =>
  Object.entries(answersOf(quizzed))
    .filter(([, answer]) => Array.isArray(answer) && answer.length > 1)
    .map(([text]) => text);

const ASTHMA = ['Mild to moderate asthma', 'Severe asthma', 'Immediately life-threatening asthma'];
const COPD = ['Mild to moderate COPD', 'Severe COPD', 'Imminent respiratory arrest'];
const DYSTOCIA = 'Shoulder dystocia';
const NOT_APPEARING = 'If the baby is not appearing at the vaginal opening';
const APPEARING = 'If the baby is appearing at the vaginal opening';
const CORD = 'Prolapsed umbilical cord';

test('each question has every situation the guideline gives the action for', () => {
  const expected = [
    ['2.1', 'Administer magnesium IV', ASTHMA.slice(1)],
    ['2.1', 'Administer a steroid', ASTHMA],
    ['2.1', 'Administer 5 mg of nebulised salbutamol', ASTHMA],
    ['2.1', 'Administer adrenaline IV', ASTHMA.slice(2)],
    ['2.2', 'Titrate oxygen administration', COPD],
    ['2.2', 'Administer magnesium IV', COPD.slice(1)],
    ['2.2', 'Consider 0.5 mg of midazolam IV', [COPD[1]]],
    ['2.2', 'Do not administer midazolam', [COPD[2]]],
    ['2.2', 'Administer adrenaline IV in addition', [COPD[2]]],
    ['3.4', 'Administer 300 mg of clopidogrel PO', ['Fibrinolysis if aged less than 75 years']],
    [
      '3.4',
      'Do not administer enoxaparin IV',
      ['Fibrinolysis if aged greater than or equal to 75 years'],
    ],
    ['8.7', 'Prepare for newborn resuscitation', [DYSTOCIA, NOT_APPEARING, APPEARING, CORD]],
    // The mother pushes at every step of shoulder dystocia.
    ['8.7', 'Instruct the patient not to push', [NOT_APPEARING, CORD]],
    [
      '11.4',
      'Place in a warm environment',
      ['Mild hypothermia', 'Moderate to severe hypothermia', 'Cardiac arrest'],
    ],
  ];
  expected.forEach(([number, start, answers]) =>
    assert.deepEqual(questionAbout(number, start)?.answers, answers, `${number} ${start}`),
  );
  assert.equal(questionAbout('4.18', 'Administer 1 g cefazolin IV').answers.length, 2);
});

test('the held-back questions have the headings the owner chose (GQ-G)', () => {
  const NEWBORN = [
    'Initial actions',
    'If breathing is adequate and the heart rate is greater than or equal to 100/minute',
    'If breathing is inadequate or the heart rate is 60-100/minute',
    'If the heart rate is less than 60/minute',
  ];
  const expected = [
    ['2.1', 'Administer further doses of nebulised salbutamol', ASTHMA],
    ['2.2', 'Administer further doses of nebulised salbutamol', COPD],
    ['2.8', 'Administer oxygen and/or ventilate via the stoma', ['If the airway is patent']],
    ['7.3', 'Clamp and cut the cord at 2-3 minutes', [NEWBORN[1]]],
    ['7.3', 'Clamp and cut the cord immediately if this is required to enable vent', [NEWBORN[2]]],
    ['7.3', 'Clamp and cut the cord immediately if this is required to enable CPR', [NEWBORN[3]]],
    ['7.3', 'Monitor and record the SpO₂', NEWBORN],
    ['12.3', 'Administer adrenaline IN', ['Moderate or severe bleeding']],
  ];
  expected.forEach(([number, start, answers]) =>
    assert.deepEqual(questionAbout(number, start)?.answers, answers, `${number} ${start}`),
  );
});

test('a line ending in a colon shows the lines under it, unless they differ between headings', () => {
  const underOf = (number, start) =>
    leadInLines({ ...questionAbout(number, start), text: questionAbout(number, start).line });
  assert.match(underOf('2.1', 'Administer bronchodilators').lines[0], /^Administer a beta two/);
  assert.equal(underOf('7.3', 'Monitor and record the SpO₂').more, true);
  assert.equal(underOf('3.8', 'Seek clinical advice').lines.length, 0);
  [
    ['2.1', 'Administer a steroid'],
    ['2.2', 'Administer a steroid'],
    ['11.3', 'Cool the patient'],
  ].forEach(([number, start]) => assert.deepEqual(underOf(number, start).lines, [], number));
  const steps = Array.from({ length: 40 }, () =>
    buildPlay(quizzedByNumber('12.3'), context, Math.random),
  ).flat();
  const adrenaline = steps.find(({ line }) => /^Administer adrenaline IN/.test(line || ''));
  assert.match(tickQuestionHtml(adrenaline, [], false), /<li>Administer 0\.2 mg of adrenaline/);
});

test('arguable actions and lines that are no question are not asked about', () => {
  const leftOut = [
    ['2.1', 'All treatment for severe asthma'],
    // “Administer a steroid” already asks it.
    ['2.1', 'Administer an oral steroid'],
    ['2.2', 'Administer 40 mg of prednisone PO'],
    ['2.3', 'Immediate intervention is not required'],
    ['3.8', 'Cardiovert as above'],
    ['3.9', 'If the rhythm fails to revert'],
    ['5.1', 'Seek clinical advice if the situation is not easily controlled'],
    ['7.3', 'Measure the blood glucose concentration'],
    ['11.4', 'Continually monitor the cardiac rhythm'],
    ['12.3', 'If the bleeding is not controlled'],
  ];
  leftOut.forEach(([number, start]) =>
    assert.equal(questionAbout(number, start), undefined, `${number} ${start}`),
  );
});

test('taking leftOut from a list entry brings its question back with its situations', () => {
  const quizzed = quizzedByNumber('3.14');
  const rounds = quizzed.rounds.filter(({ title }) => title);
  const compressions = (list) => {
    const answers = situationAnswers(quizzed, rounds, context.medicineNames, list);
    return [...answers].find(([{ text }]) => text.startsWith('Immediately recommence chest'))[1];
  };
  assert.equal(compressions(sharedSituationActions).leftOut, LEFT_OUT.JUDGEMENT);
  const back = sharedSituationActions.map(({ leftOut, ...entry }) => entry); // eslint-disable-line no-unused-vars
  const titles = ['If the rhythm is VF or VT', 'If torsades de pointes is present or has occurred'];
  assert.deepEqual(compressions(back), { titles, leftOut: '', hidesLines: false });
});

test('the checked list: every entry is complete, and comes before the rules', () => {
  sharedSituationActions.forEach(({ guideline, line, why, leftOut, situations, words }) => {
    assert.ok(guideline && line && why, `${guideline} ${line}`);
    assert.ok([undefined, ...Object.values(LEFT_OUT)].includes(leftOut), line);
    // A judgement keeps its situations, so that bringing it back is a change of data only.
    assert.equal(Boolean(situations?.length), leftOut !== LEFT_OUT.NOT_A_QUESTION, line);
    assert.ok(!words || !leftOut, `${line}: words decide an answer that is asked`);
  });
  const quizzed = madeUp({ First: ['Sit up', 'Start transport'], Second: ['Lie down', 'Sit up'] });
  const entry = { guideline: '99.9', line: 'Sit up', situations: ['Second'] };
  assert.deepEqual(answersOf(quizzed)['Sit up'], ['First', 'Second']);
  assert.deepEqual(answersOf(quizzed, [entry])['Sit up'], ['Second']);
  // A situation that was renamed: not asked until someone has looked.
  const renamed = { ...entry, situations: ['First', 'Third'] };
  assert.equal(answersOf(quizzed, [renamed])['Sit up'], LEFT_OUT.JUDGEMENT);
});

test('leaving questions out keeps the ids of the others: clopidogrel’s two doses', () => {
  const ids = situationQuestions('3.4')
    .filter(({ line }) => /clopidogrel/.test(line))
    .map(({ id }) => id);
  assert.equal(ids.length, 2);
  assert.equal(ids[1], `${ids[0]}-2`);
});

test('question ids stay as they were before several answers could be right (GQ-E)', () => {
  assert.equal(questionAbout('2.1', 'Administer magnesium IV').id, 'cpg-2-1|situation|695c06a6');
  assert.equal(
    questionAbout('2.2', 'Do not administer midazolam').id,
    'cpg-2-2|situation|abac0969',
  );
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
  assert.deepEqual(answersOf(byName), {
    'Attach the monitor': ['Severe croup', 'Life-threatening croup'],
    'Administer midazolam IV': ['Severe croup'],
    'All treatment for severe croup.': LEFT_OUT.NOT_A_QUESTION,
    'Do not administer midazolam.': ['Life-threatening croup'],
    'Open the airway': ['Life-threatening croup'],
  });
  const above = madeUp({
    First: ['Attach the monitor', 'Start transport'],
    Second: ['Open the airway', 'Treat as above.'],
  });
  assert.deepEqual(sharedTexts(above), ['Attach the monitor', 'Start transport']);
  assert.equal(answersOf(above)['Treat as above.'], LEFT_OUT.NOT_A_QUESTION);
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
    assert.deepEqual(sharedTexts(quizzed), ['Attach the monitor', 'Start transport']);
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
  assert.deepEqual(sharedTexts(ruledOut), ['Administer midazolam IV']);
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

test('every quiz still plays, and a situation question offers all the situations', () => {
  context.quizzed.forEach((quizzed) => {
    const titles = quizzed.rounds.map(({ title }) => title).filter(Boolean);
    const steps = buildPlay(quizzed, context, () => 0.5);
    assert.ok(steps.length > 0, quizzed.title);
    steps
      .filter(({ type }) => type === 'situation')
      .forEach(({ kind, choices, rightIndexes }) => {
        assert.equal(kind, 'tick');
        assert.deepEqual([...choices].sort(), [...titles].sort(), quizzed.title);
        assert.ok(rightIndexes.length > 0, quizzed.title);
      });
  });
});

test('croup’s prednisolone is asked about only with its condition (GQ-E)', () => {
  const lines = situationQuestions('2.7').map(({ line }) => line);
  assert.equal(
    lines.filter((line) => /prednisolone syrup PO if the patient can/.test(line)).length,
    1,
  );
  assert.equal(lines.filter((line) => /prednisolone syrup PO\./.test(line)).length, 0);
});
