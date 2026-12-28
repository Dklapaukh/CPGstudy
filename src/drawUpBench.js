/*
 * Drawing up a dose by hand (feature 38, docs/draw-up.md): the bench, which is one syringe and the
 * ampoules tapped onto its needle, and marking what was drawn up, diluted and given. Pure: works on
 * the plain `bench` object it is passed, so an unfinished round can be kept. Depends on
 * content/dose-volumes.js.
 *
 * A bench is { size, stage, volume, contents, needleIn, left, opened, made, message }:
 *   size      the syringe picked, in ml (0: none yet)
 *   stage     BENCH_STAGE.DRAW, then GIVE once the needle is off
 *   volume    ml in the syringe; `contents` is the ml of each ampoule's fluid in it, by id
 *   needleIn  null, or the ampoule on the needle: { id, startLeft, startVolume, startContents }
 *   left      ml left in the open ampoule of each id; `opened` is how many were opened
 *   made      what was in the syringe when the dose was ready: { volume, contents, opened }
 *   message   what to do next, in words
 */
import { ampoules } from '../content/dose-volumes.js';

export const BENCH_STAGE = { DRAW: 'draw', GIVE: 'give' };

/**
 * The syringes by size in ml: the last mark (`max`), ml between marks (`mark`) and between the places
 * the plunger stops (`stop`): on the wider ones also halfway between two marks, as in the hand, so
 * that 2.5 ml can be given from a syringe marked every 0.2 ml.
 */
export const SYRINGES = {
  1: { max: 1, mark: 0.01, stop: 0.01 },
  3: { max: 3, mark: 0.1, stop: 0.1 },
  5: { max: 5, mark: 0.2, stop: 0.1 },
  10: { max: 10, mark: 0.2, stop: 0.1 },
  20: { max: 20, mark: 1, stop: 0.5 },
  50: { max: 60, mark: 1, stop: 0.5 },
};
export const BENCH_SIZES = Object.keys(SYRINGES).map(Number);

/** The saline ampoules on every bench. */
export const SALINES = {
  saline10: { name: '0.9% saline', holds: 10 },
  saline20: { name: '0.9% saline', holds: 20 },
};
const isSaline = (id) => id in SALINES;

/** The ampoule with this id, a medicine's or saline. */
export const ampouleOf = (id) => SALINES[id] || ampoules[id];

/** The ids of the ampoules on a question's bench: its medicines, then the saline. */
export const benchAmpoules = ({ prep }) => [...prep.ampoules, ...Object.keys(SALINES)];

const VOLUME_PLACES = 1000;
const SHOWN_PLACES = 100;
const CLOSE_ENOUGH = 0.001; // of the amount: only floating point dust is forgiven

const tidy = (value) => Math.round(value * VOLUME_PLACES) / VOLUME_PLACES;
const shown = (value) => Math.round(value * SHOWN_PLACES) / SHOWN_PLACES;
const isSame = (one, other) => Math.abs(one - other) <= CLOSE_ENOUGH * Math.max(one, other);
const isEnough = (has, needs) => has > needs || isSame(has, needs);
const sum = (values) => values.reduce((total, value) => total + value, 0);

/* ---------- Drawing up and giving ---------- */

/** An empty bench, before a syringe is picked. */
export const newBench = () => ({
  size: 0,
  stage: BENCH_STAGE.DRAW,
  volume: 0,
  contents: {},
  needleIn: null,
  left: {},
  opened: {},
  made: null,
  message: 'Pick a syringe.',
});

/** Takes a syringe of `size` ml from the shelf. */
export function pickSyringe(bench, size) {
  if (bench.size || !SYRINGES[size]) return;
  bench.size = size;
  bench.message = 'Tap the ampoule you want on the needle.';
}

/**
 * Taps an ampoule: onto the needle, or off it when it is there and not empty. One already open is
 * used up before another is opened.
 */
export function tapAmpoule(bench, id) {
  if (!bench.size || bench.stage !== BENCH_STAGE.DRAW) return;
  if (bench.needleIn?.id === id && bench.left[id] > 0) {
    bench.needleIn = null;
    bench.message = 'Needle out. Pushing the plunger now wastes what comes out.';
    return;
  }
  if (!bench.left[id]) {
    bench.left[id] = ampouleOf(id).holds;
    bench.opened[id] = (bench.opened[id] || 0) + 1;
  }
  bench.needleIn = {
    id,
    startLeft: bench.left[id],
    startVolume: bench.volume,
    startContents: { ...bench.contents },
  };
  bench.message =
    bench.volume >= SYRINGES[bench.size].max
      ? 'The syringe is full.'
      : 'Pull the plunger up to draw up.';
}

