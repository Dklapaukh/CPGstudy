/*
 * Drawing up by hand (DU-O): the bench, the ampoules against their guidelines, that every dose can be
 * made exactly in a real syringe, and the marking.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guidelineData } from '../content/guidelines.js';
import { ampoules, preparations, drawUpDoses } from '../content/dose-volumes.js';
import { flattenGuidelines } from '../src/logic.js';
import { blockText } from '../src/quizDoses.js';
import { dosePatients, benchResults } from '../src/drawUp.js';
import {
  SYRINGES,
  amountPerMl,
  givenVolume,
  isBenchStarted,
  movePlunger,
  newBench,
  pickSyringe,
  plungerRange,
  readyToGive,
  rightRecipe,
  rightVolume,
  tapAmpoule,
} from '../src/drawUpBench.js';
import { lookOf } from '../src/views/ampouleLooks.js';
import { playRight, rightSizes } from './drawUpPlay.js';

const guidelines = flattenGuidelines(guidelineData);
const byHand = drawUpDoses.filter((dose) => preparations[dose.prep].ampoules);
const questionOf = (id, amount) => {
  const dose = drawUpDoses.find((each) => each.id === id);
  const prep = preparations[dose.prep];
  return { dose, prep, amount: amount || dosePatients(dose)[0].amount };
};
const at = (size) => {
  const bench = newBench();
  pickSyringe(bench, size);
  return bench;
};
/** Taps each ampoule and pulls to its volume, then gives `give` ml; the marking as [true, false…]. */
function play(question, size, draws, give) {
  const bench = at(size);
  draws.forEach(([id, volume]) => {
    if (id) tapAmpoule(bench, id);
    movePlunger(bench, volume);
  });
  readyToGive(bench);
  movePlunger(bench, bench.volume - give);
  const results = benchResults(question, bench);
  return { rights: results.map(({ isRight }) => isRight), texts: results.map(({ text }) => text) };
}

test('only bags, powders and pre-filled syringes are not drawn up by hand (DU-Q)', () => {
  const chosen = Object.keys(preparations).filter((name) => !preparations[name].ampoules);
  assert.deepEqual(chosen, [
    'adrenalineLitreBag',
    'cefazolin',
    'ceftriaxoneIv',
    'ceftriaxoneIm',
    'enoxaparin',
    'enoxaparinIv',
    'hydrocortisone',
    'hydrocortisoneIv',
    'ketamineAnalgesiaIv',
    'tenecteplase',
  ]);
});

test('every ampoule holds what its own guideline says', () => {
  const PAGES = {
    calcium: ['14.8', '(1 g) in 10 ml'],
    cefazolin: ['14.49', '1 g of cefazolin as a powder'],
    ceftriaxone: ['14.9', '2 g of ceftriaxone as a powder'],
    gtn: ['14.50', '50 mg/10 ml'],
    magnesium: ['14.27', '5 ml ampoule containing 10 mmol'],
    tranexamic: ['14.47', '10 ml ampoule containing 1 g'],
    metaraminol: ['14.28'],
    morphine: ['14.32'],
  };
  const pageOf = (id) =>
    drawUpDoses.find((dose) => preparations[dose.prep].ampoules?.[0] === id)?.medicineId;
  for (const [id, { amount, unit, holds }] of Object.entries(ampoules)) {
    if (!amount) continue; // the bag of glucose
    const [number, words = `${amount} ${unit} in ${holds} ml`] = PAGES[id] || [];
    const page = guidelines.find((each) => (number ? each.n === number : each.id === pageOf(id)));
    assert.ok(
      page.b.some((block) => blockText(block).includes(words)),
      `${id}: ${words} in ${page.n}`,
    );
  }
});

test('every ampoule asked by hand has its own look, and the 20 ml saline is the bigger', () => {
  for (const id of new Set(byHand.flatMap((dose) => preparations[dose.prep].ampoules)))
    assert.notEqual(lookOf(id), lookOf('none'), id);
  assert.ok(lookOf('saline10').size < (lookOf('saline20').size || 1));
});

