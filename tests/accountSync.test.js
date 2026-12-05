/*
 * Syncing a Supabase account in a simulated browser: nothing unsent is lost or sent to the wrong
 * account (over-long notes, temporary sign-in errors, a changed sign-in).
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { SUPABASE_SESSION_KEY, STORAGE_KEY, MAX_ENTRY_NOTE_LENGTH } from '../src/constants.js';

const FAR_FUTURE = 4e12;
let posted = []; // rows the app uploaded

const fakeSupabase = (path, options) => {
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
