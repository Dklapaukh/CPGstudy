/*
 * Drawing up a dose by hand (feature 38, docs/draw-up.md): the bench, which is one syringe and the
 * ampoules, powders and bags tapped onto its needle. What was made is marked in drawUpMarking.js. Pure:
 * works on the plain `bench` object it is passed, so an unfinished round can be kept. Depends on
 * content/dose-volumes.js.
 *
 * A bench is { size, stage, volume, contents, aside, needleIn, vessels, opened, made, turn, message }:
 *   size      the syringe picked, in ml (0: none yet)
 *   stage     BENCH_STAGE.DRAW, then GIVE once the needle is off
 *   volume    ml in the syringe; `contents` is how much of each ampoule is in it, by id: ml of a
 *             fluid, vials of a powder
 *   aside     the syringes drawn up before this one: [{ size, volume, contents }]
 *   needleIn  null, or what the needle is in: { id, start } with `start` how it all was before the
 *             plunger moved: { volume, contents, vessel }
 *   vessels   what is in each open ampoule, vial or bag, by id: { volume, contents, needsShake, mixed },
 *             `mixed` being its contents when it was last shaken; `opened` is how many were opened
 *   made      what was drawn up when the dose was ready: { volume, contents, opened, vessels, parts },
 *             `parts` being each syringe, { size, volume, contents, left }; `turn` is the one in hand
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

/** The saline ampoules on every bench; one with bags has room for only the first. */
export const SALINES = {
  saline10: { name: '0.9% saline', holds: 10 },
  saline20: { name: '0.9% saline', holds: 20 },
};
/** The bags on the bench of a dose made up in one: both, so the right one is chosen (DU-Z). */
export const BAGS = ['salineBag', 'glucoseBag'];

export const VIAL_ROOM = 10; // ml a powder's vial can hold
const VOLUME_PLACES = 1000;
const LEAST_SHOWN = 0.001; // ml: less is said as under it
const LEAST_POWDER = 1e-6; // of a vial: less is floating point dust

/** The ampoule with this id, a medicine's or saline. */
export const ampouleOf = (id) => SALINES[id] || ampoules[id];

/** The ids of the ampoules on a question's bench: its medicines, then the bags and the saline. */
export const benchAmpoules = ({ prep }) =>
  prep.dilute?.bag
    ? [...prep.ampoules, ...BAGS, 'saline10']
    : [...prep.ampoules, ...Object.keys(SALINES)];

/** True when a powder or a bag is on a question's bench, so something may have to be shaken. */
export const canShake = ({ prep }) => Boolean(prep.dissolve || prep.dilute?.bag);

/** True when the syringe can be swapped for a new one: for a dose made up in a bag. */
export const canTakeNew = ({ prep }) => Boolean(prep.dilute?.bag);

/** True when a second syringe can be taken: for any powder, so that it does not give the answer away. */
export const canTakeSecond = ({ prep }, bench) =>
  Boolean(prep.dissolve) && bench.aside.length === 0;

export const tidy = (value) => Math.round(value * VOLUME_PLACES) / VOLUME_PLACES;

/** The contents with every part made `share` times as much. */
export const scaled = (contents, share) =>
  Object.fromEntries(Object.entries(contents).map(([id, much]) => [id, much * share]));

/** Two lots of contents put together. */
function together(one, other) {
  const all = { ...one };
  Object.entries(other).forEach(([id, much]) => (all[id] = (all[id] || 0) + much));
  return all;
}

/* ---------- The bench ---------- */

/** An empty bench, before a syringe is picked. */
export const newBench = () => ({
  size: 0,
  stage: BENCH_STAGE.DRAW,
  volume: 0,
  contents: {},
  aside: [],
  needleIn: null,
  vessels: {},
  opened: {},
  made: null,
  turn: 0,
  message: 'Pick a syringe.',
});

/** Takes a syringe of `size` ml from the shelf. */
export function pickSyringe(bench, size) {
  if (bench.size || !SYRINGES[size]) return;
  bench.size = size;
  bench.message = 'Tap what you want on the needle.';
}

/** Puts the syringe down, to pick another. */
function putSyringeDown(bench, message) {
  Object.assign(bench, { size: 0, volume: 0, contents: {}, needleIn: null, message });
}

