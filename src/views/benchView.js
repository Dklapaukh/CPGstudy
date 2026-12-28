/*
 * The bench of "Draw up the dose" (DU-O): the shelf of syringes, then the syringe picked with the
 * ampoules, powders and bags beside it, drawn on canvas, and moving its plunger. The markup is drawn with its screen;
 * after that a pull or a tap on an ampoule changes only what it must, so a drag stays under the finger
 * and a button keeps the focus. The plunger is a slider to a screen reader, which hears its ml.
 * DOM only: the bench is changed by the functions each caller passes. Depends on logic.js,
 * drawUpBench.js, handedness.js, constants.js, syringeDrawing.js, ampouleDrawing.js, ampouleLooks.js and
 * benchShapes.js.
 */
import { escapeHtml } from '../logic.js';
import {
  BENCH_STAGE,
  SYRINGES,
  BENCH_SIZES,
  ampouleOf,
  benchAmpoules,
  canShake,
  addedTo,
  canTakeNew,
  canTakeSecond,
  givenInHand,
  isBenchStarted,
  isInHandGiven,
  isUsedUp,
  plungerRange,
  syringeParts,
  VIAL_ROOM,
} from '../drawUpBench.js';
import {
  COLLAR,
  NEEDLES,
  PLUNGER_REST,
  SYRINGE_SHAPES,
  drawNeedle,
  drawSyringe,
} from './syringeDrawing.js';
import { AMPOULE_BOX, drawAmpoule, drawAmpouleFront } from './ampouleDrawing.js';
import { isYellowWith } from './ampouleLooks.js';
import { getHand } from '../handedness.js';
import { HAND } from '../constants.js';
import { castShadow, drawnAt, penFor } from './benchShapes.js';

const ITEMS_WIDTH = 92; // the ampoules' column (--bench-items in app.css)
const AMPOULE_SCALE = 138 / 140; // on the needle, of its 100 by 200 box
const NEEDLE_ROOM = 162; // from the foot of the stage up to the syringe's collar
const HEAD_ROOM = 74; // above the syringe, for the plunger of an empty one
const MOST_PX_PER_MM = 4.6;
const SYRINGE_AT = 0.36; // across the stage beside the ampoules
const FULL_HUB_PX_PER_MM = 26 / 6; // a syringe drawn smaller has a narrower needle hub
const MAGNIFIER = { most: 66, share: 0.21, gap: 10, foot: 78, footWithShake: 128 };
const MAGNIFIED = { 1: 3.4, 50: 2.7 };
const USUALLY_MAGNIFIED = 2.4;
const SHELF = { edge: 4, gap: 3, words: 70, tallest: 160, foot: 4 };
const LEAST_PX_PER_MARK = 5; // marks are never closer than this to a finger
const PAGE_STOPS = 5;
const SECOND_SIZE = 5; // the syringe drawn on the button for a second one
const NO_BREAK = '\u00a0';
const MAY_BREAK = '\u200b';

/* ---------- Markup ---------- */

/** "Midazolam 15 mg/3 ml", "Cefazolin 1 g powder", "0.9% saline 1 litre bag". */
function ampouleWords(id) {
  const { name, amount, unit, holds, isPowder, size: ownSize } = ampouleOf(id);
  if (isPowder) return `${name} ${amount}${NO_BREAK}${unit} powder`;
  if (ownSize) return `${name} ${ownSize.replaceAll(' ', NO_BREAK)}`;
  const size = amount ? `${amount} ${unit}/${MAY_BREAK}${holds} ml` : `${holds} ml`;
  return `${name} ${size.replaceAll(' ', NO_BREAK)}`;
}

/** What an ampoule's button says; a bag with a medicine in it says so: "0.9% saline + adrenaline". */
function buttonWords(bench, id) {
  if (bench.needleIn?.id === id && isUsedUp(bench, id)) return 'Open another';
  const added = addedTo(bench, id).map(
    (each) => `+${NO_BREAK}${ampouleOf(each.id).name.toLowerCase()}`,
  );
  return added.length ? `${ampouleOf(id).name} ${added.join(' ')}` : ampouleWords(id);
}