test('a recipe is as strong as its preparation says', () => {
  for (const dose of byHand) {
    const prep = preparations[dose.prep];
    const [main] = prep.ampoules;
    const perMl = amountPerMl(main, dose.unit);
    const { from, total } = prep.dilute || {};
    const strength = from ? (from[main] * perMl) / total : perMl;
    assert.ok(Math.abs(strength - prep.strength) < 1e-9, dose.id);
  }
});

test('every dose, for every patient, can be made and given exactly, and is then all right', () => {
  for (const dose of byHand) {
    const prep = preparations[dose.prep];
    for (const { amount, who } of dosePatients(dose)) {
      const question = { dose, prep, amount };
      assert.ok(rightSizes(question).length > 0, `${dose.id}, ${who}: no syringe can`);
      const bench = newBench();
      playRight(question, {
        pick: (size) => pickSyringe(bench, size),
        tap: (id) => tapAmpoule(bench, id),
        pullTo: (volume) => movePlunger(bench, volume),
        ready: () => readyToGive(bench),
      });
      const results = benchResults(question, bench);
      const wrong = results.filter(({ isRight }) => !isRight).map(({ text }) => text);
      assert.deepEqual(wrong, [], `${dose.id}, ${who}`);
    }
  }
});

test('the plunger only draws from an ampoule, no more than it holds or the syringe does', () => {
  const bench = at(5);
  movePlunger(bench, 2);
  assert.equal(bench.volume, 0);
  assert.match(bench.message, /not in anything/);
  tapAmpoule(bench, 'midazolam');
  movePlunger(bench, 5);
  assert.equal(bench.volume, 3);
  assert.match(bench.message, /empty/);
  tapAmpoule(bench, 'midazolam');
  assert.equal(bench.opened.midazolam, 2);
  movePlunger(bench, 9);
  assert.equal(bench.volume, 5);
  assert.equal(bench.left.midazolam, 1);
  movePlunger(bench, 0);
  assert.equal(bench.volume, 3, 'back into the ampoule, not past what was there before it');
  tapAmpoule(bench, 'midazolam');
  assert.equal(bench.needleIn, null);
  movePlunger(bench, 1);
  assert.equal(bench.contents.midazolam, 1, 'the rest is wasted');
  tapAmpoule(bench, 'midazolam');
  assert.equal(bench.opened.midazolam, 2, 'the open one is used up first');
});

test('the 50 ml syringe is marked to 60, and the plunger stops on marks or halfway', () => {
  assert.equal(SYRINGES[50].max, 60);
  const bench = at(10);
  tapAmpoule(bench, 'saline10');
  movePlunger(bench, 2.52);
  assert.equal(bench.volume, 2.5);
  const one = at(1);
  tapAmpoule(one, 'adrenaline');
  movePlunger(one, 0.253);
  assert.equal(one.volume, 0.25);
});

test('giving: a push too far can be pulled back, and the needle is the IM one', () => {
  const bench = at(3);
  assert.equal(isBenchStarted(bench), false);
  readyToGive(bench);
  assert.equal(bench.stage, 'draw', 'nothing to give yet');
  tapAmpoule(bench, 'midazolam');
  assert.equal(isBenchStarted(bench), true);
  movePlunger(bench, 3);
  readyToGive(bench, true);
  assert.match(bench.message, /^IM needle on/);
  tapAmpoule(bench, 'saline10');
  assert.equal(bench.needleIn, null);
  movePlunger(bench, 0);
  movePlunger(bench, 1);
  assert.equal(givenVolume(bench), 2);
  assert.ok(Math.abs(bench.contents.midazolam - 1) < 1e-9);
  assert.deepEqual(plungerRange(bench), { least: 0, most: 3 });
});

