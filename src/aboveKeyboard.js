/*
 * Typing in a box a button has just opened (SK-CC): the box takes the focus and slides up above the
 * phone's keyboard, as one that is tapped does. Depends on nothing.
 */
const KEYBOARD_OPENS_MS = 1500; // a slow phone's keyboard has finished opening by then

/** True when a box ending at `boxBottom` is below what can be seen above the keyboard. */
export const isUnderKeyboard = (boxBottom, { offsetTop, height }) => boxBottom > offsetTop + height;

/** Slides `box` to the middle of the screen, or puts it there at once when less motion is asked for. */
function slideToMiddle(box) {
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.scrollIntoView({ block: 'center', behavior: lessMotion ? 'auto' : 'smooth' });
}

/**
 * Puts the focus in `box`. The phone brings it into view itself (never `preventScroll` here: that
 * left it under the keyboard); if the opened keyboard still covers it, it is moved once more.
 */
export function typeIn(box) {
  box.focus();
  box.scrollIntoView?.({ block: 'nearest' }); // clear of the save bar, with no keyboard too
  const visible = window.visualViewport;
  if (!visible) return;
  const check = () => {
    if (document.activeElement !== box) return;
    if (isUnderKeyboard(box.getBoundingClientRect().bottom, visible)) slideToMiddle(box);
  };
  visible.addEventListener('resize', check);
  setTimeout(() => visible.removeEventListener('resize', check), KEYBOARD_OPENS_MS);
}
