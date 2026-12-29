/*
 * "Get the app" on this phone (feature 40): what has been answered and whether the app is
 * installed, and the browser's own offer to install it (`beforeinstallprompt`), held back until
 * Install is tapped. Depends on constants.js, installGuide.js, phoneStorage.js and pushSetup.js.
 */
import { INSTALL_RECORD_KEY } from './constants.js';
import { deviceOf, offerIsDue } from './installGuide.js';
import { keptObject } from './phoneStorage.js';
import { openedFromHomeScreen } from './pushSetup.js';

// What changed on this visit, so an answer still holds where the browser blocks storage.
let thisVisit = {};
let browserOffer = null;

/** What this phone has answered: { shown, notNow, installed }, each true or missing. */
export const installRecord = () => ({ ...keptObject(INSTALL_RECORD_KEY), ...thisVisit });

/** Adds `change` to the record. */
export function noteInstall(change) {
  thisVisit = { ...thisVisit, ...change };
  try {
    localStorage.setItem(INSTALL_RECORD_KEY, JSON.stringify(installRecord()));
  } catch {
    // Storage full or blocked: at worst the screen is offered once more, so no warning is shown.
  }
}

/** This phone and browser (see deviceOf). */
export const thisDevice = () =>
  deviceOf({
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints || 0,
    shortSide: Math.min(window.screen?.width || 0, window.screen?.height || 0),
  });

/** True in the installed app, and in a browser that knows the app is installed beside it. */
export const isAppInstalled = () => openedFromHomeScreen() || installRecord().installed === true;

/** True while the demo still offers the app: neither installed nor told "Not now" (GA-F). */
export const isAppOffered = () => !isAppInstalled() && !installRecord().notNow;

/** True when the Get the app screen should show after signing in (see offerIsDue). */
export const isOfferDue = () => offerIsDue(installRecord(), openedFromHomeScreen());

/** True when the browser is ready to install the app from a button. */
export const canAskToInstall = () => browserOffer !== null;

/** True in browsers with one-tap install, even before the browser is ready to offer it. */
export const hasInstallButton = () => canAskToInstall() || 'onbeforeinstallprompt' in window;

/**
 * Shows the browser's own question. Resolves true when the person agreed. The browser lets each
 * offer be used once. Call straight from a tap.
 */
export async function askBrowserToInstall() {
  const offer = browserOffer;
  browserOffer = null;
  if (!offer) return false;
  try {
    offer.prompt();
    return (await offer.userChoice).outcome === 'accepted';
  } catch {
    return false; // the browser took its offer back: the menu steps show instead
  }
}

/**
 * Listens for the browser's offer and for the app being installed; call once at start-up.
 * `onOffer` and `onInstalled` redraw what is showing.
 */
export function listenForInstall({ onOffer, onInstalled }) {
  // On Android the installed app and the browser share storage, so the browser learns it from here.
  if (openedFromHomeScreen()) noteInstall({ installed: true });
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault(); // no banner of the browser's own
    browserOffer = event;
    noteInstall({ installed: false }); // only offered while it is not installed, as after removing it
    onOffer();
  });
  window.addEventListener('appinstalled', () => {
    browserOffer = null;
    noteInstall({ installed: true });
    onInstalled();
  });
}
