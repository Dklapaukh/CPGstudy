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
 * New questions after a guideline update wait for a check (scripts/situationChecks.js).
 * Pure: takes a quizzed guideline (guidelineQuizRounds.js), returns plain values.
 * Depends on constants.js, quizDoses.js, guidelineQuizRounds.js, guidelineOwnLines.js and
 * content/shared-situation-actions.js.
 */
import { BLOCK } from './constants.js';
import { blockText, isTextBlock, namesMedicine } from './quizDoses.js';
import { normalisedText } from './guidelineQuizRounds.js';
import { ownLines, isOwnLine, tellingWords } from './guidelineOwnLines.js';
import { sharedSituationActions } from '../content/shared-situation-actions.js';

const UNINDENTED = 0;
// "All treatment for severe asthma", "in addition to the treatments for severe COPD", "Treat as
// for severe croup".
const TREATMENT_FOR_PATTERN = /\btreat(?:ments?| as) for ([^.:,]+)/i;
const AS_ABOVE_PATTERN = /\bas (?:described )?above\b/i;
const AS_BELOW_PATTERN = /\bas (?:described )?below\b/i;
// "Do not administer midazolam", "Withhold amiodarone" (also under a line ending in a colon),
// "Midazolam should not be administered".
const NOT_GIVEN_PATTERN =
  /(?:^|: )(?:do not|withhold)\b|^[^.:]*\b(?:should|must) not be (?:administered|given)\b/i;
const NOT_WORDS_PATTERN = /\b(?:do not|withhold|(?:should|must) not be)\b/gi;
// "if droperidol is ineffective", "if … adrenaline IV is not being administered": names a
// treatment that this line does not give, so it is no part of what the line does.
const OTHER_TREATMENT_PATTERN =
  /\bif [^.:,]*\b(?:ineffective|contraindicated|not (?:being )?administered)\b/gi;
const NUMBER_PATTERN = /\d+(?:\.\d+)?/g;
const ROUTE_PATTERN = /\b(?:IV|IM|IN|IO|PO|SC|SL)\b/g;
// A line on the checked list still counts after a small rewording: this share of the words of
// each of the two lines must be in the other. Cardiac Arrest's "after three shocks" is listed and
// its "after six shocks, … a second dose of amiodarone" is not: they share 0.69.
const LISTED_WORD_SHARE = 0.75;

const numbersIn = (text) => text.match(NUMBER_PATTERN) || [];
const routesIn = (text) => text.match(ROUTE_PATTERN) || [];
const areAllIn = (some, all) => some.every((item) => all.includes(item));
const ownPart = (text) => text.replace(OTHER_TREATMENT_PATTERN, ' ');

/**
 * True when `line` could be the same step as `text`: it has all its numbers ("75 mg of
 * clopidogrel" is not "300 mg of clopidogrel") and all its routes (IV is not IM, but is in "IV
 * or IO"), and both or neither say not to give it.
 */
function agrees(text, line) {
  return (
    areAllIn(numbersIn(text), numbersIn(line.text)) &&
    areAllIn(routesIn(text), routesIn(line.text)) &&
    NOT_GIVEN_PATTERN.test(text) === NOT_GIVEN_PATTERN.test(line.text)
  );
}

/** True when a situation gives this action's treatment in one of its own lines. */
function givesSameTreatment(situation, text, medicineNames) {
  const blocks = situation.actions
    .flatMap((action) => action.blocks)
    .map((block) => (isTextBlock(block) ? [block[0], ownPart(block[1]), block[2]] : block));
  const step = ownPart(text);
  const lines = ownLines({ b: blocks }).filter((line) => agrees(step, line));
  // Without the words that say "not", so that "Withhold" and "Do not administer" are the same.
  return isOwnLine(step.replace(NOT_WORDS_PATTERN, ' '), lines, medicineNames);
}

/** The situation whose treatment a line takes in by reference, or undefined. */
function situationReferredTo(text, situations, index) {
  const named = TREATMENT_FOR_PATTERN.exec(text);
  const name = named ? `${normalisedText(named[1])} ` : '';
  const isNamed = ({ title }) => name.startsWith(`${normalisedText(title)} `);
  const found = situations.find(isNamed);
  if (found) return found;
  if (AS_ABOVE_PATTERN.test(text)) return situations[index - 1];
  if (AS_BELOW_PATTERN.test(text)) return situations[index + 1];
  return undefined;
}

/**
 * True when a situation says not to give a medicine that the action names. "Do not administer
 * midazolam IM" rules out only midazolam IM.
 */
function rulesOut(situation, text, medicineNames) {
  const medicines = medicineNames.filter((name) => namesMedicine(text, [name]));
  const routes = routesIn(text);
  return situation.actions.some((action) => {
    if (!NOT_GIVEN_PATTERN.test(action.text) || !namesMedicine(action.text, medicines))
      return false;
    const ruledOut = routesIn(action.text);
    return ruledOut.length === 0 || (routes.length > 0 && areAllIn(routes, ruledOut));
  });
}

/** True when an action only refers to another situation, adding no medicine of its own. */
function isOnlyReference(text, situations, index, medicineNames) {
  if (!situationReferredTo(text, situations, index)) return false;
  // "Administer adrenaline IV in addition to the treatments for severe COPD" adds its own.
  const addsItsOwn = medicineNames.some((name) => namesMedicine(text, [name]));
  return !TREATMENT_FOR_PATTERN.test(text) || !addsItsOwn;
}

/** Actions shared by reference: those taken in, and references that name no treatment. */
function sharedByReference(situations, medicineNames) {
  return situations.flatMap((situation, index) =>
    situation.actions.flatMap((action) => {
      const takenIn = action.blocks
        .map((block) => situationReferredTo(blockText(block), situations, index))
        .filter((source) => source && source !== situation)
        .flatMap((source) => source.actions)
        .filter(({ text }) => !rulesOut(situation, text, medicineNames));
      return isOnlyReference(action.text, situations, index, medicineNames)
        ? [action, ...takenIn]
        : takenIn;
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
