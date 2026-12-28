/*
 * Plays a dose of "Draw up the dose" that is drawn up by hand, rightly: which syringe, which ampoules
 * and how far the plunger goes. For tests of the bench and of the screens. Depends on drawUpBench.js
 * and drawUpMarking.js.
 */
import { SYRINGES, BENCH_SIZES, ampouleOf } from '../src/drawUpBench.js';
import { rightRecipe, rightVolume } from '../src/drawUpMarking.js';

const isOnStop = (volume, stop) => Math.abs(volume / stop - Math.round(volume / stop)) < 1e-6;

/** The sizes of syringe that stop exactly at every one of these places, in ml. */
const sizesFor = (places) =>
  BENCH_SIZES.filter((size) => {
    const { max, stop } = SYRINGES[size];
    return places.every((volume) => volume <= max + 1e-9 && isOnStop(volume, stop));
  });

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

/** The ml a powder makes, dissolved as its guideline says. */
const powderVolume = ({ prep }) => prep.dissolve.ml + (ampouleOf(prep.ampoules[0]).adds || 0);

/** The sizes of syringe the dose can be made and given in exactly (from a bag: the new syringe). */
export function rightSizes(question) {
  const { prep } = question;
  if (prep.dilute?.bag) return sizesFor([rightVolume(question)]);
  if (prep.inTwo) return sizesFor([prep.dissolve.ml, powderVolume(question) / 2]);
  if (prep.dissolve) return sizesFor([prep.dissolve.ml, powderVolume(question), prep.dilute.total]);
  const { draws, giveTo } = rightPlaces(question);
  return sizesFor([...draws.map(([, volume]) => volume), giveTo]);
}

/** Dissolves a powder and draws it up, in two syringes or made up with more saline. */
function playPowder(question, { pick, tap, pullTo, shake, second }) {
  const { prep } = question;
  const [main] = prep.ampoules;
  const [size] = rightSizes(question);
  pick(size);
  tap('saline10');
  pullTo(prep.dissolve.ml);
  tap(main);
  pullTo(0);
  shake();
  const whole = powderVolume(question);
  pullTo(prep.inTwo ? whole / 2 : whole);
  if (prep.inTwo) {
    second();
    pick(size);
    tap(main);
    pullTo(whole / 2);
    return;
  }
  tap('saline10');
  pullTo(prep.dilute.total);
}

/** Puts the medicine in its bag, and draws up the dose with a new syringe. */
function playBag(question, { pick, tap, pullTo, shake, fresh }) {
  const [main] = question.prep.ampoules;
  const { bag, from } = question.prep.dilute;
  pick(sizesFor([from[main]])[0]);
  tap(main);
  pullTo(from[main]);
  tap(bag);
  pullTo(0);
  shake();
  fresh();
  pick(rightSizes(question)[0]);
  tap(bag);
  pullTo(rightVolume(question));
}

/** Draws up from ampoules, opening another when one is used up, and dilutes it. */
function playAmpoules(question, { pick, tap, pullTo }) {
  pick(rightSizes(question)[0]);
  let volume = 0;
  rightPlaces(question).draws.forEach(([id, place]) => {
    while (volume < place - 1e-9) {
      tap(id);
      volume = Math.min(place, volume + ampouleOf(id).holds);
      pullTo(volume);
    }
  });
}

/**
 * Plays it by calling `pick(size)`, `tap(ampoule id)`, `pullTo(volume)`, `shake()`, `second()`, `fresh()` (a new syringe),
 * `ready()` and `other()`. `giveShort` ml are left in the last syringe, for a wrong dose.
 */
export function playRight(question, actions, giveShort = 0) {
  const { prep } = question;
  if (prep.dilute?.bag) playBag(question, actions);
  else if (prep.dissolve) playPowder(question, actions);
  else playAmpoules(question, actions);
  actions.ready();
  if (prep.inTwo) {
    actions.pullTo(0);
    actions.other();
  }
  const isAllGiven = prep.dilute?.bag || prep.dissolve;
  actions.pullTo((isAllGiven ? 0 : rightPlaces(question).giveTo) + giveShort);
}
