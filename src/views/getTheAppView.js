/*
 * The Get the app screens (feature 40), as in the approved design: the iPhone and iPad picture guide,
 * one Install button, the browser's menu steps, "open this page in Safari" and Installed; and the
 * parts the demo notice, sign-in and Settings share. Markup only; clicks are in getTheApp.js.
 * Depends on installGuide.js, installPictures.js, logic.js and constants.js.
 */
import { escapeHtml } from '../logic.js';
import { APP_NAME } from '../constants.js';
import { BROWSER, GUIDE, INSTALL_SCREEN, guideFor } from '../installGuide.js';
import { hasInstallButton } from '../installState.js';
import {
  pageMenuPicture,
  moreButtonPicture,
  shareBesideAddressPicture,
  browserMenuPicture,
  toolbarPicture,
  shareRowPicture,
  viewMorePicture,
  addToHomePicture,
  addPicture,
} from './installPictures.js';

const app = document.getElementById('app');

/* ---------- Shared parts ---------- */

/** The app's icon, as it looks on the Home Screen. `isNamed` when no words beside it say so. */
export const appIconHtml = (size, isNamed = false) =>
  `<img class="app-icon" src="icons/icon-192.png" width="${size}" height="${size}"
    alt="${isNamed ? `The ${APP_NAME} app icon` : ''}">`;

/** "Step 1 of 2" with its two bars; `words` replaces them once done. */
export const stepsHtml = (step, words = `Step ${step} of 2`) =>
  `<p class="install-steps"><i class="is-on"></i><i${step > 1 ? ' class="is-on"' : ''}></i>
    <span>${words}</span></p>`;

/** The green top of these screens, sign-in and Make an account: Back, the steps, title and a line. */
export const titleCoverHtml = ({ backHtml = '', steps = '', title, text = '' }) =>
  `${backHtml}<div class="cover cover--title">${steps}<h1>${title}</h1>${
    text ? `<p>${text}</p>` : ''
  }</div>`;

const notNowHtml = (words) =>
  `<button class="link-button install-not-now" type="button" data-action="app-not-now">${words}</button>`;

/** One numbered card: what to do, then its picture or button. */
const stepHtml = (number, words, extra = '') => `<li class="install-step">
    <p class="install-step__words"><span class="install-step__number" aria-hidden="true">${number}</span>
    <span>${words}</span></p>${extra}</li>`;

/** Numbered cards from [words, extra] pairs. */
const stepListHtml = (steps) =>
  `<ol class="install-list">${steps
    .map(([words, extra], index) => stepHtml(index + 1, words, extra))
    .join('')}</ol>`;

/** The card that ends the steps: the icon to open the app by. */
const openItHtml = (title, text = '') => `<div class="install-card install-open-it">
    ${appIconHtml(56, true)}<p><b>${title}</b>${text ? `<br><small>${text}</small>` : ''}</p></div>`;

/* ---------- iPhone and iPad: the picture guide ---------- */

const VIEW_MORE = ['Tap View More, on the right', viewMorePicture];
const ADD_TO_HOME = ['Scroll down and tap Add to Home Screen', addToHomePicture];
const ADD_WEB_APP = ['Leave Open as Web App on, and tap Add', () => addPicture(true)];
const ADD_EARLIER = ['Tap Add', () => addPicture(false)];
const NEW_ENDING = [VIEW_MORE, ADD_TO_HOME, ADD_WEB_APP];
const EARLIER_ENDING = [ADD_TO_HOME, ADD_EARLIER];
const SHARE_AT_TOP = [
  'At the top of Safari, tap Share, the square with an arrow',
  shareBesideAddressPicture,
];
const SHARE_IN_CHROME = [
  'Beside the address in Chrome, tap Share, the square with an arrow',
  shareBesideAddressPicture,
];

const GUIDE_STEPS = {
  [GUIDE.PAGE_MENU]: [
    ['At the bottom of Safari, tap the three lines beside the address', pageMenuPicture],
    ['Tap Share', shareRowPicture],
    ...NEW_ENDING,
  ],
  [GUIDE.MORE_BUTTON]: [
    ['At the bottom of Safari, tap ••• beside the address', moreButtonPicture],
    ['Tap Share', shareRowPicture],
    ...NEW_ENDING,
  ],
  [GUIDE.TOOLBAR]: [
    ['At the bottom of Safari, tap Share, the square with an arrow', toolbarPicture],
    ...EARLIER_ENDING,
  ],
  [GUIDE.IPAD]: [SHARE_AT_TOP, ...NEW_ENDING],
  [GUIDE.IPAD_EARLIER]: [SHARE_AT_TOP, ...EARLIER_ENDING],
  [GUIDE.CHROME]: [SHARE_IN_CHROME, ...NEW_ENDING],
  [GUIDE.CHROME_EARLIER]: [SHARE_IN_CHROME, ...EARLIER_ENDING],
};

