/*
 * Marking a dose drawn up by hand (feature 38, docs/draw-up.md): the preparation as its guideline makes
 * it, and what was drawn up, dissolved, diluted and given on the bench (drawUpBench.js) against it.
 * Pure. Depends on content/dose-volumes.js and drawUpBench.js.
 */
import { ampoules } from '../content/dose-volumes.js';
import { SALINES, BAGS, ampouleOf, givenVolume, scaled, tidy } from './drawUpBench.js';

const SHOWN_PLACES = 1000;
const CLOSE_ENOUGH = 0.001; // of the amount: only floating point dust is forgiven

const shown = (value) => Math.round(value * SHOWN_PLACES) / SHOWN_PLACES;
const isSame = (one, other) => Math.abs(one - other) <= CLOSE_ENOUGH * Math.max(one, other);
const isEnough = (has, needs) => has > needs || isSame(has, needs);
const isWithin = (value, { least, most }) => isEnough(value, least) && isEnough(most, value);

/* ---------- What is right ---------- */

const MG_IN = { g: 1000, mg: 1, mcg: 0.001 };

/** How much of a dose, in its `unit`, a ml of this ampoule holds; of a powder, the whole vial. */
export function amountPerMl(id, unit) {
  if (unit === 'ml') return 1; // a dose given as a volume of the ampoule (Ropivacaine)
  const { amount, holds, isPowder, unit: ownUnit } = ampoules[id];
  const factor = ownUnit === unit ? 1 : MG_IN[ownUnit] / MG_IN[unit];
  return (amount / (isPowder ? 1 : holds)) * factor;
}

/** The ml a powder makes, all of it dissolved in `added` ml. */
const dissolvedVolume = (id, added) => added + (ampoules[id].adds || 0);

/**
 * The preparation as its guideline makes it, enough for the dose: { from: { id: ml }, total }, with
 * total 0 for undiluted; a powder is in vials, not ml. A recipe that holds less than the dose is made
 * two or more times over.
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
  const { dose, prep, amount } = question;
  const { from, total } = rightRecipe(question);
  const [main] = prep.ampoules;
  const doseVolume = amount / amountPerMl(main, dose.unit);
  if (total) return tidy((doseVolume * total) / from[main]);
  return tidy(prep.dissolve ? doseVolume * dissolvedVolume(main, prep.dissolve.ml) : doseVolume);
}

/* ---------- In words ---------- */

const ml = (volume) => `${shown(volume)} ml`;

