/*
 * Guideline quiz: whether a card borrowed from another guideline is also said by this one, so a
 * guideline's own step is never marked "Not in this guideline" (F2, docs/guideline-quiz.md
 * GQ-A). situationAnswers.js uses it too. Pure: takes a guideline and texts, returns plain values.
 * Depends on constants.js, quizDoses.js and guidelineQuizRounds.js.
 */
import { BLOCK } from './constants.js';
import { blockText, isTextBlock, namesMedicine } from './quizDoses.js';
import { normalisedText } from './guidelineQuizRounds.js';

// A card is this guideline's own when one of its lines has this share of the card's words.
const OWN_LINE_WORD_SHARE = 0.65;
// Words that say nothing about which step it is, so sharing them is not counted.
const COMMON_WORDS = new Set(
  (
    'a adult adults an and any are as at be been by child children for from has have if in into is it its of on or that the ' +
    'their them then there they this to was with administer administered administering ' +
    'consider patient patients using use via must should may usually'
  ).split(' '),
);
// Punctuation is no part of a word, except the point inside a number ("0.5").
const PUNCTUATION_PATTERN = /[^a-z0-9.%]+|\.(?!\d)/g;
// "Actively warm" and "be actively warmed" are the same step: endings are left out.
const ENDING_PATTERN = /(?<=[a-z]{4})(?:ing|ed|es|s)$/;

/** The words and numbers of a text that say what the step is. */
export function tellingWords(text) {
  const words = normalisedText(text).replace(PUNCTUATION_PATTERN, ' ').split(' ');
  const telling = words.filter((word) => word && !COMMON_WORDS.has(word));
  return new Set(telling.map((word) => word.replace(ENDING_PATTERN, '')));
}

/** A block, or for a box the blocks inside it, as one list. */
const openedBoxes = (blocks) =>
  blocks.flatMap((block) => (block[0] === BLOCK.BOX ? openedBoxes(block[1]) : [block]));

/**
 * Every line of a guideline as { text, words }, each with the lines it is indented under, because
 * "IV: 1-2 mg" under "Administer midazolam" says midazolam IV. Build it once per guideline.
 */
export function ownLines(guideline) {
  const above = []; // the texts the current line is indented under: [{ level, text }]
  return openedBoxes(guideline.b).map((block) => {
    const level = isTextBlock(block) ? block[2] : Infinity;
    while (block[0] === BLOCK.HEADING ? above.length : above.at(-1)?.level >= level) above.pop();
    const text = [...above.map((line) => line.text), blockText(block)].join(' ');
    if (isTextBlock(block)) above.push({ level, text: blockText(block) });
    return { text, words: tellingWords(text) };
  });
}

/**
 * True when one of the guideline's lines (ownLines) says what `text` says: most of its telling
 * words, and every medicine it names. `medicineNames` is every medicine name in lower case.
 */
export function isOwnLine(text, lines, medicineNames) {
  const words = [...tellingWords(text)];
  if (words.length === 0) return true; // nothing to tell it apart by
  const medicines = medicineNames.filter((name) => namesMedicine(text, [name]));
  return lines.some((line) => {
    const shared = words.filter((word) => line.words.has(word)).length;
    if (shared < OWN_LINE_WORD_SHARE * words.length) return false;
    return medicines.every((name) => namesMedicine(line.text, [name]));
  });
}
