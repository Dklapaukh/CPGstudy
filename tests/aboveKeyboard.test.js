/* Writing boxes and the comment panel kept above the phone's keyboard (SK-CC, MO-L). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import {
  hiddenEdges,
  isKeyboardOpen,
  isUnderKeyboard,
  isWritingBox,
  keepBoxesAboveKeyboard,
  placeFor,
  typeIn,
} from '../src/aboveKeyboard.js';

const PHONE_HEIGHT = 844;
const WITH_KEYBOARD = { offsetTop: 0, height: 508 };

/* ---------- Which boxes count ---------- */

const writing = true;
const leftOut = false;

// Every box in the study app's code, by its file and its id, name or data. A new box fails the test
// below until it is added here with the right answer.
const EVERY_BOX = {
  'index.html comment-panel-input': leftOut, // the panel lifts itself
  'src/mentorEvents.js mentor-code': leftOut,
  'src/passwordField.js ${id}': leftOut,
  'src/views/accountGroupView.js delete-account-word': leftOut,
  'src/views/customScenarioView.js ${id}': leftOut, // a tick
  'src/views/daysOffView.js ${id}': leftOut,
  'src/views/daysOffView.js shift-colleague': leftOut,
  'src/views/detailView.js notes-input': writing,
  'src/views/emailCheckView.js email-code': leftOut,
  'src/views/guidelinePickerView.js ${name}-search': leftOut,
  'src/views/listView.js search-input': leftOut,
  'src/views/loginView.js sign-in-email': leftOut,
  'src/views/practiceTableView.js skills-practice-search': leftOut,
  'src/views/runOffersView.js run-person-search': leftOut,
  'src/views/scenarioDraftForm.js input ${attrs}': writing,
  'src/views/scenarioDraftForm.js textarea ${attrs}': writing,
  'src/views/scenarioDraftForm.js ${id}': writing, // a vital sign
  'src/views/scenarioView.js rating-${index}': leftOut,
  'src/views/scenarioView.js struggled': leftOut,
  'src/views/scenarioView.js scenario-debrief-${key}': writing,
  'src/views/nameFields.js ${prefix}-first-name': leftOut,
  'src/views/nameFields.js ${prefix}-last-name': leftOut,
  'src/views/signupView.js signup-email': leftOut,
  'src/views/skillsPickerView.js skills-skill-search': leftOut,
  'src/views/skillsPickerView.js skills-medicine-search': leftOut,
  'src/views/skillsQuotesView.js quote': writing,
  'src/views/skillsEntriesView.js skills-entries-search': leftOut,
  'src/views/skillsView.js input ${field}': writing,
  'src/views/skillsView.js skills-date': leftOut,
  'src/views/skillsPeopleView.js skills-person-search': leftOut,
  'src/views/skillsView.js textarea ${field}': writing,
  'src/views/skillsView.js debrief-note': writing,
  'src/mentoring/forms.js type': leftOut,
  'src/mentoring/forms.js step-${index}': writing,
  'src/mentoring/forms.js sub-${index}': leftOut,
  'src/mentoring/markup.js textarea ${name}': writing,
  'src/mentoring/markup.js text ${name}': writing,
  'src/mentoring/markup.js url ${name}': writing,
  'src/mentoring/markup.js date ${name}': leftOut,
  'src/mentoring/view.js mentor-code': leftOut,
};
const FILES = [
  'index.html',
  'src/mentorEvents.js',
  'src/passwordField.js',
  ...['src/views', 'src/mentoring'].flatMap((folder) =>
    readdirSync(folder).map((file) => `${folder}/${file}`),
  ),
];
const BOX_TAG = /<(?:input|textarea)\b(?:\$\{[^}]*\}|[^>`])*/g;
const TYPES_OF_TEXT_BOX = ['text', 'url', 'date']; // what mentoring's textBox() is called with

/** The boxes written in `file`, each { name, tag }, one for each type a shared box can have. */
function boxesIn(file) {
  const tags = readFileSync(file, 'utf8').match(BOX_TAG) || [];
  return tags.flatMap((tag) => {
    if (!tag.includes('type="${type}"')) return [{ tag, kind: '' }];
    return TYPES_OF_TEXT_BOX.map((type) => ({ tag: tag.replace('${type}', type), kind: type }));
  });
}

test('every box in the app is a writing box or left out, as listed', () => {
  const page = new JSDOM('<main></main><div class="comment-panel"></div>').window.document;
  const found = {};
  FILES.forEach((file) =>
    boxesIn(file).forEach(({ tag, kind }) => {
      const isPanel = tag.includes('comment-panel');
      const parent = page.querySelector(isPanel ? '.comment-panel' : 'main');
      parent.innerHTML = `${tag}>`;
      const box = parent.firstElementChild;
      const own = box.id || box.name || box.dataset.skillsText || '${attrs}';
      const needsKind = kind || (/^\$\{(attrs|field|name)\}$/.test(own) && box.localName);
      found[`${file} ${needsKind ? `${needsKind} ` : ''}${own}`] = isWritingBox(box);
    }),
  );
  assert.deepEqual(found, EVERY_BOX);
});

test('a box that cannot be typed in is left out', () => {
  const page = new JSDOM('<textarea disabled></textarea><input readonly><button>Go</button>');
  [...page.window.document.body.children].forEach((element) =>
    assert.equal(isWritingBox(element), false, element.outerHTML),
  );
});

/* ---------- Where they go ---------- */

test('a box is under the keyboard when it ends below what can be seen', () => {
  assert.equal(isUnderKeyboard(840, WITH_KEYBOARD), true);
  assert.equal(isUnderKeyboard(508, WITH_KEYBOARD), false);
  assert.equal(isUnderKeyboard(700, { offsetTop: 300, height: 508 }), false, 'already moved up');
});

test('the keyboard is told from the browser’s own bars, and from zooming in', () => {
  assert.equal(isKeyboardOpen(PHONE_HEIGHT, { height: 508 }), true);
  assert.equal(isKeyboardOpen(PHONE_HEIGHT, { height: 760 }), false);
  assert.equal(isKeyboardOpen(PHONE_HEIGHT, { height: 422, scale: 2 }), false);
});

test('a box taller than the space is moved only when its first line is covered', () => {
  assert.equal(placeFor({ top: 700, bottom: 800 }, WITH_KEYBOARD), 'center');
  assert.equal(placeFor({ top: 100, bottom: 200 }, WITH_KEYBOARD), null);
  assert.equal(
    placeFor({ top: 100, bottom: 800 }, WITH_KEYBOARD),
    null,
    'the phone follows typing',
  );
  assert.equal(placeFor({ top: -300, bottom: 800 }, WITH_KEYBOARD), null);
  assert.equal(placeFor({ top: 490, bottom: 1200 }, WITH_KEYBOARD), 'start');
});

test('what the keyboard hides of a fixed panel, at each end', () => {
  const panel = { top: 0, bottom: PHONE_HEIGHT };
  assert.deepEqual(hiddenEdges(panel, WITH_KEYBOARD), { above: 0, below: 336 });
  assert.deepEqual(hiddenEdges(panel, { offsetTop: 100, height: 508 }), { above: 100, below: 236 });
  const shrunk = { top: 0, bottom: 508 }; // an older Android shrinks the whole page
  assert.deepEqual(hiddenEdges(shrunk, WITH_KEYBOARD), { above: 0, below: 0 });
});

/* ---------- The listener ---------- */

/**
 * A page of boxes, each ending at its own `bottoms`, on a phone whose keyboard is closed. Returns
 * the page, `setSeen(height)` for the keyboard opening or closing, `wait(ms)` and the moves made.
 */
function startPhone(t, bottoms, { isLessMotion = false, hasViewport = true, barTop } = {}) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const bar = barTop ? '<div class="skills-save-bar"></div>' : '';
  const boxes = Object.keys(bottoms).map((id) => `<textarea id="${id}"></textarea>`);
  const { window } = new JSDOM(`${boxes.join('')}<input type="search" id="search">${bar}`);
  const { document } = window;
  const moves = [];
  document.querySelectorAll('textarea, input').forEach((box) => {
    const bottom = bottoms[box.id] ?? PHONE_HEIGHT;
    box.getBoundingClientRect = () => ({ top: bottom - 80, bottom });
    box.scrollIntoView = (options) => moves.push({ id: box.id, ...options });
  });
  if (barTop) {
    const rect = { top: barTop, bottom: barTop + 70, height: 70 };
    document.querySelector('.skills-save-bar').getBoundingClientRect = () => rect;
  }
  const seen = new window.EventTarget();
  Object.assign(seen, { offsetTop: 0, height: PHONE_HEIGHT, scale: 1 });
  if (hasViewport) window.visualViewport = seen;
  window.matchMedia = () => ({ matches: isLessMotion });
  Object.defineProperty(document.documentElement, 'clientHeight', { value: PHONE_HEIGHT });
  Object.assign(globalThis, { window, document });
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
  });
  const setSeen = (height) => {
    seen.height = height;
    seen.dispatchEvent(new window.Event('resize'));
  };
  keepBoxesAboveKeyboard();
  return { document, moves, setSeen, wait: (ms) => t.mock.timers.tick(ms) };
}
const byId = (phone, id) => phone.document.getElementById(id);

test('a tapped box the keyboard covers slides to the middle, once', (t) => {
  const phone = startPhone(t, { note: 840 });
  byId(phone, 'note').focus();
  phone.setSeen(700); // part way
  phone.setSeen(508);
  phone.wait(200);
  assert.deepEqual(phone.moves, [{ id: 'note', block: 'center', behavior: 'smooth' }]);
  phone.setSeen(480); // the keyboard's row of suggestions, while typing
  phone.wait(3000);
  assert.equal(phone.moves.length, 1);
});

test('with less motion it is put there at once', (t) => {
  const phone = startPhone(t, { note: 840 }, { isLessMotion: true });
  byId(phone, 'note').focus();
  phone.setSeen(508);
  phone.wait(200);
  assert.equal(phone.moves[0].behavior, 'auto');
});

test('from box to box with the keyboard open, the next is moved if it is covered', (t) => {
  const phone = startPhone(t, { first: 300, second: 600, third: 400 });
  byId(phone, 'first').focus();
  phone.setSeen(508);
  phone.wait(200);
  assert.deepEqual(phone.moves, [], 'in sight already');
  byId(phone, 'second').focus();
  phone.wait(200);
  byId(phone, 'third').focus();
  phone.wait(200);
  assert.deepEqual(
    phone.moves.map(({ id }) => id),
    ['second'],
  );
});

test('a box in use, tapped again after its keyboard was put away, is moved too', (t) => {
  const phone = startPhone(t, { note: 840 });
  const tap = () =>
    byId(phone, 'note').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  byId(phone, 'note').focus();
  phone.wait(3000);
  tap();
  phone.setSeen(508);
  phone.wait(200);
  assert.equal(phone.moves.length, 1);
  tap(); // moves the cursor, with the keyboard open
  phone.wait(200);
  assert.equal(phone.moves.length, 1);
});

test('nothing moves on a computer, in a search, or in a box no longer in use', (t) => {
  const phone = startPhone(t, { note: 840 });
  byId(phone, 'note').focus();
  phone.wait(3000);
  phone.setSeen(508); // long after: the window was made smaller
  phone.wait(200);
  byId(phone, 'search').focus();
  phone.wait(200);
  byId(phone, 'note').focus();
  byId(phone, 'note').blur();
  phone.wait(200);
  assert.deepEqual(phone.moves, []);
});

test('a box behind the log form’s save bar counts as covered', (t) => {
  const phone = startPhone(t, { note: 480 }, { barTop: 438 });
  byId(phone, 'note').focus();
  phone.setSeen(508);
  phone.wait(200);
  assert.equal(phone.moves.length, 1);
});

test('a box a button opens is moved once, not by the listener as well', (t) => {
  const phone = startPhone(t, { note: 840 });
  typeIn(byId(phone, 'note'));
  phone.setSeen(508);
  phone.wait(3000);
  assert.deepEqual(phone.moves, [
    { id: 'note', block: 'nearest' }, // into view, before the keyboard
    { id: 'note', block: 'center', behavior: 'smooth' },
  ]);
});

test('a browser that cannot say what is seen is left alone', (t) => {
  const phone = startPhone(t, { note: 840 }, { hasViewport: false });
  byId(phone, 'note').focus();
  byId(phone, 'note').click();
  phone.wait(3000);
  assert.deepEqual(phone.moves, []);
});