/** The syringes to pick from, each as wide as its drawing. */
function shelfHtml() {
  const syringes = BENCH_SIZES.map(
    (size) => `<button type="button" data-action="draw-up-size" data-size="${size}"
      style="--share:${SYRINGE_SHAPES[size].flange + SHELF.gap}"><canvas aria-hidden="true"></canvas>${size} ml</button>`,
  );
  return `<div class="bench__shelf" role="group" aria-label="Syringes">${syringes.join('')}</div>`;
}

/** The ampoules: a tap puts one on the needle, or takes it off. For a powder, a second syringe too, and for a bag a new one. */
function ampoulesHtml(question, bench) {
  const buttons = benchAmpoules(question).map(
    (id) => `<button type="button" data-action="draw-up-ampoule" data-ampoule="${id}"
      aria-pressed="false"><canvas aria-hidden="true"></canvas><span>${escapeHtml(buttonWords(bench, id))}</span></button>`,
  );
  const second = canTakeSecond(question, bench)
    ? '<button type="button" data-action="draw-up-second"><canvas aria-hidden="true"></canvas><span>Second syringe</span></button>'
    : '';
  const fresh = canTakeNew(question)
    ? '<button class="bench__new" type="button" data-action="draw-up-new">New syringe</button>'
    : '';
  return `<div class="bench__ampoules" role="group" aria-label="Ampoules">${buttons.join('')}${second}${fresh}</div>`;
}

/**
 * The ml in the syringe, or once it is being given the ml given and left (DU-AC), then how much of what
 * is in it is medicine and how much saline (DU-AE). Never the dose.
 */
function readingHtml(bench) {
  const whole =
    bench.stage === BENCH_STAGE.GIVE
      ? `Given <b>${givenInHand(bench)} ml</b> ${bench.volume} ml left`
      : `In syringe <b>${bench.volume} ml</b>`;
  const parts = syringeParts(bench).map(
    ({ name, text }) =>
      `<span class="bench__part">${escapeHtml(name)} <strong>${text.replaceAll(' ', NO_BREAK)}</strong></span>`,
  );
  return whole + parts.join('');
}

/** The same for a screen reader, which hears it from the plunger; one thing alone needs no parts. */
function readingWords(bench) {
  const whole =
    bench.stage === BENCH_STAGE.GIVE
      ? `${givenInHand(bench)} ml given, ${bench.volume} ml left`
      : `${bench.volume} ml`;
  const parts = syringeParts(bench);
  if (parts.length < 2) return whole;
  return `${whole}: ${parts.map(({ name, text }) => `${name.toLowerCase()} ${text}`).join(', ')}`;
}

/** The syringe picked, with everything that moves it. */
function syringeStageHtml(question, bench) {
  const isGiving = bench.stage === BENCH_STAGE.GIVE;
  const shake =
    canShake(question) && !isGiving
      ? '<button class="bench__shake" type="button" data-action="draw-up-shake">Shake</button>'
      : '';
  return `<div class="bench__pull" role="slider" tabindex="0" data-plunger
      aria-label="Plunger of the ${bench.size} ml syringe" aria-orientation="vertical"
      aria-valuemin="0" aria-valuemax="${SYRINGES[bench.size].max}"></div>
    <p class="bench__reading" aria-hidden="true">${readingHtml(bench)}</p>
    ${isGiving ? '' : ampoulesHtml(question, bench)}${shake}
    <div class="bench__nudge"><button type="button" data-action="draw-up-less"
      aria-label="Push down a little">−</button><button type="button" data-action="draw-up-more"
      aria-label="Pull up a little">+</button></div>`;
}

/** The bench of a dose being drawn up. */
export function benchHtml(question, bench) {
  const stage = bench.size ? bench.stage : 'shelf';
  return `<div class="bench" data-bench="${stage}" data-hand="${getHand()}"><div class="bench__stage">
      <canvas class="bench__canvas" aria-hidden="true"></canvas>
      ${bench.size ? syringeStageHtml(question, bench) : shelfHtml()}</div>
    <div class="bench__foot"><p role="status">${escapeHtml(bench.message)}</p>${
      bench.size || isBenchStarted(bench)
        ? '<button type="button" data-action="draw-up-restart">Start again</button>'
        : ''
    }</div></div>`;
}

/** True when the bar's button can be used: something is drawn up, or some of it is given. */
export const isBenchReady = (bench) =>
  bench.stage === BENCH_STAGE.GIVE ? isInHandGiven(bench) : bench.volume > 0;

