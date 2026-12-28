/*
 * The app in a real Chrome against the targets in docs/ux-principles.md (feature 47): WCAG 2.2 A and
 * AA by axe-core, tap areas, layout shift, how fast taps are answered, and no sideways scrolling at
 * 320 px with Large text. Every main screen, and a whole round of each activity, on the demo.
 * Needs Chrome: skipped on a computer without it, and a failure on GitHub, whose runner has it.
 */
import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { startChrome, openApp, openScreen, tap, pushUp } from './phoneBrowser.js';
import { ACTIVITIES, MOVING_QUIZ, PUSH_PAD, isFirstAnswer, playToTheEnd } from './phoneRounds.js';
import { walkTheApp } from './phoneScreens.js';
import {
  accessibilityFaults,
  barPlaces,
  layoutShiftScore,
  measureFromHere,
  overlap,
  sidewaysOverflow,
  smallTapAreas,
  startMeasuring,
  tapTimes,
} from './phoneMeasures.js';

/* ---------- The targets, and the exceptions the owner has agreed to ---------- */

const TAP_AREA_PX = 44;
const LAYOUT_SHIFT_LIMIT = 0.1;
// The target is 200 ms on a phone. The usual tap is held to it. The slowest one is not, as a runner
// busy with other tests can hold one tap up for half a second: it fails only at five times that.
const TAP_ANSWER_MS = 200;
const SLOWEST_TAP_MS = 1000;
const NARROW_PX = 320; // WCAG 1.4.10 reflow

/**
 * Every accepted exception: `check` is "tap area" or the name of an axe-core rule, `selector` what it
 * covers, `decision` the code of the decision that allows it. Never add one without a decision.
 */
const ACCEPTED = [
  {
    check: 'tap area',
    selector: '.push-buttons',
    decision: 'DD-Z',
    reason: 'For the keyboard and screen readers, unseen until reached; a finger moves the land',
  },
];
const acceptedFor = (check) =>
  ACCEPTED.filter((exception) => exception.check === check).map(({ selector }) => selector);

/* ---------- Chrome ---------- */

const chrome = await startChrome();
after(() => chrome?.stop());
const skip = chrome ? false : 'No Chrome on this computer: install it, or set CHROME_PATH';
const axeSource = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'));

/** Walks the app with `options` (openApp's), and fails with all `findFaults` found on any screen. */
async function checkEveryScreen(options, findFaults) {
  const page = await openApp(chrome, { ...options, isStill: true });
  const faults = [];
  await walkTheApp(page, async (screen) => {
    for (const fault of await findFaults(page)) faults.push(`${screen}: ${fault}`);
  });
  await page.context().close();
  assert.equal(faults.length, 0, `\n${faults.join('\n')}`);
}

/** What axe-core finds on the screen, as text, but for the accepted exceptions. */
async function axeFaults(page) {
  if (!(await page.evaluate(() => 'axe' in window))) await page.evaluate(String(axeSource));
  const faults = await page.evaluate(accessibilityFaults);
  const isAccepted = ({ rule, selector }) =>
    page.evaluate(
      ([target, allowed]) => allowed.some((one) => document.querySelector(target)?.closest(one)),
      [selector, acceptedFor(rule)],
    );
  const kept = [];
  for (const fault of faults) if (!(await isAccepted(fault))) kept.push(fault);
  return kept.map(({ rule, html, why }) => `${rule}: ${html} ${why}`);
}

/** The controls on the screen that are too small to tap, as text, but for the accepted ones. */
async function tapFaults(page) {
  const small = await page.evaluate(smallTapAreas, {
    size: TAP_AREA_PX,
    accepted: acceptedFor('tap area'),
  });
  return small.map(({ html, width, height }) => `tapped over ${width} x ${height} px: ${html}`);
}

/* ---------- A whole round ---------- */

// Chrome leaves shifts out of the score for 500 ms after a tap, so a late one is waited for: after
// the first two presses of each kind, as the rest are the same.
const LATE_SHIFT_MS = 600;
const PRESSES_WAITED_FOR = 2;

/**
 * Checks the bar at one step: at the height it had at first, and no End where a button is at any step.
 * The Medicines quiz by moving has no buttons before the answer (NV-AA), so then they are compared with
 * the first step that has some.
 */
function checkBar(places, first, step) {
  assert.deepEqual([places.bar.top, places.bar.bottom], [first.bar.top, first.bar.bottom], step);
  if (!first.buttonTops.length) {
    Object.assign(first, { buttonTops: places.buttonTops, row: places.row });
  }
  if (places.buttonTops.length) {
    assert.deepEqual(places.buttonTops, first.buttonTops, `${step}: the main button moved`);
  }
  assert.ok(!overlap(first.end, first.row), `${step}: End was where the main button is`);
  assert.ok(!overlap(places.end, first.row), `${step}: End is where the main button was`);
}

