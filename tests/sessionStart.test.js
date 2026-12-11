/*
 * Tests the session-start plan (scripts/session-start.js): work in progress is never touched,
 * and a clean `main`, `dev` or detached checkout is brought to an up-to-date `dev`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planSessionStart } from '../scripts/session-start.js';

test('a clean dev is updated without switching', () => {
  const plan = planSessionStart({ branch: 'dev', clean: true, installNeeded: false });
  assert.deepEqual(plan, { install: false, switchToDev: false, update: true, note: '' });
});

test('a clean main or detached checkout switches to dev', () => {
  for (const branch of ['main', 'HEAD']) {
    const plan = planSessionStart({ branch, clean: true, installNeeded: false });
    assert.equal(plan.switchToDev, true);
    assert.equal(plan.update, true);
  }
});

test('uncommitted changes are left alone but packages still install', () => {
  const plan = planSessionStart({ branch: 'dev', clean: false, installNeeded: true });
  assert.equal(plan.install, true);
  assert.equal(plan.update, false);
  assert.match(plan.note, /Uncommitted changes on dev/);
});

test('a feature branch is left alone', () => {
  const plan = planSessionStart({ branch: 'try-colours', clean: true, installNeeded: false });
  assert.equal(plan.switchToDev, false);
  assert.equal(plan.update, false);
  assert.match(plan.note, /On branch try-colours/);
});
