// Tests for the guideline picker (src/guidelinePicker.js): search by number or words, groups by
// section with Learn next first (plan 14 item 22, PG-J).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickerMatches, pickerGroups, LEARN_NEXT_GROUP } from '../src/guidelinePicker.js';

const GUIDELINES = [
  { id: 'a', number: '3.8', title: 'Ventricular Tachycardia', section: 'Cardiac' },
  { id: 'b', number: '3.10', title: 'Bradycardia', section: 'Cardiac' },
  { id: 'c', number: '4.2', title: 'Asthma', section: 'Respiratory' },
  { id: 'd', number: '13.8', title: 'Burns', section: 'Trauma' },
];
const names = (groups) => groups.map((group) => group.name);
const ids = (groups) => groups.flatMap((group) => group.guidelines.map((g) => g.id));

test('pickerMatches: a number from its start, or words of the name or section', () => {
  const vt = GUIDELINES[0];
  assert.ok(pickerMatches(vt, '3.8'));
  assert.ok(pickerMatches(vt, 'CPG 3'), 'a leading CPG is ignored');
  assert.ok(pickerMatches(vt, 'ventricular  tachy'), 'spaces squeezed, any case');
  assert.ok(pickerMatches(vt, 'cardiac'));
  assert.ok(!pickerMatches(GUIDELINES[3], '3.8'), '13.8 does not start with 3.8');
  assert.ok(pickerMatches(vt, '   '), 'an empty search matches all');
});

test('pickerGroups: sections in order, Learn next first, each guideline once', () => {
  assert.deepEqual(names(pickerGroups(GUIDELINES, '', [])), ['Cardiac', 'Respiratory', 'Trauma']);
  const withLearnNext = pickerGroups(GUIDELINES, '', ['d', 'zz', 'b']);
  assert.deepEqual(names(withLearnNext), [LEARN_NEXT_GROUP, 'Cardiac', 'Respiratory']);
  assert.deepEqual(ids(withLearnNext), ['d', 'b', 'a', 'c']);
  assert.deepEqual(ids(pickerGroups(GUIDELINES, '3.', ['c'])), ['a', 'b'], 'no empty groups');
  assert.deepEqual(pickerGroups(GUIDELINES, 'nothing like it', []), []);
});
