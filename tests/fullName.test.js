// Tests for first and last names (src/fullName.js, SK-CX).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  splitName,
  joinName,
  nameProblem,
  FIRST_NAME_LETTERS,
  LAST_NAME_LETTERS,
} from '../src/fullName.js';
import { MESSAGES } from '../src/constants.js';

test('a name goes into two boxes and back unchanged', () => {
  assert.deepEqual(splitName('Dana'), { first: 'Dana', last: '' });
  assert.deepEqual(splitName(' Mary  Jane Smith '), { first: 'Mary', last: 'Jane Smith' });
  assert.deepEqual(splitName(''), { first: '', last: '' });
  assert.equal(joinName(splitName('Mary Jane Smith')), 'Mary Jane Smith');
  assert.ok(FIRST_NAME_LETTERS + 1 + LAST_NAME_LETTERS <= 60, 'fits the account');
});

test('both are needed', () => {
  assert.equal(nameProblem({ first: ' ', last: 'Smith' }), MESSAGES.NAME_NEEDED);
  assert.equal(nameProblem({ first: 'Dana', last: '' }), MESSAGES.LAST_NAME_NEEDED);
  assert.equal(nameProblem({ first: 'Dana', last: 'Smith' }), '');
});
