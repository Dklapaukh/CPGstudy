/*
 * Draw up the dose (feature 38, docs/draw-up.md): which doses can be asked, the round, the marks on
 * the syringe and the marking. Pure: takes the doses of content/dose-volumes.js, touches nothing
 * else. A dose drawn up by hand is marked in drawUpBench.js. Depends on constants.js, quizDoses.js,
 * practiceLevels.js and drawUpBench.js.
 *
 * A question is { dose, prep, who, amount, isByHand, isRepeat }. One not drawn up by hand (a bag, a
 * powder or a pre-filled syringe, DU-Q) chooses its preparation first, and also has:
 *   scale    { size, step, count, labelEvery }: a syringe of `size` ml with `count` marks of
 *            `step` units, a longer labelled one every `labelEvery`
 *   options  the preparations to choose from (texts)
 */
import { BLOCK } from './constants.js';
import { blockText } from './quizDoses.js';
import { cardForLevel } from './practiceLevels.js';
import { markBench, rightRecipe } from './drawUpBench.js';

export const MIXED_ROUND_SIZE = 10;

// The syringes on the shelf by size in ml, with the marks real ones have (DU-I, F25): `every` ml a
// line, and how many lines apart the labels can be, the best first. A 10 ml syringe comes in two kinds.
const REAL_MARKS = {
  1: [{ every: 0.01, labels: [10, 20] }],
  3: [{ every: 0.1, labels: [5, 10] }],
  5: [{ every: 0.2, labels: [5] }],
  10: [
    { every: 0.2, labels: [5, 10] },
    { every: 0.5, labels: [2, 4] },
  ],
  20: [{ every: 1, labels: [5] }],
  50: [{ every: 1, labels: [10] }],
};
export const SYRINGE_SIZES = Object.keys(REAL_MARKS).map(Number);
const SIZES_PER_DOSE = 2;

// The answer is at least this many marks along.
const MIN_ANSWER_MARKS = 2;
const MAX_LABEL_LENGTH = 5;
const PRECISION = 1e6;
const VOLUME_DECIMALS = 100;
const DIFFERENCE_DECIMALS = 1000;

/** Removes floating point dust: 0.1 + 0.2 → 0.3. */
const exact = (value) => Math.round(value * PRECISION) / PRECISION;

/** A copy of the list in random order. */
function shuffled(list, random) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const pickOne = (list, random) => list[Math.floor(random() * list.length)];

/* ---------- The doses ---------- */

/** True when every one of `lines` is still in the guideline with this number. */
function pageHasLines(guidelines, page, lines) {
  const guideline = guidelines.find((each) => each.n === page);
  if (!guideline) return false;
  const texts = guideline.b.map(blockText);
  return lines.every((line) => texts.some((text) => text.includes(line)));
}

/**
 * The doses the guidelines still give in the words they were taken from. One whose dose or
 * preparation line has changed is left out, so an out-of-date dose is never taught.
 */
export function currentDoses(doses, preparations, guidelines) {
  return doses.filter((dose) => {
    const prep = preparations[dose.prep];
    return (
      pageHasLines(guidelines, dose.page, dose.lines) &&
      (prep.own || pageHasLines(guidelines, prep.page, prep.lines))
    );
  });
}

/** A dose as a quiz card of one medicine, so the quizzes' own practice level rules apply to it. */
const cardOf = (dose, medicineId) => ({
  id: `draw-up|${dose.id}`,
  medicineId,
  isDose: true,
  isRsi: Boolean(dose.isRsi),
  prompt: `Medicine – ${dose.indication} – Dose`,
  answerBlocks: [[BLOCK.BULLET, dose.route, 1]],
});

/** The doses a practice level may give, by CPG 1.1 (see cardForLevel for `access`). */
export function dosesForLevel(doses, level, access) {
  return doses.filter((dose) =>
    [dose.medicineId, dose.alsoMedicineId]
      .filter(Boolean)
      .every((medicineId) => cardForLevel(cardOf(dose, medicineId), level, access)),
  );
}

/** Every patient a dose can be asked for: [{ who, amount }]. */
export function dosePatients(dose) {
  if (dose.patients) return dose.patients.map(([who, amount]) => ({ who, amount }));
  if (!dose.weights) return [{ who: dose.who, amount: dose.amount }];
  return dose.weights.map((weight) => {
    const roundTo = dose.roundTo || 0;
    const worked = weight * dose.perKg;
    const rounded = roundTo ? Math.round(worked / roundTo) * roundTo : worked;
    return { who: `${dose.who}, ${weight} kg`, amount: exact(Math.min(rounded, dose.max)) };
  });
}

/* ---------- The syringe's marks ---------- */

/** True when every label `labelEvery` marks apart is short enough to print beside the barrel. */
function areLabelsShort(step, count, labelEvery) {
  for (let mark = labelEvery; mark <= count; mark += labelEvery) {
    if (String(exact(mark * step)).length > MAX_LABEL_LENGTH) return false;
  }
  return true;
}

/** One kind of real syringe marked in the dose, with the amount on a mark, or null. */
function scaleFor(amount, size, strength, { every, labels }) {
  const step = exact(every * strength);
  const count = Math.round(size / every);
  const answer = exact(amount / step);
  if (!Number.isInteger(answer) || answer < MIN_ANSWER_MARKS) return null;
  const labelEvery = labels.find((apart) => areLabelsShort(step, count, apart));
  return labelEvery ? { size, step, count, labelEvery } : null;
}

