/*
 * Guideline quiz: which of a guideline's situations (its headings) give each action, so "Under which
 * headings does this guideline give this instruction?" has every right answer
 * (docs/guideline-quiz.md GQ-E, GQ-F). An action is right for
 * the situation it is listed under, and for another one when any of these is true:
 *   - that situation gives the same treatment, in the same or other words;
 *   - that situation takes it in by reference ("All treatment for severe asthma", "Cardiovert
 *     as above"), unless it says not to give the medicine;
 *   - it comes after a line that ends the situations ("Following chest decompression"): it is
 *     then for all of them.
 * The list checked by hand (content/shared-situation-actions.js) comes before these rules: it
 * gives the situations where the words alone mislead, and the actions not asked about. A line
 * that only points to another situation ("Cardiovert as above") is never asked about.
 * A guideline update that touches any of this waits for a check (scripts/situationChecks.js).
 * Pure: takes a quizzed guideline (guidelineQuizRounds.js), returns plain values.
 * Depends on constants.js, quizDoses.js, guidelineQuizRounds.js, guidelineOwnLines.js and
 * content/shared-situation-actions.js.
 */
import { BLOCK } from './constants.js';
import { blockText, isTextBlock, namesMedicine } from './quizDoses.js';
import { normalisedText } from './guidelineQuizRounds.js';
import { ownLines, isOwnLine, tellingWords } from './guidelineOwnLines.js';
import { sharedSituationActions } from '../content/shared-situation-actions.js';

// Why an action is not asked about.
export const LEFT_OUT = {
  JUDGEMENT: 'judgement',
  NOT_A_QUESTION: 'not a question',
  ALREADY_ASKED: 'already asked',
};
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
// each of the two lines must be in the other. "Assess for signs or symptoms of hypothermia" is
// listed (Drowning) and "… of aspiration" is not: they share 0.75.
const LISTED_WORD_SHARE = 0.8;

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

/** True when an action only points to another situation, adding no medicine of its own. */
function isOnlyReference(text, situations, index, medicineNames) {
  if (!situationReferredTo(text, situations, index)) return false;
  // "Administer adrenaline IV in addition to the treatments for severe COPD" adds its own.
  const addsItsOwn = medicineNames.some((name) => namesMedicine(text, [name]));
  return !TREATMENT_FOR_PATTERN.test(text) || !addsItsOwn;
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

/** The share of the words of two lines that is in both, from 0 to 1. */
function likeness(line, other) {
  const words = tellingWords(line);
  const otherWords = tellingWords(other);
  const shared = [...words].filter((word) => otherWords.has(word)).length;
  return shared / Math.max(words.size, otherWords.size, 1);
}

/** True when a line of the checked list is this action, even if slightly reworded. */
export const isListedAction = (listedLine, text) => likeness(listedLine, text) >= LISTED_WORD_SHARE;

/** The entry of the checked list for an action: its own, else the one most like it, or undefined. */
function listedEntry(entries, text) {
  const own = entries.find(({ line }) => normalisedText(line) === normalisedText(text));
  if (own) return own;
  return entries
    .filter(({ line }) => isListedAction(line, text))
    .sort((a, b) => likeness(b.line, text) - likeness(a.line, text))[0];
}

/** The situations an action is right for by the rules above, as a Set of titles. */
function titlesByRule(action, situations, medicineNames) {
  const { text } = action;
  const isSame = (other) => normalisedText(other.text) === normalisedText(text);
  const gives = (situation) =>
    situation.actions.some(isSame) || givesSameTreatment(situation, text, medicineNames);
  const titles = new Set(situations.filter(gives).map(({ title }) => title));
  situations.forEach((situation, index) => {
    const sources = situation.actions
      .flatMap(({ blocks }) => blocks)
      .map((block) => situationReferredTo(blockText(block), situations, index));
    const takesIn = sources.some((source) => source && titles.has(source.title));
    if (takesIn && !rulesOut(situation, text, medicineNames)) titles.add(situation.title);
  });
  return titles;
}

/**
 * What is asked about each action of `situations` (the titled rounds of a quizzed guideline), as
 * a Map from the action to { titles, leftOut, hidesLines }: the titles of every situation it is
 * right for, in guideline order; why it is not asked about (LEFT_OUT), or ''; and true when the
 * lines under it are not shown, as they are not the same in each of those situations. `medicineNames` is every
 * medicine in lower case. `listed` is the list checked by hand.
 */
export function situationAnswers(
  quizzed,
  situations,
  medicineNames,
  listed = sharedSituationActions,
) {
  const entries = listed.filter(({ guideline }) => guideline === quizzed.number);
  const allTitles = situations.map(({ title }) => title);
  const answers = new Map();
  situations.forEach((situation, index) => {
    const isForAll = afterTheSituation(situation, quizzed.guideline.b);
    situation.actions.forEach((action) => {
      const entry = listedEntry(entries, action.text);
      const isReference = isOnlyReference(action.text, situations, index, medicineNames);
      const byRule = isForAll.includes(action)
        ? new Set(allTitles)
        : titlesByRule(action, situations, medicineNames);
      const right = entry?.situations || [...byRule];
      const titles = allTitles.filter((title) => right.includes(title));
      // A situation on the list that the guideline no longer has: its set needs a new look.
      const isBroken = titles.length < right.length;
      const why = entry?.leftOut || (isReference && LEFT_OUT.NOT_A_QUESTION);
      answers.set(action, {
        titles,
        leftOut: why || (isBroken ? LEFT_OUT.JUDGEMENT : ''),
        hidesLines: Boolean(entry?.hidesLines),
      });
    });
  });
  return answers;
}
