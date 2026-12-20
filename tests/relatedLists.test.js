// Tests for the reviewed related lists' pure logic (src/relatedLists.js): which list a card shows,
// tiles grouped by label and a medicine page's "Used in" row (feature 35, RL-AZ, RL-AR).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  reviewedListFor,
  groupTiles,
  usedInFor,
  isMedicinePage,
  reversalMedicines,
} from '../src/relatedLists.js';

const guidelines = [
  { id: 'cpg-3-8', n: '3.8' },
  { id: 'cpg-3-9', n: '3.9' },
  { id: 'cpg-14-1', n: '14.1' },
  { id: 'cpg-14-2', n: '14.2' },
];
const list = (medicines = []) => ({ tiles: [], medicines });

test('a medicine page is a 14.x guideline', () => {
  assert.equal(isMedicinePage({ n: '14.2' }), true);
  assert.equal(isMedicinePage({ n: '1.14' }), false);
});

test('a guideline shows its reviewed list; without one it keeps the automatic five', () => {
  const reviewed = { 'cpg-3-9': list() };
  assert.equal(reviewedListFor(guidelines[1], reviewed, guidelines), reviewed['cpg-3-9']);
  assert.equal(reviewedListFor(guidelines[0], reviewed, guidelines), null);
});

test('a medicine page switches only once every condition guideline has a reviewed list', () => {
  const reviewed = { 'cpg-3-9': list(), 'cpg-14-2': list() };
  assert.equal(reviewedListFor(guidelines[3], reviewed, guidelines), null);
  reviewed['cpg-3-8'] = list();
  assert.equal(reviewedListFor(guidelines[3], reviewed, guidelines), reviewed['cpg-14-2']);
});

test('tiles are grouped Used together, Can look like this, Similar, keeping their order', () => {
  const tiles = [
    { to: 'a', label: 'similar' },
    { to: 'b', label: 'used-together' },
    { to: 'c', label: 'can-look-like-this' },
    { to: 'd', label: 'used-together' },
    { to: 'e', label: 'nearby' },
  ];
  assert.deepEqual(
    groupTiles(tiles).map((group) => [group.label, group.tiles.map((tile) => tile.to)]),
    [
      ['used-together', ['b', 'd']],
      ['can-look-like-this', ['c']],
      ['similar', ['a']],
    ],
  );
});

test('"Used in" lists the condition guidelines whose reviewed rows give the medicine', () => {
  const reviewed = {
    'cpg-3-8': list([{ page: 'cpg-14-4' }]),
    'cpg-3-9': list([{ page: 'cpg-14-2' }, { name: 'Oxygen', noPage: true }]),
  };
  assert.deepEqual(usedInFor('cpg-14-2', reviewed, guidelines), ['cpg-3-9']);
});

test('a reversal line may name one medicine or several', () => {
  assert.deepEqual(reversalMedicines({ medicine: 'cpg-14-33' }), ['cpg-14-33']);
  assert.deepEqual(reversalMedicines({ medicine: ['a', 'b'] }), ['a', 'b']);
  assert.deepEqual(reversalMedicines(undefined), []);
});
