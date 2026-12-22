/*
 * The push pad: a drawing (pushDrawings.js) with its answers as buttons on the ground under it.
 * A finger or mouse pushes it up from anywhere on the pad and lets go past a line to answer. The
 * buttons do the same for a tap, the keyboard and a screen reader, so nothing needs the push.
 * As with the syringe, only the drawing is changed while it moves; the answer itself goes to
 * `onAnswer`, which changes the state and redraws the screen.
 * With less motion asked for, it still follows the finger but nothing springs by itself.
 * Depends on logic.js, pushAnswer.js, pushDrawings.js and quizMarks.js.
 */
import { escapeHtml } from '../logic.js';
import {
  PUSH_KIND,
  SURENESS,
  surenessOf,
  levelAt,
  columnAt,
  pushedHeight,
  restingHeights,
  answeredHeights,
  springTowards,
} from '../pushAnswer.js';
import { cardsDrawingHtml, landDrawingHtml, moveDrawing, DRAWING_WIDTH } from './pushDrawings.js';
import { TICK, CROSS } from './quizMarks.js';

const CARDS_TIP = 'Pull a card up past the line, or tap an answer and press Answer.';
const LAND_TIP =
  'Say it in your head, then push up as far as you’re sure, or tap how sure you are.';
const HELD_CLASS = 'push-button--held';
// A press that moves less than this (pixels) is a tap.
const DRAG_START_PX = 6;
// While the finger is still this low, moving sideways changes the card it is on.
const CHANGE_CARD_BELOW_PX = 14;

/* ---------- Markup ---------- */

const tipHtml = (tip) => `<p class="push-tip">${tip}</p>`;
const answerText = (choice) => (choice ? `Answer ${choice}` : 'Answer');

/** The cards of a number question to push, then the button that confirms a tapped one. */
export function cardsPadHtml(step, chosen) {
  const buttons = step.choices.map(
    (choice, index) => `<button class="push-button" type="button" data-choice="${index}"
      data-action="guideline-quiz-choose" aria-pressed="${index === chosen}">${escapeHtml(choice)}</button>`,
  );
  const isChosen = chosen !== null;
  return `<div class="push-pad push-pad--cards" data-push="${PUSH_KIND.CARDS}">
    ${cardsDrawingHtml(restingHeights(PUSH_KIND.CARDS, chosen))}
    <div class="push-buttons" role="group" aria-label="Your answer">${buttons.join('')}</div></div>
    ${tipHtml(CARDS_TIP)}
    <button class="quiz-start-button push-confirm" type="button" data-action="guideline-quiz-pick"
      data-choice="${isChosen ? chosen : ''}"${isChosen ? '' : ' disabled'}>${escapeHtml(
        answerText(step.choices[chosen]),
      )}</button>`;
}

/** The cards once answered: the right one stands above the line, a wrong pick is crossed out. */
export function markedCardsPadHtml(step, picked) {
  const right = step.choices.indexOf(step.answer);
  const lookOf = (index) => (index === right ? 'right' : index === picked ? 'wrong' : 'spent');
  const marks = { right: `${TICK} `, wrong: `${CROSS} `, spent: '' };
  const looks = step.choices.map((_, index) => lookOf(index));
  const answers = step.choices.map(
    (choice, index) =>
      `<span class="push-button push-button--${looks[index]}">${marks[looks[index]]}<span>${escapeHtml(choice)}</span></span>`,
  );
  return `<div class="push-pad push-pad--cards">
    ${cardsDrawingHtml(answeredHeights(PUSH_KIND.CARDS, right, 1), looks)}
    <div class="push-buttons">${answers.join('')}</div></div>`;
}

/** The land to push up to say how sure you are, before the answer shows (DD-J). */
export function landPadHtml() {
  const buttons = SURENESS.map(
    ({ level, label }) => `<button class="push-button" type="button" data-action="quiz-sure"
      data-level="${level}">${label}</button>`,
  );
  return `<div class="push-pad push-pad--land" data-push="${PUSH_KIND.LAND}">
    ${landDrawingHtml(restingHeights(PUSH_KIND.LAND)[0])}
    <div class="push-buttons" role="group" aria-label="How sure are you?">${buttons.join('')}</div></div>
    ${tipHtml(LAND_TIP)}`;
}

/** The land as it was pushed, low under the answer, with how sure you said you were. */
export const pushedLandHtml = (level) => `<div class="push-pad push-pad--land push-pad--pushed">
    ${landDrawingHtml(answeredHeights(PUSH_KIND.LAND, 0, level)[0], true)}
    <p class="push-said">You said: <b>${surenessOf(level).label}</b></p></div>`;

/* ---------- Moving ---------- */

// The drawing that is moving: { pad, kind, parts: [{ height, speed }], targets, isHeld }.
let moving = null;
let lastCardHeights = null; // where the cards were let go, for the marked ones to start from

/** Asked each time, as the phone's setting can change. This movement is not CSS, so its rule misses it. */
const wantsLessMotion = () =>
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const heightsNow = () => moving.parts.map((part) => part.height);

/** Draws the moving pad where it is now. */
function draw() {
  const level = moving.isHeld ? levelAt(moving.kind, Math.max(...moving.targets)) : 0;
  moveDrawing(moving.pad.querySelector('.push-drawing'), moving.kind, heightsNow(), level);
}