/** Swaps the empty syringe for a new one, as can be done after a bag (DU-AC). */
export function takeNewSyringe(bench) {
  if (bench.stage !== BENCH_STAGE.DRAW) return;
  if (bench.volume > 0) {
    bench.message = 'There is still some in this syringe. Push it out first.';
    return;
  }
  putSyringeDown(bench, 'Pick a new syringe.');
}

/** Sets a syringe that is drawn up aside, and goes back to the shelf for a second one (DU-Y). */
export function takeSecondSyringe(bench) {
  if (bench.stage !== BENCH_STAGE.DRAW || bench.aside.length > 0) return;
  const { size, volume, contents } = bench;
  if (volume === 0) {
    bench.message = 'Draw up into this syringe first.';
    return;
  }
  bench.aside.push({ size, volume, contents });
  putSyringeDown(bench, 'The first is set aside. Pick the second syringe.');
}

/* ---------- On the needle ---------- */

/** A new ampoule, vial or bag, just opened. */
function newVessel(id) {
  const { holds, isPowder } = ampouleOf(id);
  return {
    volume: isPowder ? 0 : holds,
    contents: { [id]: isPowder ? 1 : holds },
    needsShake: false,
    mixed: null,
  };
}

/** True when nothing more can come out of it: a dry powder has yet to be dissolved. */
export function isUsedUp(bench, id) {
  const vessel = bench.vessels[id];
  if (!vessel) return false;
  const isDry = Boolean(ampouleOf(id).isPowder) && vessel.contents[id] > LEAST_POWDER;
  return vessel.volume === 0 && !isDry;
}

/** What can be done with what is now on the needle, in words. */
function onNeedleMessage(bench, id) {
  const { isPowder, isBag } = ampouleOf(id);
  const vessel = bench.vessels[id];
  if (vessel.needsShake) return 'Shake it before you draw up from it.';
  if (isPowder && vessel.volume === 0) {
    return bench.volume > 0
      ? 'It is a powder. Push the plunger down to put the fluid in.'
      : 'It is a powder, and the syringe is empty. Draw up some fluid first.';
  }
  if (isBag && bench.volume > 0) return 'Push the plunger down to put it in the bag.';
  if (bench.volume >= SYRINGES[bench.size].max) return 'The syringe is full.';
  return 'Pull the plunger up to draw up.';
}

/** Notes how everything is as the needle goes in, or after a shake, for the plunger to move from. */
function putNeedleIn(bench, id) {
  const { volume, contents, vessels } = bench;
  bench.needleIn = { id, start: { volume, contents: { ...contents }, vessel: vessels[id] } };
}

/**
 * Taps an ampoule, vial or bag: onto the needle, or off it when it is there and not empty. One
 * already open is used up before another is opened.
 */
export function tapAmpoule(bench, id) {
  if (!bench.size || bench.stage !== BENCH_STAGE.DRAW) return;
  const usedUp = isUsedUp(bench, id);
  if (bench.needleIn?.id === id && !usedUp) {
    bench.needleIn = null;
    bench.message = 'Needle out. A push now wastes what comes out.';
    return;
  }
  if (!bench.vessels[id] || usedUp) {
    bench.vessels[id] = newVessel(id);
    bench.opened[id] = (bench.opened[id] || 0) + 1;
  }
  putNeedleIn(bench, id);
  bench.message = onNeedleMessage(bench, id);
}

/**
 * The medicines put in a bag so far: [{ id, ml }], none for anything else (DU-AD). It is as strong when
 * some is drawn up, so the ml stay those of the whole bag.
 */
export function addedTo(bench, id) {
  const { isBag, holds } = ampouleOf(id);
  const vessel = bench.vessels[id];
  if (!isBag || !vessel?.volume) return [];
  return Object.entries(vessel.contents)
    .filter(([each, ml]) => ampoules[each] && !ampoules[each].isBag && ml > 0)
    .map(([each, ml]) => ({ id: each, ml: tidy((ml * holds) / vessel.volume) }));
}

/** "2 ml", to the tenth or hundredth that matters; a drop from a bag is "0.02 ml" or "under 0.001 ml". */
function partText(ml) {
  if (ml < LEAST_SHOWN) return `under ${LEAST_SHOWN} ml`;
  return `${ml < 0.1 ? tidy(ml) : Math.round(ml * 100) / 100} ml`;
}

/** The name a fluid goes by in the syringe: every saline is one. */
const fluidName = (id) =>
  ampouleOf(id).name === SALINES.saline10.name ? 'Saline' : ampouleOf(id).name;

