/* The screen stays awake during a verbal scenario (SC-Z): the rule, the lock, and the real app. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { startFakeBrowser } from './fakeSupabaseBrowser.js';
import { AWAKE_AFTER_TOUCH_MS, keepScreenAwake, shouldStayAwake } from '../src/screenAwake.js';

const MINUTE = 60 * 1000;
const RUNNING = '<button data-action="scenario-finish">Finish scenario</button>';

test('awake only while a scenario is open, the app is showing and the last touch is recent', () => {
  const now = 1_000_000_000;
  const running = { isOpen: true, isVisible: true, lastTouch: now, now };
  assert.equal(AWAKE_AFTER_TOUCH_MS, 30 * MINUTE);
  assert.equal(shouldStayAwake(running), true);
  assert.equal(shouldStayAwake({ ...running, isOpen: false }), false);
  assert.equal(shouldStayAwake({ ...running, isVisible: false }), false);
  assert.equal(shouldStayAwake({ ...running, now: now + 30 * MINUTE - 1 }), true);
  assert.equal(shouldStayAwake({ ...running, now: now + 30 * MINUTE }), false);
});

/**
 * A fake navigator.wakeLock: `locks` is every lock given, `asks` counts the requests. With
 * `isSlow` a request waits for `answer()`; with `isRefusing` it is refused.
 */
function fakeWakeLock() {
  const fake = { locks: [], asks: 0, isSlow: false, isRefusing: false, answer: () => {} };
  const giveLock = () => {
    const lock = { released: false, release: async () => void (lock.released = true) };
    fake.locks.push(lock);
    return lock;
  };
  fake.request = async (type) => {
    assert.equal(type, 'screen');
    fake.asks += 1;
    if (fake.isSlow) await new Promise((resolve) => (fake.answer = resolve));
    if (fake.isRefusing) throw new Error('NotAllowedError');
    return giveLock();
  };
  fake.held = () => fake.locks.filter((lock) => !lock.released).length;
  return fake;
}

/** Lets the page's observer and the lock's promises finish (setTimeout may be a fake one). */
const settle = async () => {
  for (let turn = 0; turn < 3; turn += 1) await new Promise((resolve) => setImmediate(resolve));
};

/** Hides or shows the page as the phone does: hiding it drops every lock. */
function setHidden(document, fake, isHidden) {
  Object.defineProperty(document, 'hidden', { value: isHidden, configurable: true });
  if (isHidden) fake.locks.forEach((lock) => (lock.released = true));
  document.dispatchEvent(new document.defaultView.Event('visibilitychange'));
}

/** A page with only #app, watched by keepScreenAwake, on a clock moved by hand. */
function smallPage(t, wakeLock = fakeWakeLock()) {
  const { window } = new JSDOM('<main id="app"></main>', { pretendToBeVisual: true });
  const { document, MutationObserver } = window;
  const app = document.getElementById('app');
  const globals = { window, document, MutationObserver, navigator: { wakeLock } };
  Object.entries(globals).forEach(([name, value]) =>
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true }),
  );
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1_000_000_000 });
  keepScreenAwake(app);
  return {
    fake: wakeLock,
    show: async (html) => {
      app.innerHTML = html;
      await settle();
    },
    touch: async (type = 'pointerdown') => {
      document.body.dispatchEvent(new window.Event(type, { bubbles: true }));
      await settle();
    },
    hide: async (isHidden) => {
      setHidden(document, wakeLock, isHidden);
      await settle();
    },
    wait: async (ms) => {
      t.mock.timers.tick(ms);
      await settle();
    },
  };
}

test('one lock is taken for a scenario and its Finish form, and let go on leaving', async (t) => {
  const { fake, show, touch } = smallPage(t);
  await show('<h1>Verbal scenarios</h1>');
  await touch();
  assert.equal(fake.asks, 0, 'nothing is asked for on other screens');
  await show(RUNNING);
  await show('<section class="scenario-debrief"></section>');
  await touch();
  assert.deepEqual([fake.asks, fake.held()], [1, 1], 'redraws and touches keep the same lock');
  await show('<section class="scenario-what-next"></section>');
  assert.equal(fake.held(), 0, 'a saved run');
  await touch();
  assert.equal(fake.asks, 1);
});

