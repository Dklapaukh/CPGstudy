/*
 * Medicine test: every topic of one medicine as multiple-choice questions, built from its quiz
 * cards (quizCards.js). Pure: takes cards and returns questions, touching nothing else.
 * The question style follows what is tested, so no screen is a wall of text:
 *   Indications, Contraindications, Cautions, Common adverse effects: tick all that apply,
 *     a few of the medicine's own points among points of other medicines for the same topic.
 *   Doses, onset and duration: one line with its number blanked, one right value and three
 *     wrong ones (other values with the same unit, ten times or a tenth, or a wrong unit; see
 *     guidelineQuizNumbers.js, Decision Z14).
 *   Mechanism of action: the first sentence, against other medicines' first sentences.
 * Depends on logic.js, quizDoses.js, guidelineQuizRounds.js, guidelineQuizNumbers.js,
 * guidelineQuizPlay.js, medicineTestChecks.js and tickAll.js.
 */
import { escapeForPattern } from './logic.js';
import { blockText, isTextBlock, namesMedicine } from './quizDoses.js';
import { normalisedText, shuffled } from './guidelineQuizRounds.js';
import { valuesInText, valuePools, numberQuestion } from './guidelineQuizNumbers.js';
import { isSameFlag } from './guidelineQuizPlay.js';
import { isWrongFor } from './medicineTestChecks.js';
import { isExactlyRight } from './tickAll.js';

export const TEST_KIND = { TICK: 'tick', CHOICE: 'choice' };
// How each non-dose topic (a card key) is asked, and the words above its question.
const TOPIC_QUESTIONS = {
  indications: { kind: TEST_KIND.TICK, prompt: 'Indications: tick all that apply' },
  contraindications: { kind: TEST_KIND.TICK, prompt: 'Contraindications: tick all that apply' },
  cautions: { kind: TEST_KIND.TICK, prompt: 'Cautions: tick all that apply' },
  adverse: { kind: TEST_KIND.TICK, prompt: 'Common adverse effects: tick all that apply' },
  onset: { kind: 'number', prompt: 'Usual onset of effect: which is right?' },
  duration: { kind: 'number', prompt: 'Usual duration of effect: which is right?' },
  mechanism: { kind: 'sentence', prompt: 'Mechanism of action: which is right?' },
};
// A tick question shows this many points, of which 1 to MAX_TICK_RIGHT are the medicine's own.
const TICK_OPTIONS = 5;
const MAX_TICK_RIGHT = 3;
const CHOICE_OPTIONS = 4;
// Longer points or sentences are left out: the test is read on a phone.
const MAX_OPTION_LENGTH = 140;
// A point with conditions under it ("…150/minute, and" then two more lines) is only right
// whole, so it is kept whole, one condition per line, with this longer limit (UX plan item 1).
const MAX_GROUPED_OPTION_LENGTH = 300;
// Wrong answers come from the candidates closest in length to the right ones (UR-J): this many
// times the number needed are shuffled and tried first, so a test still varies.
const LENGTH_POOL_FACTOR = 4;
const TOP_LEVEL = 1;
const SENTENCE_END = /(?<=\.)\s+/;
// Units that make a value a dose; the blank goes on a dose before any time or rate.
const DOSE_UNITS = ['mg', 'mcg', 'microgram', 'micrograms', 'g', 'ml', 'units', 'mmol', 'mg/kg'];

const isTopLevel = (block) => isTextBlock(block) && block[2] <= TOP_LEVEL;
const answerLines = (card) => card.answerBlocks.filter(isTextBlock).map(blockText);

// Punctuation is no difference between two options; the point in a number ("1.2") is.
const PUNCTUATION_PATTERN = /[^a-z0-9.%]+|\.(?!\d)|(?<!\d)\./g;
/** The words and numbers of a text, for telling whether two options say the same (MT-K). */
const wordsAndNumbers = (text) => normalisedText(text).replace(PUNCTUATION_PATTERN, ' ').trim();

/** True when two options would read the same: "STEMI." and "STEMI", or nearly the same words. */
function readsTheSame(text, other) {
  const [words, otherWords] = [wordsAndNumbers(text), wordsAndNumbers(other)];
  const joined = (each) => each.replaceAll(' ', '');
  return joined(words) === joined(otherWords) || isSameFlag(words, otherWords);
}

/** Up to `count` texts from `candidates`, each unlike every text in `avoid` and each other. */
function distinctTexts(candidates, avoid, count) {
  const chosen = [];
  for (const text of candidates) {
    if (chosen.length === count) break;
    const clash = (other) => readsTheSame(text, other);
    if (avoid.some(clash) || chosen.some(clash)) continue;
    chosen.push(text);
  }
  return chosen;
}

