/*
 * The service worker. Two jobs:
 * 1. Opening fast and offline (UX review item 1, UR-A; F8). The phone keeps the app as a whole set
 *    of files, one set for each published build. The app always opens at once from the newest whole
 *    set, never waiting for the signal and never mixing two builds. A different build is fetched in
 *    the background, checked file by file against the fingerprints in version.json, and used the
 *    next time a page opens, or when the person taps "Update now". "Different", not "newer", so
 *    going back to an earlier build reaches phones too.
 * 2. Notifications: the Guideline of the day reminder (feature 33, GD-C), and those about jobs and
 *    debriefs (feature 41). Shows them and opens the app on a tap; a job can be accepted on the
 *    notification itself, which is noted here for the app to add (NT-G, src/acceptedJobs.js).
 * Pages outside the set (manager.html, editor.html) always come from the internet.
 * Depends on version.json as scripts/build-site.js publishes it; without a build number there (the
 * files served straight from the repository) nothing is kept and everything comes from the internet.
 * Registered by src/main.js on every visit (and src/pushSetup.js).
 * Tests: tests/serviceWorker.test.js, through `self.cpgWorker`.
 */
const VERSION_FILE = 'version.json';
const START_PAGE = 'index.html';
// Files fetched at once: enough to be quick, few enough for a weak signal.
const FILES_AT_ONCE = 6;
// What a page asks this worker (src/updateState.js): is the published build here, ready to open?
const CHECK_MESSAGE = 'check-for-update';

const REMINDER_TITLE = 'Guideline of the day';
const REMINDER_BODY = 'Today’s guideline is waiting. Tap to open it.';
// One reminder at a time: a new one replaces any still showing.
const REMINDER_TAG = 'guideline-of-day';
const REMINDER_ADDRESS = './#activities';
const REMINDER = {
  title: REMINDER_TITLE,
  body: REMINDER_BODY,
  tag: REMINDER_TAG,
  address: REMINDER_ADDRESS,
};
// Jobs and debriefs (feature 41): their asks are all on the Skills home.
const NOTICE_ADDRESS = './#skills';
// The button that accepts a job without opening the app (NT-G). iPhones show no buttons.
const ACCEPT_ACTION = 'accept-job';
const ACCEPT_BUTTON = { action: ACCEPT_ACTION, title: 'Add to my log' };
// What an open app is told, to add it at once (src/acceptedJobs.js).
const ACCEPTED_MESSAGE = 'job-accepted';
// But for those that name a page of their own: a shift colour to confirm (SK-CL) and a scenario run (CS-I).
const PAGE_ADDRESSES = { manager: './manager.html#shifts', scenarios: './#scenarios' };

// What an open app is told as a scenario run arrives, and when its notification is tapped, as the page may be
// showing already (src/runOffers.js).
const RUN_SENT_MESSAGE = 'run-sent';

/* ---------- The sets of files on this phone ---------- */

const scope = () => self.registration.scope;
// Names carry the scope (the app's address). Changing them would lose the sets phones already have.
const setPrefix = () => `cpg-set ${scope()} `;
const setName = (build) => setPrefix() + build;
const notesName = () => `cpg-notes ${scope()}`;
const addressOf = (file) => new URL(file, scope()).href;

/** A note this worker keeps for itself: 'current' (the build in use) or 'ready' (the next). */
async function readNote(name) {
  const note = await caches.match(addressOf(`note-${name}`), { cacheName: notesName() });
  return note ? note.text() : '';
}

async function writeNote(name, text) {
  const notes = await caches.open(notesName());
  if (text) await notes.put(addressOf(`note-${name}`), new Response(text));
  else await notes.delete(addressOf(`note-${name}`));
}

/** The kept copy of `file` in a build's set, or undefined. */
const keptFile = (build, file) => caches.match(addressOf(file), { cacheName: setName(build) });

/** The build whose whole set is in use, or '' (none yet, or the phone cleared its files). */
async function currentBuild() {
  const build = await readNote('current');
  return build && (await caches.has(setName(build))) ? build : '';
}

/** Removes this app's sets other than the ones named. */
async function removeOtherSets(builds) {
  const wanted = builds.map(setName);
  const names = await caches.keys();
  const others = names.filter((name) => name.startsWith(setPrefix()) && !wanted.includes(name));
  await Promise.all(others.map((name) => caches.delete(name)));
}

