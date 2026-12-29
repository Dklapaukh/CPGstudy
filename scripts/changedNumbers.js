/*
 * Whether any dose or number of a guideline changed between two versions (F16), so that a PDF
 * update with one waits for the owner instead of publishing itself. Pure.
 * Used by scripts/contentUpdate.js and scripts/situationChecks.js. Depends on src/quizDoses.js.
 */
import { blockText } from '../src/quizDoses.js';

const VERSION_HISTORY_PATTERN = /^version history\b/i;
const NUMBER_WORDS =
  'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|once|twice|half|halve|double';
// A number with the sign before it and up to three words after it: "≥ 5 mg of midazolam", so a
// changed unit or medicine counts as a changed dose.
const NUMBER_PATTERN = new RegExp(
  `[<>≤≥]?\\s*(?:\\d+(?:[.,:/-]\\d+)*|\\b(?:${NUMBER_WORDS})\\b)(?:\\s*[^\\s\\d]+){0,3}`,
  'gi',
);

/** The blocks before the version history, whose dates and versions change with every update. */
export function withoutVersionHistory(blocks) {
  const start = blocks.findIndex((block) => VERSION_HISTORY_PATTERN.test(blockText(block)));
  return start < 0 ? blocks : blocks.slice(0, start);
}

/** Every number in a guideline with the words that say what it is of, in the guideline's order. */
const numbersIn = (guideline) =>
  withoutVersionHistory(guideline.b).flatMap((block) =>
    (blockText(block).toLowerCase().match(NUMBER_PATTERN) || []).map((found) =>
      found.replace(/\s+/g, ''),
    ),
  );

/** True when a dose or any other number differs between two versions of a guideline. */
export const haveNumbersChanged = (before, after) =>
  JSON.stringify(numbersIn(before)) !== JSON.stringify(numbersIn(after));
