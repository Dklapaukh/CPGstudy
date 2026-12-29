/*
 * The Get the app screens (feature 40, docs/get-the-app.md): opening them from the demo, sign-in,
 * a crewmate's sign-up link, Settings or by themselves once after signing in; and leaving them.
 * Depends on state.js, navigation.js, screenTrail.js, installState.js, installGuide.js,
 * noticeAsk.js, views/getTheAppView.js and constants.js.
 */
import { state } from './state.js';
import {
  showLogin,
  showSignup,
  showOverTracker,
  returnToTracker,
  returnToScreen,
  enterTracker,
  openDemo,
  SIGN_IN_LAYER,
} from './navigation.js';
import { askFirst } from './askFirst.js';
import { closeLayer } from './screenTrail.js';
import {
  thisDevice,
  canAskToInstall,
  askBrowserToInstall,
  installRecord,
  isAppOffered,
  noteInstall,
  isOfferDue,
  listenForInstall,
} from './installState.js';
import { installScreenFor, comesBeforeAccount, INSTALL_SCREEN } from './installGuide.js';
import { openedFromHomeScreen } from './pushSetup.js';
import { askNoticesWhenDue } from './noticeAsk.js';
import { renderGetTheApp, isGetTheAppShowing, showCopied } from './views/getTheAppView.js';
import { SCREEN, INSTALL_WAIT_MS, MESSAGES } from './constants.js';

// How the open screen was reached: { signedIn, isNewAccount, backLabel, back, notNow }. `backLabel`
// is null for no Back link; `back` and `notNow` are where those lead.
let opened = null;
let isInstalling = false;
let isDone = false;

/** Draws the open screen as things now stand. */
function draw() {
  const device = thisDevice();
  renderGetTheApp({
    ...opened,
    device,
    screen: installScreenFor(device, canAskToInstall() || isInstalling),
    isInstalling,
    isDone,
  });
}

/** Opens the screen that fits this phone; `how` is described at `opened`. */
function show(how) {
  opened = how;
  isInstalling = false;
  isDone = false;
  state.screen = SCREEN.LOGIN; // background syncing pauses, as on the sign-in screen
  draw();
  window.scrollTo(0, 0);
}

/** Puts the screen away and shows what was under it, by `goBack`. */
function closeOver(goBack) {
  closeLayer(SIGN_IN_LAYER);
  goBack();
}

/** From Settings, signed in: Back and Not now both return there. */
function showFromSettings() {
  const back = () => closeOver(returnToScreen);
  const how = { signedIn: true, backLabel: 'Settings', back, notNow: back };
  showOverTracker(() => show(how), returnToScreen);
}

/**
 * Before an account (iPhones, iPads and inside other apps). `isLink` when a crewmate's sign-up link
 * opened it: "Not now" then goes on to Make an account, which is what the link was for.
 */
function showBeforeAccount(isLink) {
  const hasDemo = Boolean(state.trackerKey);
  const toDemo = () => (hasDemo ? closeOver(returnToTracker) : openDemo());
  const isGuide = installScreenFor(thisDevice(), false) === INSTALL_SCREEN.GUIDE;
  const back = hasDemo || isLink ? toDemo : () => showLogin();
  const backLabel = hasDemo || isLink ? 'demo' : '';
  const notNow = isGuide && (isLink || !hasDemo) ? () => showSignup() : toDemo;
  showOverTracker(() => show({ signedIn: false, backLabel, back, notNow }));
}

/** "Get the app", wherever it is tapped. */
function openGetTheApp() {
  if (state.isAccount) showFromSettings();
  else if (comesBeforeAccount(thisDevice())) showBeforeAccount(false);
  else showOverTracker(showSignup); // the account first, then installing
}

/** From the demo: Get the app, or Make an account where that is done or was told "Not now". */
export function openAppOffer() {
  if (isAppOffered()) openGetTheApp();
  else showOverTracker(showSignup);
}

/**
 * The demo keeps nothing, so what is only worth keeping asks for an account instead (GA-L).
 * `question` says what needs one; yes opens Get the app, or Make an account where that is done.
 */
export async function offerAccount(question) {
  const isMaking = await askFirst({
    question,
    detail: MESSAGES.ACCOUNT_OFFER,
    keepLabel: 'Not now',
    goLabel: 'Make an account',
    isOffer: true,
  });
  if (isMaking) openAppOffer();
}

/** A crewmate's sign-up link (?signup): the guide first on an iPhone or iPad, else the form. */
export function openSignupLink() {
  const isGuideFirst =
    comesBeforeAccount(thisDevice()) && !openedFromHomeScreen() && !installRecord().notNow;
  if (isGuideFirst) showBeforeAccount(true);
  else showOverTracker(showSignup);
}

/**
 * Opens the tracker of the account just signed in to, with the Get the app screen first when it has
 * not been shown on this phone, or in the installed app the one offering notifications (NT-H). `keepAddress` as for enterTracker.
 */
export function enterAfterSignIn({ isNewAccount = false, keepAddress = false } = {}) {
  const enter = () => {
    enterTracker(keepAddress);
    askNoticesWhenDue();
  };
  if (!isOfferDue()) {
    enter();
    return;
  }
  noteInstall({ shown: true });
  state.accountSetup = null;
  show({ signedIn: true, isNewAccount, backLabel: null, back: enter, notNow: enter });
}

/** The app is installed, or on its way: says where to find it. */
function showDone() {
  isInstalling = false;
  if (isDone || !isGetTheAppShowing()) return;
  isDone = true;
  draw();
  window.scrollTo(0, 0);
}

/** Install: the browser asks, then the button waits until the app is there. */
async function install() {
  if (isInstalling) return;
  isInstalling = await askBrowserToInstall();
  if (!isGetTheAppShowing() || isDone) return;
  draw(); // refused: the browser won't offer again for now, so its menu steps show
  // Not every browser says when it has finished.
  if (isInstalling) setTimeout(() => isInstalling && showDone(), INSTALL_WAIT_MS);
}

/** Copies the app's address, to paste in Safari or Chrome. */
async function copyAddress() {
  try {
    await navigator.clipboard.writeText(location.origin + location.pathname);
    showCopied(true);
  } catch {
    showCopied(false); // not allowed inside this app: they can press and hold the address
  }
}

/** Starts listening for the browser's offer to install. Call once at start-up. */
export const startGetTheApp = () =>
  listenForInstall({
    onOffer: () => {
      if (isGetTheAppShowing() && !isDone && !isInstalling) draw();
    },
    onInstalled: showDone,
  });

export const getTheAppClicks = {
  'get-the-app': openGetTheApp,
  'app-install': install,
  'app-copy-address': copyAddress,
  'app-back': () => opened.back(),
  'app-carry-on': () => opened.back(),
  'app-not-now': () => {
    noteInstall({ notNow: true }); // never asked again on this phone (GA-F)
    opened.notNow();
  },
};
