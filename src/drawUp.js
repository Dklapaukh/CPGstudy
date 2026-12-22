/*
 * Draw up the dose (feature 38, docs/draw-up.md): which doses can be asked, the round, the marks on
 * the syringe and the marking. Pure: takes the doses of content/dose-volumes.js, touches nothing
 * else. Depends on constants.js, quizDoses.js and practiceLevels.js.
 *
 * A question is { dose, prep, who, amount, scale, options, isRepeat }:
 *   scale    { step, count, labelEvery }: `count` marks of `step` units, a longer labelled one
 *            every `labelEvery`
 *   options  the preparations to choose from (texts), or null when it is shown straight away
 */
import { BLOCK } from './constants.js';
import { blockText } from './quizDoses.js';
import { cardForLevel } from './practiceLevels.js';

export const MIXED_ROUND_SIZE = 10;

// The steps between marks: these digits at any power of ten, each with how many marks apart the
// labels are, so every label is a short number, and the most marks that leaves readable.
const STEP_SHAPES = [
  { digits: 1, labelEvery: 5 },
  { digits: 1.25, labelEvery: 4 },
  { digits: 2, labelEvery: 5 },
  { digits: 2.5, labelEvery: 4 },
  { digits: 5, labelEvery: 2 },
];
const STEP_POWERS = [-3, -2, -1, 0, 1, 2];
// Marks closer than this many to a barrel are too tight for a thumb; fewer say too much.
const MARKS = { MIN: 10, MAX: 24 };
// The answer is at least this many marks along, and the syringe always holds more than the dose.
const MIN_ANSWER_MARKS = 3;
const MIN_ROOM = 1.15;
const PRECISION = 1e6;
const VOLUME_DECIMALS = 100;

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

/** Every set of marks that has the amount on a mark, with room above it. */
export function possibleScales(amount) {
  const scales = [];
  for (const { digits, labelEvery } of STEP_SHAPES) {
    for (const power of STEP_POWERS) {
      const step = exact(digits * 10 ** power);
      const answer = exact(amount / step);
      if (!Number.isInteger(answer) || answer < MIN_ANSWER_MARKS) continue;
      for (let count = labelEvery; count <= MARKS.MAX; count += labelEvery) {
        const hasRoom = count >= answer * MIN_ROOM;
        if (count >= MARKS.MIN && hasRoom) scales.push({ step, count, labelEvery });
      }
    }
  }
  return scales;
}

/** The amount at a mark. */
export const amountAt = (scale, marks) => exact(marks * scale.step);

/** An amount's volume in ml, to two decimals. */
export const volumeOf = (amount, prep) =>
  Math.round(exact(amount / prep.strength) * VOLUME_DECIMALS) / VOLUME_DECIMALS;

/** "0.5 mg (0.5 ml)", or just "20 ml" for a dose given in ml. */
export function doseText(amount, { dose, prep }) {
  if (dose.unit === 'ml') return `${amount} ml`;
  return `${amount} ${dose.unit} (${volumeOf(amount, prep)} ml)`;
}

/* ---------- The round ---------- */

/** One question for a dose: a patient, marks for the syringe and any preparations, at random. */
export function drawUpQuestion(dose, preparations, random) {
  const prep = preparations[dose.prep];
  const { who, amount } = pickOne(dosePatients(dose), random);
  return {
    dose,
    prep,
    who,
    amount,
    scale: pickOne(possibleScales(amount), random),
    options: prep.wrong ? shuffled([prep.shown, ...prep.wrong], random) : null,
    isRepeat: false,
  };
}

/** A missed question again: the same patient, with new marks and the preparations reordered. */
export const repeatQuestion = (question, random) => ({
  ...question,
  scale: pickOne(possibleScales(question.amount), random),
  options: question.options && shuffled(question.options, random),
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

/** True when the preparation picked (an option index) is the right one, or none was asked. */
export const isRightPreparation = (question, picked) =>
  !question.options || question.options[picked] === question.prep.shown;

// How far out a miss is, in words, when it is one of the well-known slips.
const SLIPS = [
  { times: 10, over: 'ten times the dose', under: 'a tenth of the dose' },
  { times: 2, over: 'double the dose', under: 'half the dose' },
];

/** How far out a wrong amount is: "half the dose", "0.1 mg too much". */
export function missText(question, marks) {
  const drawn = amountAt(question.scale, marks);
  const isOver = drawn > question.amount;
  const times = exact(isOver ? drawn / question.amount : question.amount / drawn);
  const slip = SLIPS.find((each) => each.times === times);
  if (slip) return isOver ? slip.over : slip.under;
  const difference = exact(Math.abs(drawn - question.amount));
  return `${difference} ${question.dose.unit} too ${isOver ? 'much' : 'little'}`;
}