/**
 * How much of what is in the syringe is medicine and how much is saline or glucose (DU-AE), medicines
 * first: [{ name, text }]. A powder has no ml of its own, so it is only said to be dissolved.
 */
export function syringeParts({ volume, contents }) {
  const has = Object.keys(contents).filter((id) => volume > 0 && contents[id] > 0);
  const medicines = has.filter((id) => ampoules[id] && !ampoules[id].isBag);
  const fluids = has.filter((id) => !medicines.includes(id));
  const total = (ids) => ids.reduce((all, id) => all + contents[id], 0);
  // A bag is counted as strong as its guideline says, so its fluid is what the medicines leave.
  const hasPowder = medicines.some((id) => ampoules[id].isPowder);
  const share = hasPowder || !fluids.length ? 1 : (volume - total(medicines)) / total(fluids);
  const byName = new Map();
  fluids.forEach((id) =>
    byName.set(fluidName(id), (byName.get(fluidName(id)) || 0) + contents[id] * share),
  );
  return [
    ...medicines.map((id) => ({
      name: ampoules[id].name,
      text: ampoules[id].isPowder ? 'dissolved' : partText(contents[id]),
    })),
    ...[...byName].map(([name, ml]) => ({ name, text: partText(ml) })),
  ];
}

/** The ml a vessel holds once `ml` more is pushed in. */
function volumeWith(id, volume, ml) {
  const { isBag, adds = 0 } = ampouleOf(id);
  // A bag is as strong as its guideline says it is, which leaves out the ml that go into it.
  if (isBag) return volume;
  return tidy(volume + ml + (volume === 0 ? adds : 0));
}

/** The least ml that can be left in the syringe: a powder's vial and a bag can be pushed into. */
function leastWith(id, { volume, vessel }) {
  const { isPowder, isBag } = ampouleOf(id);
  if (isBag) return 0;
  if (!isPowder) return volume;
  const room = VIAL_ROOM - volumeWith(id, vessel.volume, 0);
  return Math.max(0, tidy(volume - Math.max(0, room)));
}

/** The least and most the syringe can hold now, in ml: { least, most }. */
export function plungerRange(bench) {
  const { needleIn, stage, made, turn, vessels, volume, size } = bench;
  // The dose can be pulled back until Check, so a push too far is not a lost question.
  if (stage === BENCH_STAGE.GIVE) return { least: 0, most: made.parts[turn].volume };
  if (!needleIn) return { least: 0, most: volume };
  const { id, start } = needleIn;
  const drawable = vessels[id].needsShake ? 0 : start.vessel.volume;
  return {
    least: leastWith(id, start),
    most: Math.min(SYRINGES[size].max, tidy(start.volume + drawable)),
  };
}

/** Why the plunger will not go up any further, in words, or '' when it is only full. */
function stuckMessage(bench, most) {
  if (bench.stage === BENCH_STAGE.GIVE) return 'Push the plunger down to give the dose.';
  if (!bench.needleIn) return 'The needle is not in anything. Tap an ampoule first.';
  const { id, start } = bench.needleIn;
  if (bench.vessels[id].needsShake) return 'Shake it before you draw up from it.';
  if (most >= SYRINGES[bench.size].max) return 'The syringe is full.';
  const isDry = start.vessel.volume === 0 && !isUsedUp(bench, id);
  if (isDry) return onNeedleMessage(bench, id);
  return 'That one is empty. Tap it again to open another.';
}

/** The plunger moves with the needle in something: some is drawn out of it, or pushed into it. */
function moveInVessel(bench, reached) {
  const { id, start } = bench.needleIn;
  const { vessel } = start;
  const drawn = tidy(reached - start.volume);
  if (drawn >= 0) {
    const isPushUndone = bench.vessels[id].needsShake && !vessel.needsShake;
    const share = vessel.volume ? drawn / vessel.volume : 0;
    bench.contents = together(start.contents, scaled(vessel.contents, share));
    bench.vessels[id] = {
      ...vessel,
      volume: tidy(vessel.volume - drawn),
      contents: scaled(vessel.contents, 1 - share),
    };
    if (isPushUndone) bench.message = onNeedleMessage(bench, id);
    return;
  }
  const share = -drawn / start.volume;
  bench.contents = scaled(start.contents, 1 - share);
  bench.vessels[id] = {
    ...vessel,
    volume: volumeWith(id, vessel.volume, -drawn),
    contents: together(vessel.contents, scaled(start.contents, share)),
    needsShake: true,
  };
  const [added] = addedTo(bench, id);
  bench.message = added
    ? `${ampouleOf(added.id).name} is in the bag. Now shake it.`
    : 'Now shake it.';
}