const BAR_HIDDEN = 'Buttons gone? Tap the address and they come back.';
const NOT_IN_LIST =
  'No Add to Home Screen in the list? At the very end of the list tap Edit Actions, and add it.';
const NEW_IPHONE_HELP = (first) =>
  `${first} Or tap Share itself, the square with an arrow. Then carry on from picture 3. ${BAR_HIDDEN}`;

const GUIDE_HELP = {
  [GUIDE.PAGE_MENU]: () => NEW_IPHONE_HELP('Look for ••• beside the address, then Share.'),
  [GUIDE.MORE_BUTTON]: () =>
    NEW_IPHONE_HELP('Look for three lines beside the address, then Share.'),
  [GUIDE.TOOLBAR]: () => `Can’t see Share? Scroll up a little and it comes back. ${NOT_IN_LIST}`,
  [GUIDE.IPAD]: () => `No View More? Scroll down the list instead. ${NOT_IN_LIST}`,
  [GUIDE.IPAD_EARLIER]: () => `Tap View More first if you see it. ${NOT_IN_LIST}`,
  [GUIDE.CHROME]: () => chromeHelp(),
  [GUIDE.CHROME_EARLIER]: () => chromeHelp(),
};
const chromeHelp = () =>
  `The address can be at the top or the bottom of Chrome. Can’t find these? Open
    ${escapeHtml(location.host)} in Safari and tap Get the app there.`;

/** The guide for this phone's browser and version. */
function guideHtml({ device, signedIn }) {
  const guide = guideFor(device);
  const browser = device.browser;
  const steps = GUIDE_STEPS[guide].map(([words, drawPicture]) => [words, drawPicture()]);
  const account = signedIn ? 'Sign in' : 'Make your account';
  return `${stepListHtml(steps)}
    ${openItHtml(
      'Then open it from your Home Screen',
      `${account} there: the app and ${browser} don’t share a sign-in.`,
    )}
    <details class="install-card install-help"><summary>Your ${browser} looks different?</summary>
      <p>${GUIDE_HELP[guide]()}</p></details>
    ${notNowHtml(`Not now, carry on in ${browser}`)}`;
}

/* ---------- Android and computers ---------- */