/**
 * The candidates in the order to try them as wrong answers, so length gives no clue (UR-J).
 * First one of those closest in length to the longest right answer, so it is never the one
 * long option; then the `needed` × LENGTH_POOL_FACTOR closest to any right answer, shuffled;
 * then the rest from closest to furthest. Length is compared as a ratio, so 40 against 50
 * characters is as close as 200 against 250.
 */
function closestInLength(candidates, rightTexts, needed, random) {
  const gap = (text, right) => Math.abs(Math.log(text.length / right.length));
  const longest = rightTexts.reduce((a, b) => (b.length > a.length ? b : a));
  const byGap = (distance) =>
    shuffled(candidates, random)
      .map((text) => ({ text, distance: distance(text) }))
      .sort((a, b) => a.distance - b.distance)
      .map((each) => each.text);
  const poolSize = needed * LENGTH_POOL_FACTOR;
  const nearLongest = shuffled(
    byGap((text) => gap(text, longest)).slice(0, LENGTH_POOL_FACTOR),
    random,
  );
  const ordered = byGap((text) => Math.min(...rightTexts.map((right) => gap(text, right))));
  const first = nearLongest.slice(0, 1);
  const rest = [...shuffled(ordered.slice(0, poolSize), random), ...ordered.slice(poolSize)];
  return [...first, ...rest.filter((text) => !first.includes(text))];
}

/**
 * The top-level points of a topic card, each with the lines indented under it joined on new
 * lines, so no point is cut off from its conditions. Returns the texts short enough to be an
 * option (a point with lines under it may be longer).
 */
function shortPoints(card) {
  const points = [];
  for (const block of card.answerBlocks.filter(isTextBlock)) {
    if (isTopLevel(block)) points.push([blockText(block)]);
    else if (points.length) points[points.length - 1].push(blockText(block));
  }
  return points
    .filter((lines) => {
      const limit = lines.length > 1 ? MAX_GROUPED_OPTION_LENGTH : MAX_OPTION_LENGTH;
      return lines.join(' ').length <= limit;
    })
    .map((lines) => lines.join('\n'));
}

/**
 * Every text a tick question can offer: the points of all tick-topic cards. Lets a test check
 * all of them at once instead of sampling random tests. Takes quiz cards; returns texts.
 */
export function tickOptionPool(cards) {
  const isTickTopic = (card) => TOPIC_QUESTIONS[card.key]?.kind === TEST_KIND.TICK;
  return cards.filter((card) => !card.isDose && isTickTopic(card)).flatMap(shortPoints);
}

/**
 * "Tick all that apply": some of the card's points and other medicines' points for the topic.
 * Returns { kind, prompt, options, rightIndexes } or null when it cannot be asked.
 */
function tickQuestion(card, prompt, context, random) {
  const own = shuffled(shortPoints(card), random);
  if (own.length === 0) return null;
  const rightCount = 1 + Math.floor(random() * Math.min(MAX_TICK_RIGHT, own.length));
  const right = own.slice(0, rightCount);
  const others = context.sameTopic(card).flatMap(shortPoints);
  // Each point once: forty copies of "Known severe allergy." would fill the closest in length.
  const usable = [...new Set(others)]
    .filter((line) => !namesMedicine(line, context.medicineNames))
    .filter((line) => isWrongFor(card.key, line, context.medicineName));
  const needed = TICK_OPTIONS - right.length;
  const wrong = distinctTexts(
    closestInLength(usable, right, needed, random),
    [...answerLines(card), ...own],
    needed,
  );
  if (wrong.length < TICK_OPTIONS - right.length) return null;
  const options = shuffled([...right, ...wrong], random);
  const rightIndexes = options.flatMap((option, index) => (right.includes(option) ? [index] : []));
  const lines = rightIndexes.map((index) => options[index].split('\n')[0]);
  return { kind: TEST_KIND.TICK, prompt, options, rightIndexes, lines };
}

/** A choice question: { kind, prompt, before, after, options, answer } (before/after optional). */
const choiceQuestion = (prompt, made) => ({
  kind: TEST_KIND.CHOICE,
  prompt,
  before: made.before,
  after: made.after,
  options: made.choices,
  answer: made.answer,
});

/** The place of the value to blank in a line: its first dose, otherwise its first value. */
function blankIndex(line) {
  const values = valuesInText(line);
  const dose = values.findIndex((value) => DOSE_UNITS.includes(value.unit));
  return dose >= 0 ? dose : 0;
}

/**
 * What a card's line is said under: the situation's title and the lines it is indented under, or
 * '' for a line that stands alone. "Escalate the second dose" is wrong without its situation.
 */
