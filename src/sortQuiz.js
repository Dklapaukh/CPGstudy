/*
 * "Pick the guideline" quiz: two or three related guidelines, and short pieces of text that are
 * in only one of them. The learner puts each piece in the box of the guideline it comes from.
 * Pure: takes guideline data and returns rounds, touching nothing else.
 * The first guideline is the one being studied; the others come from its related guidelines
 * (the five listed at the bottom of its page), never a medicine (PG-F).
 * Headings are never shown (they would give the answer away), nor are lines that work as
 * subheadings (a short label with no full stop), nor a line that names any of the guidelines (its
 * title, its title without the brackets, or the short form in brackets, such as "COPD"), nor a
 * version history entry or a row of a table. A short section is shown whole; a long one gives a
 * single paragraph. A piece always ends a sentence: never on a lead-in ("… include:") or a line
 * cut off mid-sentence (PG-I).
 * Depends on constants.js, quizDoses.js and guidelineQuizRounds.js.
 */
import { BLOCK, QUIZ_SECTION_NAME } from './constants.js';
import { blockText, isTextBlock } from './quizDoses.js';
import { normalisedText, shuffled } from './guidelineQuizRounds.js';

// How many guidelines a round can compare.
export const SORT_GROUP_SIZES = [2, 3];
// Pieces per guideline in a round, by group size, so three guidelines are not too long to play.
export const SORT_ITEMS_PER_SIDE = { 2: 4, 3: 3 };
// A guideline needs at least this many pieces to be in a round.
const MIN_ITEMS_PER_SIDE = 3;
// A line shorter than this says too little to place ("Oxygen"); a longer one is too much to read.
const MIN_LINE_LENGTH = 20;
const MAX_LINE_LENGTH = 220;
// A section is shown whole when it is at most this many lines and characters in all.
const MAX_WHOLE_SECTION_LINES = 3;
const MAX_WHOLE_SECTION_LENGTH = 220;
// Only top-level lines are taken out of a long section, so a lone sub-point is never shown.
const TOP_LEVEL = 1;
// A title this short ("CPR") is not searched for in lines: it would match inside other words.
const MIN_TITLE_LENGTH = 4;
// A version history entry ("11 September 2023 1.0.4 Update: …") says nothing to learn.
const VERSION_LINE_PATTERN = /^\d{1,2} [A-Z][a-z]+ \d{4}\b/;
// A piece must end where a sentence ends, not on a lead-in ("… include:") or a cut-off line.
const SENTENCE_END_PATTERN = /[.?!)][”’"]?$/;
// A subheading in the text ("Graded escalation of concerns"): short, a capital first, no end
// punctuation and not a line broken off before its next words ("… and", "… if").
const MAX_SUBHEADING_LENGTH = 60;
const SUBHEADING_PATTERN = /^[A-Z][^.?!;:,]*[^.?!;:,)\s]$/;
const BROKEN_OFF_PATTERN = /\b(and|or|if|of|the|a|an|to|with|for|in|on|by|than|that|from|as|at)$/i;
// A row of a table that came through as text ("Heart rate ≤59 60-79 …"): under half its words
// have two letters together.
const WORD_PATTERN = /\p{L}{2}/u;
// A line ends cleanly when the next one starts something new: a sentence, a lead-in, a list
// item joined by "and" / "or". Otherwise the next line is the rest of it, cut off by the PDF.
const CLEAN_END_PATTERN = /([.?!:;,)][”’"]?|\b(and|or))$/i;
// Words in front of a title that do not name the condition ("Exacerbation of Asthma" → asthma).
const TITLE_LEAD_PATTERN = /^(exacerbation of|management of|initial management of|the) /;

// Built once per guideline: the same guideline is compared with many others.
const groupsCache = new WeakMap();
const textsCache = new WeakMap();
const candidatesCache = new WeakMap();

/** True for a line that works as a subheading: a short label, not a sentence (PG-I). */
export function isSubheading(text) {
  const line = text.trim();
  return (
    line.length <= MAX_SUBHEADING_LENGTH &&
    SUBHEADING_PATTERN.test(line) &&
    !BROKEN_OFF_PATTERN.test(line)
  );
}

/** True for a row of a table that came through as text: mostly numbers and signs (PG-I). */
export function isTableRow(text) {
  const words = text.trim().split(/\s+/);
  return words.filter((word) => WORD_PATTERN.test(word)).length * 2 < words.length;
}

/**
 * The text blocks of a guideline grouped by the heading above them: [[block, …], …]. Blocks
 * before the first heading are a group of their own. A subheading in the text starts a new
 * group too and is left out, like a heading. Tables, keys and boxes are left out.
 */
export function headingGroups(guideline) {
  if (groupsCache.has(guideline)) return groupsCache.get(guideline);
  const groups = [[]];
  let previous = null; // the text line before, or null after a heading
  for (const block of guideline.b) {
    const text = isTextBlock(block) ? blockText(block).trim() : '';
    // Subheadings in the text are paragraphs; a short bullet ("Hypoxia") is a list item.
    if (block[0] === BLOCK.HEADING || (block[0] === BLOCK.PARAGRAPH && isSubheading(text))) {
      groups.push([]);
      previous = null;
    } else if (text) {
      // The rest of a line cut off by the PDF is not a piece of its own (PG-I).
      const isRest = previous !== null && !CLEAN_END_PATTERN.test(previous);
      if (!isRest) groups[groups.length - 1].push(block);
      previous = text;
    }
  }
  const filled = groups.filter((group) => group.length > 0);
  groupsCache.set(guideline, filled);
  return filled;
}

/** Every text of a guideline, normalised, for finding lines another guideline also has. */
function normalisedTexts(guideline) {
  if (!textsCache.has(guideline)) {
    const texts = guideline.b.filter(isTextBlock).map((block) => normalisedText(blockText(block)));
    textsCache.set(guideline, texts);
  }
  return textsCache.get(guideline);
}

/**
 * The lines of each heading section that could ever be pieces (long enough, not a version
 * entry), each as { text, normalised, lower, level }. Built once per guideline.
 */
function candidateGroups(guideline) {
  if (!candidatesCache.has(guideline)) {
    const groups = headingGroups(guideline).map((group) =>
      group
        .map((block) => ({ text: blockText(block), level: block[2] }))
        .filter(
          ({ text }) =>
            text.length >= MIN_LINE_LENGTH && !VERSION_LINE_PATTERN.test(text) && !isTableRow(text),
        )
        .map((line) => ({
          ...line,
          normalised: normalisedText(line.text),
          lower: line.text.toLowerCase(),
        })),
    );
    candidatesCache.set(guideline, groups);
  }
  return candidatesCache.get(guideline);
}

/**
 * The ways a guideline is named, lower case: its title, its title without the part in brackets
 * ("hot debrief" from "Hot Debrief (STOPP 10)"), without a leading "Exacerbation of" or the
 * like ("asthma"), and the short form in brackets ("copd").
 */
export function titleNames(guideline) {
  const title = guideline.t.toLowerCase();
  const brackets = [...title.matchAll(/\(([^)]+)\)/g)].map((match) => match[1].trim());
  const bare = title.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const condition = bare.replace(TITLE_LEAD_PATTERN, '');
  return [...new Set([title, bare, condition, ...brackets])];
}