/** End's question: its End is clear of where the main button and the first End were. */
async function checkEndQuestion(page, { end, keepGoing }, before) {
  if (!keepGoing) return;
  await tap(page, end);
  await page.waitForSelector(keepGoing);
  const { asking } = await page.evaluate(barPlaces);
  assert.ok(!overlap(asking, before.row), "the question's End is where the main button was");
  assert.ok(!overlap(asking, before.end), "the question's End is where End was");
  await tap(page, keepGoing);
}

/**
 * Plays a round of `activity` as a person would, checking the bar, the shifts and the times, which
 * `say` prints whether or not they pass.
 */
async function checkRound(activity, say) {
  const { hash, start, answerBy } = activity;
  const page = await openApp(chrome, { answerBy, onStart: startMeasuring });
  await openScreen(page, hash, start);
  await page.evaluate(measureFromHere);
  await tap(page, start);
  const first = await page.evaluate(barPlaces);
  const presses = {};
  const pressIt = (selector) =>
    selector === PUSH_PAD ? pushUp(page, selector) : tap(page, selector);
  await playToTheEnd(page, activity, pressIt, async (selector) => {
    const isFirst = isFirstAnswer(activity, Object.keys(presses), selector);
    presses[selector] = (presses[selector] || 0) + 1;
    if (presses[selector] <= PRESSES_WAITED_FOR) await page.waitForTimeout(LATE_SHIFT_MS);
    const places = await page.evaluate(barPlaces);
    if (!places) return; // the finish screen
    checkBar(places, first, `after ${selector}`);
    if (isFirst) await checkEndQuestion(page, activity, places);
  });
  const { shifts, taps } = await page.evaluate(() => ({
    shifts: window.shifts,
    taps: window.taps,
  }));
  await page.context().close();

  const score = layoutShiftScore(shifts);
  const { usual, worst } = tapTimes(taps);
  say(`layout shift ${score.toFixed(3)}; taps answered in ${usual} ms, the slowest in ${worst} ms`);
  const late = shifts.filter(({ hadRecentInput }) => !hadRecentInput).map(({ moved }) => moved);
  assert.ok(score <= LAYOUT_SHIFT_LIMIT, `layout shift ${score.toFixed(3)}: ${late.join('; ')}`);
  assert.ok(taps.length > 0, 'taps were timed');
  assert.ok(usual <= TAP_ANSWER_MS, `the usual tap is answered in ${usual} ms`);
  assert.ok(worst <= SLOWEST_TAP_MS, `the slowest tap is answered in ${worst} ms`);
}

/* ---------- The tests ---------- */

test('layout shift is the largest burst, without shifts just after a tap', () => {
  const shift = (startTime, value, hadRecentInput = false) => ({
    startTime,
    value,
    hadRecentInput,
  });
  assert.equal(layoutShiftScore([]), 0);
  assert.equal(layoutShiftScore([shift(0, 0.5, true), shift(100, 0.25)]), 0.25);
  assert.equal(layoutShiftScore([shift(0, 0.25), shift(900, 0.25)]), 0.5, 'one burst');
  assert.equal(layoutShiftScore([shift(0, 0.25), shift(1100, 0.5)]), 0.5, 'two bursts');
});

test('tap times are per tap, and one in 50 may be slow', () => {
  const tapOf = (interactionId, duration) => ({ interactionId, duration });
  assert.deepEqual(tapTimes([]), { worst: 0, usual: 0 });
  assert.deepEqual(tapTimes([tapOf(1, 16), tapOf(1, 80), tapOf(2, 24)]), { worst: 80, usual: 24 });
  const many = Array.from({ length: 50 }, (_, index) => tapOf(index, index ? 24 : 900));
  assert.deepEqual(tapTimes(many), { worst: 24, usual: 24 });
});

// Two at a time: most of a round is waiting. More would make every tap slow.
describe('in Chrome', { concurrency: 2, skip }, () => {
  for (const activity of [...ACTIVITIES, MOVING_QUIZ]) {
    test(`${activity.name}: a whole round, nothing jumps and taps are answered`, (context) =>
      checkRound(activity, (text) => context.diagnostic(text)));
  }

  test('every screen, light: WCAG 2.2 AA, and tap areas of at least 44 px', () =>
    checkEveryScreen({ theme: 'light' }, async (page) => [
      ...(await axeFaults(page)),
      ...(await tapFaults(page)),
    ]));

  test('every screen, dark: WCAG 2.2 AA', () => checkEveryScreen({ theme: 'dark' }, axeFaults));

  test('every screen, 320 px wide with Large text: nothing scrolls sideways', () =>
    checkEveryScreen({ width: NARROW_PX, textSize: 'large' }, (page) =>
      page.evaluate(sidewaysOverflow),
    ));
});
