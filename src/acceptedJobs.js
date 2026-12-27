/*
 * Jobs accepted on their notification, without opening the app (feature 41, NT-G, docs/notifications.md).
 * The service worker (sw.js) can't add them, as only the app is signed in, so it notes each in a cache of
 * its own; the app adds them as it next reads the shared jobs (sharedJobsState.js). A note holds the
 * shared job's id and no more about it. Depends on nothing.
 */

// The same words as in sw.js (a test checks they match).
export const ACCEPTED_MESSAGE = 'job-accepted';
const cacheName = () => `cpg-accepted ${new URL('./', location.href).href}`;
// One for an account not signed in here since is forgotten after this long.
const KEPT_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * The jobs accepted and not dealt with yet: [{ job, isToldSupervising, forget }], isToldSupervising being
 * whether the notification said that accepting confirms supervising. Empty when they can't be read.
 */
export async function acceptedJobs(now = Date.now()) {
  if (!('caches' in window)) return [];
  try {
    if (!(await caches.has(cacheName()))) return [];
    const kept = await caches.open(cacheName());
    const notes = await Promise.all(
      (await kept.keys()).map(async (request) => {
        const note = await (await kept.match(request)).json();
        return { ...note, forget: () => kept.delete(request).catch(() => {}) };
      }),
    );
    const isOld = ({ at }) => !(now - at < KEPT_MS);
    notes.filter(isOld).forEach(({ forget }) => forget());
    return notes.filter((note) => !isOld(note));
  } catch {
    return []; // tried again at the next read; the job is still asked about on Skills
  }
}

/** Calls `onAccepted` when a job is accepted on a notification while the app is open. */
export function listenForAccepted(onAccepted) {
  if (!('serviceWorker' in navigator) || !navigator.serviceWorker.addEventListener) return;
  navigator.serviceWorker.addEventListener('message', ({ data }) => {
    if (data === ACCEPTED_MESSAGE) onAccepted();
  });
}
