/*
 * Keeps what is being typed clear of the phone's keyboard (SK-CC, MO-L). One listener for the whole
 * page moves a writing box that the opened keyboard covers, once, however the box was reached:
 * tapped, or opened by a button (`typeIn`). `liftAboveKeyboard` does it for a panel fixed to the
 * foot of the screen, which cannot be scrolled. On iPhones and Android the keyboard shrinks only
 * window.visualViewport; without that (old browsers) nothing here moves. Depends on nothing.
 */
const KEYBOARD_OPENS_MS = 1500; // a slow phone's keyboard has finished opening by then
const SETTLE_MS = 100; // the keyboard may grow in steps: only its last size counts
const MIN_KEYBOARD_HEIGHT = 120; // less than this is the browser's own bars, folding away
const FIRST_LINE = 48; // the top of a tall box, down to the end of its first line

const WRITING_BOXES = 'textarea, input:not([type]), input[type="text"], input[type="url"]';
// Searches, dates, emails and passwords have their own input types; these look like writing boxes.
const LEFT_OUT = [
  '[autocapitalize="characters"]', // codes, and the word that deletes an account
  '[autocomplete="one-time-code"]',
  '[autocomplete$="-name"]', // the account's own first and last names
  '[readonly]',
  ':disabled',
  '.comment-panel *', // the panel lifts itself
].join(', ');
// Bars that stay at the foot of the screen, over the boxes behind them.
const FOOT_BARS = '.skills-save-bar, .tab-bar, .round-bar';

let stopWatching = () => {}; // one box is watched at a time

/** True for a box to write in; false for searches, sign-in boxes, codes, dates and ticks. */
export const isWritingBox = (element) =>
  element.matches(WRITING_BOXES) && !element.matches(LEFT_OUT);

/** True when a box ending at `boxBottom` is below what can be seen above the keyboard. */
export const isUnderKeyboard = (boxBottom, { offsetTop, height }) => boxBottom > offsetTop + height;

/** True when the seen part of a page `fullHeight` tall is short enough for a keyboard to be open. */
export const isKeyboardOpen = (fullHeight, { height, scale = 1 }) =>
  fullHeight - height * scale > MIN_KEYBOARD_HEIGHT;

/**
 * Where a box at { top, bottom } should go: 'center', 'start', or null to leave it. A box taller than
 * the space is moved only when its first line is covered: the phone itself keeps the line being
 * typed in sight, and moving the box could hide it.
 */
export function placeFor({ top, bottom }, visible) {
  const isTall = bottom - top > visible.height;
  if (!isUnderKeyboard(isTall ? top + FIRST_LINE : bottom, visible)) return null;
  return isTall ? 'start' : 'center';
}

/** What can be seen of the page above the keyboard and any bar at the foot of the screen. */
function clearSpace({ offsetTop, height }) {
  const barTops = [...document.querySelectorAll(FOOT_BARS)]
    .map((bar) => bar.getBoundingClientRect())
    .filter((bar) => bar.height > 0 && bar.top > offsetTop)
    .map((bar) => bar.top);
  return { offsetTop, height: Math.min(offsetTop + height, ...barTops) - offsetTop };
}

/** Moves `box` clear of the keyboard if it is covered, at once when less motion is asked for. */
function moveClear(box, visible) {
  const block = placeFor(box.getBoundingClientRect(), clearSpace(visible));
  if (!block) return;
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.scrollIntoView({ block, behavior: lessMotion ? 'auto' : 'smooth' });
}

/**
 * Looks at `box`, which has just taken the focus, once the keyboard is open (it may be already),
 * and then leaves it alone, so nothing moves while the person types or scrolls.
 */
function watch(box) {
  stopWatching();
  const visible = window.visualViewport;
  if (!visible) return;
  // Some browsers shrink the whole page, so its height before the keyboard is kept.
  const fullHeight = Math.max(document.documentElement.clientHeight, visible.height);
  let settling = 0;
  const check = () => {
    if (!isKeyboardOpen(fullHeight, visible)) return;
    stopWatching();
    if (document.activeElement === box) moveClear(box, visible);
  };
  const checkSoon = () => {
    clearTimeout(settling);
    settling = setTimeout(check, SETTLE_MS);
  };
  const givingUp = setTimeout(() => stopWatching(), KEYBOARD_OPENS_MS);
  stopWatching = () => {
    clearTimeout(settling);
    clearTimeout(givingUp);
    visible.removeEventListener('resize', checkSoon);
    stopWatching = () => {};
  };
  visible.addEventListener('resize', checkSoon);
  checkSoon(); // going from box to box, the keyboard is open and its size does not change
}

/** Starts the page's one listener for writing boxes that are tapped or otherwise reached. */
export function keepBoxesAboveKeyboard() {
  document.addEventListener('focusin', ({ target }) => {
    if (isWritingBox(target)) watch(target);
    else stopWatching();
  });
  // Android's Back closes the keyboard but leaves the box in use: tapping it again opens it.
  document.addEventListener('click', ({ target }) => {
    const visible = window.visualViewport;
    if (!visible || target !== document.activeElement || !isWritingBox(target)) return;
    if (!isKeyboardOpen(document.documentElement.clientHeight, visible)) watch(target);
  });
}

/**
 * Puts the focus in `box`, which a button has just opened. The phone brings it into view itself
 * (never `preventScroll` here: that left it under the keyboard); if the opened keyboard still
 * covers it, it is moved once more.
 */
export function typeIn(box) {
  box.focus();
  box.scrollIntoView?.({ block: 'nearest' }); // clear of the save bar, with no keyboard too
  watch(box); // takes over from the page's listener, so only one of them moves it
}

/** How much of a fixed panel at { top, bottom } is out of sight at each end while typing. */
export const hiddenEdges = ({ top, bottom }, { offsetTop, height }) => ({
  above: Math.max(0, offsetTop - top),
  below: Math.max(0, bottom - offsetTop - height),
});

/**
 * Keeps `panel`, fixed over the whole screen, told how much of it is out of sight while the
 * keyboard is open: the custom properties --hidden-above and --hidden-below, for its styles to use.
 * `onChange` is called after each change. Returns a function that stops and puts the panel back.
 */
export function liftAboveKeyboard(panel, onChange = () => {}) {
  const visible = window.visualViewport;
  if (!visible) return () => {};
  let shown = '0 0';
  const lift = () => {
    const isOpen = isKeyboardOpen(document.documentElement.clientHeight, visible);
    const edges = isOpen
      ? hiddenEdges(panel.getBoundingClientRect(), visible)
      : { above: 0, below: 0 };
    const next = `${edges.above} ${edges.below}`;
    if (next === shown) return;
    shown = next;
    panel.style.setProperty('--hidden-above', `${edges.above}px`);
    panel.style.setProperty('--hidden-below', `${edges.below}px`);
    onChange();
  };
  visible.addEventListener('resize', lift);
  visible.addEventListener('scroll', lift);
  lift();
  return () => {
    visible.removeEventListener('resize', lift);
    visible.removeEventListener('scroll', lift);
    panel.style.removeProperty('--hidden-above');
    panel.style.removeProperty('--hidden-below');
  };
}
