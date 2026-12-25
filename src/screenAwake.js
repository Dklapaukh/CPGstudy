/*
 * Keeps the phone's screen on while a verbal scenario, or its Finish form, is open, until 30 minutes
 * without a touch (SC-Z): the mentor reads from it for minutes at a time without touching it.
 * It works out from the page alone, as keepFocus.js does, so the screens need not know of it. The
 * browser's Screen Wake Lock does the work, and drops it by itself whenever the app is hidden.
 * Depends on nothing.
 */
export const AWAKE_AFTER_TOUCH_MS = 30 * 60 * 1000;

// A scenario being run has its Finish button or the Finish form (views/scenarioView.js). The list,
// Write your own and a saved run's What next? card have neither.
const RUNNING_SCENARIO = '[data-action="scenario-finish"], .scenario-debrief';
// A finger that scrolls starts with pointerdown; wheel is a mouse, input is typing by voice or swipe.
const TOUCHES = ['pointerdown', 'keydown', 'wheel', 'input'];

/** True when the screen should be kept on at `now` (times in milliseconds). */
export const shouldStayAwake = ({ isOpen, isVisible, lastTouch, now }) =>
  isOpen && isVisible && now - lastTouch < AWAKE_AFTER_TOUCH_MS;

/** Starts watching `screen` (the app's own element), which every screen is drawn into. */
export function keepScreenAwake(screen) {
  if (!navigator.wakeLock) return; // an older phone or browser: the screen goes off as usual
  let isOpen = false;
  let lastTouch = 0;
  let lock = null;
  let isAsking = false;
  let timer = 0;

  const isWanted = () =>
    shouldStayAwake({ isOpen, isVisible: !document.hidden, lastTouch, now: Date.now() });
  const isHeld = () => Boolean(lock) && !lock.released;

  /** Lets the screen go off as usual again. */
  const letGo = () => {
    clearTimeout(timer);
    const held = isHeld() ? lock : null;
    lock = null;
    held?.release().catch(() => {}); // it had gone already, which is what is wanted
  };

  /** Asks the browser to keep the screen on. */
  const ask = async () => {
    isAsking = true;
    try {
      lock = await navigator.wakeLock.request('screen');
    } catch {
      // Refused, as on a low battery. Safe: the screen goes off as usual, and the next touch asks again.
    }
    isAsking = false;
    if (isHeld()) update(); // the scenario may have been left while the browser was answering
  };

  /** Takes or lets go of the lock, whichever is right now, and looks again when time runs out. */
  function update() {
    if (!isWanted()) letGo();
    else if (isHeld()) {
      clearTimeout(timer);
      timer = setTimeout(update, lastTouch + AWAKE_AFTER_TOUCH_MS - Date.now());
    } else if (!isAsking) ask();
  }

  const noteTouch = () => {
    lastTouch = Date.now();
    update();
  };
  const noteScreen = () => {
    const wasOpen = isOpen;
    isOpen = Boolean(screen.querySelector(RUNNING_SCENARIO));
    if (isOpen && !wasOpen) lastTouch = Date.now(); // opening it counts as a touch
    if (isOpen !== wasOpen) update();
  };

  // On the window and first, so a second tap that doubleTap.js stops still counts.
  TOUCHES.forEach((type) =>
    window.addEventListener(type, noteTouch, { capture: true, passive: true }),
  );
  document.addEventListener('visibilitychange', update);
  new MutationObserver(noteScreen).observe(screen, { childList: true });
  noteScreen();
}
