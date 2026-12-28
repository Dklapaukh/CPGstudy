/*
 * Plays a dose of "Draw up the dose" that is drawn up by hand, rightly: which syringe, which ampoules
 * and how far the plunger goes. For tests of the bench and of the screens. Depends on drawUpBench.js.
 */
import { SYRINGES, BENCH_SIZES, ampouleOf, rightRecipe, rightVolume } from '../src/drawUpBench.js';

const isOnStop = (volume, stop) => Math.abs(volume / stop - Math.round(volume / stop)) < 1e-6;

/** The places the plunger stops for a dose: { draws: [[ampoule id, ml in the syringe]], giveTo }. */
export function rightPlaces(question) {
  const { from, total } = rightRecipe(question);
  let volume = 0;
  const draws = Object.entries(from).map(([id, ml]) => {
    volume += ml;
    return [id, volume];
  });
  if (total > volume) draws.push(['saline20', total]);
  return { draws, giveTo: (total || volume) - rightVolume(question) };
}

/** The sizes of syringe the dose can be made and given in exactly. */
export function rightSizes(question) {
  const { draws, giveTo } = rightPlaces(question);
  const places = [...draws.map(([, volume]) => volume), giveTo];
  return BENCH_SIZES.filter((size) => {
    const { max, stop } = SYRINGES[size];
    return places.every((volume) => volume <= max + 1e-9 && isOnStop(volume, stop));
  });
}

/**
 * Plays it by calling `pick(size)`, `tap(ampoule id)`, `pullTo(volume)` and `ready()`; an ampoule that
 * is used up is opened again. `giveShort` ml are left in the syringe, for a wrong dose.
 */
export function playRight(question, { pick, tap, pullTo, ready }, giveShort = 0) {
  const { draws, giveTo } = rightPlaces(question);
  pick(rightSizes(question)[0]);
  let volume = 0;
  draws.forEach(([id, place]) => {
    while (volume < place - 1e-9) {
      tap(id);
      volume = Math.min(place, volume + ampouleOf(id).holds);
      pullTo(volume);
    }
  });
  ready();
  pullTo(giveTo + giveShort);
}
