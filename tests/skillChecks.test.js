/* A mentor's confirmation of a skills-log entry holds only for what they confirmed (F19). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkBody, confirmedChecks, isCheckConfirmed } from '../src/skillChecks.js';

const nameOf = (item) => item.name || 'IV cannulation';
const entry = (changes) => ({
  entryId: 'skill-log-1',
  type: 'job',
  at: new Date('2026-12-20T09:00').getTime(),
  skills: [{ id: 'iv', attempts: 1, success: true }],
  ...changes,
});
const row = (changes) => ({
  body: checkBody(entry(), nameOf),
  done: true,
  mentor_id: 'mentor',
  updated_by: 'mentor',
  ...changes,
});

test('only the mentor’s own save confirms, and asking again waits again', () => {
  assert.ok(confirmedChecks([row()])['skill-log-1']);
  assert.deepEqual(confirmedChecks([row({ updated_by: 'mentee' })]), {});
  assert.deepEqual(confirmedChecks([row(), row({ done: false })]), {});
  assert.deepEqual(confirmedChecks([row({ body: null }), row({ body: {} })]), {});
});

test('changing a confirmed entry takes the confirmation off', () => {
  const checks = confirmedChecks([row()]);
  assert.equal(isCheckConfirmed(checks, entry(), nameOf), true);
  assert.equal(isCheckConfirmed(checks, entry({ notes: 'later' }), nameOf), true, 'notes aside');
  const more = [{ id: 'iv', attempts: 3, success: true }];
  assert.equal(isCheckConfirmed(checks, entry({ skills: more }), nameOf), false);
  assert.equal(isCheckConfirmed(null, entry(), nameOf), false);
});

test('a check sent before skills had ids still counts', () => {
  const body = checkBody(entry(), nameOf);
  body.skills.forEach((skill) => delete skill.id);
  assert.equal(isCheckConfirmed(confirmedChecks([row({ body })]), entry(), nameOf), true);
});