/** Moves the plunger to `volume` ml, or as near as it goes: on a stop, within plungerRange. */
export function movePlunger(bench, volume) {
  if (!bench.size) return;
  const { stop } = SYRINGES[bench.size];
  const { least, most } = plungerRange(bench);
  const wanted = tidy(Math.round(volume / stop) * stop);
  if (wanted > most) bench.message = stuckMessage(bench, most);
  const reached = Math.min(most, Math.max(least, wanted));
  if (reached === bench.volume) return;
  if (bench.needleIn) {
    moveInVessel(bench, reached);
  } else if (bench.stage === BENCH_STAGE.GIVE) {
    const part = bench.made.parts[bench.turn];
    part.left = reached;
    bench.contents = scaled(part.contents, reached / part.volume);
  } else {
    bench.contents = scaled(bench.contents, reached / bench.volume);
  }
  bench.volume = reached;
}

/** Notes what a vessel holds as it is shaken, if anything in it is more than the last time. */
function noteMixed(vessel) {
  const { mixed, contents } = vessel;
  const hasMore = Object.keys(contents).some((id) => contents[id] > (mixed?.[id] || 0));
  if (hasMore) vessel.mixed = { ...contents };
}

/** Shakes the vial or bag that something was pushed into. */
export function shakeVessel(bench) {
  if (bench.stage !== BENCH_STAGE.DRAW) return;
  const id = Object.keys(bench.vessels).find((each) => bench.vessels[each].needsShake);
  if (!id) {
    bench.message = 'There is nothing to shake yet.';
    return;
  }
  const vessel = { ...bench.vessels[id], needsShake: false };
  noteMixed(vessel);
  bench.vessels[id] = vessel;
  if (bench.needleIn?.id === id) putNeedleIn(bench, id);
  bench.message = ampouleOf(id).isBag
    ? 'Shaken. Use this syringe or a new one.'
    : 'Dissolved. Pull the plunger up to draw up.';
}

/* ---------- Giving ---------- */

/** Takes a syringe that is ready in the hand. */
function takePart(bench, turn) {
  const { size, volume, contents } = bench.made.parts[turn];
  Object.assign(bench, { turn, size, volume, contents: { ...contents } });
}

/** Ready to give: the drawing-up needle comes off, and what was drawn up is noted. */
export function readyToGive(bench, isIm) {
  if (bench.stage !== BENCH_STAGE.DRAW || bench.volume === 0) return;
  const { size, volume, contents, aside, opened, vessels } = bench;
  const parts = [...aside, { size, volume, contents }].map((part) => ({
    ...part,
    left: part.volume,
  }));
  bench.made = {
    volume: tidy(parts.reduce((total, part) => total + part.volume, 0)),
    contents: parts.reduce((all, part) => together(all, part.contents), {}),
    opened: { ...opened },
    vessels: { ...vessels },
    parts,
  };
  bench.needleIn = null;
  bench.stage = BENCH_STAGE.GIVE;
  takePart(bench, 0);
  const after = parts.length > 1 ? ' to give this one' : ', then Check';
  bench.message = `${isIm ? 'IM needle on' : 'Needle off'}. Push the plunger down${after}.`;
}

/** True while another syringe is still to be given after this one. */
export const hasOtherToGive = ({ made, turn }) => Boolean(made && turn < made.parts.length - 1);

/** Goes on to give the other syringe. */
export function takeOtherSyringe(bench) {
  if (!hasOtherToGive(bench)) return;
  takePart(bench, bench.turn + 1);
  bench.message = 'The second syringe. Push the plunger down to give it, then Check.';
}

/** The ml given so far, of every syringe. */
export const givenVolume = ({ made }) =>
  made ? tidy(made.parts.reduce((total, { volume, left }) => total + volume - left, 0)) : 0;

/** The ml given so far of the syringe in the hand. */
export const givenInHand = ({ made, turn }) =>
  made ? tidy(made.parts[turn].volume - made.parts[turn].left) : 0;

/** True when some of the syringe in the hand has been given. */
export const isInHandGiven = (bench) => givenInHand(bench) > 0;

/** True once something has been drawn up from: there is work to lose. */
export const isBenchStarted = (bench) => Boolean(bench && Object.keys(bench.opened).length > 0);