/* ---------- Drawing ---------- */

// What is on the screen now, for a redraw when its size or fonts change: { question, bench }.
let shown = null;
let paintedBags = ''; // the bags' own labels on the buttons, as last drawn
let frame = 0;
let sizer = null;
let isWaitingForFonts = false;

const benchElement = () => document.querySelector('[data-bench]');
const fontNow = () => getComputedStyle(document.body).fontFamily;

/** The shelf: every syringe empty, at its true size beside the others. */
function paintShelf(shelf, height) {
  const widths = BENCH_SIZES.map((size) => SYRINGE_SHAPES[size].flange + SHELF.gap);
  const wide = widths.reduce((total, width) => total + width, 0);
  const scale = Math.min(
    (shelf.clientWidth - SHELF.edge * 2) / wide,
    (height - SHELF.words) / SHELF.tallest,
  );
  if (!(scale > 0)) return;
  const font = fontNow();
  shelf.querySelectorAll('button').forEach((button, index) => {
    const size = BENCH_SIZES[index];
    const { scaleLength, tail } = SYRINGE_SHAPES[size];
    const tall = scaleLength + tail + PLUNGER_REST + COLLAR + SHELF.foot + 5;
    const pen = penFor(button.querySelector('canvas'), widths[index] * scale, tall * scale);
    if (!pen) return;
    drawnAt(pen, (widths[index] * scale) / 2, (tall - COLLAR - SHELF.foot) * scale, scale, () =>
      drawSyringe(pen, size, 0, font),
    );
  });
}

/** What the label stuck on a bag says of each medicine put in it: ["+ Adrenaline", "1 ml"]. */
const addedLabels = (bench, id) =>
  addedTo(bench, id).map((each) => [`+ ${ampouleOf(each.id).name}`, `${each.ml} ml`]);

/** Draws the ampoules' buttons again when what is in a bag has changed, and not at every move. */
function paintBags(element, bench) {
  const now = JSON.stringify(Object.keys(bench.vessels).map((id) => addedLabels(bench, id)));
  if (now === paintedBags) return;
  paintedBags = now;
  paintAmpoules(element);
}

/** The picture of the button for a second syringe: a small one, empty. */
function paintSecond(button, font) {
  if (!button) return;
  const height = button.clientHeight - button.querySelector('span').offsetHeight - 12;
  const { scaleLength, tail, flange } = SYRINGE_SHAPES[SECOND_SIZE];
  const tall = scaleLength + tail + PLUNGER_REST + COLLAR + SHELF.foot + 5;
  const scale = height / tall;
  const pen = height > 0 && penFor(button.querySelector('canvas'), (flange + 4) * scale, height);
  if (!pen) return;
  drawnAt(pen, ((flange + 4) * scale) / 2, (tall - COLLAR - SHELF.foot) * scale, scale, () =>
    drawSyringe(pen, SECOND_SIZE, 0, font),
  );
}

/** The ampoules beside the syringe, closed and full. */
function paintAmpoules(element) {
  const font = fontNow();
  element.querySelectorAll('[data-ampoule]').forEach((button) => {
    const words = button.querySelector('span').offsetHeight;
    const height = Math.min(button.clientHeight - words - 12, (button.clientWidth - 4) * 2);
    if (!(height > 0)) return;
    const scale = height / AMPOULE_BOX.height;
    const pen = penFor(button.querySelector('canvas'), height / 2, height);
    const { ampoule } = button.dataset;
    const added = addedLabels(shown.bench, ampoule);
    if (pen) drawnAt(pen, 0, 0, scale, () => drawAmpoule(pen, ampoule, { added, font }));
  });
  paintSecond(element.querySelector('[data-action="draw-up-second"]'), font);
}

/** A place across the stage, given from the ampoules' side: they are on the side of the hand (DU-AG). */
const fromAmpoules = (x, width) => (getHand() === HAND.RIGHT ? width - x : x);

