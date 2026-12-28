/*
 * The ampoules, vials and saline of "Draw up the dose", drawn on canvas standing up in a box 100 wide
 * and 200 high, in the style of the syringes (syringeDrawing.js). Every one stands on the same foot, and
 * all but a smaller one (`size`) open at the same height, so the needle goes into any of them. Depends
 * on ampouleLooks.js, benchShapes.js, drawUpBench.js and the data passed in.
 */
import { SHAPE, lookOf } from './ampouleLooks.js';
import { ampouleOf } from '../drawUpBench.js';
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
  drawnAt,
} from './benchShapes.js';

export const AMPOULE_BOX = { width: 100, height: 200, foot: 196 };
const MIDDLE = AMPOULE_BOX.width / 2;
const OPENING = 66;
const VIAL_HALF = 34;
const MOST_LINE_STEP = 20;
const PLASTIC_HALF = 30;
const PORTS = { needle: 50, drip: 72 }; // across a bag: the needle goes in the first
const INK = '#1b222c';
const PAPER = '#fdfdfb';
const AMBER = shaded({ dark: '#6b3a17', light: '#c98a4d', colour: '#99591f' });
const AMBER_FLUID = shaded({ dark: '#59300f', light: '#b87536', colour: '#874a16' });
const POWDER = shaded({ dark: '#d9d5c8', light: '#fffefa', colour: '#f1eee4' });
const POWDER_TOP = 128; // a powder does not fill its vial
const ADDED_LABEL = { top: 146, height: 42, colour: '#ffe45c', edge: '#8a6d00' };
const STRIP_FOOT = 0.2; // how much of a strip its lower end is
const TAB = [
  [0, '#c9d3dc'],
  [0.3, '#f8fafb'],
  [1, '#c3cdd7'],
];

/* ---------- Outlines ---------- */

/** The body from its opening to its foot, with a shoulder at `shoulder` and round corners at the foot. */
function bodyPath({ neck, half, shoulder, bottom, corner }) {
  const left = MIDDLE - half;
  const right = MIDDLE + half;
  const path = new Path2D();
  path.moveTo(MIDDLE - neck, OPENING);
  path.bezierCurveTo(MIDDLE - neck, shoulder - 8, left, shoulder - 9, left, shoulder + 8);
  path.lineTo(left, bottom - corner);
  path.quadraticCurveTo(left, bottom, left + corner, bottom);
  path.lineTo(right - corner, bottom);
  path.quadraticCurveTo(right, bottom, right, bottom - corner);
  path.lineTo(right, shoulder + 8);
  path.bezierCurveTo(right, shoulder - 9, MIDDLE + neck, shoulder - 8, MIDDLE + neck, OPENING);
  path.closePath();
  return path;
}

/** An ampoule's neck, snapped off when it is opened: a bulb that narrows to a round tip. */
function neckPath() {
  const path = new Path2D();
  path.moveTo(42.5, OPENING + 1);
  path.bezierCurveTo(42, 61, 38, 60, 38, 53);
  path.bezierCurveTo(38, 43, 41.5, 32, 41.5, 16);
  path.bezierCurveTo(41.5, 3, 58.5, 3, 58.5, 16);
  path.bezierCurveTo(58.5, 32, 62, 43, 62, 53);
  path.bezierCurveTo(62, 60, 58, 61, 57.5, OPENING + 1);
  path.closePath();
  return path;
}

/** The outline, label place and label direction of each shape: { half, body, fillTop, label }. */
const OUTLINES = {
  [SHAPE.AMPOULE]: ({ halfWidth }) => ({
    half: halfWidth,
    body: { neck: 8, half: halfWidth, shoulder: 84, bottom: 192, corner: 8 },
    fillTop: 82,
    label: { top: 98, height: 80 },
  }),
  [SHAPE.VIAL]: () => ({
    half: VIAL_HALF,
    body: { neck: 18, half: VIAL_HALF, shoulder: 96, bottom: 193, corner: 8 },
    fillTop: 98,
    label: { top: 110, height: 72, isAcross: true },
  }),
  [SHAPE.PLASTIC]: () => ({
    half: PLASTIC_HALF,
    body: { neck: 9, half: PLASTIC_HALF, shoulder: 78, bottom: 195, corner: 14 },
    fillTop: 84,
    label: { top: 104, height: 70, inset: 3, isAcross: true },
  }),
  [SHAPE.SALINE]: ({ halfWidth }) => ({
    half: halfWidth,
    body: { neck: 9, half: halfWidth, shoulder: 74, bottom: 194, corner: 15 },
    fillTop: 74,
    label: { top: 88, height: 86, inset: 4 },
  }),
  [SHAPE.BAG]: ({ halfWidth }) => ({
    half: halfWidth,
    body: { neck: halfWidth - 8, half: halfWidth, shoulder: 72, bottom: 195, corner: 12 },
    fillTop: 74,
    label: { top: 92, height: 84, inset: 8, isAcross: true },
  }),
};

