/*
 * Push up to answer (feature 37, Phase 3), pure logic: how far a push has gone, which answer it is
 * on, and how the drawing springs back. Heights are in the drawing's own units, up from its ground
 * line (views/pushDrawings.js); the finger is followed in views/pushPad.js.
 * Two pushes: PUSH_KIND.CARDS, one of four index cards past one line (Guideline quiz number
 * questions, DD-R), and PUSH_KIND.LAND, the land raised past up to three lines to say how sure you
 * are (Medicines quiz, DD-J, DD-Q). Depends on constants.js.
 */
import { RATING } from './constants.js';

export const PUSH_KIND = { CARDS: 'cards', LAND: 'land' };
/**
 * Each push: how many stand side by side, the heights of its lines, the least height that counts as
 * past each line (the first of several is easy to reach), and the height at rest.
 */
export const PUSHES = {
  [PUSH_KIND.CARDS]: { columns: 4, lines: [118], passedAt: [118], rest: 14 },
  [PUSH_KIND.LAND]: { columns: 1, lines: [63, 126, 189], passedAt: [46, 95, 158], rest: 22 },
};
const HELD_LIFT = 14; // the one under the finger stands a little higher before it is pushed
const CHOSEN_LIFT = 22; // and one chosen by a tap higher still
const ABOVE_LINE = 10; // how far past its line an answer stands once given
const STIFFNESS = 0.25; // past the last line it follows this share of the finger

/** How sure you say you are, by the line passed; each gives the rating of "Got it" (DD-J). */
export const SURENESS = [
  { level: 1, label: 'A guess', rating: RATING.HARD },
  { level: 2, label: 'Fairly sure', rating: RATING.GOOD },
  { level: 3, label: 'Certain', rating: RATING.EASY },
];
export const surenessOf = (level) => SURENESS.find((sureness) => sureness.level === level) || null;

/** The line passed at a height: 0 for none, then 1, 2, 3. */
export const levelAt = (kind, height) =>
  PUSHES[kind].passedAt.filter((least) => height >= least).length;

/** The answer under a finger, from its place across the drawing (0 to 1). */
export function columnAt(kind, share) {
  const { columns } = PUSHES[kind];
  return Math.min(columns - 1, Math.max(0, Math.floor(share * columns)));
}

/** How tall the pushed one stands with the finger `up` from where it started. */
export function pushedHeight(kind, up) {
  const { lines, rest } = PUSHES[kind];
  const top = lines.at(-1);
  const height = up <= top ? up : top + (up - top) * STIFFNESS;
  return Math.max(rest + HELD_LIFT, height);
}

/** Every height with nothing pushed; `chosen` is the column a tap has chosen, or null. */
export function restingHeights(kind, chosen = null) {
  const { columns, rest } = PUSHES[kind];
  return Array.from({ length: columns }, (_, column) =>
    column === chosen ? rest + CHOSEN_LIFT : rest,
  );
}

/** Every height once answered: `column` stands just past line `level`, the others rest. */
export function answeredHeights(kind, column, level) {
  const heights = restingHeights(kind);
  heights[column] = PUSHES[kind].lines[level - 1] + ABOVE_LINE;
  return heights;
}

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

// Answers that fit side by side under the cards: "150-200 micrograms", "4 drops/second".
const LONGEST_SHORT_ANSWER = 22;
const LONGEST_SHORT_WORD = 12;

/** True for a question that can be pushed: a number question with four short answers (DD-H). */
export function canPushAnswer(step) {
  if (step.type !== 'number' || step.choices.length !== PUSHES[PUSH_KIND.CARDS].columns)
    return false;
  const isShort = (choice) =>
    choice.length <= LONGEST_SHORT_ANSWER &&
    choice.split(' ').every((word) => word.length <= LONGEST_SHORT_WORD);
  return step.choices.every(isShort);
}