/** Starts using the set that is ready, if there is one. Only when a page opens. */
async function useReadySet() {
  const ready = await readNote('ready');
  if (!ready) return;
  if (await caches.has(setName(ready))) {
    await writeNote('current', ready);
    await removeOtherSets([ready]);
  }
  await writeNote('ready', '');
}

/* ---------- Fetching a new build whole ---------- */

/** The published version.json with a build number and fingerprints, or null. */
async function publishedVersion() {
  const answer = await fetch(addressOf(VERSION_FILE), { cache: 'no-store' });
  if (!answer.ok) return null;
  const version = await answer.json();
  return version.build && version.hashes ? version : null;
}

/** The SHA-256 of some bytes in hex, as scripts/build-site.js writes it. */
async function fingerprint(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...digest].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Puts one file of a build into its set: from the set in use when it has not changed, otherwise
 * from the internet. Throws when it is not the file the build was published with, as happens for
 * a moment while a new build is being published.
 */
async function keepFile(set, file, hash, fromBuild) {
  if (await set.match(addressOf(file))) return; // here since an earlier try that was cut off
  const before = fromBuild && (await keptFile(fromBuild, file));
  const answers = [() => before, () => fetch(addressOf(file), { cache: 'no-cache' })];
  for (const answer of answers) {
    const response = await answer();
    if (!response || !response.ok) continue;
    const bytes = await response.arrayBuffer();
    if ((await fingerprint(bytes)) !== hash) continue;
    const type = response.headers.get('Content-Type') || '';
    // A fresh response: one that was redirected may not answer for a page.
    await set.put(addressOf(file), new Response(bytes, { headers: { 'Content-Type': type } }));
    return;
  }
  throw new Error(`Not kept: ${file}`);
}

/** Fetches every file of a build. A try that is cut off keeps what it got for the next one. */
async function keepWholeSet({ build, hashes }, fromBuild) {
  const set = await caches.open(setName(build));
  const waiting = Object.entries(hashes);
  const fetchInTurn = async () => {
    while (waiting.length > 0) {
      const [file, hash] = waiting.shift();
      await keepFile(set, file, hash, fromBuild);
    }
  };
  // Every fetch under way is let finish, so its file is kept, before a failed one ends the try.
  const tries = await Promise.allSettled(Array.from({ length: FILES_AT_ONCE }, fetchInTurn));
  const failed = tries.find(({ status }) => status === 'rejected');
  if (failed) throw failed.reason;
}

/** Brings this phone up to the published build; true when that build is here to open. */
async function fetchPublishedBuild() {
  const published = await publishedVersion();
  if (!published) return false;
  const { build } = published;
  const current = await currentBuild();
  if (build === current) {
    await writeNote('ready', ''); // gone back to the build in use: forget the other
    return true;
  }
  if ((await readNote('ready')) !== build) {
    await writeNote('ready', '');
    await removeOtherSets([current, build]);
    await keepWholeSet(published, current);
    await writeNote(current ? 'ready' : 'current', build);
  }
  return true;
}

let fetching = null; // one at a time, shared by everything that asks

/** As fetchPublishedBuild, but false when it cannot be done now: the next check tries again. */
function refresh() {
  fetching =
    fetching ||
    fetchPublishedBuild()
      .catch(() => false) // no signal, a full phone, or a build half published
      .finally(() => (fetching = null));
  return fetching;
}

/* ---------- Answering the app ---------- */

/** True when this worker should answer `url` (an address string) for the app at `appScope`. */
function handlesAddress(url, appScope) {
  if (!url.startsWith(appScope)) return false; // other sites (Supabase) and other apps
  const path = fileOfAddress(url, appScope);
  if (path === VERSION_FILE) return false; // the update check must see the published one
  return true;
}

