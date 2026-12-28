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
  givenVolume,
  isBenchStarted,
  movePlunger,
  newBench,
  pickSyringe,
  plungerRange,
  readyToGive,
  shakeVessel,
  takeOtherSyringe,
  takeNewSyringe,
  takeSecondSyringe,
  addedTo,
  syringeParts,
  givenInHand,
  tapAmpoule,
} from '../src/drawUpBench.js';
import { amountPerMl, rightRecipe, rightVolume } from '../src/drawUpMarking.js';
import { lookOf, isYellowWith } from '../src/views/ampouleLooks.js';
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

test('only pre-filled syringes and the kit are not drawn up by hand (DU-Q, DU-W)', () => {
  const chosen = Object.keys(preparations).filter((name) => !preparations[name].ampoules);
  assert.deepEqual(chosen, ['enoxaparin', 'enoxaparinIv', 'tenecteplase']);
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
    if (!amount) continue; // the bags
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
    const { isPowder, adds = 0 } = ampoules[main];
    const ofPowder = isPowder && !prep.dilute ? prep.dissolve.ml + adds : 1;
    const perMl = amountPerMl(main, dose.unit) / ofPowder;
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
        shake: () => shakeVessel(bench),
        second: () => takeSecondSyringe(bench),
        fresh: () => takeNewSyringe(bench),
        ready: () => readyToGive(bench),
        other: () => takeOtherSyringe(bench),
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
  assert.equal(bench.vessels.midazolam.volume, 1);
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

/**
 * Does each step on a new bench: [what, how much]. An ampoule's id taps it, a number pulls or pushes to
 * it, and 'pick', 'shake', 'second', 'fresh' (a new syringe), 'ready' and 'other' do that.
 */
function playSteps(steps) {
  const bench = newBench();
  const does = {
    shake: shakeVessel,
    second: takeSecondSyringe,
    fresh: takeNewSyringe,
    ready: readyToGive,
    other: takeOtherSyringe,
  };
  steps.forEach((step) => {
    if (Array.isArray(step)) pickSyringe(bench, step[1]);
    else if (typeof step === 'number') movePlunger(bench, step);
    else if (does[step]) does[step](bench);
    else tapAmpoule(bench, step);
  });
  return bench;
}
const pick = (size) => ['pick', size];
const marked = (question, steps) => {
  const results = benchResults(question, playSteps(steps));
  return { rights: results.map(({ isRight }) => isRight), texts: results.map(({ text }) => text) };
};

test('a powder is dissolved with what is pushed into it, and shaken before it is drawn up', () => {
  const bench = playSteps([pick(10), 'ceftriaxone', 5]);
  assert.equal(bench.volume, 0);
  assert.match(bench.message, /powder, and the syringe is empty/);
  ['saline10', 'ceftriaxone'].forEach((id, index) => {
    tapAmpoule(bench, id);
    movePlunger(bench, index ? 0 : 4);
  });
  assert.equal(bench.volume, 0);
  assert.equal(bench.vessels.ceftriaxone.volume, 5, '2 g adds 1 ml to the 4 ml (CPG 14.9)');
  movePlunger(bench, 5);
  assert.equal(bench.volume, 4, 'not shaken: only what was pushed in comes back');
  movePlunger(bench, 0);
  assert.equal(bench.message, 'Now shake it.');
  shakeVessel(bench);
  movePlunger(bench, 10);
  assert.equal(bench.volume, 5);
  assert.ok(Math.abs(bench.contents.ceftriaxone - 1) < 1e-9, 'the whole vial');
  tapAmpoule(bench, 'ceftriaxone');
  assert.equal(bench.opened.ceftriaxone, 2, 'empty: another is opened');
});

test('a push into a vial can be pulled back before it is shaken, and a full vial takes no more', () => {
  const bench = playSteps([pick(20), 'saline20', 15, 'cefazolin', 0]);
  assert.equal(bench.volume, 5, 'the vial has room for 10 ml');
  movePlunger(bench, 15);
  assert.equal(bench.volume, 15);
  assert.equal(bench.vessels.cefazolin.volume, 0);
  assert.equal(bench.vessels.cefazolin.needsShake, false);
  assert.match(bench.message, /Push the plunger down/);
});

test('cefazolin: 3 to 5 ml dissolves it, and it is made up to 10 ml (DU-X)', () => {
  const question = questionOf('cefazolin');
  const made = (dissolve, total = 10) => [
    pick(20),
    ...['saline20', dissolve, 'cefazolin', 0, 'shake', dissolve],
    ...['saline20', total, 'ready', 0],
  ];
  for (const ml of [3, 4, 5])
    assert.deepEqual(marked(question, made(ml)).rights, [true, true, true, true], `${ml} ml`);
  assert.match(
    marked(question, made(3)).texts[0],
    /in 3 ml of saline\. The guideline says about 4/,
  );
  assert.deepEqual(marked(question, made(2.5)).rights, [false, true, true, true]);
  assert.deepEqual(marked(question, made(6)).rights, [false, true, true, true]);
  assert.deepEqual(marked(question, made(4, 20)).rights, [true, true, false, true]);
  const undiluted = [pick(5), 'saline10', 4, 'cefazolin', 0, 'shake', 4, 'ready', 0];
  const { rights, texts } = marked(question, undiluted);
  assert.deepEqual(rights, [true, true, false, true]);
  assert.match(texts[2], /^Added no more saline to its 4 ml\. It should be made up to 10 ml\.$/);
  const someLeft = [pick(5), 'saline10', 4, 'cefazolin', 0, 'shake', 2, 'saline10', 5];
  const half = marked(question, [...someLeft, 'ready', 0]);
  assert.deepEqual(half.rights, [true, false, true, false], 'the right strength, half the dose');
  assert.match(half.texts[1], /^Drew up 0\.5 g of cefazolin from 1 vial\. It should be 1 g/);
});

test('ceftriaxone IM: exactly 4 ml, about half in each of two syringes, both given (DU-Y)', () => {
  const question = questionOf('ceftriaxone-im');
  const start = (dissolve) => [pick(5), ...['saline10', dissolve, 'ceftriaxone', 0, 'shake']];
  const inTwo = (first, second) => [
    ...start(4),
    first,
    ...['second', pick(5), 'ceftriaxone', second, 'ready', 0, 'other', 0],
  ];
  const allRight = [true, true, true, true, true];
  assert.deepEqual(marked(question, inTwo(2.5, 2.5)).rights, allRight);
  assert.deepEqual(marked(question, inTwo(3, 2)).rights, allRight);
  const uneven = marked(question, inTwo(4, 1));
  assert.deepEqual(uneven.rights, [true, true, true, false, true]);
  assert.match(uneven.texts[3], /^Drew it up in two syringes, 4 ml and 1 ml\./);
  const inOne = marked(question, [...start(4), 5, 'ready', 0]);
  assert.deepEqual(inOne.rights, [true, true, true, false, true]);
  const onlyOne = marked(question, inTwo(2.5, 2.5).slice(0, -2));
  assert.deepEqual(onlyOne.rights, [true, true, true, true, false]);
  assert.match(onlyOne.texts[4], /half the dose/);
  const threeMl = marked(question, [...start(3), 4, 'ready', 0]);
  assert.deepEqual(threeMl.rights, [false, true, true, false, true]);
  const diluted = marked(question, [pick(10), ...start(4).slice(1), 5, 'saline10', 10, 'ready', 0]);
  assert.deepEqual(diluted.rights, [true, true, false, false, true]);
});

test('a second syringe needs something in the first, and there is only one', () => {
  const bench = playSteps([pick(5), 'second']);
  assert.equal(bench.size, 5);
  assert.match(bench.message, /this syringe first/);
  const two = playSteps([pick(5), 'saline10', 2, 'second', pick(3), 'saline10', 1, 'second']);
  assert.equal(two.aside.length, 1);
  assert.equal(two.size, 3);
});

test('a bag: the medicine goes in, it is shaken, and the dose is drawn up with a new syringe or not (DU-AC)', () => {
  const question = questionOf('adrenaline-iv-bolus');
  const mix = (bag, ml = 1) => [pick(3), 'adrenaline', ml, bag, 0, 'shake', 'fresh'];
  const bench = playSteps(mix('salineBag'));
  assert.equal(bench.size, 0, 'back to the shelf');
  assert.match(bench.message, /new syringe/);
  assert.ok(isBenchStarted(bench));
  const same = [pick(10), 'adrenaline', 1, 'salineBag', 0, 'shake', 10, 'ready', 0];
  assert.deepEqual(marked(question, same).rights, [true, true, true], 'the same syringe is right');
  const give = (bag, ml) => [pick(10), bag, ml, 'ready', 0];
  const right = marked(question, [...mix('salineBag'), ...give('salineBag', 10)]);
  assert.deepEqual(right.rights, [true, true, true]);
  assert.equal(right.texts[0], 'Put 1 ml of adrenaline (1 mg) in the bag.');
  assert.equal(right.texts[2], 'Gave 10 ml, which holds 0.01 mg.');
  const wrongBag = marked(question, [...mix('glucoseBag'), ...give('glucoseBag', 1)]);
  assert.deepEqual(wrongBag.rights, [true, false, true]);
  assert.match(wrongBag.texts[1], /5% glucose\. It should be from the 1 litre bag of 0\.9% saline/);
  const little = marked(question, [...mix('salineBag', 0.5), ...give('salineBag', 10)]);
  assert.deepEqual(little.rights, [false, true, false]);
  const noBag = marked(question, [pick(10), 'adrenaline', 1, 'saline10', 10, 'ready', 9.9]);
  assert.deepEqual(noBag.rights, [false, false, true]);
  assert.match(noBag.texts[0], /^Put no adrenaline in a bag\. It should be 1 ml/);
  const plain = marked(question, [pick(10), 'salineBag', 10, 'ready', 0]);
  assert.deepEqual(plain.rights, [false, true, false], 'nothing was put in it');
  const addedTo = [...mix('salineBag'), pick(20), 'salineBag', 10, 'saline10', 20, 'ready', 0];
  assert.deepEqual(marked(question, addedTo).rights, [true, false, true]);
  const inTwoGoes = [...mix('salineBag', 0.5), ...mix('salineBag', 0.5)];
  const both = marked(question, [...inTwoGoes, ...give('salineBag', 10)]);
  assert.deepEqual(both.rights, [true, true, true]);
});

test('ketamine for analgesia goes in the 100 ml bag of glucose', () => {
  const question = questionOf('ketamine-analgesia-iv', 14);
  const steps = [
    pick(3),
    'ketamine',
    1,
    'glucoseBag',
    0,
    'shake',
    'fresh',
    pick(20),
    'glucoseBag',
    14,
  ];
  assert.deepEqual(marked(question, [...steps, 'ready', 0]).rights, [true, true, true]);
});

test('a bag says what was put in it, from the push on; only an empty syringe is swapped (DU-AC, DU-AD)', () => {
  const bench = playSteps([pick(3), 'adrenaline', 1, 'salineBag']);
  assert.deepEqual(addedTo(bench, 'salineBag'), []);
  takeNewSyringe(bench);
  assert.equal(bench.size, 3, 'not while something is in it');
  assert.match(bench.message, /still some in this syringe/);
  movePlunger(bench, 0);
  assert.deepEqual(addedTo(bench, 'salineBag'), [{ id: 'adrenaline', ml: 1 }]);
  assert.equal(bench.message, 'Adrenaline is in the bag. Now shake it.');
  shakeVessel(bench);
  assert.equal(bench.size, 3, 'the same syringe can be used');
  movePlunger(bench, 3);
  assert.deepEqual(
    addedTo(bench, 'salineBag'),
    [{ id: 'adrenaline', ml: 1 }],
    'as strong as before',
  );
  const undone = playSteps([pick(3), 'adrenaline', 1, 'salineBag', 0, 1]);
  assert.deepEqual(addedTo(undone, 'salineBag'), [], 'pulled back out');
  assert.deepEqual(addedTo(bench, 'adrenaline'), [], 'only a bag');
});

test('the ml given are of the syringe in the hand', () => {
  const steps = [pick(5), 'saline10', 4, 'ceftriaxone', 0, 'shake', 2.5];
  const bench = playSteps([...steps, 'second', pick(5), 'ceftriaxone', 2.5, 'ready', 1]);
  assert.equal(givenInHand(bench), 1.5);
  takeOtherSyringe(bench);
  assert.equal(givenInHand(bench), 0);
});

test('the medicine and the saline in the syringe are each said, as drawn and as given (DU-AE)', () => {
  const said = (bench) => syringeParts(bench).map(({ name, text }) => `${name} ${text}`);
  const bench = at(10);
  assert.deepEqual(said(bench), []);
  tapAmpoule(bench, 'midazolam');
  movePlunger(bench, 2);
  assert.deepEqual(said(bench), ['Midazolam 2 ml']);
  tapAmpoule(bench, 'saline10');
  movePlunger(bench, 6);
  tapAmpoule(bench, 'saline20');
  movePlunger(bench, 10);
  assert.deepEqual(said(bench), ['Midazolam 2 ml', 'Saline 8 ml'], 'both salines are one');
  readyToGive(bench);
  movePlunger(bench, 7);
  assert.deepEqual(said(bench), ['Midazolam 1.4 ml', 'Saline 5.6 ml'], 'they are mixed');
  assert.equal(isYellowWith(bench.contents), false);
  movePlunger(bench, 0);
  assert.deepEqual(said(bench), []);
});

test('from a bag the parts add up to the ml drawn; a dissolved antibiotic is yellow (DU-AE)', () => {
  const said = (bench) => syringeParts(bench).map(({ name, text }) => `${name} ${text}`);
  const bag = at(10);
  tapAmpoule(bag, 'adrenaline');
  movePlunger(bag, 1);
  tapAmpoule(bag, 'salineBag');
  movePlunger(bag, 0);
  shakeVessel(bag);
  movePlunger(bag, 10);
  assert.deepEqual(said(bag), ['Adrenaline 0.01 ml', 'Saline 9.99 ml']);
  movePlunger(bag, 0.1);
  assert.deepEqual(said(bag), ['Adrenaline under 0.001 ml', 'Saline 0.1 ml']);
  const vial = at(10);
  tapAmpoule(vial, 'saline10');
  movePlunger(vial, 4);
  assert.equal(isYellowWith(vial.contents), false);
  tapAmpoule(vial, 'ceftriaxone');
  movePlunger(vial, 0);
  shakeVessel(vial);
  movePlunger(vial, 5);
  assert.deepEqual(said(vial), ['Ceftriaxone dissolved', 'Saline 4 ml']);
  assert.equal(isYellowWith(vial.contents), true);
});