/** "1 ampoule", "3 vials". */
function countText(id, count) {
  const word = ampoules[id].isVial ? 'vial' : 'ampoule';
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** "2 ml of midazolam (10 mg)", or "1 g of cefazolin" of a powder. */
function muchText(id, much, unit = ampoules[id].unit) {
  const { name, unit: ownUnit, isPowder } = ampoules[id];
  const holds = `${shown(much * amountPerMl(id, ownUnit))} ${ownUnit}`;
  if (isPowder) return `${holds} of ${name.toLowerCase()}`;
  return `${ml(much)} of ${name.toLowerCase()}${unit === 'ml' ? '' : ` (${holds})`}`;
}

/** "the 1 litre bag of 0.9% saline". */
const bagText = (id) => `the ${ampouleOf(id).size} of ${ampouleOf(id).name}`;

/** A row of the marking: what was done, and only when that was wrong what it should have been. */
const row = (isRight, text, right) => ({ isRight, text: isRight ? text : `${text} ${right}` });

/* ---------- Marking ---------- */

/** The ml of saline from ampoules in some contents. */
const salineIn = (contents) =>
  Object.keys(contents)
    .filter((id) => id in SALINES)
    .reduce((total, id) => total + contents[id], 0);

/**
 * True when it is as strong as the guideline makes it: each medicine is the same part of the whole.
 * Made in another amount it is still right (DU-R).
 */
const isSameStrength = ({ from, total }, { volume, contents }) =>
  Object.entries(from).every(([id, wanted]) =>
    isSame((contents[id] || 0) / volume, wanted / total),
  );

/** How each medicine was drawn up: a row for each. */
function drawnRows({ dose, prep, amount }, made, recipe, isUndiluted) {
  const isStrengthRight = !isUndiluted && isSameStrength(recipe, made);
  return prep.ampoules.map((id, index) => {
    const drawn = made.contents[id] || 0;
    const wanted = recipe.from[id];
    const needed = index === 0 ? amount / amountPerMl(id, dose.unit) : 0;
    const isRight =
      isEnough(drawn, needed) && (isUndiluted || isStrengthRight || isSame(drawn, wanted));
    const { isPowder, name } = ampoules[id];
    const text = drawn
      ? `Drew up ${muchText(id, drawn, dose.unit)} from ${countText(id, made.opened[id])}.`
      : `Drew up no ${name.toLowerCase()}.`;
    const least = isUndiluted && !isPowder ? 'at least ' : '';
    const right = isPowder ? muchText(id, wanted) : ml(wanted);
    return row(isRight, text, `It should be ${least}${right}.`);
  });
}

/** The ml a powder was dissolved in, for a whole vial; 0 when it was not. */
function dissolvedIn(id, made) {
  const mixed = made.vessels[id]?.mixed;
  return mixed?.[id] ? salineIn(mixed) / mixed[id] : 0;
}

/** What a powder was dissolved in: a row, or none for a preparation without one. */
function dissolvedRows({ prep }, made) {
  const { dissolve } = prep;
  if (!dissolve) return [];
  const added = dissolvedIn(prep.ampoules[0], made);
  const about = dissolve.least < dissolve.most ? 'about ' : '';
  const isRight = isWithin(added, dissolve);
  const text = added ? `Dissolved it in ${ml(added)} of saline.` : 'Did not dissolve the powder.';
  if (isRight && !isSame(added, dissolve.ml))
    return [{ isRight, text: `${text} The guideline says ${about}${ml(dissolve.ml)}.` }];
  return [row(isRight, text, `It should be ${about}${ml(dissolve.ml)}.`)];
}

/** True when nothing was added to what came out of the ampoule, or to the powder once dissolved. */
function hasNothingAdded({ prep }, made) {
  if (!prep.dissolve) return salineIn(made.contents) === 0;
  const [main] = prep.ampoules;
  const whole = dissolvedVolume(main, dissolvedIn(main, made));
  return isSame(made.volume, (made.contents[main] || 0) * whole);
}

/** How it was diluted, or left undiluted. */
function dilutionRow(question, made, recipe, isUndiluted) {
  const { dissolve, dilute } = question.prep;
  const isPlain = hasNothingAdded(question, made);
  if (isUndiluted) {
    const undiluted = dissolve ? 'Did not dilute it further.' : 'Left it undiluted.';
    const right = dissolve ? 'This one is not diluted further.' : 'This one is given undiluted.';
    return row(isPlain, isPlain ? undiluted : 'Added saline.', right);
  }
  const isRight = !isPlain && (isSameStrength(recipe, made) || isSame(made.volume, recipe.total));
  const text = isPlain
    ? `Added no ${dissolve ? 'more ' : ''}saline to its ${ml(made.volume)}.`
    : `Made it up to ${ml(made.volume)} with saline.`;
  const orNot = dilute.isOptional ? ', or left undiluted' : '';
  return row(isRight, text, `It should be made up to ${ml(recipe.total)}${orNot}.`);
}

/** How a dose in two syringes was shared between them (DU-Y): a row, or none for any other. */
function sharedRows({ prep: { inTwo } }, { parts }) {
  if (!inTwo) return [];
  const volumes = parts.map(({ volume }) => volume);
  const isRight = parts.length === 2 && volumes.every((volume) => isWithin(volume, inTwo));
  const text =
    parts.length === 2
      ? `Drew it up in two syringes, ${volumes.map(ml).join(' and ')}.`
      : 'Drew it all up in one syringe.';
  return [row(isRight, text, 'It should be about half in each of two syringes.')];
}

/** Which bag the dose came from: a row. `strength` is that of the bag as it was mixed. */
function bagUsedRow(bag, drawnFrom, strength, made) {
  const right = `It should be from ${bagText(bag)}.`;
  if (drawnFrom.length === 0) return row(false, 'Drew up the dose without a bag.', right);
  if (drawnFrom.length > 1) return row(false, 'Drew up from both bags.', right);
  const text = `Drew up from ${bagText(drawnFrom[0])}`;
  if (drawnFrom[0] !== bag || isSameStrength(strength, made))
    return row(drawnFrom[0] === bag, `${text}.`, right);
  return row(false, `${text}, with more added to it.`, 'It should be given as it is in the bag.');
}

/** What went into the bag, and which bag the dose came from: two rows. */
function bagRows({ prep }, made, recipe) {
  const [main] = prep.ampoules;
  const { bag } = prep.dilute;
  const wanted = recipe.from[main];
  const putIn = (id) => made.vessels[id]?.mixed?.[main] || 0;
  const drawnFrom = BAGS.filter((id) => made.contents[id] > 0);
  const used = drawnFrom[0] || BAGS.find(putIn) || bag;
  const put = putIn(used);
  const text = put
    ? `Put ${muchText(main, put)} in the bag.`
    : `Put no ${ampoules[main].name.toLowerCase()} in a bag.`;
  const strength = { from: { [main]: put }, total: ampouleOf(used).holds };
  return [
    row(isSame(put, wanted), text, `It should be ${muchText(main, wanted)}.`),
    bagUsedRow(bag, drawnFrom, strength, made),
  ];
}

/** How the dose was prepared: a row for each part. */
function preparedRows(question, made) {
  const { prep } = question;
  const recipe = rightRecipe(question);
  if (prep.dilute?.bag) return bagRows(question, made, recipe);
  const isUndiluted =
    !prep.dilute || Boolean(prep.dilute.isOptional && salineIn(made.contents) === 0);
  return [
    ...dissolvedRows(question, made),
    ...drawnRows(question, made, recipe, isUndiluted),
    dilutionRow(question, made, recipe, isUndiluted),
    ...sharedRows(question, made),
  ];
}

/** How much of the dose was given, in its unit, from every syringe. */
function amountGiven({ dose, prep }, { parts }) {
  const [main] = prep.ampoules;
  const much = parts.reduce(
    (total, { contents, volume, left }) =>
      total + (contents[main] || 0) * ((volume - left) / volume),
    0,
  );
  return much * amountPerMl(main, dose.unit);
}

/**
 * Marks the bench of a dose given: [{ isRight, text }] for each part of preparing it, then the dose.
 * `howFarOut(given)` says how far out a wrong dose is, and `right` is the right one in words.
 */
export function markBench(question, bench, { howFarOut, right }) {
  const { dose, prep, amount } = question;
  const { made } = bench;
  const given = amountGiven(question, made);
  const what = dose.unit === 'ml' ? `ml of the ${ampoules[prep.ampoules[0]].percent}` : dose.unit;
  const isRight = isSame(given, amount);
  const gave = `Gave ${ml(givenVolume(bench))}, which holds ${shown(given)} ${what}`;
  return [
    ...preparedRows(question, made),
    {
      isRight,
      text: isRight ? `${gave}.` : `${gave}: ${howFarOut(given)}. The dose is ${right}.`,
    },
  ];
}