/** Springs the pad to its targets, a frame at a time, until it is still or has left the screen. */
function animate() {
  if (moving.isAnimating) return;
  moving.isAnimating = true;
  const running = moving;
  let last = performance.now();
  const frame = (now) => {
    if (moving !== running || !running.pad.isConnected) return;
    const seconds = Math.max(0, now - last) / 1000;
    last = now;
    running.parts = running.parts.map((part, column) =>
      springTowards(part, running.targets[column], seconds, running.isHeld),
    );
    draw();
    const isThere = running.parts.every((part, column) => part.height === running.targets[column]);
    running.isAnimating = running.isHeld || !isThere;
    if (running.isAnimating) window.requestAnimationFrame(frame);
  };
  window.requestAnimationFrame(frame);
}

/** Sends the pad to new heights: at once with less motion, otherwise on its spring. */
function moveTo(targets) {
  moving.targets = targets;
  if (!wantsLessMotion()) return animate();
  moving.parts = targets.map((height) => ({ height, speed: 0 }));
  return draw();
}

/** Takes hold of a pad's drawing, standing at `heights` (or carries on if it is already moving). */
function takeHold(pad, kind, heights) {
  if (moving && moving.pad === pad) return;
  const parts = heights.map((height) => ({ height, speed: 0 }));
  moving = { pad, kind, parts, targets: heights, isHeld: false, isAnimating: false };
}

/** The card a tap has chosen on the pad, or null. */
function chosenColumn(pad) {
  const buttons = [...pad.querySelectorAll('[aria-pressed]')];
  const column = buttons.findIndex((button) => button.getAttribute('aria-pressed') === 'true');
  return column < 0 ? null : column;
}

/** Shows a tapped answer as chosen, without a redraw, so the button keeps its focus. */
export function showChosenCard(choice, text) {
  const pad = document.querySelector(`[data-push="${PUSH_KIND.CARDS}"]`);
  if (!pad) return;
  takeHold(pad, PUSH_KIND.CARDS, restingHeights(PUSH_KIND.CARDS, chosenColumn(pad)));
  pad.querySelectorAll('.push-button').forEach((button, index) => {
    button.setAttribute('aria-pressed', String(index === choice));
  });
  moveTo(restingHeights(PUSH_KIND.CARDS, choice));
  const confirm = document.querySelector('.push-confirm');
  confirm.disabled = false;
  confirm.dataset.choice = choice;
  confirm.textContent = answerText(text);
}

/** Just after an answer: the marked cards settle from where they were let go. */
export function settleMarkedCards() {
  const from = lastCardHeights;
  lastCardHeights = null;
  const pad = document.querySelector('.push-pad--cards:not([data-push])');
  if (!pad || !from || wantsLessMotion()) return;
  const right = pad.querySelector('.push-card--right').dataset.column;
  takeHold(pad, PUSH_KIND.CARDS, from);
  moveTo(answeredHeights(PUSH_KIND.CARDS, Number(right), 1));
}

/** The words under the pad while it is pushed: what letting go now would answer. */
function heldTip(kind, column, level, pad) {
  if (kind === PUSH_KIND.LAND) {
    return level ? `${surenessOf(level).label}. Let go to see the answer.` : LAND_TIP;
  }
  const answer = pad.querySelectorAll('.push-button')[column].textContent;
  return level ? `Let go to answer ${answer}.` : CARDS_TIP;
}

/** Marks the button the push is on (`place`, or -1 for none) and says what letting go would do. */
function showHeld(pad, place, tip) {
  pad.querySelectorAll('.push-button').forEach((button, index) => {
    button.classList.toggle(HELD_CLASS, index === place);
  });
  const tipElement = document.querySelector('.push-tip');
  if (tipElement) tipElement.textContent = tip;
}

/** A pushing finger (or mouse) moved: the pad follows it, and its answer is noted on `push`. */
function followFinger(push, event) {
  const { pad, kind, box, start } = push;
  const up = start.y - event.clientY;
  if (!push.wasMoved && Math.hypot(up, event.clientX - start.x) < DRAG_START_PX) return;
  push.wasMoved = true;
  moving.isHeld = true;
  if (up < CHANGE_CARD_BELOW_PX) push.column = columnUnder(push, event);
  const targets = restingHeights(kind);
  targets[push.column] = pushedHeight(kind, box.width ? (up * DRAWING_WIDTH) / box.width : up);
  push.level = levelAt(kind, targets[push.column]);
  const place = kind === PUSH_KIND.LAND ? push.level - 1 : push.column;
  showHeld(pad, place, heldTip(kind, push.column, push.level, pad));
  moveTo(targets);
}

/** The answer under the finger. */
const columnUnder = ({ kind, box }, event) =>
  columnAt(kind, (event.clientX - box.left) / (box.width || 1));

/** Let go: past a line it answers; below it (or when the phone took the finger) all settles back. */
function letGo({ pad, kind, column, level, wasMoved }, wasCancelled, onAnswer) {
  if (!wasMoved || !pad.isConnected) return;
  moving.isHeld = false;
  if (level && !wasCancelled) {
    lastCardHeights = kind === PUSH_KIND.CARDS ? heightsNow() : null;
    onAnswer(kind, column, level);
    return;
  }
  showHeld(pad, -1, heldTip(kind, column, 0, pad));
  moveTo(restingHeights(kind, chosenColumn(pad)));
}

/**
 * Starts a push (`event` is a pointerdown on the pad). Let go past a line it calls
 * `onAnswer(kind, column, level)`. A second finger is ignored.
 */
export function startPush(event, onAnswer) {
  const pad = event.target.closest('[data-push]');
  if (event.button > 0 || (moving && moving.isHeld && moving.pad.isConnected)) return;
  const kind = pad.dataset.push;
  const start = { x: event.clientX, y: event.clientY };
  const push = { pad, kind, start, box: pad.getBoundingClientRect(), level: 0, wasMoved: false };
  push.column = columnUnder(push, event);
  takeHold(pad, kind, restingHeights(kind, chosenColumn(pad)));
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
