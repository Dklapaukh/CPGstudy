/*
 * Push the land up to say how sure you are (feature 37, DD-J, DD-Q), pure logic: how far a push has
 * gone, which line it is past, and how the drawing springs back. Heights are in the drawing's own
 * units, up from its ground line (views/pushDrawings.js); the finger is followed in views/pushPad.js.
 * Depends on constants.js.
 */
import { RATING } from './constants.js';

/**
 * The heights of the three lines, the least height that counts as past each (the first is easy to
 * reach), and the height at rest.
 */
export const LAND = { lines: [63, 126, 189], passedAt: [46, 95, 158], rest: 22 };
const FELT_MARGIN = 5; // back over a line by this much before it counts, so a still finger ticks once
const HELD_LIFT = 14; // under a finger it stands a little higher before it is pushed
const ABOVE_LINE = 10; // how far past its line it stands once given
const STIFFNESS = 0.25; // past the last line it follows this share of the finger

/** How sure you say you are, by the line passed; each gives the rating of "Got it" (DD-J). */
export const SURENESS = [
  { level: 1, label: 'A guess', rating: RATING.HARD },
  { level: 2, label: 'Fairly sure', rating: RATING.GOOD },
  { level: 3, label: 'Certain', rating: RATING.EASY },
];
export const surenessOf = (level) => SURENESS.find((sureness) => sureness.level === level) || null;

/** The line passed at a height: 0 for none, then 1, 2, 3. */
export const levelAt = (height) => LAND.passedAt.filter((least) => height >= least).length;

/**
 * The line a finger feels it is past (MO-M): `felt` is the one before this move. It changes, so the
 * phone ticks, once each time a line is crossed, either way; a finger trembling on a line does not
 * cross it again.
 */
export function feltLevel(felt, height) {
  const level = levelAt(height);
  return level > felt ? level : Math.min(felt, levelAt(height + FELT_MARGIN));
}

/** How tall the land stands with the finger `up` from where it started. */
export function pushedHeight(up) {
  const top = LAND.lines.at(-1);
  const height = up <= top ? up : top + (up - top) * STIFFNESS;
  return Math.max(LAND.rest + HELD_LIFT, height);
}

/** The height once given: just past line `level`. */
export const answeredHeight = (level) => LAND.lines[level - 1] + ABOVE_LINE;

// The spring: quick and firm under a finger, softer when let go (from the prototype).
const HELD_SPRING = { pull: 900, drag: 46 };
const FREE_SPRING = { pull: 190, drag: 18 };
const LONGEST_FRAME = 0.032; // seconds: after a pause the drawing carries on rather than jumping
const SPRING_STEPS = 3; // small steps keep the spring steady
const STILL = { SPEED: 0.6, DISTANCE: 0.2 };

/** `part` ({ height, speed }) after `seconds` of springing towards `target`; at rest once there. */
export function springTowards(part, target, seconds, isHeld) {
  const { pull, drag } = isHeld ? HELD_SPRING : FREE_SPRING;
  const step = Math.min(LONGEST_FRAME, seconds) / SPRING_STEPS;
  let { height, speed } = part;
  for (let i = 0; i < SPRING_STEPS; i++) {
    speed += (pull * (target - height) - drag * speed) * step;
    height += speed * step;
  }
  const isStill = Math.abs(speed) < STILL.SPEED && Math.abs(height - target) < STILL.DISTANCE;
  return isStill ? { height: target, speed: 0 } : { height, speed };
}
