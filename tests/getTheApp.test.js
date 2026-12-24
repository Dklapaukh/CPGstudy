// Get the app (feature 40): the pure rules (src/installGuide.js): what each phone and browser is, the
// screen and the steps it gets, and when the screen shows by itself.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  deviceOf,
  guideFor,
  installScreenFor,
  offerIsDue,
  comesBeforeAccount,
  GUIDE,
  INSTALL_SCREEN,
} from '../src/installGuide.js';
import {
  IPHONE_SAFARI,
  IPAD_SAFARI,
  IPHONE_CHROME,
  IPHONE_FACEBOOK,
  ANDROID_CHROME,
  ANDROID_FACEBOOK,
  WINDOWS_CHROME,
} from './phones.js';

const iPhone = (userAgent) => deviceOf({ userAgent, maxTouchPoints: 5, shortSide: 390 });
const iPad = (userAgent) => deviceOf({ userAgent, maxTouchPoints: 5, shortSide: 820 });

test('the Safari steps follow Safari’s own version, not the system number it freezes', () => {
  assert.equal(guideFor(iPhone(IPHONE_SAFARI(27))), GUIDE.PAGE_MENU);
  assert.equal(guideFor(iPhone(IPHONE_SAFARI(26))), GUIDE.MORE_BUTTON, 'though it says OS 18_6');
  assert.equal(guideFor(iPhone(IPHONE_SAFARI(18))), GUIDE.TOOLBAR);
  assert.equal(guideFor(iPhone(IPHONE_SAFARI(28))), GUIDE.PAGE_MENU, 'later ones get the newest');
  assert.equal(
    guideFor(iPhone(IPHONE_SAFARI(27).replace(/Version\/\S+ /, ''))),
    GUIDE.PAGE_MENU,
    'and so does an unknown one',
  );
});

test('an iPad has steps of its own, though it says it is a Mac', () => {
  assert.equal(iPad(IPAD_SAFARI(27)).isIpad, true);
  assert.equal(guideFor(iPad(IPAD_SAFARI(27))), GUIDE.IPAD);
  assert.equal(guideFor(iPad(IPAD_SAFARI(26))), GUIDE.IPAD);
  assert.equal(guideFor(iPad(IPAD_SAFARI(18))), GUIDE.IPAD_EARLIER);
  assert.equal(iPhone(IPAD_SAFARI(27)).isIpad, false, 'an iPhone asking for computer pages');
  const mac = deviceOf({ userAgent: IPAD_SAFARI(27), maxTouchPoints: 0, shortSide: 900 });
  assert.equal(mac.isApple, false, 'a Mac has no touch screen');
});

test('Chrome on an iPhone has steps of its own, by the system’s version', () => {
  assert.equal(guideFor(iPhone(IPHONE_CHROME(27))), GUIDE.CHROME);
  assert.equal(guideFor(iPhone(IPHONE_CHROME(26))), GUIDE.CHROME);
  assert.equal(guideFor(iPhone(IPHONE_CHROME(18))), GUIDE.CHROME_EARLIER);
});

test('each phone and browser gets the screen that works there', () => {
  const android = deviceOf({ userAgent: ANDROID_CHROME, maxTouchPoints: 5 });
  assert.equal(installScreenFor(android, true), INSTALL_SCREEN.INSTALL);
  assert.equal(installScreenFor(android, false), INSTALL_SCREEN.MENU);
  assert.equal(installScreenFor(deviceOf({ userAgent: WINDOWS_CHROME }), true), 'install');
  assert.equal(installScreenFor(iPhone(IPHONE_SAFARI(27)), false), INSTALL_SCREEN.GUIDE);
  const elsewhere = [
    IPHONE_FACEBOOK,
    ANDROID_FACEBOOK,
    IPHONE_SAFARI(27).replace(/ Safari\/\S+/, ''), // some other app's own window
    IPHONE_SAFARI(27).replace('Version/27.0', 'FxiOS/140.0'), // Firefox
  ];
  elsewhere.forEach((userAgent) =>
    assert.equal(installScreenFor(iPhone(userAgent), false), INSTALL_SCREEN.OPEN_ELSEWHERE),
  );
});

test('the app comes before the account on iPhones and inside other apps only', () => {
  assert.equal(comesBeforeAccount(iPhone(IPHONE_SAFARI(27))), true);
  assert.equal(comesBeforeAccount(deviceOf({ userAgent: ANDROID_FACEBOOK })), true);
  assert.equal(comesBeforeAccount(deviceOf({ userAgent: ANDROID_CHROME })), false);
  assert.equal(comesBeforeAccount(deviceOf({ userAgent: WINDOWS_CHROME })), false);
});

test('the screen shows by itself once, never after Not now or once installed', () => {
  assert.equal(offerIsDue({}, false), true);
  assert.equal(offerIsDue({}, true), false, 'in the installed app');
  assert.equal(offerIsDue({ shown: true }, false), false);
  assert.equal(offerIsDue({ notNow: true }, false), false);
  assert.equal(offerIsDue({ installed: true }, false), false);
});
