/*
 * The shared shapes and colours of the pictures drawn on canvas in "Draw up the dose": satin plastic
 * and glass lit from the left, in the style of the skill pictures (SK-AX). `pen` is a canvas's 2D
 * context; its `pixels` is how many device pixels one of its units is, as shadows are measured in
 * device pixels. Depends on nothing.
 */

/** A gradient from left to right, as [[place, colour], …]. */
export const CLEAR = [
  [0, '#b9c3ce'],
  [0.1, '#e6ebf0'],
  [0.28, '#fdfeff'],
  [0.6, '#eef2f5'],
  [0.88, '#d3dae1'],
  [1, '#a9b4c0'],
];
export const SOLID = [
  [0, '#c3cbd4'],
  [0.25, '#ffffff'],
  [0.65, '#e9edf1'],
  [1, '#adb8c4'],
];
export const RUBBER = [
  [0, '#1b1f26'],
  [0.25, '#59626f'],
  [0.45, '#343a45'],
  [1, '#14171c'],
];
/** Clear, as medicines and saline are, with just enough tint to be seen against the plastic. */
export const FLUID = [
  [0, '#b3c8d2'],
  [0.25, '#f4fafc'],
  [0.6, '#e0ecf1'],
  [1, '#a6bcc7'],
];
/** An antibiotic once it is dissolved (DU-AE). */
export const YELLOW_FLUID = [
  [0, '#d3b52f'],
  [0.25, '#fff5b0'],
  [0.6, '#f2de6c'],
  [1, '#c2a326'],
];
const MAX_PIXEL_RATIO = 3;
const HALF_SHADE = 0.5;

/** Fills across `width` from `x`, with one of the gradients above. */
export function across(pen, x, width, stops) {
  const gradient = pen.createLinearGradient(x, 0, x + width, 0);
  stops.forEach(([place, colour]) => gradient.addColorStop(place, colour));
  return gradient;
}

/** A plain colour as a rounded, shaded surface: { dark, light, colour } to a gradient. */
export const shaded = ({ dark, light, colour }) => [
  [0, dark],
  [0.28, light],
  [0.6, colour],
  [1, dark],
];

/** A filled box with rounded corners. */
export function box(pen, x, y, width, height, radius, fill) {
  pen.fillStyle = fill;
  pen.beginPath();
  pen.roundRect(x, y, width, height, radius);
  pen.fill();
}

/** A box shaded across its own width. */
export const shadedBox = (pen, x, y, width, height, radius, stops) =>
  box(pen, x, y, width, height, radius, across(pen, x, width, stops));

/** Sets a soft shadow down to the right, sized in the pen's own units. */
export function castShadow(pen, blur) {
  pen.shadowColor = 'rgba(40, 46, 60, 0.31)';
  pen.shadowBlur = blur * pen.pixels;
  pen.shadowOffsetX = blur * HALF_SHADE * pen.pixels;
  pen.shadowOffsetY = blur * HALF_SHADE * pen.pixels;
}

/**
 * Sizes a canvas to `width` by `height` CSS pixels, sharp on any screen, and returns its pen; or null
 * where there is no canvas to draw on (the simulated browser of the tests).
 */
export function penFor(canvas, width, height) {
  const pen = canvas.getContext?.('2d');
  if (!pen) return null;
  const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.pixels = ratio;
  return pen;
}

/** Draws with the pen moved to (x, y) and made `scale` times larger, then puts it back. */
export function drawnAt(pen, x, y, scale, draw) {
  const { pixels } = pen;
  pen.save();
  pen.translate(x, y);
  pen.scale(scale, scale);
  pen.pixels = pixels * scale;
  draw();
  pen.restore();
  pen.pixels = pixels;
}
