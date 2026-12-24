// Tests for the reviewed related lists' pure logic (src/relatedLists.js): the labels a list may
// use, tiles grouped by label and the card's wording (feature 35).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  groupTiles,
  labelsFor,
  isMedicinePage,
  setHintText,
  setRingLabel,
} from '../src/relatedLists.js';

test('a medicine page is a 14.x guideline', () => {
  assert.equal(isMedicinePage({ n: '14.2' }), true);
  assert.equal(isMedicinePage({ n: '1.14' }), false);
});

test('a medicine page has Indications and Contraindications tiles, others the three labels', () => {
  assert.deepEqual(labelsFor({ n: '14.2' }), ['indication', 'contraindication']);
  assert.deepEqual(labelsFor({ n: '3.8' }), ['used-together', 'can-look-like-this', 'similar']);
  const tiles = [
    { to: 'a', label: 'contraindication' },
    { to: 'b', label: 'indication' },
  ];
  assert.deepEqual(
    groupTiles(tiles).map((group) => group.label),
    ['indication', 'contraindication'],
  );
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

test('the hint and ring label are worded for one tile or several', () => {
  assert.equal(
    setHintText(1, '14.33'),
    'Finish this one to complete the 14.33 set. Tap + to add it to Learn next.',
  );
  assert.equal(
    setHintText(5, '3.8'),
    'Finish all 5 to complete the 3.8 set. Tap + to add one to Learn next.',
  );
  assert.equal(setRingLabel(0, 1), '0 of 1 related guideline done');
  assert.equal(setRingLabel(1, 5), '1 of 5 related guidelines done');
});