/**
 * Every set of marks for an amount: on the two smallest syringes that hold it with it on a mark (or
 * the one its preparation comes in), marked to the top as real ones are. It may fill one.
 */
export function possibleScales(amount, prep) {
  const { strength } = prep;
  return (prep.syringes || SYRINGE_SIZES)
    .filter((size) => exact(size * strength) >= amount)
    .map((size) =>
      REAL_MARKS[size].map((marks) => scaleFor(amount, size, strength, marks)).filter(Boolean),
    )
    .filter((scales) => scales.length > 0)
    .slice(0, SIZES_PER_DOSE)
    .flat();
}

/** The amount at a mark. */
export const amountAt = (scale, marks) => exact(marks * scale.step);

/** An amount's volume in ml, to two decimals. */
export const volumeOf = (amount, prep) =>
  Math.round(exact(amount / prep.strength) * VOLUME_DECIMALS) / VOLUME_DECIMALS;

/**
 * "0.5 mg (0.5 ml)"; "10 mg (4 ml, made up to 10 ml)" for a dose diluted after it is drawn up, and
 * the same without the mg for a dose given in ml.
 */
export function doseText(amount, { dose, prep }) {
  const volume = `${volumeOf(amount, prep)} ml`;
  const isDiluted = Boolean(prep.dilute && !prep.dilute.isOptional && !prep.dilute.from);
  const { total } = isDiluted ? rightRecipe({ dose, prep, amount }) : { total: 0 };
  const madeUp = isDiluted ? `${volume}, made up to ${total} ml` : volume;
  return dose.unit === 'ml' ? madeUp : `${amount} ${dose.unit} (${madeUp})`;
}

/* ---------- The round ---------- */

/** A syringe for an amount: its size first, so neither size is likelier, then its marks. */
function pickScale(amount, prep, random) {
  const scales = possibleScales(amount, prep);
  const size = pickOne([...new Set(scales.map((scale) => scale.size))], random);
  return pickOne(
    scales.filter((scale) => scale.size === size),
    random,
  );
}

/** What a question not drawn up by hand has as well: a syringe and the preparations to choose from. */
const choicesFor = (amount, prep, options, random) => ({
  scale: pickScale(amount, prep, random),
  options: shuffled(options, random),
});

/** One question for a dose, for one of its patients at random. */
export function drawUpQuestion(dose, preparations, random) {
  const prep = preparations[dose.prep];
  const { who, amount } = pickOne(dosePatients(dose), random);
  return {
    dose,
    prep,
    who,
    amount,
    isByHand: Boolean(prep.ampoules),
    ...(prep.ampoules ? {} : choicesFor(amount, prep, [prep.shown, ...prep.wrong], random)),
    isRepeat: false,
  };
}

/** A missed question again: the same patient, with new marks and the preparations reordered. */
export const repeatQuestion = (question, random) => ({
  ...question,
  ...(question.isByHand
    ? {}
    : choicesFor(question.amount, question.prep, question.options, random)),
  isRepeat: true,
});

/**
 * Up to `size` doses for a mixed round, spread over the medicines: one of each, in random order,
 * before a second of any.
 */
export function mixedDoses(doses, size, random) {
  const byMedicine = new Map();
  for (const dose of shuffled(doses, random)) {
    byMedicine.set(dose.medicineId, [...(byMedicine.get(dose.medicineId) || []), dose]);
  }
  const turns = [...byMedicine.values()].flatMap((list) => list.map((dose, turn) => [turn, dose]));
  return shuffled(turns, random)
    .sort(([turnA], [turnB]) => turnA - turnB)
    .slice(0, size)
    .map(([, dose]) => dose);
}

/* ---------- Marking ---------- */

/** The mark the right amount is on. */
export const answerMarks = (question) => Math.round(question.amount / question.scale.step);

/** True when the preparation picked (an option index) is the right one. */
export const isRightPreparation = (question, picked) =>
  question.options[picked] === question.prep.shown;

// How far out a miss is, in words, when it is one of the well-known slips.
const SLIPS = [
  { times: 10, over: 'ten times the dose', under: 'a tenth of the dose' },
  { times: 2, over: 'double the dose', under: 'half the dose' },
];

/** How far out a wrong amount is: "half the dose", "0.1 mg too much", "none of the dose". */
export function howFarOut(question, drawn) {
  if (drawn === 0) return 'none of the dose';
  const isOver = drawn > question.amount;
  const times = exact(isOver ? drawn / question.amount : question.amount / drawn);
  const slip = SLIPS.find((each) => each.times === times);
  if (slip) return isOver ? slip.over : slip.under;
  const difference = exact(Math.abs(drawn - question.amount));
  const rounded = Math.round(difference * DIFFERENCE_DECIMALS) / DIFFERENCE_DECIMALS;
  return `${rounded} ${question.dose.unit} too ${isOver ? 'much' : 'little'}`;
}

/** How far out the plunger's mark is, in words. */
export const missText = (question, marks) => howFarOut(question, amountAt(question.scale, marks));

/** The marking of a dose drawn up by hand: [{ isRight, text }], see markBench. */
export const benchResults = (question, bench) =>
  markBench(question, bench, {
    howFarOut: (given) => howFarOut(question, given),
    right: doseText(question.amount, question),
  });