/** The least and most the syringe can hold now, in ml: { least, most }. */
export function plungerRange(bench) {
  const { needleIn, stage, made, volume, size } = bench;
  // The dose can be pulled back until Check, so a push too far is not a lost question.
  if (stage === BENCH_STAGE.GIVE) return { least: 0, most: made.volume };
  if (!needleIn) return { least: 0, most: volume };
  const { startVolume, startLeft } = needleIn;
  return {
    least: startVolume,
    most: Math.min(SYRINGES[size].max, tidy(startVolume + startLeft)),
  };
}

/** Why the plunger will not go up any further, in words, or '' when it is only full. */
function stuckMessage(bench, most) {
  if (bench.stage === BENCH_STAGE.GIVE) return 'Push the plunger down to give the dose.';
  if (!bench.needleIn) return 'The needle is not in anything. Tap an ampoule first.';
  if (most >= SYRINGES[bench.size].max) return 'The syringe is full.';
  return 'That one is empty. Tap it again to open another.';
}

/** The contents with every part made `share` times as much. */
const scaled = (contents, share) =>
  Object.fromEntries(Object.entries(contents).map(([id, ml]) => [id, ml * share]));

/** Moves the plunger to `volume` ml, or as near as it goes: on a stop, within plungerRange. */
export function movePlunger(bench, volume) {
  if (!bench.size) return;
  const { stop } = SYRINGES[bench.size];
  const { least, most } = plungerRange(bench);
  const wanted = tidy(Math.round(volume / stop) * stop);
  if (wanted > most) bench.message = stuckMessage(bench, most);
  const reached = Math.min(most, Math.max(least, wanted));
  if (reached === bench.volume) return;
  const { needleIn } = bench;
  if (needleIn) {
    const drawn = tidy(reached - needleIn.startVolume);
    const { id, startContents, startLeft } = needleIn;
    bench.contents = { ...startContents, [id]: (startContents[id] || 0) + drawn };
    bench.left[id] = tidy(startLeft - drawn);
  } else if (bench.stage === BENCH_STAGE.GIVE) {
    bench.contents = scaled(bench.made.contents, reached / bench.made.volume);
  } else {
    bench.contents = scaled(bench.contents, reached / bench.volume);
  }
  bench.volume = reached;
}

/** Ready to give: the drawing-up needle comes off, and what is in the syringe is noted. */
export function readyToGive(bench, isIm) {
  if (bench.stage !== BENCH_STAGE.DRAW || bench.volume === 0) return;
  const { volume, contents, opened } = bench;
  bench.made = { volume, contents: { ...contents }, opened: { ...opened } };
  bench.needleIn = null;
  bench.stage = BENCH_STAGE.GIVE;
  bench.message = `${isIm ? 'IM needle on' : 'Needle off'}. Push the plunger down to give the dose, then Check.`;
}

/** The ml given so far. */
export const givenVolume = ({ made, volume }) => (made ? tidy(made.volume - volume) : 0);

/** True once something has been drawn up from: there is work to lose. */
export const isBenchStarted = (bench) => Boolean(bench && Object.keys(bench.opened).length > 0);

/* ---------- What is right ---------- */

const MG_IN = { g: 1000, mg: 1, mcg: 0.001 };

/** How much of a dose, in its `unit`, a ml of this ampoule holds. */
export function amountPerMl(id, unit) {
  if (unit === 'ml') return 1; // a dose given as a volume of the ampoule (Ropivacaine)
  const ampoule = ampoules[id];
  const factor = ampoule.unit === unit ? 1 : MG_IN[ampoule.unit] / MG_IN[unit];
  return (ampoule.amount / ampoule.holds) * factor;
}

/**
 * The preparation as its guideline makes it, enough for the dose: { from: { id: ml }, total }, with
 * total 0 for undiluted. A recipe that holds less than the dose is made two or more times over.
 */
export function rightRecipe({ dose, prep, amount }) {
  const [main] = prep.ampoules;
  const doseVolume = tidy(amount / amountPerMl(main, dose.unit));
  const { dilute } = prep;
  if (!dilute) return { from: { [main]: doseVolume }, total: 0 };
  if (dilute.doseTo) return { from: { [main]: doseVolume }, total: dilute.doseTo };
  if (dilute.doseTimes) {
    return { from: { [main]: doseVolume }, total: doseVolume * dilute.doseTimes };
  }
  const times = Math.ceil(tidy(doseVolume / dilute.from[main]));
  return { from: scaled(dilute.from, times), total: dilute.total * times };
}

