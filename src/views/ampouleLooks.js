/*
 * What each ampoule and vial of "Draw up the dose" looks like: its shape and colours, taken from
 * photos of the ones the owner's service stocks, without their brand marks (DU-P); oxytocin's (DU-U) and
 * the litre bag's (DU-AB) are from their makers' pictures. What the labels say comes from
 * content/dose-volumes.js. One not here yet has PLAIN. No dependencies.
 *
 * `isYellow` is a powder that turns yellow when it is dissolved.
 * A look: { shape, size, halfWidth, isAmber, rings (colours up the neck), dot, cap, crimp, label }.
 *   shape   SHAPE; an ampoule's `halfWidth` is in the 100 by 200 box all are drawn in
 *   size    of the whole ampoule beside the others: 1 if not given
 *   label   { paper, strips: [{ side, size, colour, foot }], name, namePill, strength, pill }: strips
 *           along its edges (`foot`: the colour of a strip's lower end), the inks of the name and
 *           strength, and a colour behind each
 */
export const SHAPE = {
  AMPOULE: 'ampoule',
  VIAL: 'vial',
  PLASTIC: 'plastic',
  SALINE: 'saline',
  BAG: 'bag',
};

const BLUE_DOT = '#2f6fc4';
const SILVER = { dark: '#8d949c', light: '#eef0f2', colour: '#b9bfc6' };

// The gold edge with a brown end that one maker's labels have.
const GOLD_STRIP = { side: 'left', size: 8, colour: '#b08a24', foot: '#7d3416' };

// The part of a clear bag that is printed on, so its words can be read.
const BAG_PANEL = 'rgba(255, 255, 255, 0.86)';

const PLAIN = { shape: SHAPE.AMPOULE, halfWidth: 24, label: {} };

