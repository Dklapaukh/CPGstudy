// The service worker (sw.js, F8): the app opens from one whole set of files, a different build is
// fetched whole before it is used, and going back works. sw.js runs in a vm with fake caches.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SCOPE = 'https://app.test/';
const PREVIEW_SCOPE = `${SCOPE}preview/`;
const hash = (text) => createHash('sha256').update(text).digest('hex');

/** Caches that work as the browser's, by address, with the query left off. */
function fakeCaches() {
  const kept = new Map();
  const addressIn = (request) => (typeof request === 'string' ? request : request.url);
  const cacheNamed = (name) => ({
    match: async (request) => kept.get(name)?.get(addressIn(request))?.clone(),
    put: async (request, response) => void kept.get(name).set(addressIn(request), response),
    delete: async (request) => kept.get(name).delete(addressIn(request)),
  });
  return {
    kept,
    open: async (name) => {
      if (!kept.has(name)) kept.set(name, new Map());
      return cacheNamed(name);
    },
    match: async (request, { cacheName }) => cacheNamed(cacheName).match(request),
    has: async (name) => kept.has(name),
    keys: async () => [...kept.keys()],
    delete: async (name) => kept.delete(name),
  };
}

/** The published site: change `files` or `isOffline` to change what the internet answers. */
function fakeSite() {
  const site = { files: {}, build: '', isOffline: false, asked: [] };
  site.publish = (build, files) => Object.assign(site, { build, files });
  site.fetch = async (request) => {
    if (site.isOffline) throw new TypeError('offline');
    const path =
      new URL(typeof request === 'string' ? request : request.url).pathname.slice(1) ||
      'index.html';
    site.asked.push(path);
    if (path === 'version.json') {
      const hashes = Object.fromEntries(
        Object.entries(site.files).map(([file, text]) => [file, hash(text)]),
      );
      return new Response(JSON.stringify({ build: site.build, hashes }));
    }
    const text = site.served?.[path] ?? site.files[path];
    return text === undefined ? new Response('', { status: 404 }) : new Response(text);
  };
  return site;
}

/** Loads sw.js over a site; returns its helpers and ways to open a page and ask for a file. */
function loadWorker(site, scope = SCOPE) {
  const caches = fakeCaches();
  const pages = {};
  const self = {
    registration: { scope },
    addEventListener: () => {},
    clients: { get: async (id) => (pages[id] ? { url: pages[id] } : undefined) },
  };
  const context = { self, caches, fetch: site.fetch, URL, Response, crypto, Uint8Array, Promise };
  vm.runInNewContext(readFileSync('sw.js', 'utf8'), context);
  const worker = self.cpgWorker;
  const textOf = async (answer) => (await answer).text();
  const openPage = (file) =>
    textOf(worker.answerPage({ request: { url: scope + file, mode: 'navigate' } }));
  const getFile = (file, clientId) =>
    textOf(worker.answerFile({ request: { url: scope + file }, clientId }));
  return { worker, caches, pages, openPage, getFile };
}

const BUILD_A = { 'index.html': 'page A', 'src/main.js': 'main A', 'src/same.js': 'same' };
const BUILD_B = { 'index.html': 'page B', 'src/main.js': 'main B', 'src/same.js': 'same' };

/** A phone that has build A whole. */
async function phoneWithBuildA() {
  const site = fakeSite();
  site.publish('a', BUILD_A);
  const phone = loadWorker(site);
  assert.equal(await phone.worker.refresh(), true);
  site.asked = [];
  return { site, ...phone };
}

test('the worker answers only its own app files, never version.json or the preview', () => {
  const { worker } = loadWorker(fakeSite());
  assert.equal(worker.handlesAddress(`${SCOPE}content/guidelines.js`, SCOPE), true);
  assert.equal(worker.handlesAddress(`${SCOPE}?x=1`, SCOPE), true);
  assert.equal(worker.handlesAddress(`${SCOPE}version.json?t=1`, SCOPE), false);
  assert.equal(worker.handlesAddress(`${SCOPE}preview/src/main.js`, SCOPE), false);
  assert.equal(worker.handlesAddress(`${PREVIEW_SCOPE}src/main.js`, PREVIEW_SCOPE), true);
  assert.equal(worker.handlesAddress('https://x.supabase.co/rest/v1/entries', SCOPE), false);
});

