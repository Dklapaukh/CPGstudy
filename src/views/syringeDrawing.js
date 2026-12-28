/*
 * The syringes and needles of "Draw up the dose", drawn on canvas with the needle end down: their
 * sizes and marks are measured from the owner's own (DU-P), without brand marks. The numbers are
 * upright, which on a real syringe held this way they are not, so that a 6 is never read as a 9.
 * Depends on benchShapes.js and drawUpBench.js.
 */
import { SYRINGES } from '../drawUpBench.js';
import {
  CLEAR,
  SOLID,
  RUBBER,
  FLUID,
  YELLOW_FLUID,
  across,
  box,
  shaded,
  shadedBox,
  castShadow,
} from './benchShapes.js';

/**
 * In mm: `scaleLength` from 0 to the last mark, `barrel`, `flange` and `thumb` widths, and `tail` from
 * the last mark to the flange. In marks: a number every `numbered`, a middle line every `middle`.
 * `ringed` is the number with a ring round it, the size the syringe is sold as; the 1 ml is `isSlim`.
 */
export const SYRINGE_SHAPES = {
  1: {
    scaleLength: 57,
    barrel: 9,
    tail: 18,
    flange: 23,
    thumb: 10,
    numbered: 10,
    middle: 5,
    isSlim: true,
  },
  3: { scaleLength: 51, barrel: 9.9, tail: 14, flange: 23, thumb: 13, numbered: 5, ringed: 2 },
  5: { scaleLength: 44, barrel: 13.7, tail: 17, flange: 26, thumb: 16, numbered: 5 },
  10: { scaleLength: 61, barrel: 16.4, tail: 19, flange: 32, thumb: 18, numbered: 5 },
  20: { scaleLength: 70, barrel: 21.5, tail: 20, flange: 39, thumb: 23, numbered: 5 },
  50: {
    scaleLength: 107,
    barrel: 29.7,
    tail: 19,
    flange: 50,
    thumb: 31,
    numbered: 10,
    middle: 5,
    ringed: 50,
  },
};

export const COLLAR = 7.5; // the needle's collar, below the 0 mark
export const PLUNGER_REST = 9; // from the flange to the thumb rest, empty
const COLLAR_WIDTH = 8;
const WAIST = 13; // the part of the plunger that narrows under the thumb rest
const LINE_LIGHT = 'rgba(120, 135, 152, 0.35)';
const INK = '#1f2733';
const INK_ON_BUNG = '#f3f6fa';
const PLUNGER_INSIDE = [
  [0, '#d5dbe2'],
  [0.3, '#fbfcfd'],
  [0.7, '#eceff3'],
  [1, '#cbd3dc'],
];

/** Where the parts of a syringe holding `volume` ml are, in mm. y 0 is its 0 mark, up is negative. */
function measures(size, volume) {
  const shape = SYRINGE_SHAPES[size];
  const top = -(shape.scaleLength + shape.tail);
  const level = (-shape.scaleLength * volume) / SYRINGES[size].max;
  return {
    shape,
    half: shape.barrel / 2,
    bore: shape.isSlim ? 2.7 : shape.barrel / 2 - 0.75,
    rod: shape.isSlim ? 4.3 : shape.barrel * 0.66,
    bungHeight: shape.isSlim ? 6 : Math.max(4, shape.barrel * 0.3),
    top,
    level,
    thumbY: level + top - PLUNGER_REST,
  };
}

/** One soft shadow under the whole syringe. */
function drawShadow(pen, { shape, half, rod, top, thumbY }) {
  pen.save();
  castShadow(pen, 2.6);
  pen.fillStyle = '#dfe3e8';
  pen.beginPath();
  pen.roundRect(-half, top, shape.barrel, 1 - top, 1);
  pen.roundRect(-shape.flange / 2, top - 1, shape.flange, 2.6, 1.2);
  pen.roundRect(-rod / 2, thumbY, rod, top - thumbY, 0.5);
  pen.roundRect(-shape.thumb / 2, thumbY - 2.4, shape.thumb, 2.6, 1.2);
  pen.roundRect(-COLLAR_WIDTH / 2, 0, COLLAR_WIDTH, COLLAR + 1, 0.8);
  pen.fill();
  pen.restore();
}