/** Where the syringe is on a stage of this size, in px, and its scale: { x, y, scale }. */
function syringePlace(size, width, height) {
  const { scaleLength, tail } = SYRINGE_SHAPES[size];
  const tall = scaleLength + tail + COLLAR + 4;
  const scale = Math.min((height - NEEDLE_ROOM - HEAD_ROOM - 14) / tall, MOST_PX_PER_MM);
  const x = fromAmpoules(ITEMS_WIDTH + (width - ITEMS_WIDTH) * SYRINGE_AT, width);
  return { x, y: height - NEEDLE_ROOM - COLLAR * scale, scale };
}

/** The needle, and in front of and behind it the ampoule it is in. */
function paintNeedle(pen, question, bench, place, height, font) {
  const { x, y, scale } = place;
  const collar = y + COLLAR * scale - 4;
  const narrowed = Math.min(1, scale / FULL_HUB_PX_PER_MM);
  if (bench.stage === BENCH_STAGE.GIVE) {
    if (question.dose.route === 'IM') drawNeedle(pen, NEEDLES.im, x, collar, narrowed);
    return;
  }
  const { needleIn } = bench;
  let inFront = null;
  const inAmpouleBox = (draw) =>
    drawnAt(
      pen,
      x - (AMPOULE_BOX.width / 2) * AMPOULE_SCALE,
      height - AMPOULE_BOX.foot * AMPOULE_SCALE - 4,
      AMPOULE_SCALE,
      draw,
    );
  if (needleIn) {
    const { id } = needleIn;
    const { volume, mixed } = bench.vessels[id];
    const full = volume / (ampouleOf(id).holds || VIAL_ROOM);
    const hasPowder = Boolean(ampouleOf(id).isPowder) && !mixed;
    const added = addedLabels(bench, id);
    inAmpouleBox(() => drawAmpoule(pen, id, { full, hasPowder, isOpen: true, font }));
    inFront = () => drawAmpouleFront(pen, id, { added, font });
  }
  drawNeedle(pen, NEEDLES.drawingUp, x, collar, narrowed);
  if (inFront) inAmpouleBox(inFront);
}

/**
 * The magnifier: the same syringe, larger, around the bung, below the words at the `head` and clear of the
 * buttons at the `foot`.
 */
function paintMagnifier(pen, bench, place, { width, height, head, foot }, font) {
  const { size, volume } = bench;
  const { y, scale } = place;
  const { most, share, gap } = MAGNIFIER;
  const bungY = y - (SYRINGE_SHAPES[size].scaleLength * volume * scale) / SYRINGES[size].max;
  const radius = Math.min(most, (width - ITEMS_WIDTH) * share, (height - head - foot) / 2);
  const x = fromAmpoules(width - radius - gap, width);
  const middle = Math.min(height - radius - foot, Math.max(radius + head, bungY));
  const larger = MAGNIFIED[size] || USUALLY_MAGNIFIED;
  const circle = (extra) => {
    pen.beginPath();
    pen.arc(x, middle, radius + extra, 0, 7);
  };
  pen.save();
  castShadow(pen, 12);
  pen.fillStyle = '#eceae6';
  circle(0);
  pen.fill();
  pen.restore();
  pen.save();
  circle(0);
  pen.clip();
  drawnAt(pen, x, middle + (y - bungY) * larger, scale * larger, () =>
    drawSyringe(pen, size, volume, font, isYellowWith(bench.contents)),
  );
  pen.restore();
  pen.strokeStyle = '#fff';
  pen.lineWidth = 5;
  circle(0);
  pen.stroke();
  pen.strokeStyle = '#8d83a3';
  pen.lineWidth = 1.5;
  circle(2.5);
  pen.stroke();
}

/** Draws the syringe, its needle and the magnifier as they are now. */
function paintStage() {
  frame = 0;
  const element = benchElement();
  if (!element || !shown?.bench.size) return;
  const { question, bench } = shown;
  const stage = element.querySelector('.bench__stage');
  const { clientWidth: width, clientHeight: height } = stage;
  const pen = width && penFor(element.querySelector('.bench__canvas'), width, height);
  if (!pen) return;
  const font = fontNow();
  const place = syringePlace(bench.size, width, height);
  paintNeedle(pen, question, bench, place, height, font);
  drawnAt(pen, place.x, place.y, place.scale, () =>
    drawSyringe(pen, bench.size, bench.volume, font, isYellowWith(bench.contents)),
  );
  const hasShake = Boolean(element.querySelector('.bench__shake'));
  const foot = hasShake ? MAGNIFIER.footWithShake : MAGNIFIER.foot;
  const reading = element.querySelector('.bench__reading');
  const head = reading.offsetTop + reading.offsetHeight + MAGNIFIER.gap;
  paintMagnifier(pen, bench, place, { width, height, head, foot }, font);
}

