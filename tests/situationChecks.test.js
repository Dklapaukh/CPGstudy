// Tests for the checked right answers that a guidelines update is compared with (GQ-E):
// scripts/situationChecks.js. What today's content still needs is only reported, not failed: a
// guidelines update must be able to pass its checks once the owner has merged it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guidelineData } from '../content/guidelines.js';
import { sharedSituationActions } from '../content/shared-situation-actions.js';
import { playContext } from '../src/guidelineQuizPlay.js';
import { isTextBlock } from '../src/quizDoses.js';
import {
  CHANGE,
  lostLines,
  situationsToCheck,
  todaysAnswers,
  uncheckedChanges,
} from '../scripts/situationChecks.js';

/** The play context of a guidelines update that changes the lines of one guideline. */
function contextAfter(number, changeLine) {
  const sections = guidelineData.sections.map((section) => ({
    ...section,
    items: section.items.map((item) => {
      if (item.n !== number) return item;
      const changed = (block) => [block[0], changeLine(block[1]), ...block.slice(2)];
      return { ...item, b: item.b.map((block) => (isTextBlock(block) ? changed(block) : block)) };
    }),
  }));
  return playContext(sections, {});
}

const before = playContext(guidelineData.sections, {});
const checked = todaysAnswers(before);
/** What an update that changes the lines of one guideline leaves to check. */
const toCheckAfter = (number, changeLine) =>
  uncheckedChanges(todaysAnswers(contextAfter(number, changeLine)), checked);
const ACTION_PLAN = 'Follow the patient’s asthma action plan if they have one.';

test('nothing to check when nothing changed', () => {
  assert.deepEqual(uncheckedChanges(checked, checked), []);
  assert.deepEqual(lostLines(sharedSituationActions, before.quizzed), []);
});

test('an action reworded or added by an update waits', () => {
  const guideline = '2.1';
  const situation = 'Mild to moderate asthma';
  assert.deepEqual(
    toCheckAfter(guideline, (text) => (text === ACTION_PLAN ? 'Sit the patient upright.' : text)),
    [
      { guideline, change: CHANGE.CHANGED_SITUATION, situation },
      { guideline, change: CHANGE.NEW_ACTION, line: 'Sit the patient upright.' },
      { guideline, change: CHANGE.GONE_ACTION, line: ACTION_PLAN },
    ],
  );
});

test('a change in the lines under an action waits, though no action changed', () => {
  assert.deepEqual(
    toCheckAfter('2.2', (text) =>
      text.replace('100 mg of hydrocortisone', '200 mg of hydrocortisone'),
    ),
    [{ guideline: '2.2', change: CHANGE.CHANGED_SITUATION, situation: 'Severe COPD' }],
  );
});

test('a change outside the situations waits: a line there can decide an answer', () => {
  const change = CHANGE.CHANGED_TEXT;
  assert.deepEqual(
    toCheckAfter('4.18', (text) =>
      text.replace('Following chest decompression', 'Following finger thoracostomy'),
    ),
    [{ guideline: '4.18', change }],
  );
  assert.deepEqual(
    toCheckAfter('2.1', (text) =>
      text.replace('Adrenaline IM is reserved for', 'Adrenaline IM is only ever for'),
    ),
    [{ guideline: '2.1', change }],
  );
});

test('a new version history entry alone does not wait', () => {
  assert.deepEqual(
    toCheckAfter('2.1', (text) => text.replace('Multiple changes', 'Wording')),
    [],
  );
});

test('a reference taken out changes the right answers of what it took in', () => {
  const changes = toCheckAfter('2.1', (text) =>
    text === 'All treatment for severe asthma.' ? 'Open the airway.' : text,
  );
  const others = changes.filter(({ change }) => change === CHANGE.ANSWERS).map(({ line }) => line);
  assert.ok(others.includes('Administer magnesium IV:'), 'no longer for life-threatening asthma');
});

test('a new, renamed or removed situation waits; a new guideline names its situations', () => {
  const today = { 2.1: { situations: { Mild: 'a', Worst: 'b' }, actions: { 'Sit up': ['Mild'] } } };
  const was = { 2.1: { situations: { Mild: 'a', Severe: 'b' }, actions: { 'Sit up': ['Mild'] } } };
  assert.deepEqual(uncheckedChanges(today, was), [
    { guideline: '2.1', change: CHANGE.NEW_SITUATION, situation: 'Worst' },
    { guideline: '2.1', change: CHANGE.GONE_SITUATION, situation: 'Severe' },
  ]);
  assert.deepEqual(
    uncheckedChanges(today, {}).map(({ situation }) => situation),
    ['Mild', 'Worst'],
  );
  assert.deepEqual(uncheckedChanges({}, was), [], 'gone: nothing is asked any more');
});

test('the words that decided an answer are lost when an update rewords them', () => {
  const warming = sharedSituationActions.filter(({ words }) => /^Resuscitate the/.test(words));
  assert.equal(warming.length, 1);
  const after = contextAfter('11.4', (text) => text.replace('in a warm environment if', 'where'));
  assert.deepEqual(lostLines(warming, after.quizzed), [
    { guideline: '11.4', line: warming[0].words },
  ]);
});

test('a line left out by hand is lost when an update rewords it a lot, not a little', () => {
  const listed = sharedSituationActions.filter(({ guideline }) => guideline === '2.9');
  const reworded = (words) =>
    contextAfter('2.9', (text) => (/small and frequent feeds/.test(text) ? words : text)).quizzed;
  assert.deepEqual(lostLines(listed, reworded('Encourage small, frequent feeds.')), []);
  assert.deepEqual(lostLines(listed, reworded('Offer milk often.')), [
    { guideline: '2.9', line: 'Encourage small and frequent feeds.' },
  ]);
  const all = listed.map(({ guideline, line }) => ({ guideline, line }));
  assert.deepEqual(lostLines(listed, []), all, 'the guideline is gone or renumbered');
});

test('what today’s content still needs checked is named', (t) => {
  const { unchecked, lost } = situationsToCheck();
  unchecked.forEach(({ guideline, change, situation, line }) =>
    t.diagnostic(`Not checked: ${guideline}, ${change}: ${situation || line || ''}`),
  );
  lost.forEach(({ guideline, line }) => t.diagnostic(`No longer in ${guideline}: ${line}`));
});
