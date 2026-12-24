/* Run codes (CS-B): reading a typed code. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tidyRunCode } from '../src/runCodes.js';

test('a typed run code is read in capitals without spaces', () => {
  assert.equal(tidyRunCode('hjk 234'), 'HJK234');
  assert.equal(tidyRunCode(' ABCDEF '), 'ABCDEF');
});

test('anything that cannot be a run code reads as empty', () => {
  assert.equal(tidyRunCode('HJK23'), '', 'too short');
  assert.equal(tidyRunCode('HJK2345'), '', 'too long');
  assert.equal(tidyRunCode('HJKI23'), '', 'I is never used');
  assert.equal(tidyRunCode('HJK0O1'), '', '0, O and 1 are never used');
  assert.equal(tidyRunCode(undefined), '');
});
