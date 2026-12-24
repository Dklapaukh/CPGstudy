// Tests for who is filled in on the next entries of a shift (src/crewToday.js, SK-BS).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crewAfter } from '../src/crewToday.js';

const KIM = { id: 'user-kim', name: 'Kim' };
const SAM = { id: 'user-sam', name: 'Sam' };

test('the first person is kept, or both on a crew of three', () => {
  const people = [KIM, SAM];
  assert.deepEqual(crewAfter(null, { people, isThree: false }, 5).people, [KIM]);
  assert.deepEqual(crewAfter(null, { people, isThree: true }, 5).people, [KIM, SAM]);
});

test('the same crew keeps its start, a new one starts again, nobody ends it', () => {
  const first = crewAfter(null, { people: [KIM], isThree: false }, 5);
  assert.equal(crewAfter(first, { people: [KIM], isThree: false }, 9).since, 5);
  assert.equal(crewAfter(first, { people: [SAM], isThree: false }, 9).since, 9);
  assert.equal(crewAfter(first, { people: [], isThree: false }, 9), null);
});
