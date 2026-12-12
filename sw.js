/*
 * The service worker (feature 33, GD-C): it only shows the Guideline of the day reminder and
 * opens the app when it is tapped. It caches nothing and answers no requests, so the app loads
 * from the network as before and "Update now" (feature 7) works as it does now.
 * Depends on nothing; registered by src/reminderSetup.js when the reminder is turned on.
 */
const REMINDER_TITLE = 'Guideline of the day';
const REMINDER_BODY = 'Today’s guideline is waiting. Tap to open it.';
// One reminder at a time: a new one replaces any still showing.
const REMINDER_TAG = 'guideline-of-day';
const OPEN_ADDRESS = './#activities';

/** The reminder's text: the push's own { title, body } when it has one, otherwise the default. */
function reminderText(event) {
  try {
    const sent = event.data ? event.data.json() : {};
    return { title: sent.title || REMINDER_TITLE, body: sent.body || REMINDER_BODY };
  } catch {
    return { title: REMINDER_TITLE, body: REMINDER_BODY }; // a push with plain text: the default
  }
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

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