/** The pattern of a name as whole words, so "tia" does not match inside "initial". */
const wholeWords = (name) =>
  new RegExp(`(^|[^\\p{L}\\d])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\d])`, 'u');

/**
 * True when a line (lower case) names one of the guidelines, which would give the answer away.
 * A short name ("vt", "cpr") counts only as whole words; a longer one anywhere ("debrief" in
 * "debriefing").
 */
function namesTitle(lower, names) {
  return names.some((name) =>
    name.length >= MIN_TITLE_LENGTH ? lower.includes(name) : wholeWords(name).test(lower),
  );
}

/**
 * The pieces of `guideline` that can be placed against `others` (a list of guidelines):
 * [[line, …], …], one piece per heading section. A piece holds only lines none of the others
 * has and that name none of the guidelines. `random` picks the paragraph of a long section.
 */
export function sortPieces(guideline, others, random) {
  const otherTexts = new Set(others.flatMap(normalisedTexts));
  const names = [guideline, ...others].flatMap(titleNames);
  const usable = (line) => !otherTexts.has(line.normalised) && !namesTitle(line.lower, names);
  const endsSentence = (text) => SENTENCE_END_PATTERN.test(text.trim());
  return candidateGroups(guideline).flatMap((group) => {
    const lines = group.filter(usable);
    const texts = lines.map((line) => line.text);
    // Shown whole only when it starts with a top-level line: sub-points without the line that
    // leads into them (left out above) would make no sense on their own.
    const startsTopLevel = lines.length && lines[0].level <= TOP_LEVEL;
    if (startsTopLevel && texts.length <= MAX_WHOLE_SECTION_LINES && endsSentence(texts.at(-1))) {
      if (texts.join(' ').length <= MAX_WHOLE_SECTION_LENGTH) return [texts];
    }
    const paragraphs = lines
      .filter((line) => line.level <= TOP_LEVEL && line.text.length <= MAX_LINE_LENGTH)
      .map((line) => line.text)
      .filter(endsSentence);
    if (paragraphs.length === 0) return [];
    return [[paragraphs[Math.floor(random() * paragraphs.length)]]];
  });
}

