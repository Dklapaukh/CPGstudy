/*
 * The drawings pushed up to answer: Handbook's index cards (DD-R) and Country's land (DD-Q), from
 * the prototype's PUSH.cards and PUSH.land. SVG, so app.css gives the colours in light and dark;
 * the words and buttons are HTML under them (pushPad.js), so a drawing is hidden from screen readers.
 * Heights are units up from the ground line, the same as in pushAnswer.js, on which this depends.
 */
import { PUSH_KIND, PUSHES, SURENESS } from '../pushAnswer.js';

export const DRAWING_WIDTH = 360;
const HEADROOM = 34; // above the last line, for a push past it
const GROUND = 10; // the ground drawn under the ground line; the buttons carry it on
const heightOf = (kind) => PUSHES[kind].lines.at(-1) + HEADROOM + GROUND;
const footOf = (kind) => PUSHES[kind].lines.at(-1) + HEADROOM;

/** The ground, drawn a little past the drawing's edge so no hairline shows above the buttons. */
const groundHtml = (foot) =>
  `<rect class="push-ground" x="0" y="${foot}" width="${DRAWING_WIDTH}" height="${GROUND * 2}"/>`;
/** What is behind the drawing, from its top to its ground line. */
const skyHtml = (foot) => `<rect class="push-sky" width="${DRAWING_WIDTH}" height="${foot}"/>`;

/* ---------- Handbook: index cards ---------- */

const CARD = { HALF: 38, BAND: 11, FIRST_RULE: 34, RULE_GAP: 20, RULE_INSET: 9 };
const CARD_SPACE = DRAWING_WIDTH / PUSHES[PUSH_KIND.CARDS].columns;

/** Where a card stands: its top at `height`, the rest of it hidden behind the ground. */
const cardPlace = (column, height) =>
  `translate(${CARD_SPACE * (column + 0.5)} ${footOf(PUSH_KIND.CARDS) - height})`;

/** One card, with a coloured band and ruled lines. `look` is '', 'right', 'wrong' or 'spent'. */
function cardHtml(column, height, look) {
  const long = footOf(PUSH_KIND.CARDS);
  const rules = [];
  for (let y = CARD.FIRST_RULE; y < long; y += CARD.RULE_GAP) {
    rules.push(`M${CARD.RULE_INSET - CARD.HALF} ${y}H${CARD.HALF - CARD.RULE_INSET}`);
  }
  const box = `x="${-CARD.HALF}" y="0" width="${CARD.HALF * 2}"`;
  return `<g class="push-card${look ? ` push-card--${look}` : ''}" data-column="${column}"
    transform="${cardPlace(column, height)}"><rect class="push-card__paper" ${box} height="${long}"/>
    <rect class="push-card__band" ${box} height="${CARD.BAND}"/>
    <path class="push-card__rules" d="${rules.join('')}"/>
    <rect class="push-card__edge" ${box} height="${long}"/></g>`;
}

/** The four cards at `heights`; `looks` gives how each went once answered, otherwise a line to pass. */
export function cardsDrawingHtml(heights, looks = null) {
  const foot = footOf(PUSH_KIND.CARDS);
  const line = foot - PUSHES[PUSH_KIND.CARDS].lines[0];
  const cards = heights.map((height, column) => cardHtml(column, height, looks?.[column] || ''));
  return `<svg class="push-drawing" viewBox="0 0 ${DRAWING_WIDTH} ${heightOf(PUSH_KIND.CARDS)}" aria-hidden="true">
    ${skyHtml(foot)}${cards.join('')}
    ${looks ? '' : `<path class="push-line" data-level="1" d="M0 ${line}H${DRAWING_WIDTH}"/>`}
    ${groundHtml(foot)}
    <path class="push-ground__edge" d="M0 ${foot}H${DRAWING_WIDTH}"/></svg>`;
}

/* ---------- Country: the land ---------- */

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
    const y = foot - PUSHES[PUSH_KIND.LAND].lines[level - 1];
    return `<g class="push-line" data-level="${level}"><path d="M${LEVEL_LINE.FROM} ${y}H${LEVEL_LINE.TO}"/>
      <text x="${LEVEL_LINE.FROM}" y="${y - LEVEL_LINE.WORDS_UP}">${label}</text></g>`;
  }).join('');

/** The land raised to `height`: to push, or once pushed (`isPushed`) as a low band. */
export function landDrawingHtml(height, isPushed = false) {
  const foot = isPushed ? LOW_BAND.FOOT : footOf(PUSH_KIND.LAND);
  const { hill, shade } = hillPoints(isPushed ? height * LOW_BAND.SHARE : height, foot);
  return `<svg class="push-drawing" viewBox="0 0 ${DRAWING_WIDTH} ${foot + GROUND}" aria-hidden="true">
    ${skyHtml(foot)}
    ${FAR_HILLS.map((range) => farHillsHtml(range, foot)).join('')}
    <polygon class="push-hill" points="${hill}"/><polygon class="push-hill__shade" points="${shade}"/>
    ${isPushed ? '' : levelLinesHtml(foot)}
    ${groundHtml(foot)}</svg>`;
}

/* ---------- Moving a drawing ---------- */

/** Moves the drawing to `heights`, and marks the line now passed (`level`, 0 for none). */
export function moveDrawing(drawing, kind, heights, level) {
  if (kind === PUSH_KIND.CARDS) {
    drawing.querySelectorAll('.push-card').forEach((card, column) => {
      card.setAttribute('transform', cardPlace(column, heights[column]));
    });
  } else {
    const { hill, shade } = hillPoints(heights[0], footOf(kind));
    drawing.querySelector('.push-hill').setAttribute('points', hill);
    drawing.querySelector('.push-hill__shade').setAttribute('points', shade);
  }
  for (const line of drawing.querySelectorAll('.push-line')) {
    line.classList.toggle('push-line--passed', Number(line.dataset.level) === level);
  }
}
