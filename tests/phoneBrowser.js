/*
 * A phone in a real Chrome for tests/inChrome.test.js: the same every time (seeded chance, a fixed
 * day, nothing saved, no network), with ways to open a screen, tap, and wait for it to be still.
 * Depends on scripts/localChrome.js.
 */
import { fileURLToPath } from 'node:url';
import { serveFolder, launchChrome, newPhone, isChromeMissing } from '../scripts/localChrome.js';
import {
  THEME_STORAGE_KEY,
  TEXT_SIZE_STORAGE_KEY,
  ANSWER_BY_STORAGE_KEY,
  TOUR_SEEN_KEY,
} from '../src/constants.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PHONE_WIDTH = 390;
const PHONE_HEIGHT = 844;
const FIXED_DAY = Date.parse('2026-12-01T10:00:00+13:00');
const SEED = 7;
// Long enough for a busy runner; a wait ends as soon as what it waits for is there.
const WAIT_LIMIT_MS = 20000;
const CELEBRATION = '.streak-celebration';

/**
 * Serves the app and starts Chrome: { browser, origin, stop }, or null on a computer without Chrome.
 * On GitHub, where Chrome is always installed, a missing one is a fault and is thrown.
 */
export async function startChrome() {
  let browser;
  try {
    browser = await launchChrome();
  } catch (error) {
    if (process.env.CI || !isChromeMissing(error)) throw error;
    return null;
  }
  const { server, origin } = await serveFolder(ROOT);
  const stop = async () => {
    await browser.close();
    server.close();
  };
  return { browser, origin, stop };
}

/** Runs in the page before the app: the saved settings, seeded chance and a clock from a fixed day. */
function prepare({ saved, seed, day }) {
  for (const [key, value] of Object.entries(saved)) localStorage.setItem(key, value);
  let last = seed;
  Math.random = () => {
    last = (last * 16807) % 2147483647;
    return last / 2147483647;
  };
  const RealDate = Date;
  const shift = day - RealDate.now();
  window.Date = class extends RealDate {
    constructor(...parts) {
      if (parts.length) super(...parts);
      else super(RealDate.now() + shift);
    }
    static now() {
      return RealDate.now() + shift;
    }
  };
}

/**
 * The app just opened on a fresh phone, as Playwright's page. `theme`, `textSize` and `answerBy` are
 * the saved settings; `isTourSeen` false lets the walkthrough open; `isStill` asks for reduced motion; `onStart` also runs in the page first.
 */
export async function openApp({ browser, origin }, options = {}) {
  const { theme = 'light', textSize = 'default', answerBy = 'tapping', width, isStill } = options;
  const phone = await newPhone(browser, {
    viewport: { width: width ?? PHONE_WIDTH, height: PHONE_HEIGHT },
    reducedMotion: isStill ? 'reduce' : 'no-preference',
    timezoneId: 'Pacific/Auckland',
    locale: 'en-NZ',
    serviceWorkers: 'block',
  });
  phone.setDefaultTimeout(WAIT_LIMIT_MS);
  const saved = {
    [THEME_STORAGE_KEY]: theme,
    [TEXT_SIZE_STORAGE_KEY]: textSize,
    [ANSWER_BY_STORAGE_KEY]: answerBy,
    ...(options.isTourSeen === false ? {} : { [TOUR_SEEN_KEY]: '1' }),
  };
  await phone.addInitScript(prepare, { saved, seed: SEED, day: FIXED_DAY });
  if (options.onStart) await phone.addInitScript(options.onStart);
  const page = await phone.newPage();
  await page.goto(`${origin}/index.html`);
  await page.waitForSelector('#app > *');
  return page;
}

/**
 * Waits until nothing on the screen is moving: every animation that ends has ended, but for the
 * streak's celebration, seconds long, which `putCelebrationAway` closes.
 */
export const settle = (page) =>
  page.evaluate(async (celebration) => {
    const nextFrame = () => new Promise((done) => requestAnimationFrame(done));
    const isMoving = ({ playState, effect }) =>
      playState === 'running' &&
      Number.isFinite(effect.getComputedTiming().endTime) &&
      !effect.target?.closest(celebration);
    do {
      await nextFrame();
      await nextFrame();
    } while (document.getAnimations().some(isMoving));
  }, CELEBRATION);

/** Opens a screen by its address, once `selector` is on it. */
export async function openScreen(page, hash, selector) {
  await page.evaluate((address) => (location.hash = address), hash);
  await page.waitForSelector(selector);
  await settle(page);
}

/**
 * Presses the first `selector` from inside the page, at once and even if it is folded away: for
 * getting to a screen, not for timing.
 */
export async function press(page, selector) {
  await page.waitForSelector(selector, { state: 'attached' });
  await page.evaluate((wanted) => document.querySelector(wanted).click(), selector);
}

/** Closes the celebration of the day's first finished round, which covers the finish screen. */
export async function putCelebrationAway(page) {
  await page.waitForSelector(CELEBRATION, { state: 'attached' });
  await page.evaluate((wanted) => {
    document.querySelector(`${wanted} .streak-celebration__button`).click();
  }, CELEBRATION);
  await page.waitForSelector(CELEBRATION, { state: 'detached' });
  await settle(page);
}

const taps = new WeakMap(); // how many taps each page has had

/**
 * Taps the first `selector` as a finger would, left then right of its middle in turn: the app ignores
 * a second tap in one place soon after the first (src/doubleTap.js).
 */
export async function tap(page, selector) {
  const count = (taps.get(page) || 0) + 1;
  taps.set(page, count);
  const element = page.locator(selector).first();
  const { width, height } = await element.boundingBox();
  await element.click({ position: { x: width * (count % 2 ? 0.25 : 0.75), y: height / 2 } });
}

/** Drags from low in `selector` to near its top, and lets go. */
export async function pushUp(page, selector) {
  const element = page.locator(selector).first();
  await element.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await element.boundingBox();
  await page.mouse.move(x + width / 2, y + height * 0.7);
  await page.mouse.down();
  await page.mouse.move(x + width / 2, y + height * 0.05, { steps: 6 });
  await page.mouse.up();
}