/* ---------- Above the opening ---------- */

/** An ampoule's neck with its coloured rings and the dot that says where to press. */
function drawNeck(pen, { rings = [], dot, isAmber }) {
  const path = neckPath();
  pen.fillStyle = across(pen, 36, 28, isAmber ? AMBER : CLEAR);
  pen.fill(path);
  pen.save();
  pen.clip(path);
  rings.forEach((colour, index) => {
    pen.fillStyle = colour;
    pen.fillRect(36, 38 - index * 9, 28, 5);
  });
  box(pen, 45, 10, 3, 46, 1.5, 'rgba(255, 255, 255, 0.55)');
  pen.restore();
  if (!dot) return;
  pen.fillStyle = dot;
  pen.beginPath();
  pen.arc(53, 54, 2.6, 0, 7);
  pen.fill();
}

/** A vial's crimped collar, with its flip cap until it is opened and then the rubber under it. */
function drawVialTop(pen, { cap, crimp }, isOpen) {
  if (isOpen) shadedBox(pen, 38, OPENING - 2, 24, 5, 1.5, RUBBER);
  shadedBox(pen, 26, OPENING, 48, 18, [3, 3, 1.5, 1.5], shaded(crimp));
  if (isOpen) return;
  shadedBox(
    pen,
    23,
    OPENING - 11,
    54,
    12,
    [5, 5, 2, 2],
    shaded({ dark: cap, light: cap, colour: cap }),
  );
  box(pen, 27, OPENING - 9, 46, 2.5, 1.2, 'rgba(255, 255, 255, 0.4)');
}

/** The twist-off tab of the big plastic ampoule: eight-sided. */
function drawRoundTab(pen) {
  shadedBox(pen, 43, 46, 14, OPENING - 45, 1, CLEAR);
  [
    [24, TAB],
    [17, SOLID],
  ].forEach(([radius, stops]) => {
    pen.fillStyle = across(pen, MIDDLE - radius, radius * 2, stops);
    pen.beginPath();
    for (let corner = 0; corner < 8; corner++) {
      const angle = ((corner + 0.5) * Math.PI) / 4;
      pen.lineTo(MIDDLE + radius * Math.cos(angle), 27 + radius * Math.sin(angle));
    }
    pen.fill();
  });
}

/** The twist-off tab of a saline ampoule. */
function drawSquareTab(pen) {
  shadedBox(pen, 27, 6, 46, 40, 4, SOLID);
  shadedBox(pen, 43, 44, 14, OPENING - 43, 1, CLEAR);
}

/** The two ports of a bag, blue for adding to it. They stay on when the needle is in. */
function drawPorts(pen) {
  [
    [PORTS.needle, shaded({ dark: '#123a92', light: '#4d7fe0', colour: '#1f4fc0' })],
    [PORTS.drip, SOLID],
  ].forEach(([x, stops]) => {
    shadedBox(pen, x - 7, 54, 14, OPENING - 52, 1, CLEAR);
    shadedBox(pen, x - 9, 40, 18, 15, 3, stops);
  });
}

/** What is above the opening: it goes when it is opened, but for a vial's collar and a bag's ports. */
function drawTop(pen, look, isOpen) {
  if (look.shape === SHAPE.VIAL) drawVialTop(pen, look, isOpen);
  else if (look.shape === SHAPE.BAG) drawPorts(pen);
  else if (isOpen) return;
  else if (look.shape === SHAPE.AMPOULE) drawNeck(pen, look);
  else if (look.shape === SHAPE.PLASTIC) drawRoundTab(pen);
  else drawSquareTab(pen);
}

/* ---------- Labels ---------- */

/** One line of words, narrowed to fit its room: { words, y, size, weight, ink }. */
function writeLine(pen, font, room, { words, x = 0, y, size, weight = 700, ink = INK }) {
  pen.font = `${weight} ${size}px ${font}`;
  pen.fillStyle = ink;
  const width = Math.min(room, pen.measureText(words).width);
  pen.fillText(words, x, y, room);
  return width;
}

/** A line of words on its coloured pill, or with none when there is no colour for one. */
function writeOnPill(pen, font, room, pill, line) {
  if (pill) {
    pen.font = `${line.weight || 700} ${line.size}px ${font}`;
    const width = Math.min(room, pen.measureText(line.words).width + 9);
    const height = line.size + 4;
    box(pen, -width / 2, line.y - height / 2 - 0.5, width, height, height / 2, pill);
  }
  writeLine(pen, font, pill ? room - 7 : room, line);
}