function lineContext(blocks, index) {
  const above = [];
  let level = blocks[index][2];
  for (const block of blocks.slice(0, index).reverse()) {
    if (!isTextBlock(block) || block[2] >= level) continue;
    level = block[2];
    above.unshift(blockText(block));
  }
  return above.join(' › ');
}

/** One line of the card (not one only other practice levels may give) with a number blanked. */
function numberChoice(card, prompt, pools, random) {
  const levelled = card.otherLevelLines || [];
  const lines = card.answerBlocks
    .map((block, index) => ({ line: isTextBlock(block) ? blockText(block) : '', index }))
    .filter(({ line, index }) => !levelled[index] && valuesInText(line).length > 0);
  // Another dose on the same card (a second dose, a reduced one) is never offered as wrong.
  const cardValues = answerLines(card).flatMap(valuesInText);
  const alsoRight = cardValues.map(({ value }) => value);
  for (const { line, index } of shuffled(lines, random)) {
    const made = numberQuestion(line, blankIndex(line), pools, random, alsoRight);
    const context = lineContext(card.answerBlocks, index);
    if (made) return { ...choiceQuestion(prompt, made), context, lines: [line] };
  }
  return null;
}

/** A sentence with the medicine's own names ("Adrenaline is …") put as "It", so it is no clue. */
function withoutNames(sentence, names) {
  const replaced = names.reduce(
    (text, name) => text.replace(new RegExp(`\\b${escapeForPattern(name)}\\b`, 'gi'), 'it'),
    sentence,
  );
  return replaced.charAt(0).toUpperCase() + replaced.slice(1);
}

/**
 * The first sentence of a card's answer without its medicine's names, the short form of a
 * mechanism of action. `namesById` gives each medicine's lower-case names.
 */
const firstSentence = (card, namesById) =>
  withoutNames(
    (answerLines(card)[0] || '').split(SENTENCE_END)[0],
    namesById[card.medicineId] || [],
  );

/** "Which is right?" between the card's first sentence and other medicines' first sentences. */
function sentenceChoice(card, prompt, context, random) {
  const answer = firstSentence(card, context.namesById);
  const tooLong = !answer || answer.length > MAX_OPTION_LENGTH;
  if (tooLong || namesMedicine(answer, context.medicineNames)) return null;
  const sentences = context.sameTopic(card).map((other) => firstSentence(other, context.namesById));
  const others = [...new Set(sentences)]
    .filter((line) => line && line.length <= MAX_OPTION_LENGTH)
    .filter((line) => !namesMedicine(line, context.medicineNames))
    .filter((line) => isWrongFor(card.key, line, context.medicineName));
  const needed = CHOICE_OPTIONS - 1;
  const wrong = distinctTexts(closestInLength(others, [answer], needed, random), [answer], needed);
  if (wrong.length < CHOICE_OPTIONS - 1) return null;
  const made = choiceQuestion(prompt, { answer, choices: shuffled([answer, ...wrong], random) });
  // As the page has it, with the medicine's name.
  return { ...made, lines: [answerLines(card)[0].split(SENTENCE_END)[0]] };
}

/** The words above a dose question: the card's question without the medicine name. */
const dosePrompt = (card, medicineName) =>
  `${card.prompt.replace(`${medicineName} – `, '')}: which is right?`;

/**
 * Where a card's `lines` are (guidelineLine.js): in the guidelines it names, after its topic's
 * heading, or for a dose after the first line of the dose.
 */
function pageOf(card, lines) {
  const first = card.answerBlocks.find(isTextBlock);
  return {
    numbers: card.source.replace('CPG ', '').split(', '),
    anchors: [card.isDose ? blockText(first) : card.prompt.split(' – ').at(-1)],
    lines,
  };
}

/** One card as a test question, or null when it cannot be asked. */
function cardQuestion(card, context, random) {
  if (card.isDose) {
    return numberChoice(card, dosePrompt(card, context.medicineName), context.dosePools, random);
  }
  const topic = TOPIC_QUESTIONS[card.key];
  if (!topic) return null;
  if (topic.kind === TEST_KIND.TICK) return tickQuestion(card, topic.prompt, context, random);
  if (topic.kind === 'number') return numberChoice(card, topic.prompt, context.timePools, random);
  return sentenceChoice(card, topic.prompt, context, random);
}

/**
 * The test of one medicine: one question per card that can be asked, in card order.
 * `testCards` are the medicine's cards (at the chosen practice level); `allCards` are every
 * medicine's cards, the source of wrong answers; `namesById` gives every medicine's lower-case
 * names (tableNames) by medicine id, so no wrong answer names a medicine.
 */
