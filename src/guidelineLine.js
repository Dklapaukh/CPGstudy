/*
 * Finds the guideline line a quiz question is about, for the strip shown after an answer
 * (DD-N, views/lineSheet.js). Pure: takes texts and content, touches nothing else.
 * A question says where its line is as a `page`:
 *   { numbers, anchors, lines }
 *   numbers  the CPG numbers of the guidelines that may hold it, for example ['12.12']
 *   anchors  texts that come before it on the page, in order (its heading, the action it is under)
 *   lines    the lines themselves, the one to show first
 * Depends on constants.js and quizDoses.js.
 */
import { BLOCK } from './constants.js';
import { blockText, plainText } from './quizDoses.js';

const SENTENCE_END = /(?<=\.)\s+/;
const NOT_FOUND = -1;

/** Text as compared: no spaces, lower case, subscript digits as plain ones ("SpO₂" is "spo2"). */
const compared = (text) => text.normalize('NFKC').replace(/\s+/g, '').toLowerCase();

/** The place of the first point that is `text`, otherwise the first holding it, from `from` on. */
function placeOf(points, text, from) {
  const wanted = compared(text);
  if (!wanted) return NOT_FOUND;
  const isIt = points.findIndex((point, index) => index >= from && point === wanted);
  if (isIt >= 0) return isIt;
  return points.findIndex((point, index) => index >= from && point.includes(wanted));
}

/** The place of a line, or of its longest sentence found: a card drops sentences about children. */
function placeOfLine(points, line, from) {
  const whole = placeOf(points, line, from);
  if (whole >= 0) return whole;
  const sentences = line.split(SENTENCE_END).sort((a, b) => b.length - a.length);
  const found = sentences.map((sentence) => placeOf(points, sentence, from));
  return found.find((place) => place >= 0) ?? NOT_FOUND;
}

/**
 * Where each line is among the points of a page (their texts, in page order), or -1. The anchors
 * are followed first, because the same words can be in several places ("1 litre for an adult.");
 * a line that is not after them is looked for from the top.
 */
export function placesOfLines(pointTexts, { anchors, lines }) {
  const points = pointTexts.map(compared);
  const from = anchors.reduce(
    (start, anchor) => Math.max(start, placeOf(points, anchor, start)),
    0,
  );
  return lines.map((line) => {
    const after = placeOfLine(points, line, from);
    return after >= 0 ? after : placeOfLine(points, line, 0);
  });
}

/** The texts of a guideline's points, in the order the page shows them. */
export function pageTexts(blocks) {
  return blocks.flatMap((block) => {
    if (block[0] === BLOCK.BOX) return pageTexts(block[1]);
    if (block[0] !== BLOCK.TABLE) return [blockText(block)];
    return block[1].flatMap((row) => row.map((cell) => (cell ? plainText(cell.t) : '')));
  });
}

/** The guideline that holds the first line of a `page`, or null when none of them does. */
export function guidelineOfPage(page, guidelines) {
  if (!page || !page.lines.length) return null;
  const candidates = guidelines.filter((guideline) => page.numbers.includes(guideline.n));
  return candidates.find((each) => placesOfLines(pageTexts(each.b), page)[0] >= 0) || null;
}
