// The focus and what is read out after a redraw (plan 8.7, F18), and the dark theme's lines and marks.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startFakeBrowser } from './fakeSupabaseBrowser.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let dom;
let doc;
let $;
let screen;
let announcer;

before(async () => {
  ({ dom, $ } = startFakeBrowser({ url: 'https://example.test/', answer: () => undefined }));
  doc = dom.window.document;
  const { keepFocus } = await import('../src/keepFocus.js');
  screen = $('#app');
  announcer = $('#announcer');
  keepFocus(screen, announcer);
});

/** Draws the screen afresh and waits for the focus to settle. */
async function draw(html) {
  screen.innerHTML = html;
  await sleep(5);
}

test('the same control has the focus again after a redraw', async () => {
  const list = `<h1>List</h1><button data-action="up" data-card="1">Up</button>
    <button data-action="up" data-card="2">Up</button><a href="#a">A</a>`;
  await draw(list);
  $('[data-card="2"]').focus();
  await draw(list);
  assert.equal(doc.activeElement, $('[data-card="2"]'), 'by what it is about, not only its action');
  $('a').focus();
  await draw(list);
  assert.equal(doc.activeElement, $('a'));
});

test('when the control has gone, the focus goes to the result, or the title', async () => {
  await draw('<h1>Quiz</h1><button data-action="check">Check</button>');
  $('button').focus();
  await draw('<h1>Quiz</h1><p class="round-bar__verdict" role="status">Right</p>');
  assert.equal(doc.activeElement, $('.round-bar__verdict'));
  await draw('<h1>Activities</h1>');
  assert.equal(doc.activeElement, $('h1'));
});

test('the focus is never taken: not without a control in use, nor from where a screen put it', async () => {
  await draw('<h1>One</h1><button id="go">Go</button>');
  $('#go').focus();
  $('#go').blur();
  await sleep(5);
  await draw('<h1>Two</h1>');
  assert.equal(doc.activeElement, doc.body);
  await draw('<h1>One</h1><button id="go">Go</button>');
  $('#go').focus();
  screen.innerHTML = '<h1>Two</h1><input id="box">';
  $('#box').focus();
  await sleep(5);
  assert.equal(doc.activeElement, $('#box'));
});

test('a box being typed in is not opened again: the title has the focus', async () => {
  await draw('<h1>Search</h1><input id="box">');
  $('#box').focus();
  await draw('<h1>Search</h1><input id="box">');
  assert.equal(doc.activeElement, $('h1'));
});

test('a new result or message is read out once', async () => {
  await draw('<h1>Quiz</h1><p role="status">Not quite.</p>');
  await sleep(120);
  assert.equal(announcer.textContent, 'Not quite.');
  announcer.textContent = '';
  await draw('<h1>Quiz</h1><p role="status">Not quite.</p><p>More</p>');
  await sleep(120);
  assert.equal(announcer.textContent, '', 'not again when nothing is new');
});

/* ---------- Colours ---------- */

/** A colour's brightness as WCAG counts it. */
function luminance(hex) {
  const [red, green, blue] = [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** The contrast between two colours, 1 to 21. */
function contrast(one, other) {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

test('lines, bars and marks are at least 3:1 on the card, in the light and the dark', () => {
  const css = readFileSync('styles/app.css', 'utf8');
  const block = (selector) => css.slice(css.indexOf(`${selector} {`)).split('\n}')[0];
  const light = block(':root');
  const dark = block(":root[data-theme='dark']");
  const valueOf = (theme, name) =>
    (theme.match(new RegExp(`${name}: (#[0-9a-f]{3,6});`)) ||
      light.match(new RegExp(`${name}: (#[0-9a-f]{3,6});`)))[1];
  const names = [
    '--colour-wrong',
    '--colour-ring-complete',
    '--colour-ring-review',
    '--family-medicines-text',
    '--family-guidelines-text',
    '--family-scenarios-text',
  ];
  for (const [theme, surface] of [
    [light, '#ffffff'],
    [dark, valueOf(dark, '--colour-surface')],
  ]) {
    for (const name of names) {
      const ratio = contrast(valueOf(theme, name), surface);
      assert.ok(ratio >= 3, `${name} on ${surface} is ${ratio.toFixed(2)}:1`);
    }
  }
  assert.ok(contrast(valueOf(dark, '--colour-green-line'), valueOf(dark, '--colour-surface')) >= 3);
  assert.ok(contrast(valueOf(dark, '--colour-right'), valueOf(dark, '--colour-surface')) >= 3);
});