export function buildMedicineTest({ testCards, allCards, medicineName, namesById }, random) {
  const lines = (cards) => cards.flatMap(answerLines);
  const medicineId = testCards.length ? testCards[0].medicineId : '';
  const context = {
    medicineName,
    namesById,
    medicineNames: Object.values(namesById).flat(),
    sameTopic: (card) =>
      allCards.filter((other) => other.key === card.key && other.medicineId !== medicineId),
    dosePools: valuePools(lines(allCards.filter((card) => card.isDose))),
    timePools: valuePools(
      lines(allCards.filter((card) => card.key === 'onset' || card.key === 'duration')),
    ),
  };
  return testCards
    .map((card) => {
      const question = cardQuestion(card, context, random);
      if (!question) return null;
      const { lines, ...asked } = question;
      return { ...asked, source: card.source, page: pageOf(card, lines) };
    })
    .filter(Boolean);
}

/**
 * The question's page (guidelineLine.js) once answered: on a tick question the first right point
 * that was missed leads, as that is the one to look at.
 */
export function answeredPage(question, ticked) {
  if (question.kind !== TEST_KIND.TICK) return question.page;
  const isMissed = (index) => !ticked.includes(index);
  const place = Math.max(0, question.rightIndexes.findIndex(isMissed));
  const { lines } = question.page;
  return { ...question.page, lines: [lines[place], ...lines.filter((_, i) => i !== place)] };
}

/** True when an answer is right: the exact set of right points ticked, or the right choice. */
export function isRightAnswer(question, answer) {
  if (question.kind === TEST_KIND.CHOICE) return question.options[answer] === question.answer;
  return isExactlyRight(answer, question.rightIndexes);
}

/* ---------- Best scores (MT-F) ---------- */

// The level key of "All levels" (ALL_PRACTICE_LEVELS is the empty string).
const ALL_LEVELS_KEY = 'all';
export const bestScoreKey = (practiceLevel) => practiceLevel || ALL_LEVELS_KEY;

/** What a level's test asks of a card: its id and, for a dose card, which lines are left out. */
const cardTestKey = (card) =>
  card.id +
  (card.otherLevelLines ? `:${card.otherLevelLines.map((l) => (l ? 0 : 1)).join('')}` : '');

/**
 * The tests a medicine guideline offers when the chosen practice level misses some of its cards
 * (MT-I, MT-J): one per different set of cards, in level order, e.g. [{ levels: ['EMT'], level:
 * 'EMT', count: 13, isOwn: true }, { levels: ['ICP', 'CCP'], level: 'ICP', count: 22 }].
 * Levels that test the same cards share one; levels without any are left out; `level` is the
 * one the test runs at (the learner's own when it is among them). When no level has every card,
 * all of them come last as { levels: [], level: '' (every level), count }. Null when the chosen
 * level has every card or every level is chosen, so the test starts at once.
 * `cardsByLevel` is { [level]: that level's cards of this medicine }, in level order.
 */
export function testLevelOptions({ cardsByLevel, allCards, ownLevel }) {
  if (!ownLevel || (cardsByLevel[ownLevel] || []).length >= allCards.length) return null;
  const allKey = allCards.map(cardTestKey).join('|');
  const options = [];
  for (const [level, cards] of Object.entries(cardsByLevel)) {
    if (cards.length === 0) continue;
    const key = cards.map(cardTestKey).join('|');
    const same = options.find((option) => option.key === key);
    if (same) same.levels.push(level);
    else options.push({ key, levels: [level], level, count: cards.length, isOwn: false });
  }
  options.forEach((option) => {
    if (option.levels.includes(ownLevel)) Object.assign(option, { level: ownLevel, isOwn: true });
  });
  if (!options.some((option) => option.key === allKey)) {
    options.push({ key: allKey, levels: [], level: '', count: allCards.length, isOwn: false });
  }
  options.forEach((option) => delete option.key);
  return options;
}

/**
 * The best scores saved for one medicine: { [level key]: { best (percent), at (milliseconds) } }.
 * Anything unreadable, or a level whose score is not a number, is left out.
 */
export function parseBestScores(note) {
  try {
    const levels = JSON.parse(note || '{}').levels || {};
    return Object.fromEntries(
      Object.entries(levels).filter(([, saved]) => saved && Number.isFinite(saved.best)),
    );
  } catch {
    return {}; // a note edited by hand in the database: treated as no scores, replaced next time
  }
}

/**
 * The scores after a test at `levelKey` scored `percent` at `now`: { scores, isBest }. The
 * score replaces the saved one when it beats or equals it.
 */
export function withTestScore(scores, levelKey, percent, now) {
  const saved = scores[levelKey];
  const isBest = !saved || percent >= saved.best;
  if (!isBest) return { scores, isBest };
  return { scores: { ...scores, [levelKey]: { best: percent, at: now } }, isBest };
}
