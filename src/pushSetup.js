/*
 * Web push for the Guideline of the day reminder (feature 33, GD-C): whether this browser can
 * get reminders, the iPhone "Add to Home Screen" prompt (Safari only allows web push for an app
 * opened from the Home Screen, iOS 16.4 or later), and turning this browser's push on and off.
 * The service worker (sw.js) is registered only when the reminder is turned on.
 * The pure functions take what they need and are tested without a browser.
 * Depends on constants.js.
 */
import {
  PUSH_PUBLIC_KEY,
  SERVICE_WORKER_FILE,
  INSTALL_PROMPT_CLOSED_KEY,
  INSTALL_PROMPT_QUIET_DAYS,
} from './constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/* ---------- Pure ---------- */

/** True on an iPhone, iPod or iPad (iPads say "Macintosh" but have a touch screen). */
export const isAppleMobile = (userAgent, maxTouchPoints) =>
  /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);

/**
 * True when the "Add to Home Screen" prompt should show: an Apple phone or tablet, not opened
 * from the Home Screen, and not closed in the last 30 days (`closedAt` milliseconds, 0 never).
 */
export function installPromptNeeded({ isApple, isHomeScreenApp, closedAt, now }) {
  if (!isApple || isHomeScreenApp) return false;
  return !(closedAt > 0 && now - closedAt < INSTALL_PROMPT_QUIET_DAYS * DAY_MS);
}

/** The base64url public key as the bytes push subscriptions expect. */
export function keyBytes(base64Url) {
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  return Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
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

/** When the install prompt was last closed on this phone, in milliseconds (0 never). */
function promptClosedAt() {
  try {
    return Number(localStorage.getItem(INSTALL_PROMPT_CLOSED_KEY)) || 0;
  } catch {
    return 0; // storage blocked (private browsing): the prompt simply shows again
  }
}

/** True when this phone should see the "Add to Home Screen" prompt (see installPromptNeeded). */
export const showInstallPrompt = () =>
  installPromptNeeded({
    isApple: isAppleMobile(navigator.userAgent, navigator.maxTouchPoints || 0),
    isHomeScreenApp: openedFromHomeScreen(),
    closedAt: promptClosedAt(),
    now: Date.now(),
  });

/** Remembers that the prompt was closed, so it stays away for 30 days. */
export function closeInstallPrompt() {
  try {
    localStorage.setItem(INSTALL_PROMPT_CLOSED_KEY, String(Date.now()));
  } catch {
    // storage blocked: the prompt shows again next time, which does no harm
  }
}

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
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: keyBytes(PUSH_PUBLIC_KEY),
  });
  return subscription.toJSON();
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
