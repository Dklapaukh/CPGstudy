// Tests for the checked situation questions that a guidelines update is compared with (GQ-B):
// scripts/situationChecks.js. What today's content still needs is only reported, not failed: a
// guidelines update must be able to pass its checks once the owner has merged it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guidelineData } from '../content/guidelines.js';
import { sharedSituationActions } from '../content/shared-situation-actions.js';
import { BLOCK } from '../src/constants.js';
import { playContext } from '../src/guidelineQuizPlay.js';
import {
  askedQuestions,
  lostLines,
  situationsToCheck,
  uncheckedQuestions,
} from '../scripts/situationChecks.js';

/** The play context of a guidelines update that changes the lines of one guideline. */
function contextAfter(number, changeLine) {
  const sections = guidelineData.sections.map((section) => ({
    ...section,
    items: section.items.map((item) => {
      if (item.n !== number) return item;
      const isText = (block) => block[0] === BLOCK.BULLET || block[0] === BLOCK.HEADING;
      const changed = (block) => [block[0], changeLine(block[1]), ...block.slice(2)];
      return { ...item, b: item.b.map((block) => (isText(block) ? changed(block) : block)) };
    }),
  }));
  return playContext(sections, {});
}

const before = playContext(guidelineData.sections, {});
const checked = askedQuestions(before);
const ACTION_PLAN = 'Follow the patient’s asthma action plan if they have one.';

test('nothing to check when nothing changed', () => {
  assert.deepEqual(uncheckedQuestions(checked, checked), []);
});

test('an action reworded or added by an update is an unchecked question', () => {
  const after = contextAfter('2.1', (text) =>
    text === ACTION_PLAN ? 'Sit the patient upright.' : text,
  );
  assert.deepEqual(uncheckedQuestions(askedQuestions(after), checked), [
    {
      guideline: '2.1',
      situation: 'Mild to moderate asthma',
      line: 'Sit the patient upright.',
    },
  ]);
});

test('a new situation is a new choice, also when none of its actions is asked about', () => {
  const asked = { 2.1: { Mild: ['Sit up'], Severe: [], Worse: [] } };
  assert.deepEqual(uncheckedQuestions(asked, { 2.1: { Mild: ['Sit up'], Severe: [] } }), [
    { guideline: '2.1', situation: 'Worse' },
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
  unchecked.forEach(({ guideline, situation, line }) =>
    t.diagnostic(`Not checked for a second right answer: ${guideline} ${situation}: ${line}`),
  );
  lost.forEach(({ guideline, line }) => t.diagnostic(`No longer in ${guideline}: ${line}`));
});
