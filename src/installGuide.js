/*
 * "Get the app" (feature 40, docs/get-the-app.md), the pure rules: what kind of phone and browser
 * this is, which screen it needs, and which iPhone or iPad steps match its Safari version.
 * Tested without a browser (tests/getTheApp.test.js). Depends on pushSetup.js.
 */
import { isAppleMobile, isAndroid } from './pushSetup.js';

// Apps that open links in a window of their own, where nothing can be installed and Google refuses
// to sign anyone in: Facebook, Messenger, Instagram, LinkedIn, Snapchat, TikTok, X, Line, Pinterest,
// WeChat and the Google app; and "; wv)", any other Android app's own window.
const IN_APP =
  /FBAN|FBAV|FB_IAB|Instagram|LinkedInApp|Snapchat|musical_ly|BytedanceWebview|TikTok|Twitter|\bLine\/|Pinterest|MicroMessenger|GSA\/|; wv\)/;
// Browsers on iPhones other than Safari and Chrome. Their own menus differ, so they are sent to Safari.
const OTHER_APPLE_BROWSER = /FxiOS|EdgiOS|OPiOS|OPT\/|OPX\/|DuckDuckGo|YaBrowser/;
// No iPad is this narrow, so an iPhone asking for computer pages is not taken for one (CSS pixels).
const NARROWEST_IPAD = 600;
// Safari 26 put Add to Home Screen behind View More; Safari 27 moved Share into the menu beside the address.
const VIEW_MORE_VERSION = 26;
const PAGE_MENU_VERSION = 27;

export const BROWSER = { SAFARI: 'Safari', CHROME: 'Chrome', OTHER: '' };

/** The first number `pattern` finds in the text, or 0. */
const numberIn = (text, pattern) => Number((pattern.exec(text) || [])[1]) || 0;

/**
 * What the browser says it is, as { isApple, isIpad, isAndroid, isInApp, browser, version }.
 * `version` is Safari's own number: iPhones report their system as 18 for ever from Safari 26.
 * Chrome does report the system's number, which decides what its Share list looks like. 0 when
 * unknown. `shortSide` is the screen's shorter side (0 when unknown).
 */
export function deviceOf({ userAgent, maxTouchPoints = 0, shortSide = 0 }) {
  const isApple = isAppleMobile(userAgent, maxTouchPoints);
  const isWide = shortSide === 0 || shortSide >= NARROWEST_IPAD;
  const isIpad = isApple && !/iPhone|iPod/.test(userAgent) && isWide;
  // An iPhone app's own window leaves out the word Safari.
  const isInApp = IN_APP.test(userAgent) || (isApple && !/Safari\//.test(userAgent));
  const isChrome = /CriOS/.test(userAgent);
  let browser = BROWSER.OTHER;
  if (isApple && isChrome) browser = BROWSER.CHROME;
  else if (isApple && !OTHER_APPLE_BROWSER.test(userAgent)) browser = BROWSER.SAFARI;
  const version = isChrome
    ? numberIn(userAgent, /\bOS (\d+)_/)
    : numberIn(userAgent, /Version\/(\d+)/);
  return { isApple, isIpad, isAndroid: isAndroid(userAgent), isInApp, browser, version };
}

export const GUIDE = {
  PAGE_MENU: 'page-menu', // iPhone, Safari 27: the three lines, Share, View More
  MORE_BUTTON: 'more-button', // iPhone, Safari 26: •••, Share, View More
  TOOLBAR: 'toolbar', // iPhone, Safari 18 and earlier: Share in the bottom bar
  IPAD: 'ipad', // iPad, Safari 26 and later: Share at the top, View More
  IPAD_EARLIER: 'ipad-earlier',
  CHROME: 'chrome', // Chrome on iOS 26 and later: Share beside the address, View More
  CHROME_EARLIER: 'chrome-earlier',
};

/** Which steps an iPhone or iPad is shown. An unknown version gets the newest. */
export function guideFor({ isIpad, browser, version }) {
  const isEarlier = version > 0 && version < VIEW_MORE_VERSION;
  if (browser === BROWSER.CHROME) return isEarlier ? GUIDE.CHROME_EARLIER : GUIDE.CHROME;
  if (isIpad) return isEarlier ? GUIDE.IPAD_EARLIER : GUIDE.IPAD;
  if (isEarlier) return GUIDE.TOOLBAR;
  return version > 0 && version < PAGE_MENU_VERSION ? GUIDE.MORE_BUTTON : GUIDE.PAGE_MENU;
}

export const INSTALL_SCREEN = {
  OPEN_ELSEWHERE: 'open-elsewhere', // open the page in Safari or Chrome first
  GUIDE: 'guide', // the picture guide, before an account is made
  INSTALL: 'install', // one Install button
  MENU: 'menu', // the browser's own menu
};

/** The screen that gets the app onto this device; `canAsk` when the browser offers to install it. */
export function installScreenFor({ isApple, isInApp, browser }, canAsk) {
  if (isInApp || (isApple && browser === BROWSER.OTHER)) return INSTALL_SCREEN.OPEN_ELSEWHERE;
  if (isApple) return INSTALL_SCREEN.GUIDE;
  return canAsk ? INSTALL_SCREEN.INSTALL : INSTALL_SCREEN.MENU;
}

/**
 * True when "Get the app" comes before making an account: an iPhone's Safari and the installed app
 * do not share a sign-in, and inside another app Google sign-in is refused.
 */
export const comesBeforeAccount = (device) => device.isApple || device.isInApp;

/**
 * True when the screen should show by itself after signing in: once on a phone, never after "Not
 * now", and never once installed. `record` is { shown, notNow, installed }.
 */
export const offerIsDue = (record, isInstalledApp) =>
  !isInstalledApp && !record.installed && !record.shown && !record.notNow;