/** The app's file an address stands for: '' is the start page. */
const fileOfAddress = (url, appScope) => url.slice(appScope.length).split(/[?#]/)[0] || START_PAGE;

/** The kept copy of a page, with or without ".html", or undefined. */
async function keptPage(build, file) {
  if (!build) return undefined;
  return (await keptFile(build, file)) || keptFile(build, `${file}.html`);
}

/** Opens a page: from the newest whole set, or the internet when the page is not in it. */
async function answerPage({ request }) {
  await useReadySet();
  const build = await currentBuild();
  const copy = await keptPage(build, fileOfAddress(request.url, scope()));
  if (copy) return copy;
  try {
    return await fetch(request);
  } catch (error) {
    const startPage = await keptPage(build, START_PAGE);
    if (startPage) return startPage;
    throw error;
  }
}

/** True when a file is asked for by a page of the set, not the manager's or the editors'. */
async function isForKeptPage(clientId, build) {
  const page = clientId && (await self.clients.get(clientId));
  if (!page) return true;
  return Boolean(await keptPage(build, fileOfAddress(page.url, scope())));
}

/** Answers with a file from the set in use, or from the internet. */
async function answerFile({ request, clientId }) {
  const build = await currentBuild();
  const isKept = build && (await isForKeptPage(clientId, build));
  const copy = isKept && (await keptFile(build, fileOfAddress(request.url, scope())));
  return copy || fetch(request);
}

self.addEventListener('install', (event) => {
  event.waitUntil(refresh().then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (!handlesAddress(event.request.url, scope())) return;
  if (event.request.mode !== 'navigate') {
    event.respondWith(answerFile(event));
    return;
  }
  const answer = answerPage(event);
  event.respondWith(answer);
  // Checked here too, not only by the page, so a build too broken to start is still replaced.
  event.waitUntil(answer.catch(() => {}).then(refresh));
});

self.addEventListener('message', (event) => {
  if (event.data !== CHECK_MESSAGE) return;
  event.waitUntil(refresh().then((isHere) => event.ports[0].postMessage(isHere)));
});

/* ---------- Guideline of the day reminder ---------- */

/** The reminder's text: the push's own { title, body } when it has one, otherwise the default. */
function pushWords(event) {
  try {
    const sent = event.data ? event.data.json() : {};
    // Each about a job shows on its own; a push with no words is the guideline reminder.
    if (sent.title) {
      const address = PAGE_ADDRESSES[sent.page] || NOTICE_ADDRESS;
      const { job, supervising } = sent;
      return { title: sent.title, body: sent.body || '', address, job, supervising };
    }
    return REMINDER;
  } catch {
    return REMINDER; // a push with plain text: the default
  }
}

self.addEventListener('push', (event) => {
  const { title, body, tag, address, job, supervising } = pushWords(event);
  const shown = self.registration.showNotification(title, {
    body,
    ...(tag ? { tag } : {}),
    ...(job ? { actions: [ACCEPT_BUTTON] } : {}),
    data: { address, ...(job ? { job, isToldSupervising: supervising === true } : {}) },
    icon: 'icons/icon-192.png',
    badge: 'icons/badge-96.png',
  });
  event.waitUntil(Promise.all([shown, tellOfRun(address)]));
});

const openWindows = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });

/** Tells open copies of the app to read the scenario runs again, for a notification about one. */
async function tellOfRun(address) {
  if (address !== PAGE_ADDRESSES.scenarios) return;
  const windows = await openWindows();
  windows.forEach((client) => client.postMessage(RUN_SENT_MESSAGE));
}

/**
 * Notes that a job was accepted on its notification. Only the app can add it to the log, as only it is
 * signed in: at once when it is open, otherwise the next time it opens (src/acceptedJobs.js).
 */
async function acceptJob({ job, isToldSupervising }) {
  const accepted = await caches.open(`cpg-accepted ${scope()}`);
  const note = JSON.stringify({ job, isToldSupervising, at: Date.now() });
  await accepted.put(addressOf(`accepted-${encodeURIComponent(job)}`), new Response(note));
  const windows = await openWindows();
  windows.forEach((client) => client.postMessage(ACCEPTED_MESSAGE));
}

/** Focuses an open copy of the app on `page` (its address in the app), or opens one. */
async function openApp(page) {
  const address = new URL(page, self.registration.scope).href;
  const windows = await openWindows();
  const open = windows.find((client) => client.url.startsWith(self.registration.scope));
  if (!open) return self.clients.openWindow(address);
  await open.focus();
  return open.navigate(address);
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const { address, ...data } = event.notification.data || {};
  const open = () => openApp(address || REMINDER_ADDRESS);
  const isAccepting = event.action === ACCEPT_ACTION && data.job;
  // A phone too full to note it opens the app instead, where the job is still asked about.
  event.waitUntil(
    isAccepting ? acceptJob(data).catch(open) : open().then(() => tellOfRun(address)),
  );
});

self.cpgWorker = { handlesAddress, answerPage, answerFile, refresh };