/** True for a guideline of the Medicines section, which is never compared (PG-F). */
export const isMedicine = (guideline) => guideline.sec === QUIZ_SECTION_NAME;

/**
 * The guidelines a round for `guideline` can compare it with: its related guidelines
 * (`relatedIds`, the five shown on its page, best first) that exist and are not medicines.
 */
export const sortPartners = (relatedIds, byId) =>
  relatedIds.map((id) => byId.get(id)).filter((partner) => partner && !isMedicine(partner));

/** Every way to choose `count - 1` of the partners: [[partner, …], …]. */
function partnerSets(partners, count) {
  if (count === 2) return partners.map((partner) => [partner]);
  return partners.flatMap((first, index) =>
    partners.slice(index + 1).map((second) => [first, second]),
  );
}

/** The others in a group: everyone but the guideline at `index`. */
const othersOf = (group, index) => group.filter((_, other) => other !== index);

/** True when every guideline of the group has enough pieces against the others. */
const canSortGroup = (group) =>
  group.every(
    (guideline, index) =>
      sortPieces(guideline, othersOf(group, index), () => 0).length >= MIN_ITEMS_PER_SIDE,
  );

/**
 * One round for a group of guidelines (the first one first), or null when any has too few
 * pieces. Returns { ids, items: [{ lines, side }] }, side being the guideline's place in `ids`
 * and the items shuffled.
 */
export function buildSortRound(group, random) {
  const perSide = SORT_ITEMS_PER_SIDE[group.length];
  const pieces = group.map((guideline, index) =>
    shuffled(sortPieces(guideline, othersOf(group, index), random), random),
  );
  if (pieces.some((list) => list.length < MIN_ITEMS_PER_SIDE)) return null;
  const items = pieces.flatMap((list, side) =>
    list.slice(0, perSide).map((lines) => ({ lines, side })),
  );
  return { ids: group.map((guideline) => guideline.id), items: shuffled(items, random) };
}

/**
 * A round of `count` guidelines starting with `guideline`, the others picked at random from
 * `partners`, trying other picks when one has too few pieces. Null when none can be played.
 */
export function randomSortRound(guideline, partners, count, random) {
  for (const others of shuffled(partnerSets(partners, count), random)) {
    const round = buildSortRound([guideline, ...others], random);
    if (round) return round;
  }
  return null;
}

/**
 * A round of `count` starting with any guideline that can be played, each as likely as the next, or
 * null when none can. Tries them in a random order and stops at the first, as working out every
 * playable one first (sortableGuidelines) kept a tap on Start waiting (feature 47).
 */
export function anySortRound(guidelines, partnersOf, count, random) {
  for (const guideline of shuffled(guidelines, random)) {
    if (isMedicine(guideline)) continue;
    const round = randomSortRound(guideline, partnersOf(guideline), count, random);
    if (round) return round;
  }
  return null;
}

/**
 * The guidelines a round of `count` can start with: not medicines, and with at least one
 * playable choice of partners. `partnersOf(guideline)` gives its partners (sortPartners).
 */
export const sortableGuidelines = (guidelines, partnersOf, count) =>
  guidelines.filter(
    (guideline) =>
      !isMedicine(guideline) &&
      partnerSets(partnersOf(guideline), count).some((others) =>
        canSortGroup([guideline, ...others]),
      ),
  );

/** The number of items put on their right side; `placed` is the side chosen per item. */
export const sortScore = (items, placed) =>
  items.filter((item, index) => placed[index] === item.side).length;