/** The plunger outside the barrel, waisted under its thumb rest. */
function drawPlunger(pen, { shape, rod, top, thumbY }) {
  const neck = rod * 0.78;
  const waistEnd = thumbY + WAIST;
  const foot = Math.max(top, waistEnd);
  pen.fillStyle = across(pen, -rod / 2, rod, SOLID);
  pen.beginPath();
  pen.moveTo(-neck / 2, thumbY);
  pen.bezierCurveTo(-neck / 2, thumbY + 7, -rod / 2, thumbY + 7, -rod / 2, waistEnd);
  pen.lineTo(-rod / 2, foot);
  pen.lineTo(rod / 2, foot);
  pen.lineTo(rod / 2, waistEnd);
  pen.bezierCurveTo(rod / 2, thumbY + 7, neck / 2, thumbY + 7, neck / 2, thumbY);
  pen.fill();
  if (!shape.isSlim) {
    pen.fillStyle = LINE_LIGHT;
    pen.fillRect(-0.45, thumbY, 0.9, top - thumbY);
    pen.fillStyle = 'rgba(255, 255, 255, 0.8)';
    pen.fillRect(0.45, thumbY, 0.5, top - thumbY);
  }
  shadedBox(pen, -shape.thumb / 2, thumbY - 2.4, shape.thumb, 2.6, 1.2, SOLID);
}

/** The collar the needle screws into. */
function drawCollar(pen) {
  shadedBox(pen, -COLLAR_WIDTH / 2, 0, COLLAR_WIDTH, COLLAR + 1, 0.9, CLEAR);
  pen.strokeStyle = 'rgba(120, 135, 152, 0.45)';
  pen.lineWidth = 0.35;
  for (let y = 2.6; y < COLLAR; y += 1.7) {
    pen.beginPath();
    pen.moveTo(-3.9, y);
    pen.lineTo(3.9, y + 0.7);
    pen.stroke();
  }
}

/** The barrel with the plunger, what has been drawn up and the bung in it. */
function drawBarrel(pen, { shape, half, bore, rod, bungHeight, top, level, isYellow }) {
  const isEmpty = level === 0;
  shadedBox(pen, -half, top, shape.barrel, 1.2 - top, [0.4, 0.4, 1.2, 1.2], CLEAR);
  if (shape.isSlim) box(pen, -bore, top, bore * 2, 0.4 - top, 0, 'rgba(165, 178, 194, 0.28)');
  shadedBox(pen, -rod / 2, top, rod, level - top, 0, PLUNGER_INSIDE);
  if (!shape.isSlim) box(pen, -0.4, top, 0.8, level - top, 0, 'rgba(120, 135, 152, 0.28)');
  const fluid = isYellow ? YELLOW_FLUID : FLUID;
  if (!isEmpty) shadedBox(pen, -bore, level, bore * 2, 0.6 - level, [0, 0, 0.8, 0.8], fluid);
  // The bung's lower edge is what is read against the marks.
  shadedBox(pen, -bore, level - bungHeight, bore * 2, bungHeight, 0.5, RUBBER);
  box(
    pen,
    -bore,
    level - bungHeight * 0.62,
    bore * 2,
    bungHeight * 0.2,
    0,
    'rgba(255, 255, 255, 0.22)',
  );
  box(pen, -half * 0.86, top + 2, shape.barrel * 0.06, -top - 3, 0.4, 'rgba(255, 255, 255, 0.55)');
  shadedBox(pen, -shape.flange / 2, top - 1, shape.flange, 2.8, 1.3, CLEAR);
}

/** The words of a number: the 3 ml syringe has halves, and most have "ml" after the last. */
function numberText(size, value, isLast) {
  const { ringed, barrel } = SYRINGE_SHAPES[size];
  const whole = Math.floor(value);
  if (Number(size) === 3 && value !== whole) return `${whole || ''}½`;
  return isLast && !ringed && barrel > 12 ? `${value} ml` : String(value);
}

