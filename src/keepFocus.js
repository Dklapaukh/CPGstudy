/*
 * For keyboards and screen readers (F18). Every change draws its screen afresh, which removes the
 * button just used: the browser then forgets where the person was, and says nothing about what
 * changed. After each redraw this puts the focus back on the same control, or, when that has gone,
 * on what came in its place, and reads out any result or message that is new.
 * It works out from the page alone, so the screens need not know of it. A box being typed in is left
 * to its own screen, as focusing it could open the phone's keyboard. Depends on nothing.
 */

// Where to go when the control used has gone, the first of these on the screen: what End asks, how an
// answer went, the new question, the result, else the screen's title.
const LANDING_PLACES = [
  '.end-question__text',
  '.round-bar__verdict',
  '.quiz-finish__heading',
  '.quiz-finished',
  '.quiz-card',
  '.quiz-prompt',
  '.sort-piece--current',
  '.sort-placed',
  'h1',
];
const MESSAGES = '[role="status"], [role="alert"]';
const TYPED_IN = 'textarea, input:not([type="checkbox"], [type="radio"], [type="button"])';
const READ_AFTER_MS = 100; // a screen reader misses text put in at the moment the focus moves

/** What tells a control from the others: its id, or its action with all it is about, or address. */
export function signatureOf(control) {
  if (control.id) return `#${control.id}`;
  const data = Object.entries(control.dataset)
    .map(([name, value]) => `${name}=${value}`)
    .sort()
    .join('&');
  const address = control.getAttribute('href') || '';
  return data || address ? `${control.tagName}?${data}?${address}` : '';
}

/** The control in `screen` with this signature that can take the focus, or undefined. */
function sameControl(screen, signature) {
  if (!signature) return undefined;
  if (signature.startsWith('#')) {
    const found = document.getElementById(signature.slice(1));
    return found && screen.contains(found) && !found.disabled ? found : undefined;
  }
  return [...screen.querySelectorAll('button, a[href], [tabindex], input, select')].find(
    (control) => !control.disabled && signatureOf(control) === signature,
  );
}

/** The first of LANDING_PLACES on the screen, or undefined. */
const landingPlace = (screen) =>
  LANDING_PLACES.map((selector) => screen.querySelector(selector)).find(Boolean);

/** Moves the focus to `target`, showing its outline only to someone using the keyboard. */
function moveFocus(target, isByKeyboard) {
  if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) target.tabIndex = -1;
  target.focus({ preventScroll: true, focusVisible: isByKeyboard });
}

/** The messages on the screen now, in words, in order. */
const messagesOn = (screen) =>
  [...screen.querySelectorAll(MESSAGES)]
    .filter((message) => !message.closest('[hidden]'))
    .map((message) => message.textContent.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

/**
 * Keeps the focus and reads out messages in `screen` (the app's own element). `announcer` is an
 * empty role="status" element that is never redrawn: a message drawn along with its screen is
 * not read out by itself, so its words are put there.
 */
export function keepFocus(screen, announcer) {
  let last = null; // the control that has the focus: { control, signature, isByKeyboard }
  let shown = [];
  let timer = 0;

  screen.addEventListener('focusin', ({ target }) => {
    const isByKeyboard = target.matches(':focus-visible');
    last = { control: target, signature: signatureOf(target), isByKeyboard };
  });
  // Leaving on purpose (a tap elsewhere) is not a control that went with its screen.
  screen.addEventListener('focusout', ({ target }) => {
    if (target.isConnected && last?.control === target) {
      queueMicrotask(() => {
        if (target.isConnected && last?.control === target) last = null;
      });
    }
  });

  /** Puts the focus back after a redraw; returns where, or null when there was nothing to do. */
  const restore = () => {
    if (!last || last.control.isConnected) return null;
    const { control, signature, isByKeyboard } = last;
    last = null;
    const focused = document.activeElement;
    if (focused && focused !== document.body) return null; // its screen saw to it
    const isTypedIn = control.matches(TYPED_IN);
    const target = (!isTypedIn && sameControl(screen, signature)) || landingPlace(screen);
    if (target) moveFocus(target, isByKeyboard);
    return target || null;
  };

  /** Puts the messages not shown before in the announcer. */
  const readOut = () => {
    const now = messagesOn(screen);
    const fresh = now.filter((message) => !shown.includes(message));
    shown = now;
    if (!fresh.length) return;
    clearTimeout(timer);
    announcer.textContent = '';
    timer = setTimeout(() => (announcer.textContent = fresh.join('. ')), READ_AFTER_MS);
  };

  new MutationObserver((changes) => {
    // A message changed in place is read out by the browser itself.
    const isRedraw = changes.some(({ target }) => target === screen || !target.closest(MESSAGES));
    const landed = restore();
    // The focus is on the message itself, which is read out for that.
    if (isRedraw && !landed?.matches(MESSAGES)) readOut();
    else shown = messagesOn(screen);
  }).observe(screen, { childList: true, subtree: true });
}