/** Colours the label's edges, and returns the place left between them: { x, y, width, height }. */
function drawStrips(pen, font, strips, percent, place) {
  const left = { ...place };
  strips.forEach(({ side, size, colour, foot, text, hasPercent }) => {
    const isBeside = side === 'left' || side === 'right';
    const width = isBeside ? size : left.width;
    const height = isBeside ? left.height : size;
    const x = side === 'right' ? left.x + left.width - size : left.x;
    const y = side === 'bottom' ? left.y + left.height - size : left.y;
    box(pen, x, y, width, height, 0, colour);
    if (foot) box(pen, x, y + height * (1 - STRIP_FOOT), width, height * STRIP_FOOT, 0, foot);
    const words = hasPercent ? percent : text;
    if (words) {
      pen.save();
      pen.translate(x + width / 2, y + height / 2 + 0.5);
      const ink = hasPercent ? '#fff' : INK;
      writeLine(pen, font, width - 6, { words, y: 0, size: height * 0.7, weight: 800, ink });
      pen.restore();
    }
    if (isBeside) left.width -= size;
    else left.height -= size;
    if (side === 'left') left.x += size;
    if (side === 'top') left.y += size;
  });
  return left;
}

/** Bars across the foot of a label, as many have. */
function drawBarcode(pen, place) {
  const height = 9;
  const y = place.y + place.height - height - 2;
  pen.fillStyle = INK;
  [2, 1, 3, 1, 2, 3, 1, 2, 1, 3].reduce((x, width, index) => {
    if (x + width < place.x + place.width - 3) pen.fillRect(x, y, width, height);
    return x + width + 1.2 + (index % 2);
  }, place.x + 4);
  return { ...place, height: place.height - height - 3 };
}

const strengthText = ({ amount, unit, holds }) => `${amount} ${unit} in ${holds} ml`;

/** A medicine's name and strength along the ampoule, reading up it. */
function writeAlong(pen, font, ampoule, label, place) {
  const room = place.height - 4;
  const percent = label.percent && ampoule.percent;
  pen.translate(place.x + place.width / 2, place.y + place.height / 2);
  pen.rotate(-Math.PI / 2);
  const line = { weight: 800, size: 13.5, ink: label.name };
  if (percent) {
    writeLine(pen, font, room - 22, { ...line, words: ampoule.name, x: -11, y: -8 });
    writeLine(pen, font, 20, {
      ...line,
      words: percent,
      x: room / 2 - 10,
      y: -8,
      ink: label.percent,
    });
  } else {
    writeOnPill(pen, font, room, label.namePill, { ...line, words: ampoule.name, y: -8 });
  }
  const strength = { words: strengthText(ampoule), y: 9.5, size: 11, ink: label.strength };
  writeOnPill(pen, font, room, label.pill, strength);
}

/** A name with the amount and the volume under it, across a wide label. */
function writeAcross(pen, font, ampoule, label, place) {
  const room = place.width - 5;
  const { amount, unit, holds, name, isPowder } = ampoule;
  pen.translate(place.x + place.width / 2, place.y);
  const words = name.split(' ');
  const size = words.length > 1 ? 11 : 12.5;
  const first = label.nameBand ? 9 : size * 0.85 + 1;
  if (label.nameBand) box(pen, -place.width / 2, 0, place.width, 18, 0, label.nameBand);
  words.forEach((word, index) =>
    writeLine(pen, font, room, {
      words: word,
      y: first + index * size,
      size,
      weight: 800,
      ink: label.name,
    }),
  );
  const foot = first + (words.length - 1) * size + size / 2 + (label.nameBand ? 4 : 0);
  const step = Math.min(MOST_LINE_STEP, (place.height - foot) / 2);
  const strength = { size: 13, y: foot + step * 0.52 };
  if (!amount) {
    writeLine(pen, font, room, { ...strength, words: `${holds} ml` });
    return;
  }
  const amountLine = { ...strength, words: `${amount} ${unit}`, ink: label.strength };
  writeOnPill(pen, font, room, label.pill, amountLine);
  const under = isPowder ? 'powder' : `in ${holds} ml`;
  writeLine(pen, font, room, { words: under, y: foot + step * 1.42, size: 12 });
}

/** The saline's own label: half green, its strength and size below its name. */
function writeSaline(pen, font, holds, place) {
  box(pen, place.x, place.y, place.width * 0.54, place.height, 0, '#4fae35');
  pen.translate(place.x + place.width / 2, place.y + place.height / 2);
  pen.rotate(-Math.PI / 2);
  const { height, width } = place;
  writeLine(pen, font, height - 6, {
    words: 'Sodium chloride',
    y: -width * 0.24,
    size: 10,
    weight: 800,
  });
  writeLine(pen, font, height / 2, { words: '0.9%', x: -height * 0.25, y: width * 0.25, size: 13 });
  writeLine(pen, font, height / 2, {
    words: `${holds} ml`,
    x: height * 0.23,
    y: width * 0.25,
    size: 13,
  });
}

