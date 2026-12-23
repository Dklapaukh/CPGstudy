// The service worker's offline copy (UR-A): which addresses it answers, what it keeps on
// install, and network first with the kept copy as fallback. sw.js runs in a vm with fakes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SCOPE = 'https://dklapaukh.github.io/CPGstudy/';
const PREVIEW_SCOPE = `${SCOPE}preview/`;

/** Loads sw.js with a fake cache and the given fetch; returns its helpers and the fakes. */
function loadWorker(fakeFetch, scope = SCOPE) {
  const kept = new Map();
  const cache = {
    match: async (request) => kept.get(typeof request === 'string' ? request : request.url),
    put: async (request, response) => kept.set(request.url, response),
    add: async (address) => kept.set(address, { ok: true, from: 'install' }),
  };
  const self = { registration: { scope }, addEventListener: () => {} };
  const context = {
    self,
    caches: { open: async () => cache, keys: async () => [], delete: async () => true },
    fetch: fakeFetch,
    URL,
    Promise,
    setTimeout,
    clearTimeout,
  };
  vm.runInNewContext(readFileSync('sw.js', 'utf8'), context);
  return { worker: self.cpgWorker, kept };
}

/** A fake fetch event for `url`; waitUntil promises are collected so a test can await them. */
function fetchEvent(url, mode = 'no-cors') {
  const pending = [];
  return { request: { url, mode, method: 'GET' }, waitUntil: (p) => pending.push(p), pending };
}

test('the worker answers only its own app files, never version.json or the preview', () => {
  const { worker } = loadWorker(async () => ({}));
  assert.equal(worker.handlesAddress(`${SCOPE}content/guidelines.js`, SCOPE), true);
  assert.equal(worker.handlesAddress(`${SCOPE}?x=1`, SCOPE), true);
  assert.equal(worker.handlesAddress(`${SCOPE}version.json?t=1`, SCOPE), false);
  assert.equal(worker.handlesAddress(`${SCOPE}preview/src/main.js`, SCOPE), false);
  assert.equal(worker.handlesAddress(`${PREVIEW_SCOPE}src/main.js`, PREVIEW_SCOPE), true);
  assert.equal(worker.handlesAddress('https://x.supabase.co/rest/v1/entries', SCOPE), false);
});

test('install keeps the start page, icons and every file version.json lists', () => {
  const { worker } = loadWorker(async () => ({}));
  const files = worker.filesToKeep(['index.html', 'content/guidelines.js'], SCOPE);
  assert.ok(files.includes(SCOPE));
  assert.ok(files.includes(`${SCOPE}content/guidelines.js`));
  assert.ok(files.includes(`${SCOPE}icons/icon-192.png`));
  assert.deepEqual(worker.filesToKeep(null, SCOPE).length, 4, 'no list: only the extras');
});

test('with signal the network answers and a copy is kept', async () => {
  const fresh = { ok: true, type: 'basic', clone: () => fresh, body: 'fresh' };
  const { worker, kept } = loadWorker(async () => fresh);
  const event = fetchEvent(`${SCOPE}src/main.js`);
  assert.equal(await worker.networkFirst(event), fresh);
  await Promise.all(event.pending);
  assert.equal(kept.get(`${SCOPE}src/main.js`), fresh);
});

test('with no signal the kept copy answers; a page falls back to the start page', async () => {
  const { worker, kept } = loadWorker(async () => {
    throw new TypeError('offline');
  });
  kept.set(`${SCOPE}src/main.js`, 'kept main');
  kept.set(SCOPE, 'kept start page');
  assert.equal(await worker.networkFirst(fetchEvent(`${SCOPE}src/main.js`)), 'kept main');
  assert.equal(
    await worker.networkFirst(fetchEvent(`${SCOPE}mentoring.html`, 'navigate')),
    'kept start page',
  );
});

/** A request sent by "Update now" (src/updateState.js), which must come from the internet. */
function updateEvent(url) {
  const event = fetchEvent(url);
  event.request.headers = new Headers({ 'X-Internet-Only': '1' });
  return event;
}

test('"Update now" waits for the internet on a slow signal and keeps the new file (F38)', async () => {
  const fresh = { ok: true, type: 'basic', clone: () => fresh, body: 'new' };
  let arrive;
  const { worker, kept } = loadWorker(() => new Promise((resolve) => (arrive = resolve)));
  kept.set(`${SCOPE}src/main.js`, 'old');
  const answer = worker.answerFor(updateEvent(`${SCOPE}src/main.js`));
  // Longer than the limit after which other requests get the kept copy.
  const slower = new Promise((resolve) =>
    setTimeout(resolve, worker.NETWORK_WAIT_MS + 200, 'none'),
  );
  assert.equal(await Promise.race([answer, slower]), 'none', 'the old copy is not offered');
  arrive(fresh);
  assert.equal(await answer, fresh);
  assert.equal(kept.get(`${SCOPE}src/main.js`), fresh, 'kept before the page reloads');
});

test('"Update now" fails with no signal instead of using the kept copy (F38)', async () => {
  const { worker, kept } = loadWorker(async () => {
    throw new TypeError('offline');
  });
  kept.set(`${SCOPE}src/main.js`, 'old');
  await assert.rejects(worker.answerFor(updateEvent(`${SCOPE}src/main.js`)));
});

test('"Update now" sends the header the worker looks for', () => {
  const header = "'X-Internet-Only'";
  assert.ok(readFileSync('sw.js', 'utf8').includes(header));
  assert.ok(readFileSync('src/updateState.js', 'utf8').includes(header));
});
