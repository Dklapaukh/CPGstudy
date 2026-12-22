/*
 * The drawing pushed up to answer: Country's land (DD-Q), from the prototype's PUSH.land. SVG, so
 * app.css gives the colours in light and dark; the words are said under it too (pushPad.js), so it is
 * hidden from screen readers. Heights are units up from the ground line, as in pushAnswer.js, on
 * which this depends.
 */
import { LAND, SURENESS } from '../pushAnswer.js';

export const DRAWING_WIDTH = 360;
const HEADROOM = 34; // above the last line, for a push past it
const GROUND = 10; // the ground drawn under the ground line
const FOOT = LAND.lines.at(-1) + HEADROOM;

/** The ground, drawn a little past the drawing's edge so no hairline shows below. */
const groundHtml = (foot) =>
  `<rect class="push-ground" x="0" y="${foot}" width="${DRAWING_WIDTH}" height="${GROUND * 2}"/>`;
/** What is behind the drawing, from its top to its ground line. */
const skyHtml = (foot) => `<rect class="push-sky" width="${DRAWING_WIDTH}" height="${foot}"/>`;

const LEVEL_LINE = { FROM: 12, TO: 108, WORDS_UP: 7 };
// Once you have said how sure you are, the land is a low band, so the answer has the room.
const LOW_BAND = { SHARE: 0.36, FOOT: 84 };
const HILL_STEP = 24;
const FAR_HILLS = [
  { name: 'far', up: 26, turn: 0.9, size: 40 },
  { name: 'near', up: 10, turn: 1.7, size: 30 },
];

/** One range of the quiet hills behind, standing on `foot`. */
function farHillsHtml({ name, up, turn, size }, foot) {
  const points = [`0,${foot}`];
  for (let place = 0; place * HILL_STEP <= DRAWING_WIDTH; place++) {
    const x = place * HILL_STEP;
    const wave = Math.abs(Math.sin(x * 0.021 * turn + up)) * (place % 2 ? 0.55 : 1);
    points.push(`${x},${(foot - up - size * wave).toFixed(1)}`);
  }
  points.push(`${DRAWING_WIDTH},${foot}`);
  return `<polygon class="push-hills push-hills--${name}" points="${points.join(' ')}"/>`;
}

/** The corners of the pushed hill and of its shaded side, `height` tall and lit from the left. */
function hillPoints(height, foot) {
  const middle = DRAWING_WIDTH / 2;
  const half = 30 + height * 0.55;
  const corner = (across, up) =>
    `${(middle + half * across).toFixed(1)},${(foot - height * up).toFixed(1)}`;
  const rightSide = [corner(0, 1), corner(0.42, 0.5), corner(1, 0)];
  return {
    hill: [corner(-1, 0), corner(-0.36, 0.56), ...rightSide].join(' '),
    shade: [...rightSide, corner(0.24, 0), corner(0.08, 0.45)].join(' '),
  };
}

/** The lines to push past, each with its words. */
const levelLinesHtml = (foot) =>
  SURENESS.map(({ level, label }) => {
    const y = foot - LAND.lines[level - 1];
    return `<g class="push-line" data-level="${level}"><path d="M${LEVEL_LINE.FROM} ${y}H${LEVEL_LINE.TO}"/>
      <text x="${LEVEL_LINE.FROM}" y="${y - LEVEL_LINE.WORDS_UP}">${label}</text></g>`;
  }).join('');

/** The land raised to `height`: to push, or once pushed (`isPushed`) as a low band. */
export function landDrawingHtml(height, isPushed = false) {
  const foot = isPushed ? LOW_BAND.FOOT : FOOT;
  const { hill, shade } = hillPoints(isPushed ? height * LOW_BAND.SHARE : height, foot);
  return `<svg class="push-drawing" viewBox="0 0 ${DRAWING_WIDTH} ${foot + GROUND}" aria-hidden="true">
    ${skyHtml(foot)}
    ${FAR_HILLS.map((range) => farHillsHtml(range, foot)).join('')}
    <polygon class="push-hill" points="${hill}"/><polygon class="push-hill__shade" points="${shade}"/>
    ${isPushed ? '' : levelLinesHtml(foot)}
    ${groundHtml(foot)}</svg>`;
}

/* ---------- Moving a drawing ---------- */

/** Raises the land to `height`, and marks the line now passed (`level`, 0 for none). */
export function moveDrawing(drawing, height, level) {
  const { hill, shade } = hillPoints(height, FOOT);
  drawing.querySelector('.push-hill').setAttribute('points', hill);
  drawing.querySelector('.push-hill__shade').setAttribute('points', shade);
  for (const line of drawing.querySelectorAll('.push-line')) {
    line.classList.toggle('push-line--passed', Number(line.dataset.level) === level);
  }
}