/** Draws the stage once before the next frame, however often it is asked. */
function paintSoon() {
  if (!frame) frame = window.requestAnimationFrame(paintStage);
}

/** Draws everything on the bench: when it is new, and when its size or fonts change. */
function paintAll() {
  const element = benchElement();
  if (!element) return;
  const shelf = element.querySelector('.bench__shelf');
  if (shelf) paintShelf(shelf, element.querySelector('.bench__stage').clientHeight);
  paintAmpoules(element);
  paintSoon();
}

/** Shows the bench as it is, without a redraw: the slider, the ampoules, the words and the bar. */
export function showBench(question, bench) {
  shown = { question, bench };
  const element = benchElement();
  const plunger = element?.querySelector('[data-plunger]');
  if (!plunger) return;
  plunger.setAttribute('aria-valuenow', bench.volume);
  plunger.setAttribute('aria-valuetext', readingWords(bench));
  element.querySelector('.bench__reading').innerHTML = readingHtml(bench);
  element.querySelectorAll('[data-ampoule]').forEach((button) => {
    const { ampoule } = button.dataset;
    const isOn = bench.needleIn?.id === ampoule;
    button.setAttribute('aria-pressed', isOn);
    button.querySelector('span').textContent = buttonWords(bench, ampoule);
  });
  paintBags(element, bench);
  const message = element.querySelector('[role="status"]');
  if (message.textContent !== bench.message) message.textContent = bench.message;
  document.querySelector('.round-bar__main').disabled = !isBenchReady(bench);
  paintSoon();
}

/** Brings the syringe and its words clear of the bar on a phone too short for the whole screen. */
export const bringBenchIntoView = () => benchElement()?.scrollIntoView?.({ block: 'nearest' });

/** Starts showing a bench whose markup has just been drawn. */
export function openBench(question, bench) {
  showBench(question, bench);
  if (typeof ResizeObserver === 'function') {
    sizer?.disconnect();
    sizer = new ResizeObserver(paintAll); // called at once, too
    sizer.observe(benchElement());
  }
  if (isWaitingForFonts || !document.fonts) return;
  isWaitingForFonts = true;
  document.fonts.ready.then(paintAll);
}

/* ---------- Moving the plunger ---------- */

/**
 * Starts pulling the plunger (`event` is a pointerdown on it): up draws up, down gives, one to one
 * with the finger, or slower where the marks are too close to tell apart. `moveTo(volume)` is called
 * with each new place.
 */
export function startPlungerPull(event, bench, moveTo) {
  if (event.button > 0) return;
  event.preventDefault();
  const plunger = event.target.closest('[data-plunger]');
  plunger.focus({ preventScroll: true, focusVisible: false });
  const { max, mark } = SYRINGES[bench.size];
  const { clientWidth, clientHeight } = plunger.parentElement;
  const { scale } = syringePlace(bench.size, clientWidth, clientHeight);
  const markHeight = (SYRINGE_SHAPES[bench.size].scaleLength * scale * mark) / max;
  const perMl = Math.max(LEAST_PX_PER_MARK, markHeight) / mark;
  const startVolume = bench.volume;
  const onMove = (moveEvent) => {
    moveEvent.preventDefault();
    moveTo(startVolume + (event.clientY - moveEvent.clientY) / perMl);
  };
  const onEnd = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
  };
  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onEnd);
  window.addEventListener('pointercancel', onEnd);
}

/** The volume a key on the plunger moves it to, or null for any other key. */
export function volumeForKey(key, bench) {
  const { stop } = SYRINGES[bench.size];
  const { least, most } = plungerRange(bench);
  const moves = {
    ArrowUp: bench.volume + stop,
    ArrowRight: bench.volume + stop,
    ArrowDown: bench.volume - stop,
    ArrowLeft: bench.volume - stop,
    PageUp: bench.volume + stop * PAGE_STOPS,
    PageDown: bench.volume - stop * PAGE_STOPS,
    Home: least,
    End: most,
  };
  return key in moves ? moves[key] : null;
}
