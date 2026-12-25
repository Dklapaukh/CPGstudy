/*
 * The push pad (DD-J): the land (pushDrawings.js), pushed up by a finger or mouse from anywhere on it
 * and let go past a line to say how sure you are. A tap on it does nothing. The keyboard and a screen
 * reader have a button for each line, which show only while one has the keyboard's focus.
 * As with the syringe, only the drawing is changed while it moves; the answer itself goes to
 * `onAnswer`, which changes the state and redraws the screen.
 * With less motion asked for, it still follows the finger but nothing springs by itself.
 * The phone ticks as a finger passes a line, the only vibration in the app (MO-M).
 * Depends on pushAnswer.js and pushDrawings.js.
 */
import {
  LAND,
  SURENESS,
  surenessOf,
  levelAt,
  feltLevel,
  pushedHeight,
  answeredHeight,
  springTowards,
} from '../pushAnswer.js';
import { landDrawingHtml, moveDrawing, DRAWING_WIDTH } from './pushDrawings.js';

const TIP =
  'Say the answer in your head, then drag the mountain up: the higher, the surer you are.';
// A press that moves less than this (pixels) is a tap.
const DRAG_START_PX = 6;
const TICK_MS = 10; // one light tick

/* ---------- Markup ---------- */

/** The buttons that say how sure you are, before the answer shows. */
export const surenessButtonsHtml = (cssClass) =>
  SURENESS.map(
    ({ level, label }) => `<button class="${cssClass}" type="button" data-action="quiz-sure"
      data-level="${level}">${label}</button>`,
  ).join('');

/** The land to push up to say how sure you are, before the answer shows (DD-J). */
export const landPadHtml = () => `<div class="push-pad" data-push>
    ${landDrawingHtml(LAND.rest)}
    <div class="push-buttons" role="group" aria-label="How sure are you?">${surenessButtonsHtml('push-button')}</div></div>
    <p class="push-tip">${TIP}</p>`;

/** The land as it was pushed, low under the answer, with how sure you said you were. */
export const pushedLandHtml = (level) => `<div class="push-pad push-pad--pushed">
    ${landDrawingHtml(answeredHeight(level), true)}${saidHtml(level)}</div>`;

/** How sure you said you were, in words. */
export const saidHtml = (level) =>
  `<p class="push-said">You said: <b>${surenessOf(level).label}</b></p>`;

/* ---------- Moving ---------- */

// The drawing that is moving: { pad, part: { height, speed }, target, isHeld, isAnimating }.
let moving = null;

/** Asked each time, as the phone's setting can change. This movement is not CSS, so its rule misses it. */
const wantsLessMotion = () =>
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

/** Draws the moving pad where it is now. */
function draw() {
  const level = moving.isHeld ? levelAt(moving.target) : 0;
  moveDrawing(moving.pad.querySelector('.push-drawing'), moving.part.height, level);
}

/** Springs the pad to its target, a frame at a time, until it is still or has left the screen. */
function animate() {
  if (moving.isAnimating) return;
  moving.isAnimating = true;
  const running = moving;
  let last = performance.now();
  const frame = (now) => {
    if (moving !== running || !running.pad.isConnected) return;
    const seconds = Math.max(0, now - last) / 1000;
    last = now;
    running.part = springTowards(running.part, running.target, seconds, running.isHeld);
    draw();
    running.isAnimating = running.isHeld || running.part.height !== running.target;
    if (running.isAnimating) window.requestAnimationFrame(frame);
  };
  window.requestAnimationFrame(frame);
}

/** Sends the pad to a new height: at once with less motion, otherwise on its spring. */
function moveTo(target) {
  moving.target = target;
  if (!wantsLessMotion()) return animate();
  moving.part = { height: target, speed: 0 };
  return draw();
}

/** Takes hold of a pad's drawing at rest (or carries on if it is already moving). */
function takeHold(pad) {
  if (moving && moving.pad === pad) return;
  const part = { height: LAND.rest, speed: 0 };
  moving = { pad, part, target: LAND.rest, isHeld: false, isAnimating: false };
}

/** Says under the pad what letting go now would do. */
function showTip(level) {
  const tip = document.querySelector('.push-tip');
  if (tip) tip.textContent = level ? `${surenessOf(level).label}. Let go to see the answer.` : TIP;
}

/** One light tick of the phone. iPhones don't let web apps vibrate, and a phone may refuse. */
function tick() {
  try {
    window.navigator.vibrate?.(TICK_MS);
  } catch {
    // refused: the line passed still shows and is said in words
  }
}

/** Ticks when a finger (not a mouse or pen) has passed a line since its last move (MO-M). */
function tickAtLines(push, event, height) {
  const felt = feltLevel(push.felt, height);
  if (felt !== push.felt && event.pointerType === 'touch') tick();
  push.felt = felt;
}

/** A pushing finger (or mouse) moved: the pad follows it, and the line passed is noted on `push`. */
function followFinger(push, event) {
  const { box, start } = push;
  const up = start.y - event.clientY;
  if (!push.wasMoved && Math.hypot(up, event.clientX - start.x) < DRAG_START_PX) return;
  push.wasMoved = true;
  moving.isHeld = true;
  const height = pushedHeight(box.width ? (up * DRAWING_WIDTH) / box.width : up);
  push.level = levelAt(height);
  tickAtLines(push, event, height);
  showTip(push.level);
  moveTo(height);
}

/** Let go: past a line it answers; below it (or when the phone took the finger) it settles back. */
function letGo({ pad, level, wasMoved }, wasCancelled, onAnswer) {
  if (!wasMoved || !pad.isConnected) return;
  moving.isHeld = false;
  if (level && !wasCancelled) {
    onAnswer(level);
    return;
  }
  showTip(0);
  moveTo(LAND.rest);
}

/**
 * Starts a push (`event` is a pointerdown on the pad). Let go past a line it calls
 * `onAnswer(level)`. A second finger is ignored.
 */
export function startPush(event, onAnswer) {
  const pad = event.target.closest('[data-push]');
  if (event.button > 0 || (moving && moving.isHeld && moving.pad.isConnected)) return;
  const start = { x: event.clientX, y: event.clientY };
  const box = pad.getBoundingClientRect();
  const push = { pad, start, box, level: 0, felt: 0, wasMoved: false };
  takeHold(pad);
  const isThisFinger = (each) => each.pointerId === event.pointerId;
  const onMove = (moveEvent) => isThisFinger(moveEvent) && followFinger(push, moveEvent);
  const onEnd = (endEvent) => {
    if (!isThisFinger(endEvent)) return;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
    letGo(push, endEvent.type === 'pointercancel', onAnswer);
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onEnd);
  window.addEventListener('pointercancel', onEnd);
}
