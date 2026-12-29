/*
 * The walkthrough (feature 60, docs/walkthrough.md): when it opens by itself, its cards, and the
 * whole app in a simulated browser (jsdom): moving, the phone's Back, Skip and its last button.
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { tourCards, isTourDue, TOUR_PICTURE_FOLDER } from '../src/tourCards.js';
import { TOUR_SEEN_KEY, INSTALL_RECORD_KEY } from '../src/constants.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const COUNT = tourCards({ guidelineCount: 180, isAppOffered: true }).length;
let $;
let click;
let dom;
let noteInstall;

const title = () => $('.tour h1')?.textContent;
const press = async (name) => {
  click($(`.tour [data-tour="${name}"]`));
  await sleep(40);
};
const phoneBack = async () => {
  dom.window.history.back();
  await sleep(40);
};
const takeTheTour = async () => {
  click($('[data-action="take-tour"]'));
  await sleep(20);
};

before(() => {
  ({ $, click, dom } = startFakeBrowser({
    url: 'https://example.test/',
    answer: fakeAccountDatabase([]).answer,
    isTourSeen: false,
    installRecord: {},
  }));
});
beforeEach(async () => {
  if ($('.tour')) await press('skip');
});

/* ---------- Pure ---------- */

const FIRST_VISIT = {
  isDemo: true,
  address: '',
  isSeen: false,
  isInstalled: false,
  hasSignedIn: false,
  saidNotNow: false,
};

test('it is due once, on the demo’s own first screen in a browser', () => {
  assert.equal(isTourDue(FIRST_VISIT), true);
  const others = [
    { isDemo: false },
    { address: '#cpg-1-14' },
    { isSeen: true },
    { isInstalled: true },
    { hasSignedIn: true },
    { saidNotNow: true },
  ];
  others.forEach((change) =>
    assert.equal(isTourDue({ ...FIRST_VISIT, ...change }), false, JSON.stringify(change)),
  );
});

test('every card before the last has its picture, in light and dark, and says what it shows', () => {
  const cards = tourCards({ guidelineCount: 180, isAppOffered: true });
  assert.ok(cards.length <= 10, 'the owner’s limit');
  cards.slice(0, -1).forEach(({ name, alt }) => {
    assert.ok(alt, name);
    ['light', 'dark'].forEach((theme) =>
      assert.ok(existsSync(`${TOUR_PICTURE_FOLDER}/${name}-${theme}.webp`), `${name} ${theme}`),
    );
  });
});

test('its words keep to Get the app’s: never Download, and nothing on shift reminders', () => {
  [true, false].forEach((isAppOffered) => {
    const words = JSON.stringify(tourCards({ guidelineCount: 180, isAppOffered }));
    assert.doesNotMatch(words, /download|reminder/i);
  });
});

/* ---------- In the app ---------- */

test('a first visit opens it over the demo, and it is remembered at once', async () => {
  await import('../src/main.js');
  ({ noteInstall } = await import('../src/installState.js'));
  await sleep(50);
  assert.equal(title(), 'Every guideline, quick to find');
  assert.match($('.tour').textContent, /All 180 pages/);
  assert.equal(localStorage.getItem(TOUR_SEEN_KEY), '1');
  assert.equal(document.activeElement, $('.tour h1'), 'its title is read out');
  assert.equal($('.tour [data-tour="back"]'), null, 'no Back on the first card');
  assert.ok($('.demo-banner'), 'the demo is under it');
});

test('Skip closes it and leaves the Get the app banner; it answers nothing', async () => {
  await takeTheTour();
  await press('next');
  await press('skip');
  assert.equal($('.tour'), null);
  assert.ok($('[data-action="get-the-app"]'));
  assert.equal(JSON.parse(localStorage.getItem(INSTALL_RECORD_KEY)).notNow, undefined);
  assert.equal(document.activeElement, $('[data-action="take-tour"]'), 'the focus is back');
  assert.equal(dom.window.history.state.layer, undefined, 'its history steps are gone');
});

test('Next and Back turn the cards; the phone’s Back goes back a card, then closes it', async () => {
  await takeTheTour();
  const first = title();
  await press('next');
  const second = title();
  await press('next');
  await press('back');
  assert.equal(title(), second);
  await press('next');
  await phoneBack();
  assert.equal(title(), second);
  await phoneBack();
  assert.equal(title(), first);
  await phoneBack();
  assert.equal($('.tour'), null);
  assert.ok($('.demo-banner'), 'still on the demo');
});

test('Escape closes it', async () => {
  await takeTheTour();
  const escape = new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
  $('.tour h1').dispatchEvent(escape);
  await sleep(40);
  assert.equal($('.tour'), null);
});

test('another screen opened under it puts it away', async () => {
  await takeTheTour();
  dom.window.location.hash = '#activities';
  await sleep(40);
  assert.equal($('.tour'), null);
  assert.ok($('.activity-row'));
  await phoneBack();
  await sleep(100); // past the step it left behind
  assert.equal(dom.window.history.state.place, 0, 'Back returns to the demo’s first screen');
});

test('the last card leads into Get the app; Back returns to the demo', async () => {
  await takeTheTour();
  for (let card = 1; card < COUNT; card += 1) await press('next');
  assert.equal(title(), 'Only you can see your scores');
  assert.equal($('.tour [data-tour="next"]'), null);
  assert.equal($('.tour [data-tour="go"]').textContent, 'Get the app');
  await press('go');
  await sleep(200); // its nine history steps go first
  assert.equal($('.tour'), null);
  assert.ok($('#signup-form, form'), 'on a computer the account comes first');
  await phoneBack();
  assert.ok($('.demo-banner'));
});

test('after “Not now” its last card says Make an account', async () => {
  noteInstall({ notNow: true });
  await takeTheTour();
  for (let card = 1; card < COUNT; card += 1) await press('next');
  assert.equal($('.tour [data-tour="go"]').textContent, 'Make an account');
  assert.doesNotMatch($('.tour').textContent, /Get the app/);
});
