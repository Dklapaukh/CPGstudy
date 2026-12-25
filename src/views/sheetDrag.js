/*
 * The log form pulled down with a finger (SK-CJ, docs/motion.md): from its header at any time, or
 * from anywhere on it while it is at its top, so it never fights scrolling. Behind it is a picture
 * (a copy that can't be used) of the screen it was opened over. Let go far enough down, or with a
 * flick, and it goes; otherwise it springs back. Depends on nothing else in the app.
 */
const app = document.getElementById('app');
const FORM = '.skills-log-form';
const HEADER = '.log-header';
const TYPING_BOX = 'input, textarea, select';
const DRAG_CLASS = 'sheet-dragged';
// Let go below this many pixels, or faster than this (pixels a millisecond), and the form goes.
const AWAY_PX = 130;
const FLICK_SPEED = 0.5;
const SETTLE_MS = 220;
const DIM = 0.3; // how dark the screen behind is before the form has moved

let screenUnder = null; // { copy, scrollY }: the screen the form was opened over
let hasSlidAway = false; // the form is already off the screen, so changing screen needs no slide

/** Keeps a copy of the screen now showing, just before the form is drawn over it. */
export function keepScreenUnder() {
  const copy = document.createElement('div');
  copy.className = 'sheet-under';
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  copy.append(...[...app.children].map((child) => child.cloneNode(true)));
  copy.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
  screenUnder = { copy, scrollY: window.scrollY };
}

/** True once, for the change of screen after the form was slid away. */
export function takeSlidAway() {
  const was = hasSlidAway;
  hasSlidAway = false;
  return was;
}

/** Puts everything the drag moved back in place: after a spring back, or once the next screen is drawn. */
export function tidyAfterDrag() {
  if (!app.classList.contains(DRAG_CLASS)) return;
  app.classList.remove(DRAG_CLASS);
  app.style.removeProperty('transform');
  app.style.removeProperty('--sheet-top');
  document.querySelector('.sheet-under')?.remove();
}

/** Moves the form `distance` down, with the screen behind it lighter the further it goes. */
function moveTo(distance) {
  app.style.transform = `translateY(${distance}px)`;
  const left = Math.max(0, 1 - distance / window.innerHeight);
  document.querySelector('.sheet-under')?.style.setProperty('--sheet-dim', DIM * left);
}

/** The drag starts: the copy goes behind the form. A form opened by its address has none. */
function lift() {
  app.classList.add(DRAG_CLASS);
  const top = Math.max(0, -app.getBoundingClientRect().top); // the banners over the app are not in it
  app.style.setProperty('--sheet-top', `${top}px`);
  if (!screenUnder) return;
  app.before(screenUnder.copy);
  screenUnder.copy.scrollTop = screenUnder.scrollY;
}

/** Slides the form from where the finger left it to `target`, at once when less motion is asked for. */
async function settle(from, target) {
  const isStill =
    !app.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  if (!isStill) {
    const steps = [from, target].map((y) => ({ transform: `translateY(${y}px)` }));
    await app.animate(steps, { duration: SETTLE_MS, easing: 'ease-out' }).finished.catch(() => {});
  }
  moveTo(target);
}

/** True when a touch may pull the form: on its header, or anywhere on it at its top. */
function canPull({ target, touches }) {
  if (touches.length !== 1 || !app.querySelector(FORM)) return false;
  if (app.classList.contains(DRAG_CLASS)) return false; // still settling from the last pull
  if (target.closest(HEADER)) return true;
  const isTyping = document.activeElement?.matches(TYPING_BOX);
  return window.scrollY <= 0 && !isTyping;
}

/** Watches a touch on the form (`event` is its touchstart); `onAway` runs once the form has gone. */
export function startSheetDrag(event, onAway) {
  if (!canPull(event)) return;
  const [start] = event.touches;
  let distance = 0;
  let last = { y: start.clientY, time: event.timeStamp };
  let speed = 0;
  let isPulling = false;

  const stop = () => {
    app.removeEventListener('touchmove', onMove);
    app.removeEventListener('touchend', onEnd);
    app.removeEventListener('touchcancel', onCancel);
  };
  const onMove = (moveEvent) => {
    const [touch] = moveEvent.touches;
    const down = touch.clientY - start.clientY;
    if (!isPulling) {
      // The first move decides: only one mostly down is a pull, and the rest is left to scroll.
      const isDown = down > Math.abs(touch.clientX - start.clientX);
      if (!isDown || !moveEvent.cancelable || moveEvent.touches.length > 1) {
        stop();
        return;
      }
      isPulling = true;
      lift();
    }
    if (moveEvent.cancelable) moveEvent.preventDefault(); // the page itself stays still
    const time = moveEvent.timeStamp - last.time;
    if (time > 0) speed = (touch.clientY - last.y) / time;
    last = { y: touch.clientY, time: moveEvent.timeStamp };
    distance = Math.max(0, down);
    moveTo(distance);
  };
  const springBack = async () => {
    await settle(distance, 0);
    tidyAfterDrag();
  };
  const onEnd = async () => {
    stop();
    if (!isPulling) return;
    const isFlick = Math.abs(speed) > FLICK_SPEED;
    if (isFlick ? speed < 0 : distance < AWAY_PX) {
      await springBack();
      return;
    }
    await settle(distance, window.innerHeight);
    hasSlidAway = true;
    onAway();
  };
  const onCancel = () => {
    stop();
    if (isPulling) springBack();
  };
  app.addEventListener('touchmove', onMove, { passive: false });
  app.addEventListener('touchend', onEnd);
  app.addEventListener('touchcancel', onCancel);
}