test('let go 30 minutes after the last touch, of any kind, and taken again by the next', async (t) => {
  const { fake, show, touch, wait } = smallPage(t);
  await show(RUNNING);
  for (const type of ['pointerdown', 'keydown', 'wheel', 'input']) {
    await wait(29 * MINUTE);
    await touch(type);
  }
  await wait(29 * MINUTE);
  await show(RUNNING); // a redraw by itself is not a touch
  assert.equal(fake.held(), 1);
  await wait(MINUTE);
  assert.equal(fake.held(), 0);
  await touch();
  assert.deepEqual([fake.asks, fake.held()], [2, 1]);
});

test('taken again when the app is back in sight, only within the 30 minutes', async (t) => {
  const { fake, show, touch, hide, wait } = smallPage(t);
  await show(RUNNING);
  await hide(true);
  await touch();
  assert.equal(fake.asks, 1, 'never asked for while hidden');
  await hide(false);
  assert.deepEqual([fake.asks, fake.held()], [2, 1]);
  await hide(true);
  await wait(31 * MINUTE);
  await hide(false);
  assert.equal(fake.held(), 0);
  await touch();
  assert.equal(fake.held(), 1);
});

test('a slow answer: asked once, and let go at once if the scenario was left meanwhile', async (t) => {
  const { fake, show, touch } = smallPage(t);
  fake.isSlow = true;
  await show(RUNNING);
  await touch();
  assert.equal(fake.asks, 1, 'no second request while one waits');
  await show('<h1>Activities</h1>');
  fake.answer();
  await settle();
  assert.deepEqual([fake.locks.length, fake.held()], [1, 0]);
});

test('a refusal is quiet and the next touch asks again; no Wake Lock at all is fine', async (t) => {
  const { fake, show, touch } = smallPage(t);
  fake.isRefusing = true;
  await show(RUNNING);
  assert.deepEqual([fake.asks, fake.held()], [1, 0]);
  fake.isRefusing = false;
  await touch();
  assert.equal(fake.held(), 1);
  Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
  assert.doesNotThrow(() => keepScreenAwake(document.getElementById('app')));
});

test('the pages’ headers do not forbid it', () => {
  assert.doesNotMatch(readFileSync('_headers', 'utf8'), /screen-wake-lock/);
});

test('in the app: a scenario, its Finish form and nothing else', async () => {
  const { dom, $, click } = startFakeBrowser({ url: 'https://example.test/' });
  dom.window.Element.prototype.scrollIntoView = () => {}; // jsdom has none
  const fake = fakeWakeLock();
  Object.defineProperty(dom.window.navigator, 'wakeLock', { value: fake });
  const wait = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));
  const open = async (hash) => {
    dom.window.location.hash = hash;
    await wait();
  };
  await import('../src/main.js');
  for (const hash of ['#scenarios', '#activities', '#quiz', '#settings', '#cpg-13-3']) {
    await open(hash);
    assert.equal(fake.asks, 0, hash);
  }
  await open('#scenario-long-lie');
  assert.equal(fake.held(), 1, 'an open scenario');
  click($('[data-action="scenario-finish"]'));
  await wait();
  assert.ok($('.scenario-debrief'));
  assert.deepEqual([fake.asks, fake.held()], [1, 1], 'the same lock for the Finish form');
  setHidden(dom.window.document, fake, true);
  setHidden(dom.window.document, fake, false);
  await wait();
  assert.equal(fake.held(), 1, 'back from another app');
  click($('[data-action="scenario-finish-save"]'));
  await wait();
  assert.ok($('.scenario-what-next'));
  assert.equal(fake.held(), 0, 'What next? needs no reading aloud');
  await wait(800); // past the double tap guard
  click($('[data-action="scenario-run-again"]'));
  await wait();
  assert.equal(fake.held(), 1, 'run again');
  await open('#activities');
  assert.equal(fake.held(), 0, 'left');
});
