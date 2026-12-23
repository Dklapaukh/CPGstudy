/*
 * The service worker. Two jobs:
 * 1. Offline (UX review item 1, UR-A): every same-origin file is fetched from the network first,
 *    so with signal the app loads exactly as before and "Update now" (feature 7) still works; a
 *    copy of each answer is kept. With no signal, or no answer within 4 s, the kept copy is used.
 *    On install the files listed in version.json (the app and content/guidelines.js) are kept
 *    straight away, so the app opens offline after its first visit.
 * 2. The Guideline of the day reminder (feature 33, GD-C): shows it and opens the app on a tap.
 * Depends on nothing; registered by src/main.js on every visit (and src/pushSetup.js).
 * Pure helpers are exported for tests through `self.cpgWorker` (tests/serviceWorker.test.js).
 */
const CACHE_PREFIX = 'cpg-app-';
const CACHE_NAME = `${CACHE_PREFIX}v1`;
const NETWORK_WAIT_MS = 4000;
// Always from the network: the update check must see the published version (feature 7).
const NEVER_KEPT = ['version.json'];
// "Update now" (src/updateState.js) sends this header: such a file must come from the internet,
// however slow, because an old kept copy would finish the update on the old version (F38).
const INTERNET_ONLY_HEADER = 'X-Internet-Only';
// Files kept on install besides version.json's list (which already has index.html).
const EXTRA_FILES = [
  './',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/apple-touch-icon.png',
];
// The preview lives under the live app's folder with its own worker: the live one leaves it alone.
const PREVIEW_FOLDER = 'preview/';

const REMINDER_TITLE = 'Guideline of the day';
const REMINDER_BODY = 'Today’s guideline is waiting. Tap to open it.';
// One reminder at a time: a new one replaces any still showing.
const REMINDER_TAG = 'guideline-of-day';
const OPEN_ADDRESS = './#activities';

/* ---------- Offline ---------- */

/** True when this worker should answer `url` (an address string) for the app at `scope`. */
function handlesAddress(url, scope) {
  if (!url.startsWith(scope)) return false; // other sites (Supabase, fonts) and other apps
  const path = url.slice(scope.length).split(/[?#]/)[0];
  if (NEVER_KEPT.includes(path)) return false;
  return scope.endsWith(PREVIEW_FOLDER) || !path.startsWith(PREVIEW_FOLDER);
}

/** The addresses to keep on install: version.json's file list plus the extras, made absolute. */
function filesToKeep(fileList, scope) {
  const files = Array.isArray(fileList) ? fileList : [];
  return [...new Set([...EXTRA_FILES, ...files])].map((file) => new URL(file, scope).href);
}

/** Keeps a copy of a good answer; a full phone or a blocked cache is not an error. */
async function keepCopy(request, response) {
  if (!response || !response.ok || response.type === 'opaque') return;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response);
  } catch {
    // nothing kept: the network still answered
  }
}

/** The kept copy for a request: a page opened offline falls back to the app's start page. */
async function keptCopy(request) {
  const cache = await caches.open(CACHE_NAME);
  const copy = await cache.match(request, { ignoreSearch: true });
  if (copy || request.mode !== 'navigate') return copy;
  return cache.match(new URL('./', self.registration.scope).href);
}

/**
 * The file from the internet with no time limit, answered once its copy is kept, so the reload
 * that follows finds the new version. With no signal it fails, and the app says so.
 */
async function internetOnly(request) {
  const response = await fetch(request);
  await keepCopy(request, response.clone());
  return response;
}

/** How a request is answered: from the internet alone, or network first with the kept copy. */
const answerFor = (event) =>
  event.request.headers.get(INTERNET_ONLY_HEADER)
    ? internetOnly(event.request)
    : networkFirst(event);

/** Network first with a 4 s limit; the kept copy when the network fails or is too slow. */
async function networkFirst(event) {
  const { request } = event;
  const fromNetwork = fetch(request).then((response) => {
    event.waitUntil(keepCopy(request, response.clone()));
    return response;
  });
  fromNetwork.catch(() => {}); // a failure is handled below; this stops an unhandled rejection
  let timer;
  // Resolves with undefined after the limit, so winning the race means "no answer in time".
  const tooSlow = new Promise((resolve) => (timer = setTimeout(resolve, NETWORK_WAIT_MS)));
  try {
    const answer = await Promise.race([fromNetwork, tooSlow]);
    if (answer) return answer;
  } catch {
    // no signal: use the kept copy
  } finally {
    clearTimeout(timer);
  }
  const copy = await keptCopy(request);
  return copy || fromNetwork; // nothing kept yet: keep waiting for the network
}

/** Keeps every file of the app, so it opens offline after its first visit. */
async function keepAppFiles() {
  const scope = self.registration.scope;
  let fileList = [];
  try {
    const answer = await fetch(new URL('version.json', scope).href, { cache: 'no-store' });
    fileList = (await answer.json()).files;
  } catch {
    // version.json not reachable: the files are kept one by one as they load instead
  }
  const cache = await caches.open(CACHE_NAME);
  // One missing file must not stop the rest (or the worker) from installing.
  await Promise.allSettled(filesToKeep(fileList, scope).map((address) => cache.add(address)));
}

/** Removes copies kept under an older cache name. */
async function removeOldCopies() {
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)),
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(keepAppFiles().then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) =>
  event.waitUntil(removeOldCopies().then(() => self.clients.claim())),
);

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (!handlesAddress(event.request.url, self.registration.scope)) return;
  event.respondWith(answerFor(event));
});

/* ---------- Guideline of the day reminder ---------- */

/** The reminder's text: the push's own { title, body } when it has one, otherwise the default. */
function reminderText(event) {
  try {
    const sent = event.data ? event.data.json() : {};
    return { title: sent.title || REMINDER_TITLE, body: sent.body || REMINDER_BODY };
  } catch {
    return { title: REMINDER_TITLE, body: REMINDER_BODY }; // a push with plain text: the default
  }
}

self.addEventListener('push', (event) => {
  const { title, body } = reminderText(event);
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag: REMINDER_TAG,
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
    }),
  );
});

/** Focuses an open copy of the app on Activities, or opens one. */
async function openApp() {
  const address = new URL(OPEN_ADDRESS, self.registration.scope).href;
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const open = windows.find((client) => client.url.startsWith(self.registration.scope));
  if (!open) return self.clients.openWindow(address);
  await open.focus();
  return open.navigate(address);
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(openApp());
});

self.cpgWorker = { handlesAddress, filesToKeep, networkFirst, answerFor, NETWORK_WAIT_MS };