test('each part is marked: the amount drawn up, the dilution and the dose', () => {
  const midazolam = questionOf('midazolam-seizures-iv');
  const right = [
    ['midazolam', 2],
    ['saline10', 10],
  ];
  assert.deepEqual(play(midazolam, 10, right, 5).rights, [true, true, true]);
  const tooMuch = play(midazolam, 10, right, 10);
  assert.deepEqual(tooMuch.rights, [true, true, false]);
  assert.match(tooMuch.texts[2], /holds 10 mg: double the dose\. The dose is 5 mg \(5 ml\)\.$/);
  const undiluted = play(midazolam, 3, [['midazolam', 1]], 1);
  assert.deepEqual(undiluted.rights, [false, false, true], 'the dose, but not diluted');
  assert.match(undiluted.texts[1], /Added no saline.*made up to 10 ml/);
  const wrongTotal = [
    ['midazolam', 2],
    ['saline10', 8],
  ];
  assert.deepEqual(play(midazolam, 10, wrongTotal, 4).rights, [true, false, true]);
  const wrongDrug = [
    ['midazolam', 3],
    ['saline10', 10],
  ];
  assert.deepEqual(play(midazolam, 10, wrongDrug, 5).rights, [false, true, false]);
  const onlySaline = play(midazolam, 10, [['saline10', 10]], 5);
  assert.deepEqual(onlySaline.rights, [false, true, false]);
  assert.match(onlySaline.texts[0], /^Drew up no midazolam\. It should be 2 ml\.$/);
  assert.match(onlySaline.texts[2], /none of the dose/);
});

test('the same strength made in another amount is right, if it is enough (DU-R)', () => {
  const question = questionOf('ketamine-dissociation-iv', 60);
  const six = [
    ['ketamine', 0.6],
    ['saline10', 6],
  ];
  assert.deepEqual(play(question, 10, six, 6).rights, [true, true, true]);
  const five = [
    ['ketamine', 0.5],
    ['saline10', 5],
  ];
  assert.deepEqual(play(question, 10, five, 5).rights, [false, true, false], 'not enough');
  const large = questionOf('ketamine-rsi', 120);
  assert.deepEqual(rightRecipe(large), { from: { ketamine: 2 }, total: 20 });
  assert.equal(rightVolume(large), 12);
});

test('an undiluted dose: saline is wrong, more in the syringe than is given is not', () => {
  const adrenaline = questionOf('adrenaline-anaphylaxis-im');
  assert.deepEqual(play(adrenaline, 1, [['adrenaline', 1]], 0.5).rights, [true, true, true]);
  const diluted = play(
    adrenaline,
    10,
    [
      ['adrenaline', 1],
      ['saline10', 10],
    ],
    5,
  );
  assert.deepEqual(diluted.rights, [true, false, true]);
  const short = play(adrenaline, 1, [['adrenaline', 0.05]], 0.05);
  assert.deepEqual(short.rights, [false, true, false]);
  assert.match(short.texts[2], /a tenth of the dose/);
});

test('magnesium for asthma is right diluted to 10 ml or given as it is (DU-L)', () => {
  const question = questionOf('magnesium-asthma');
  assert.deepEqual(play(question, 5, [['magnesium', 5]], 5).rights, [true, true, true]);
  const to = (total) => [
    ['magnesium', 5],
    ['saline20', total],
  ];
  assert.deepEqual(play(question, 10, to(10), 10).rights, [true, true, true]);
  assert.deepEqual(play(question, 20, to(20), 20).rights, [true, false, true]);
});

test('two medicines in one syringe are each marked, and ropivacaine by its volume', () => {
  const mixed = questionOf('fentanyl-ketamine-sedation');
  const draws = [
    ['fentanyl', 2],
    ['fentanyl', 4],
    ['ketamine', 6],
    ['saline20', 20],
  ];
  assert.deepEqual(play(mixed, 20, draws, 5).rights, [true, true, true, true]);
  const noKetamine = [draws[0], draws[1], draws[3]];
  assert.deepEqual(play(mixed, 20, noKetamine, 5).rights, [true, false, true, true]);
  const block = play(
    questionOf('ropivacaine-block', 20),
    50,
    [
      ['ropivacaine', 20],
      ['saline20', 40],
    ],
    40,
  );
  assert.deepEqual(block.rights, [true, true, true]);
  assert.equal(block.texts[2], 'Gave 40 ml, which holds 20 ml of the 0.75%.');
});
