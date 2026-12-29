/*
 * The walkthrough (feature 60) in a real Chrome, against docs/ux-principles.md: every card in light
 * and dark, at 320 px with Large text and on its side; the focus kept in it; and the phone's Back.
 * Needs Chrome: skipped on a computer without it.
 */
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { startChrome, openApp, settle } from './phoneBrowser.js';
import { accessibilityFaults, sidewaysOverflow, smallTapAreas } from './phoneMeasures.js';

const TAP_AREA_PX = 44;
const chrome = await startChrome();
after(() => chrome?.stop());
const skip = chrome ? false : 'No Chrome on this computer: install it, or set CHROME_PATH';
const axeSource = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'));

/** Opens the walkthrough as a first visit does. */
async function openTour(options = {}) {
  const page = await openApp(chrome, { isStill: true, isTourSeen: false, ...options });
  await page.waitForSelector('.tour h1');
  await settle(page);
  return page;
}

/** Calls `check(title)` on each card, turning them with Next. */
async function onEveryCard(page, check) {
  for (;;) {
    await page.waitForFunction(() => {
      const picture = document.querySelector('.tour img');
      return picture.complete && picture.naturalWidth > 0;
    });
    await check(await page.locator('.tour h1').innerText());
    const next = page.locator('.tour [data-tour="next"]');
    if ((await next.count()) === 0) return;
    await next.evaluate((button) => button.click());
    await settle(page);
  }
}

/** What of the open card is cut off: its Skip and buttons outside the screen, words out of reach. */
const cutOff = () => {
  const faults = [...document.querySelectorAll('.tour button')]
    .filter((button) => {
      const { top, bottom, left, right } = button.getBoundingClientRect();
      return top < 0 || left < 0 || bottom > innerHeight || right > innerWidth;
    })
    .map((button) => button.textContent);
  const page = document.querySelector('.tour__page');
  const words = document.querySelector('.tour__words').getBoundingClientRect();
  const reach = page.getBoundingClientRect().bottom + page.scrollHeight - page.clientHeight;
  return words.bottom > reach + 1 ? [...faults, 'words'] : faults;
};

for (const theme of ['light', 'dark']) {
  test(`every card is accessible, ${theme}`, { skip }, async () => {
    const page = await openTour({ theme });
    await page.evaluate(String(axeSource));
    await onEveryCard(page, async (title) => {
      assert.deepEqual(await page.evaluate(accessibilityFaults), [], title);
      assert.deepEqual(
        await page.evaluate(smallTapAreas, { size: TAP_AREA_PX, accepted: ['.none'] }),
        [],
        title,
      );
    });
    await page.context().close();
  });
}

const SCREENS = [
  { width: 320, height: 568, textSize: 'large' },
  { width: 390, height: 844 },
  { width: 740, height: 360 },
  { width: 1280, height: 800 },
];
for (const { width, height, textSize } of SCREENS) {
  test(`nothing is cut off at ${width} x ${height}`, { skip }, async () => {
    const page = await openTour({ textSize });
    await page.setViewportSize({ width, height });
    await settle(page);
    await onEveryCard(page, async (title) => {
      assert.deepEqual(await page.evaluate(sidewaysOverflow), [], title);
      assert.deepEqual(await page.evaluate(cutOff), [], title);
    });
    await page.context().close();
  });
}

test('the focus stays in it, and Back turns the cards, then closes it', { skip }, async () => {
  const page = await openTour();
  const isInside = () => page.evaluate(() => !document.activeElement.closest('#app'));
  for (let presses = 0; presses < 6; presses += 1) {
    await page.keyboard.press('Tab');
    assert.ok(await isInside());
  }
  const title = () => page.locator('.tour h1').innerText();
  const first = await title();
  await page.click('.tour [data-tour="next"]');
  await page.evaluate(() => history.back());
  await page.waitForFunction((was) => document.querySelector('.tour h1').innerText === was, first);
  await page.evaluate(() => history.back());
  await page.waitForSelector('.tour', { state: 'detached' });
  await page.reload();
  await page.waitForSelector('.demo-banner');
  assert.equal(await page.locator('.tour').count(), 0, 'it does not open by itself again');
  await page.context().close();
});
