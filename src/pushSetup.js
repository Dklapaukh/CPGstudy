/*
 * Web push for the Guideline of the day reminder (feature 33, GD-C): whether this browser can
 * get reminders (Safari only allows web push for an app opened from the Home Screen, iOS 16.4 or
 * later; getting it there is feature 40, getTheApp.js), and turning this browser's push on and off.
 * The service worker (sw.js) is registered only when the reminder is turned on.
 * The pure functions take what they need and are tested without a browser.
 * Depends on constants.js.
 */
import { PUSH_PUBLIC_KEY, SERVICE_WORKER_FILE } from './constants.js';

/* ---------- Pure ---------- */

/** True on an iPhone, iPod or iPad (iPads say "Macintosh" but have a touch screen). */
export const isAppleMobile = (userAgent, maxTouchPoints) =>
  /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);

/** The base64url public key as the bytes push subscriptions expect. */
export function keyBytes(base64Url) {
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  return Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
}

/**
 * True when a subscription was made with another public key than the app's own: push services then
 * refuse what the app's sender sends to it.
 */
export function usesOtherKey(subscription, ownKey = PUSH_PUBLIC_KEY) {
  const used = subscription.options && subscription.options.applicationServerKey;
  if (!used) return false; // the browser does not say
  return keyBytes(ownKey).join() !== new Uint8Array(used).join();
}

/** True on an Android phone or tablet. */
export const isAndroid = (userAgent) => /Android/.test(userAgent);

/**
 * What the reminder group says about notification permission (GD-39 to GD-41):
 * 'allowed'; 'ask' (the phone will ask, so it says to tap Allow); or, when blocked, which steps
 * to show: 'android-browser', 'android-app', 'apple-app' or 'browser' (a computer).
 */
export function permissionHelp({ permission, isApple, isAndroidPhone, isHomeScreenApp }) {
  if (permission === 'granted') return 'allowed';
  if (permission !== 'denied') return 'ask';
  if (isAndroidPhone) return isHomeScreenApp ? 'android-app' : 'android-browser';
  if (isApple) return 'apple-app';
  return 'browser';
}

/* ---------- This browser ---------- */

/** This browser's notification permission: 'granted', 'denied' or 'default'. */
export const notificationPermission = () =>
  'Notification' in window ? window.Notification.permission || 'default' : 'default';

/** Which permission steps this phone needs now (see permissionHelp). */
export const thisPermissionHelp = () =>
  permissionHelp({
    permission: notificationPermission(),
    isApple: isAppleMobile(navigator.userAgent, navigator.maxTouchPoints || 0),
    isAndroidPhone: isAndroid(navigator.userAgent),
    isHomeScreenApp: openedFromHomeScreen(),
  });

/**
 * Calls `onChange` when notification permission may have changed: when the person comes back
 * from their settings (the page shows again) and, where the browser tells, when it changes.
 */
export function watchPermission(onChange) {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') onChange();
  });
  if (!navigator.permissions || !navigator.permissions.query) return;
  navigator.permissions
    .query({ name: 'notifications' })
    .then((status) => status.addEventListener('change', onChange))
    .catch(() => {}); // not offered here: coming back to the page still checks
}

/** True when this browser can get web push at all. */
export const pushSupported = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

/** True when the app was opened from the Home Screen (or installed). */
export const openedFromHomeScreen = () =>
  Boolean(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
  navigator.standalone === true;

/**
 * Asks to show notifications and subscribes this browser to push. Returns the subscription as
 * { endpoint, keys }, or null when the person said no or the browser cannot.
 */
export async function subscribeThisBrowser() {
  if (!pushSupported()) return null;
  const permission = await window.Notification.requestPermission();
  if (permission !== 'granted') return null;
  const registration = await navigator.serviceWorker.register(SERVICE_WORKER_FILE);
  await navigator.serviceWorker.ready;
  const before = await registration.pushManager.getSubscription();
  // A browser refuses a second key while it holds a subscription made with the first.
  if (before && usesOtherKey(before)) await before.unsubscribe();
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: keyBytes(PUSH_PUBLIC_KEY),
  });
  return subscription.toJSON();
}

let renewing = null; // the new subscription being made, shared by everything that asks for it

/**
 * This browser's push subscription as { endpoint, keys }, or null when it has none, as
 * thisBrowserSubscription gives it, but made anew first when the app's key has changed since.
 * The database forgets the old one when its push service says it has gone.
 */
export async function workingSubscription() {
  if (renewing) return renewing;
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = registration && (await registration.pushManager.getSubscription());
  if (renewing) return renewing; // begun while this was looking
  if (!subscription) return null;
  if (!usesOtherKey(subscription) || notificationPermission() !== 'granted') {
    return subscription.toJSON();
  }
  renewing = subscribeThisBrowser().finally(() => (renewing = null));
  return renewing;
}

/** This browser's push subscription as { endpoint, keys }, or null when it has none now. */
export async function thisBrowserSubscription() {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = registration && (await registration.pushManager.getSubscription());
  return subscription ? subscription.toJSON() : null;
}

/** Ends this browser's push subscription, if it has one; returns its endpoint or ''. */
export async function unsubscribeThisBrowser() {
  if (!pushSupported()) return '';
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = registration && (await registration.pushManager.getSubscription());
  if (!subscription) return '';
  await subscription.unsubscribe();
  return subscription.endpoint;
}