/** The ml that give the dose from the right preparation. */
export function rightVolume(question) {
  const { from, total } = rightRecipe(question);
  const [main] = question.prep.ampoules;
  const doseVolume = question.amount / amountPerMl(main, question.dose.unit);
  return tidy(total ? (doseVolume * total) / from[main] : doseVolume);
}

/* ---------- Marking ---------- */

const ml = (volume) => `${shown(volume)} ml`;

/** "1 ampoule", "3 vials". */
function countText(id, count) {
  const word = ampoules[id].isVial ? 'vial' : 'ampoule';
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** The ml of saline in some contents. */
const salineIn = (contents) =>
  sum(
    Object.keys(contents)
      .filter(isSaline)
      .map((id) => contents[id]),
  );

/**
 * True when it is as strong as the guideline makes it: each medicine is the same part of the whole.
 * Made in another amount it is still right (DU-R).
 */
const isSameStrength = ({ from, total }, { volume, contents }) =>
  Object.entries(from).every(([id, wanted]) =>
    isSame((contents[id] || 0) / volume, wanted / total),
  );

/** How each medicine was drawn up: a row for each. */
function drawnRows(question, made, recipe, isUndiluted) {
  const { dose, prep, amount } = question;
  const isStrengthRight = !isUndiluted && isSameStrength(recipe, made);
  return prep.ampoules.map((id, index) => {
    const drawn = made.contents[id] || 0;
    const wanted = recipe.from[id];
    const needed = index === 0 ? amount / amountPerMl(id, dose.unit) : 0;
    const isRight =
      isEnough(drawn, needed) && (isUndiluted || isStrengthRight || isSame(drawn, wanted));
    const { name, unit } = ampoules[id];
    const holds = dose.unit === 'ml' ? '' : ` (${shown(drawn * amountPerMl(id, unit))} ${unit})`;
    const text = drawn
      ? `Drew up ${ml(drawn)} of ${name.toLowerCase()}${holds} from ${countText(id, made.opened[id])}.`
      : `Drew up no ${name.toLowerCase()}.`;
    const least = isUndiluted ? 'at least ' : '';
    return { isRight, text: isRight ? text : `${text} It should be ${least}${ml(wanted)}.` };
  });
}

/** How it was diluted, or left undiluted. */
function dilutionRow({ prep }, made, recipe, isUndiluted) {
  const saline = salineIn(made.contents);
  if (isUndiluted) {
    if (saline === 0) return { isRight: true, text: 'Left it undiluted.' };
    return { isRight: false, text: 'Added saline. This one is given undiluted.' };
  }
  const isRight = saline > 0 && (isSameStrength(recipe, made) || isSame(made.volume, recipe.total));
  const text = saline
    ? `Made it up to ${ml(made.volume)} with saline.`
    : `Added no saline to its ${ml(made.volume)}.`;
  const orNot = prep.dilute.isOptional ? ', or left undiluted' : '';
  return {
    isRight,
    text: isRight ? text : `${text} It should be made up to ${ml(recipe.total)}${orNot}.`,
  };
}

/**
 * Marks the bench of a dose given: [{ isRight, text }] for the amount of each medicine drawn up, the
 * dilution and the dose. `howFarOut(given)` says how far out a wrong dose is, and `right` is the
 * right one in words.
 */
export function markBench(question, bench, { howFarOut, right }) {
  const { dose, prep, amount } = question;
  const { made } = bench;
  const recipe = rightRecipe(question);
  const isUndiluted =
    !prep.dilute || Boolean(prep.dilute.isOptional && salineIn(made.contents) === 0);
  const [main] = prep.ampoules;
  const volume = givenVolume(bench);
  const share = volume / made.volume;
  const given = share * (made.contents[main] || 0) * amountPerMl(main, dose.unit);
  const what = dose.unit === 'ml' ? `ml of the ${ampoules[main].percent}` : dose.unit;
  const isRight = isSame(given, amount);
  const gave = `Gave ${ml(volume)}, which holds ${shown(given)} ${what}`;
  return [
    ...drawnRows(question, made, recipe, isUndiluted),
    dilutionRow(question, made, recipe, isUndiluted),
    {
      isRight,
      text: isRight ? `${gave}.` : `${gave}: ${howFarOut(given)}. The dose is ${right}.`,
    },
  ];
}