const LOOKS = {
  adenosine: {
    shape: SHAPE.VIAL,
    cap: '#1f56c0',
    crimp: SILVER,
    label: {
      strips: [{ side: 'bottom', size: 4, colour: '#4c8a22' }],
      pill: '#4c8a22',
      strength: '#fff',
    },
  },
  adrenaline: {
    shape: SHAPE.AMPOULE,
    halfWidth: 23,
    isAmber: true,
    rings: ['#a9b79a'],
    dot: '#e9e4d8',
    label: { hasBarcode: true },
  },
  amiodarone: {
    shape: SHAPE.AMPOULE,
    halfWidth: 27,
    rings: ['#2f6b35'],
    dot: '#cf2a26',
    label: { pill: '#d993ab' },
  },
  atropine: {
    shape: SHAPE.AMPOULE,
    halfWidth: 24,
    rings: ['#ffffff'],
    dot: BLUE_DOT,
    label: { strips: [GOLD_STRIP] },
  },
  calcium: {
    shape: SHAPE.VIAL,
    cap: '#0f7a55',
    crimp: SILVER,
    label: { strips: [{ side: 'left', size: 7, colour: '#a9a13a' }] },
  },
  droperidol: {
    shape: SHAPE.AMPOULE,
    halfWidth: 25,
    isAmber: true,
    rings: ['#b3202f', '#d3bf4e'],
    label: { namePill: '#f4a878', strength: '#1f2f78' },
  },
  fentanyl: {
    shape: SHAPE.AMPOULE,
    halfWidth: 24,
    rings: ['#1f3f96', '#b3202c', '#b3202c'],
    label: { strips: [{ side: 'bottom', size: 10, colour: '#17967f' }], pill: '#d3d5d6' },
  },
  ketamine: {
    shape: SHAPE.VIAL,
    cap: '#118a4c',
    crimp: SILVER,
    label: {
      strips: [
        { side: 'top', size: 9, colour: '#e2562a' },
        { side: 'bottom', size: 12, colour: '#20262e' },
      ],
      pill: '#e2562a',
      strength: '#fff',
    },
  },
  labetalol: {
    shape: SHAPE.AMPOULE,
    halfWidth: 32,
    rings: ['#c93434', '#23479e'],
    dot: '#23479e',
    label: { paper: '#f0f3f5', strips: [{ side: 'top', size: 13, colour: '#3f9fb8' }] },
  },
  levetiracetam: { shape: SHAPE.VIAL, cap: '#f08a1c', crimp: SILVER, label: {} },
  lignocaine: {
    shape: SHAPE.AMPOULE,
    halfWidth: 26,
    dot: BLUE_DOT,
    label: {
      name: '#8a3416',
      percent: '#2f7d1c',
      strips: [{ side: 'bottom', size: 5, colour: '#b35a2b' }],
    },
  },
  magnesium: {
    shape: SHAPE.AMPOULE,
    halfWidth: 28,
    rings: ['#20252b', '#a3a19b', '#2f5fc0'],
    dot: '#23479e',
    label: { strips: [GOLD_STRIP] },
  },
  midazolam: {
    shape: SHAPE.AMPOULE,
    halfWidth: 25,
    dot: BLUE_DOT,
    label: { pill: '#6b3fa0', strength: '#fff' },
  },
  naloxone: {
    shape: SHAPE.AMPOULE,
    halfWidth: 23,
    rings: ['#d5321f', '#d5321f'],
    dot: BLUE_DOT,
    label: { hasBarcode: true },
  },
  ondansetron: {
    shape: SHAPE.AMPOULE,
    halfWidth: 24,
    label: { strength: '#b01e2e', strips: [{ side: 'right', size: 3, colour: '#b01e2e' }] },
  },
  oxytocin: {
    shape: SHAPE.AMPOULE,
    halfWidth: 24,
    rings: ['#7fd0bd', '#e0cc2a'],
    dot: '#cf2a26',
    label: { strips: [{ side: 'bottom', size: 8, colour: '#5a2530' }], strength: '#7a2436' },
  },
  rocuronium: {
    shape: SHAPE.VIAL,
    cap: '#f2cf1d',
    crimp: { dark: '#7d1219', light: '#d8474f', colour: '#a81a24' },
    label: {
      strips: [
        { side: 'top', size: 12, colour: '#ef6a45', text: 'Paralysing agent' },
        { side: 'bottom', size: 4, colour: '#ef6a45' },
      ],
      name: '#c23f1c',
      pill: '#d0492a',
      strength: '#fff',
    },
  },
  ropivacaine: {
    shape: SHAPE.PLASTIC,
    label: {
      strips: [{ side: 'top', size: 15, colour: '#1f45a5', hasPercent: true }],
      paper: '#f6f7f2',
      nameBand: '#cbd72c',
    },
  },
  tranexamic: {
    shape: SHAPE.AMPOULE,
    halfWidth: 28,
    label: { strips: [{ side: 'bottom', size: 12, colour: '#1f2f5c' }] },
  },
  saline10: { shape: SHAPE.SALINE, size: 0.78, halfWidth: 27, label: {} },
  saline20: { shape: SHAPE.SALINE, halfWidth: 31, label: {} },
  cefazolin: {
    shape: SHAPE.VIAL,
    cap: '#1c3f94',
    crimp: SILVER,
    isYellow: true,
    label: { nameBand: '#2a1d52', name: '#fff', strength: '#2a1d52' },
  },
  ceftriaxone: {
    shape: SHAPE.VIAL,
    cap: '#d23a26',
    crimp: SILVER,
    isYellow: true,
    label: { nameBand: '#b5cfa0', name: '#27501a', strength: '#27501a' },
  },
  // The litre bag is from its maker's picture (DU-AB): tall and clear, with the print on the bag.
  salineBag: { shape: SHAPE.BAG, size: 0.85, halfWidth: 38, label: { paper: BAG_PANEL } },
  glucoseBag: { shape: SHAPE.BAG, size: 0.64, halfWidth: 42, label: { paper: BAG_PANEL } },
  // Photographed, but not asked yet (docs/draw-up.md): doses that are ranges or infusions.
  gtn: {
    shape: SHAPE.AMPOULE,
    halfWidth: 28,
    rings: ['#168a35', '#cf2a1e', '#f4f1ea'],
    dot: BLUE_DOT,
    label: { hasBarcode: true, pill: '#1b1f26', strength: '#fff' },
  },
  metaraminol: {
    shape: SHAPE.AMPOULE,
    halfWidth: 23,
    dot: '#8c2b20',
    label: {
      strips: [
        { side: 'bottom', size: 4, colour: '#7fb032' },
        { side: 'bottom', size: 4, colour: '#1d4a9c' },
      ],
    },
  },
  morphine: {
    shape: SHAPE.AMPOULE,
    halfWidth: 23,
    isAmber: true,
    rings: ['#1f4a38', '#1f4a38'],
    label: { strips: [{ side: 'right', size: 2, colour: '#4f93c4' }], pill: '#f2a55c' },
  },
};

/** The look of the ampoule with this id. */
export const lookOf = (id) => LOOKS[id] || PLAIN;

/** True when some contents, { id: how much }, are yellow: an antibiotic is in them (DU-AE). */
export const isYellowWith = (contents) =>
  Object.keys(contents).some((id) => contents[id] > 0 && lookOf(id).isYellow);