/** Every mark and number, in one ink. */
function drawMarks(pen, size, { shape, half }, ink, font) {
  const { max, mark } = SYRINGES[size];
  const count = Math.round(max / mark);
  const start = -half * 0.72;
  const numberX = start + shape.barrel * 0.47;
  const room = half * 0.98 - numberX;
  const height = Math.min(4.4, shape.barrel * (shape.isSlim ? 0.27 : 0.24));
  const thick = shape.isSlim ? 0.3 : 0.42;
  const thin = shape.isSlim ? 0.2 : 0.34;
  pen.textAlign = 'left';
  pen.textBaseline = 'middle';
  pen.font = `700 ${height}px ${font}`;
  pen.fillStyle = ink;
  for (let index = 0; index <= count; index++) {
    const y = (-shape.scaleLength * index) / count;
    const isNumbered = index % shape.numbered === 0;
    const isMiddle = Boolean(shape.middle) && index % shape.middle === 0;
    const length = shape.barrel * (isNumbered ? 0.42 : isMiddle ? 0.34 : 0.25);
    const thickness = isNumbered ? thick : thin;
    pen.fillRect(start, y - thickness / 2, length, thickness);
    if (!isNumbered || index === 0) continue;
    const value = Math.round(index * mark * 100) / 100;
    const text = numberText(size, value, index === count);
    pen.fillText(text, numberX, y + height * 0.04, room);
    if (shape.ringed !== value) continue;
    const width = Math.min(pen.measureText(text).width, room);
    pen.strokeStyle = ink;
    pen.lineWidth = 0.32;
    pen.beginPath();
    pen.ellipse(
      numberX + width / 2,
      y,
      Math.max(width * 0.68, height * 0.72),
      height * 0.76,
      0,
      0,
      7,
    );
    pen.stroke();
  }
}

/**
 * A syringe of `size` ml holding `volume` ml, in mm, with its 0 mark at the pen's place. The marks are
 * dark on the barrel and light over the bung, so the one being read stays clear. `isYellow` is the fluid.
 */
export function drawSyringe(pen, size, volume, font, isYellow = false) {
  const parts = { ...measures(size, volume), isYellow };
  const { shape, half, bore, bungHeight, top, level } = parts;
  drawShadow(pen, parts);
  drawPlunger(pen, parts);
  drawCollar(pen);
  drawBarrel(pen, parts);
  for (const ink of [INK, INK_ON_BUNG]) {
    pen.save();
    pen.beginPath();
    if (ink === INK) pen.rect(-half - 2, top, shape.barrel + 4, 3 - top);
    pen.rect(-bore, level - bungHeight, bore * 2, bungHeight);
    pen.clip('evenodd');
    drawMarks(pen, size, parts, ink, font);
    pen.restore();
  }
}

/* ---------- Needles ---------- */

/** In px: the `hub`'s width and height and the length of the `shaft`. The IM one is a little smaller. */
export const NEEDLES = {
  drawingUp: {
    width: 26,
    hub: 38,
    shaft: 86,
    colours: shaded({ dark: '#a01a20', light: '#f26a62', colour: '#d8343a' }),
  },
  im: {
    width: 22,
    hub: 34,
    shaft: 70,
    colours: shaded({ dark: '#573017', light: '#b9804f', colour: '#85502a' }),
  },
};
const STEEL = [
  [0, '#6d7784'],
  [0.35, '#f3f6f9'],
  [1, '#5f6975'],
];
const THINNEST_SHAFT = 3;

/** A needle hanging from (x, y), its hub first; `scale` narrows it to a small syringe's collar. */
export function drawNeedle(pen, { width, hub, shaft, colours }, x, y, scale) {
  const wide = width * scale;
  const thick = Math.max(THINNEST_SHAFT, wide * 0.13);
  const tip = y + hub + shaft;
  pen.fillStyle = across(pen, x - thick / 2, thick, STEEL);
  pen.beginPath();
  pen.moveTo(x - thick / 2, y + hub - 2);
  pen.lineTo(x - thick / 2, tip - thick * 1.3);
  pen.lineTo(x + thick / 2, tip);
  pen.lineTo(x + thick / 2, y + hub - 2);
  pen.fill();
  // Down one side of the hub and up the other: how far out, how far down.
  const side = [
    [0.5, 0],
    [0.42, 0.55],
    [0.27, 0.68],
    [0.27, 1],
  ];
  pen.fillStyle = across(pen, x - wide / 2, wide, colours);
  pen.beginPath();
  side.forEach(([out, down]) => pen.lineTo(x + wide * out, y + hub * down));
  side.reverse().forEach(([out, down]) => pen.lineTo(x - wide * out, y + hub * down));
  pen.closePath();
  pen.fill();
}
