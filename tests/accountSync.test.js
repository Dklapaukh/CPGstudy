/*
 * Syncing a Supabase account in a simulated browser: nothing unsent is lost or sent to the wrong
 * account (over-long notes, temporary sign-in errors, a changed sign-in).
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import {
  SUPABASE_SESSION_KEY,
  STORAGE_KEY,
  UNSENT_BY_ACCOUNT_KEY,
  MAX_ENTRY_NOTE_LENGTH,
  SCREEN,
} from '../src/constants.js';

const FAR_FUTURE = 4e12;
let posted = []; // rows the app uploaded
let requested = []; // database addresses asked for
let renewalReply; // what a session renewal answers

const fakeSupabase = (path, options) => {
  if (path.includes('grant_type=refresh_token')) return renewalReply;
  if (path.startsWith('rest/')) requested.push(path);
  if (path.startsWith('rest/v1/entries?on_conflict')) posted.push(...JSON.parse(options.body));
  return reply(200, []);
};

let state;
let restoreSession;
let syncNow;

before(async () => {
  startFakeBrowser({ url: 'https://example.test/CPGstudy/', answer: fakeSupabase });
  await import('../src/main.js');
  ({ state, restoreSession } = await import('../src/state.js'));
  ({ syncNow } = await import('../src/sync.js'));
});

beforeEach(() => {
  posted = [];
  requested = [];
  localStorage.clear();
});

/** Keeps a sign-in for `userId` on the phone. */
function signedInAs(userId, expiresAt = FAR_FUTURE) {
  const accessToken = fakeToken({ sub: userId, exp: expiresAt / 1000 });
  const session = { accessToken, refreshToken: 'r', userId, expiresAt };
  localStorage.setItem(SUPABASE_SESSION_KEY, JSON.stringify(session));
}

/** Opens account user-a with these changes waiting, then syncs once. */
async function syncAccountA(pending) {
  const saved = { c: 'user-a', a: 1, s: pending, p: pending };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  restoreSession();
  state.syncInProgress = false;
  await syncNow();
  clearTimeout(state.syncTimer);
}

const note = (text) => ({ s: 'c', n: text, t: 5 });

test('a note too long for the database stays queued and the screen says so', async () => {
  const { renderGuidelineDetail } = await import('../src/views/detailView.js');
  signedInAs('user-a');
  await syncAccountA({ 1.1: note('x'.repeat(MAX_ENTRY_NOTE_LENGTH + 1)), 1.2: note('short') });
  assert.deepEqual(
    posted.map((row) => row.id),
    ['1.2'],
  );
  assert.deepEqual(Object.keys(state.pendingChanges), ['1.1']);
  renderGuidelineDetail(0);
  assert.match(document.querySelector('.sync-status').textContent, /too long/);
});

test('the notes box stops at the database’s limit', async () => {
  const { guidelines } = await import('../src/guidelines.js');
  const { renderGuidelineDetail } = await import('../src/views/detailView.js');
  renderGuidelineDetail(0);
  assert.ok(guidelines.length);
  assert.equal(document.querySelector('#notes-input').maxLength, MAX_ENTRY_NOTE_LENGTH);
});

for (const status of [429, 500, 503]) {
  test(`a renewal answering ${status} keeps the sign-in and the unsent changes`, async () => {
    renewalReply = reply(status, { error_code: 'unexpected_failure' });
    signedInAs('user-a', 1000);
    await syncAccountA({ 1.1: note('unsent') });
    assert.equal(state.screen, SCREEN.TRACKER);
    assert.deepEqual(Object.keys(state.pendingChanges), ['1.1']);
    assert.ok(localStorage.getItem(SUPABASE_SESSION_KEY));
  });
}

test('an ended session signs out but keeps unsent changes for the same account', async () => {
  const { loadAccount } = await import('../src/navigation.js');
  renewalReply = reply(400, { error_code: 'refresh_token_not_found' });
  signedInAs('user-a', 1000);
  await syncAccountA({ 1.1: note('unsent') });
  assert.equal(state.screen, SCREEN.LOGIN);
  assert.equal(localStorage.getItem(STORAGE_KEY), null);

  loadAccount('user-b', 'Bea', {});
  assert.deepEqual(state.pendingChanges, {}, 'another account gets none of them');
  loadAccount('user-a', 'Alex', {});
  assert.equal(state.pendingChanges['1.1'].n, 'unsent');
  assert.equal(state.entries['1.1'].n, 'unsent');
  assert.equal(localStorage.getItem(UNSENT_BY_ACCOUNT_KEY), null, 'restored once');
});

test('a sign-in ended while the app was closed still keeps unsent changes', async () => {
  const { startWithSupabase } = await import('../src/accountEvents.js');
  const pending = { 1.1: note('unsent') };
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ c: 'user-a', a: 1, s: pending, p: pending }));
  startWithSupabase();
  assert.match(localStorage.getItem(UNSENT_BY_ACCOUNT_KEY), /unsent/);
});

test('after someone else signs in, nothing is uploaded to or read from their account', async () => {
  signedInAs('user-b'); // for example on the manager page, which shares the sign-in
  await syncAccountA({ 1.1: note('private to A') });
  assert.deepEqual(posted, []);
  assert.deepEqual(requested, []);
  assert.equal(state.screen, SCREEN.LOGIN);
  assert.match(localStorage.getItem(UNSENT_BY_ACCOUNT_KEY), /private to A/);
  assert.ok(localStorage.getItem(SUPABASE_SESSION_KEY), 'the other account stays signed in');
});

test('an over-long note wrongly marked sent before is queued again', async () => {
  signedInAs('user-a');
  const entries = { 1.1: note('x'.repeat(MAX_ENTRY_NOTE_LENGTH + 1)) };
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ c: 'user-a', a: 1, s: entries, p: {} }));
  restoreSession();
  state.syncInProgress = false;
  await syncNow();
  assert.deepEqual(Object.keys(state.pendingChanges), ['1.1']);
});