test('the app opens from the phone without asking the internet, with or without signal', async () => {
  const { site, openPage, getFile } = await phoneWithBuildA();
  assert.equal(await openPage(''), 'page A');
  assert.equal(await getFile('src/main.js?x=1'), 'main A');
  assert.deepEqual(site.asked, [], 'nothing waited for the signal');
  site.isOffline = true;
  assert.equal(await openPage('index.html'), 'page A');
  assert.equal(await openPage('manager.html'), 'page A', 'a page not kept: the start page');
});

test('a new build is used only when whole, and only from the next opening', async () => {
  const { site, worker, openPage, getFile } = await phoneWithBuildA();
  site.publish('b', BUILD_B);
  assert.equal(await worker.refresh(), true);
  assert.ok(!site.asked.includes('src/same.js'), 'a file that has not changed is not fetched');
  assert.equal(await getFile('src/main.js'), 'main A', 'an open page stays on its build');
  assert.equal(await openPage(''), 'page B');
  assert.equal(await getFile('src/main.js'), 'main B');
});

test('a build half published is not used; what came is kept for the next try', async () => {
  const { site, worker, openPage } = await phoneWithBuildA();
  site.publish('b', BUILD_B);
  site.served = { 'src/main.js': 'main A' }; // the internet still gives the old file
  assert.equal(await worker.refresh(), false);
  assert.equal(await openPage(''), 'page A');
  site.served = {};
  site.asked = [];
  assert.equal(await worker.refresh(), true);
  assert.deepEqual(site.asked, ['version.json', 'src/main.js'], 'only the missing file');
  assert.equal(await openPage(''), 'page B');
});

test('going back to the build in use forgets the one that was waiting', async () => {
  const { site, worker, openPage, caches } = await phoneWithBuildA();
  site.publish('b', BUILD_B);
  await worker.refresh();
  site.publish('a', BUILD_A);
  assert.equal(await worker.refresh(), true);
  assert.equal(await openPage(''), 'page A');
  site.publish('b', BUILD_B);
  await worker.refresh();
  await openPage('');
  site.publish('a', BUILD_A);
  await worker.refresh();
  assert.equal(await openPage(''), 'page A', 'an earlier build reaches a phone that moved on');
  const sets = [...caches.kept.keys()].filter((name) => name.startsWith('cpg-set'));
  assert.equal(sets.length, 1, 'old sets are cleared');
});

test('files the phone cleared are fetched again', async () => {
  const { site, worker, openPage, caches } = await phoneWithBuildA();
  await caches.delete(`cpg-set ${SCOPE} a`);
  assert.equal(await openPage(''), 'page A', 'from the internet meanwhile');
  assert.equal(await worker.refresh(), true);
  site.isOffline = true;
  assert.equal(await openPage(''), 'page A');
});

test('the manager page gets every file from the internet, never a mix', async () => {
  const { site, pages, openPage, getFile } = await phoneWithBuildA();
  site.publish('b', { ...BUILD_B, 'manager.html': 'manager B' });
  pages.manager = `${SCOPE}manager.html`;
  pages.app = `${SCOPE}#activities`;
  assert.equal(await openPage('manager.html'), 'manager B');
  assert.equal(await getFile('src/main.js', 'manager'), 'main B');
  assert.equal(await getFile('src/main.js', 'app'), 'main A');
});

test('without a build number (straight from the repository) nothing is kept', async () => {
  const site = fakeSite();
  site.publish('', BUILD_A);
  const { worker, openPage, caches } = loadWorker(site);
  assert.equal(await worker.refresh(), false);
  assert.equal(await openPage(''), 'page A');
  assert.equal(
    [...caches.kept.keys()].some((name) => name.startsWith('cpg-set')),
    false,
  );
});

test('the page and the worker use the same words for the update check', () => {
  const message = "'check-for-update'";
  assert.ok(readFileSync('sw.js', 'utf8').includes(message));
  assert.ok(readFileSync('src/updateState.js', 'utf8').includes(message));
});