/** A tick, for a list of what the person gets. */
export const TICK = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none"
  stroke="currentColor" stroke-width="2.6"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>`;
const REASONS = ['Opens from its own icon, full screen', 'Works with no signal', 'Updates itself'];

/** One Install button, with what the app gives. */
function installHtml({ device, isInstalling }) {
  const confirm = device.isAndroid
    ? 'Your phone asks you to confirm: tap Install again.'
    : 'Your browser asks you to confirm: click Install again.';
  const button = isInstalling
    ? `<button class="button install-button" type="button" disabled aria-busy="true"><span
        class="button-spinner" aria-hidden="true"></span>Installing…</button>`
    : `<button class="button install-button" type="button"
        data-action="app-install">Install</button>`;
  return `<div class="install-about">${appIconHtml(112, true)}<b>${APP_NAME}</b>
      <p>Free, from this website. No app store.</p></div>
    <ul class="install-card install-reasons">${REASONS.map(
      (reason) => `<li>${TICK}<span>${reason}</span></li>`,
    ).join('')}</ul>
    ${button}<p class="install-note" role="status">${
      isInstalling ? 'This can take a few seconds.' : confirm
    }</p>
    ${isInstalling ? '' : notNowHtml('Not now')}`;
}

/** Safari on a Mac installs from its File menu; other browsers from a menu in a corner. */
const isMacSafari = () =>
  /Macintosh/.test(navigator.userAgent) &&
  /Version\/\d+.* Safari\//.test(navigator.userAgent) &&
  !/Chrome|Firefox|Edg/.test(navigator.userAgent);

/** The browser's own menu, where there is no Install button to offer. */
function menuHtml({ device }) {
  const [press, place] = device.isAndroid
    ? ['Tap', 'Add to Home screen']
    : ['Click', 'Install page as app'];
  const steps = isMacSafari()
    ? [['Open the File menu, at the top of the screen'], ['Click Add to Dock, then Add']]
    : [
        ['Open the browser’s menu, usually ⋮ or three lines in a corner', browserMenuPicture()],
        [`${press} Install, or ${place}`],
      ];
  const elsewhere =
    hasInstallButton() || isMacSafari()
      ? ''
      : `Can’t find it? Open ${escapeHtml(location.host)} in Chrome for a one-tap Install button. `;
  return `${stepListHtml(steps)}${openItHtml('Then open it from its icon')}
    <p class="install-note">${elsewhere}Already installed? Open it from its icon.</p>
    ${notNowHtml('Not now')}`;
}

/** Installed: where to find it. */
function doneHtml({ device }) {
  const find = device.isAndroid
    ? 'If the icon isn’t on your Home Screen, swipe up to see all your apps.'
    : 'It’s with your computer’s other apps.';
  return `<div class="install-about install-about--done">${appIconHtml(112, true)}
      <b>Look for this icon and open the app from there</b>
      <p>You can close this page. ${find}</p></div>
    <button class="link-button install-not-now" type="button" data-action="app-carry-on">Carry on in
      the browser</button>`;
}

/* ---------- Inside another app ---------- */

const goodBrowser = (device) => (device.isApple ? BROWSER.SAFARI : BROWSER.CHROME);

/** Copy the address, to open the page in Safari or Chrome. */
function openElsewhereHtml({ device, signedIn }) {
  const browser = goodBrowser(device);
  const address = `<p class="install-address" id="app-address">${escapeHtml(location.host)}</p>
    <button class="button" type="button" data-action="app-copy-address">Copy the address</button>
    <p class="install-copied" id="app-copied" role="status"></p>`;
  return `${stepListHtml([
    ['Copy the address', address],
    [`Open ${browser} and paste it in the address bar`],
    ['Tap Get the app'],
  ])}${notNowHtml(signedIn ? 'Not now' : 'Not now, back to the demo')}`;
}

/** Says whether the address was copied. */
export function showCopied(isCopied) {
  const line = document.getElementById('app-copied');
  if (!line) return;
  line.textContent = isCopied ? 'Copied.' : 'Couldn’t copy it. Press and hold the address instead.';
}

/* ---------- The whole screen ---------- */

/** The title, the line under it and the steps, for each screen. */
function coverFor({ device, screen, signedIn, isNewAccount, isDone }) {
  if (isDone) {
    const place = device.isAndroid ? 'phone' : 'computer';
    return {
      steps: isNewAccount ? stepsHtml(2, 'Done') : '',
      title: 'Installed',
      text: `${APP_NAME} is on your ${place}.`,
    };
  }
  if (screen === INSTALL_SCREEN.OPEN_ELSEWHERE) {
    return {
      title: `Open this page in ${goodBrowser(device)}`,
      text: device.isInApp
        ? 'You’re inside another app, such as Facebook. The app can’t be installed from here, and Google sign-in doesn’t work here.'
        : 'On an iPhone or iPad, the app is added from Safari.',
    };
  }
  if (screen === INSTALL_SCREEN.GUIDE) {
    return {
      steps: signedIn ? '' : stepsHtml(1),
      title: 'Get the app',
      text: signedIn
        ? 'Put it on your Home Screen, then sign in there.'
        : 'Put it on your Home Screen, then make your account in the app.',
    };
  }
  const account = isNewAccount ? 'Your account is ready. ' : '';
  const menu = screen === INSTALL_SCREEN.MENU ? 'Install from your browser’s menu.' : '';
  return {
    steps: isNewAccount ? stepsHtml(2) : '',
    title: 'Get the app',
    text: `${account}${menu}`.trim(),
  };
}

const BODIES = {
  [INSTALL_SCREEN.GUIDE]: guideHtml,
  [INSTALL_SCREEN.INSTALL]: installHtml,
  [INSTALL_SCREEN.MENU]: menuHtml,
  [INSTALL_SCREEN.OPEN_ELSEWHERE]: openElsewhereHtml,
};

/**
 * Draws the screen. `details` is { screen, device, signedIn, isNewAccount, isInstalling, isDone,
 * backLabel } (null for no Back link, '' for one that names no place).
 */
export function renderGetTheApp(details) {
  const { backLabel, isDone, screen } = details;
  const hasBack = !isDone && typeof backLabel === 'string';
  const backHtml = hasBack
    ? `<button class="back-link install-back" type="button" data-action="app-back">‹ Back${
        backLabel ? ` to ${backLabel}` : ''
      }</button>`
    : '';
  app.innerHTML = `${titleCoverHtml({ backHtml, ...coverFor(details) })}
    <div class="page-padding get-the-app">${(isDone ? doneHtml : BODIES[screen])(details)}</div>`;
}

/** True while one of these screens is showing. */
export const isGetTheAppShowing = () => Boolean(app.querySelector('.get-the-app'));

/* ---------- In Settings ---------- */

/** Settings' card, until the app is installed. */
export const settingsInstallHtml = (device) => `<section class="settings-card settings-install"
    aria-label="Get the app"><div class="settings-install__about">${appIconHtml(52)}
    <p><b>Get the app</b><br><small>Its own icon, and it works with no signal.</small></p></div>
    <button class="button" type="button" data-action="get-the-app">${
      device.isApple || device.isInApp ? 'Get the app' : 'Install'
    }</button></section>`;
