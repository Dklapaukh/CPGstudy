/*
 * Guideline quiz: which actions are right for more than one of a guideline's situations, so
 * "Which situation is this action for?" is never asked about them (docs/guideline-quiz.md GQ-B).
 * An action is shared when any of these is true:
 *   - another situation gives the same treatment in other words;
 *   - another situation takes it in by reference ("All treatment for severe asthma", "Cardiovert
 *     as above"), unless that situation says not to give its medicine;
 *   - it comes after a line that ends the situation ("Following chest decompression");
 *   - it is on the list checked by hand, for what the words alone do not show
 *     (content/shared-situation-actions.js).
 * Pure: takes a quizzed guideline (guidelineQuizRounds.js), returns plain values.
 * Depends on constants.js, quizDoses.js, guidelineQuizRounds.js, guidelineOwnLines.js and
 * content/shared-situation-actions.js.
 */
import { BLOCK } from './constants.js';
import { namesMedicine } from './quizDoses.js';
import { normalisedText } from './guidelineQuizRounds.js';
import { ownLines, isOwnLine, tellingWords } from './guidelineOwnLines.js';
import { sharedSituationActions } from '../content/shared-situation-actions.js';

const UNINDENTED = 0;
// "All treatment for severe asthma", "in addition to the treatments for severe COPD".
const TREATMENT_FOR_PATTERN = /\btreatments? for ([^.:,]+)/i;
const AS_ABOVE_PATTERN = /\bas above\b/i;
const AS_BELOW_PATTERN = /\bas below\b/i;
const DO_NOT_PATTERN = /^do not\b/i;
const NUMBER_PATTERN = /\d+(?:\.\d+)?/g;
const ROUTE_PATTERN = /\b(?:IV|IM|IN|IO|PO|SC|SL)\b/g;
// A line on the checked list still counts after a small rewording: this share of the words of
// each of the two lines must be in the other. Cardiac Arrest's "after three shocks" is listed and
// its "after six shocks, … a second dose of amiodarone" is not: they share 0.69.
const LISTED_WORD_SHARE = 0.75;

const numbersIn = (text) => text.match(NUMBER_PATTERN) || [];
const routesIn = (text) => [...new Set(text.match(ROUTE_PATTERN))].sort().join(' ');

/**
 * True when `line` could be the same step as `text`: it has all its numbers ("75 mg of
 * clopidogrel" is not "300 mg of clopidogrel"), gives the same routes when `text` names one (IV
 * is not IM), and both or neither say "Do not".
 */
function agrees(text, line) {
  const lineNumbers = numbersIn(line.text);
  const routes = routesIn(text);
  return (
    numbersIn(text).every((number) => lineNumbers.includes(number)) &&
    (!routes || routes === routesIn(line.text)) &&
    DO_NOT_PATTERN.test(text) === DO_NOT_PATTERN.test(line.text)
  );
}

/** True when a situation gives this action's treatment in one of its own lines. */
function givesSameTreatment(situation, text, medicineNames) {
  const lines = ownLines({ b: situation.actions.flatMap((action) => action.blocks) });
  return isOwnLine(
    text,
    lines.filter((line) => agrees(text, line)),
    medicineNames,
  );
}

/** The situation whose treatment an action takes in by reference, or undefined. */
function situationReferredTo(text, situations, index) {
  if (AS_ABOVE_PATTERN.test(text)) return situations[index - 1];
  if (AS_BELOW_PATTERN.test(text)) return situations[index + 1];
  const named = TREATMENT_FOR_PATTERN.exec(text);
  if (!named) return undefined;
  return situations.find(({ title }) => normalisedText(title) === normalisedText(named[1]));
}

/** True when a situation says not to give a medicine that the action names. */
function rulesOut(situation, text, medicineNames) {
  const medicines = medicineNames.filter((name) => namesMedicine(text, [name]));
  return situation.actions.some(
    (action) => DO_NOT_PATTERN.test(action.text) && namesMedicine(action.text, medicines),
  );
}

/** Actions shared by reference: those taken in, and references that name no treatment. */
function sharedByReference(situations, medicineNames) {
  return situations.flatMap((situation, index) =>
    situation.actions.flatMap((action) => {
      const source = situationReferredTo(action.text, situations, index);
      if (!source) return [];
      const takenIn = source.actions.filter(
        ({ text }) => !rulesOut(situation, text, medicineNames),
      );
      // "Administer adrenaline IV in addition to the treatments for severe COPD" adds its own.
      const addsItsOwn =
        TREATMENT_FOR_PATTERN.test(action.text) &&
        medicineNames.some((name) => namesMedicine(action.text, [name]));
      return addsItsOwn ? takenIn : [action, ...takenIn];
    }),
  );
}

/**
 * The actions after an unindented line that follows a situation's first actions ("In addition"):
 * that line ends the situation, so they are for every patient.
 */
function afterTheSituation(situation, blocks) {
  const first = blocks.indexOf(situation.actions[0].blocks[0]);
  const isEnd = (block) => block[0] === BLOCK.PARAGRAPH && block[2] === UNINDENTED;
  return situation.actions.filter((action) =>
    blocks.slice(first, blocks.indexOf(action.blocks[0])).some(isEnd),
  );
}

/** True when a line of the checked list is this action, even if slightly reworded. */
export function isListedAction(listedLine, text) {
  const listed = tellingWords(listedLine);
  const words = tellingWords(text);
  const shared = [...listed].filter((word) => words.has(word)).length;
  return shared > 0 && shared >= LISTED_WORD_SHARE * Math.max(listed.size, words.size);
}

/**
 * The actions of a quizzed guideline that are right for more than one of `situations` (its
 * titled rounds), as a Set of action objects. `medicineNames` is every medicine in lower case.
 */
export function sharedActions(quizzed, situations, medicineNames) {
  const listed = sharedSituationActions.filter(({ guideline }) => guideline === quizzed.number);
  const isShared = (action, situation) =>
    listed.some(({ line }) => isListedAction(line, action.text)) ||
    situations.some(
      (other) => other !== situation && givesSameTreatment(other, action.text, medicineNames),
    );
  return new Set([
    ...sharedByReference(situations, medicineNames),
    ...situations.flatMap((situation) => afterTheSituation(situation, quizzed.guideline.b)),
    ...situations.flatMap((situation) =>
      situation.actions.filter((action) => isShared(action, situation)),
    ),
  ]);
}