/** Where the label is: { x, y, width, height }. */
function labelPlace({ half, label: { top, height, inset = 0 } }) {
  return { x: MIDDLE - half + inset, y: top, width: (half - inset) * 2, height };
}

/** The label, which the needle goes behind. */
function drawLabel(pen, id, look, outline, font) {
  const ampoule = ampouleOf(id);
  const { label } = look;
  const place = labelPlace(outline);
  pen.save();
  pen.beginPath();
  pen.rect(place.x, place.y, place.width, place.height);
  pen.clip();
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  box(pen, place.x, place.y, place.width, place.height, 0, label.paper || PAPER);
  if (look.shape === SHAPE.SALINE) {
    writeSaline(pen, font, ampoule.holds, place);
  } else {
    let left = drawStrips(pen, font, label.strips || [], ampoule.percent, place);
    if (label.hasBarcode) left = drawBarcode(pen, left);
    const write = outline.label.isAcross ? writeAcross : writeAlong;
    write(pen, font, ampoule, label, left);
  }
  pen.restore();
}

/** The label stuck on a bag once a medicine is in it: its name and the ml put in (DU-AD). */
function drawAddedLabel(pen, font, half, added) {
  if (!added?.length) return;
  const { top, height, colour, edge } = ADDED_LABEL;
  const step = height / (added.length * 2);
  pen.save();
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  box(pen, MIDDLE - half, top, half * 2, height, 2, edge);
  box(pen, MIDDLE - half + 1.5, top + 1.5, half * 2 - 3, height - 3, 1, colour);
  added.flat().forEach((words, index) => {
    const y = top + step * (index + 0.5);
    writeLine(pen, font, half * 2 - 7, {
      words,
      x: MIDDLE,
      y,
      size: Math.min(15, step),
      weight: 800,
    });
  });
  pen.restore();
}

/* ---------- The whole ampoule ---------- */

/** The glass and what is in it: fluid, `full` 0 to 1, and a powder not yet dissolved. */
function drawBody(pen, look, { half, body, fillTop }, full, hasPowder) {
  const path = bodyPath(body);
  const left = MIDDLE - half;
  pen.save();
  castShadow(pen, 5);
  pen.fillStyle = '#dfe5ea';
  pen.fill(path);
  pen.restore();
  pen.fillStyle = across(pen, left, half * 2, look.isAmber ? AMBER : CLEAR);
  pen.fill(path);
  pen.save();
  pen.clip(path);
  const fill = (top, stops) => {
    pen.fillStyle = across(pen, left, half * 2, stops);
    pen.fillRect(left, top, half * 2, body.bottom - top);
  };
  const level = body.bottom - (body.bottom - fillTop) * full;
  const dissolved = look.isYellow && !hasPowder ? YELLOW_FLUID : FLUID;
  if (full > 0) fill(level, look.isAmber ? AMBER_FLUID : dissolved);
  if (hasPowder) fill(POWDER_TOP, POWDER);
  pen.restore();
}

/** Draws an ampoule at its own size beside the others, on the same foot. */
function atItsSize(pen, { size = 1 }, draw) {
  drawnAt(pen, MIDDLE * (1 - size), AMPOULE_BOX.foot * (1 - size), size, draw);
}

/**
 * An ampoule by its id; `full` is how much fluid is in it, 0 to 1 (none in a new powder), and
 * `hasPowder` whether its powder is still to be dissolved. `added` is what a bag's own label says.
 */
export function drawAmpoule(pen, id, options) {
  const { isPowder = false } = ampouleOf(id);
  const { full = isPowder ? 0 : 1, hasPowder = isPowder, isOpen = false, added, font } = options;
  const look = lookOf(id);
  const outline = OUTLINES[look.shape](look);
  const { body, half } = outline;
  const shine = body.shoulder + 8;
  atItsSize(pen, look, () => {
    drawBody(pen, look, outline, full, hasPowder);
    box(
      pen,
      MIDDLE - half + 4,
      shine,
      3,
      body.bottom - shine - 12,
      1.5,
      'rgba(255, 255, 255, 0.5)',
    );
    drawTop(pen, look, isOpen);
    drawLabel(pen, id, look, outline, font);
    drawAddedLabel(pen, font, half, added);
  });
}

/** The parts of an open ampoule in front of its needle: a vial's collar, a bag's ports, the label. */
export function drawAmpouleFront(pen, id, { added, font }) {
  const look = lookOf(id);
  atItsSize(pen, look, () => {
    if (look.shape === SHAPE.VIAL || look.shape === SHAPE.BAG) drawTop(pen, look, true);
    const outline = OUTLINES[look.shape](look);
    drawLabel(pen, id, look, outline, font);
    drawAddedLabel(pen, font, outline.half, added);
  });
}
