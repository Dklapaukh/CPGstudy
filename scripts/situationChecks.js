/*
 * The "Which situations is this action for?" questions of the Guideline quiz: the right answers
 * that were checked (docs/guideline-quiz.md GQ-E), and what a guidelines update changes in them.
 * An update with anything to check waits for the owner (updateHolds in contentUpdate.js).
 * content/situation-questions-checked.json holds what was checked, by guideline number:
 *   situations  each situation offered as a choice, with a fingerprint of everything under it
 *   text        a fingerprint of the guideline but its version history: a line elsewhere in it can decide an answer
 *   actions     each action, with the situations it is right for, or why it is not asked about
 * Usage: node scripts/situationChecks.js            says what is not checked yet
 *        node scripts/situationChecks.js --record   after checking: records today's answers
 * Used by scripts/pdf-merge-decision.js. Depends on src/guidelineQuizPlay.js,
 * src/guidelineQuizRounds.js, src/guidelineLine.js, src/quizDoses.js, src/situationAnswers.js,
 * src/updates.js, scripts/changedNumbers.js, content/ and prettier (--record only).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { guidelineData } from '../content/guidelines.js';
import { sharedSituationActions } from '../content/shared-situation-actions.js';
import { playContext } from '../src/guidelineQuizPlay.js';
import { normalisedText } from '../src/guidelineQuizRounds.js';
import { pageTexts } from '../src/guidelineLine.js';
import { blockText, isTextBlock } from '../src/quizDoses.js';
import { isListedAction, situationAnswers } from '../src/situationAnswers.js';
import { fingerprintText } from '../src/updates.js';
import { withoutVersionHistory } from './changedNumbers.js';

const CHECKED_PATH = new URL('../content/situation-questions-checked.json', import.meta.url);
/** What an update can change (situationHolds in contentUpdate.js says it in words). */
export const CHANGE = {
  NEW_SITUATION: 'new situation',
  GONE_SITUATION: 'gone situation',
  CHANGED_SITUATION: 'changed situation',
  NEW_ACTION: 'new action',
  GONE_ACTION: 'gone action',
  ANSWERS: 'other answers',
  CHANGED_TEXT: 'changed text',
};

const titledRounds = (quizzed) => quizzed.rounds.filter(({ title }) => title);

/** A fingerprint of a guideline's lines and tables, without their markup. */
const fingerprint = (blocks) =>
  fingerprintText(
    JSON.stringify(
      blocks.map((block) => (isTextBlock(block) ? [blockText(block), block[2]] : block)),
    ),
  );
const roundFingerprint = (round) => fingerprint(round.actions.flatMap(({ blocks }) => blocks));

/** Today's situations and answers, in the layout of the checked file. */
export function todaysAnswers(context, listed = sharedSituationActions) {
  const today = {};
  for (const quizzed of context.quizzed) {
    const rounds = titledRounds(quizzed);
    if (rounds.length < 2) continue;
    const answers = situationAnswers(quizzed, rounds, context.medicineNames, listed);
    today[quizzed.number] = {
      text: fingerprint(withoutVersionHistory(quizzed.guideline.b)),
      situations: Object.fromEntries(rounds.map((round) => [round.title, roundFingerprint(round)])),
      actions: Object.fromEntries(
        [...answers].map(([{ text }, { titles, leftOut }]) => [text, leftOut || titles]),
      ),
    };
  }
  return today;
}

/**
 * What differs in one guideline, as [{ guideline, change, situation or line }]. A change outside
 * the situations is named only when there is no other.
 */
function changesIn(guideline, now, was) {
  const changed = (change, field, names) =>
    names.map((name) => ({ guideline, change, [field]: name }));
  const titles = Object.keys(now.situations);
  const wasTitles = Object.keys(was.situations);
  const isKept = (title) => wasTitles.includes(title);
  const lines = Object.keys(now.actions);
  const wasLines = Object.keys(was.actions);
  const sameLine = (list, line) =>
    list.find((other) => normalisedText(other) === normalisedText(line));
  const hasOtherAnswers = (line) => {
    const wasLine = sameLine(wasLines, line);
    return wasLine && String(was.actions[wasLine]) !== String(now.actions[line]);
  };
  const changes = [
    ...changed(
      CHANGE.NEW_SITUATION,
      'situation',
      titles.filter((title) => !isKept(title)),
    ),
    ...changed(
      CHANGE.GONE_SITUATION,
      'situation',
      wasTitles.filter((title) => !titles.includes(title)),
    ),
    ...changed(
      CHANGE.CHANGED_SITUATION,
      'situation',
      titles.filter((title) => isKept(title) && now.situations[title] !== was.situations[title]),
    ),
    ...changed(
      CHANGE.NEW_ACTION,
      'line',
      lines.filter((line) => !sameLine(wasLines, line)),
    ),
    ...changed(
      CHANGE.GONE_ACTION,
      'line',
      wasLines.filter((line) => !sameLine(lines, line)),
    ),
    ...changed(CHANGE.ANSWERS, 'line', lines.filter(hasOtherAnswers)),
  ];
  const isOnlyElsewhere = changes.length === 0 && now.text !== was.text;
  return isOnlyElsewhere ? [{ guideline, change: CHANGE.CHANGED_TEXT }] : changes;
}

/**
 * What nobody has checked: how today's answers (todaysAnswers) differ from the `checked` ones. Of
 * a guideline that is not in the checked ones, only its situations are listed. One that is gone
 * has no questions, so there is nothing to check.
 */
export function uncheckedChanges(today, checked) {
  return Object.entries(today).flatMap(([guideline, now]) =>
    checked[guideline]
      ? changesIn(guideline, now, checked[guideline])
      : Object.keys(now.situations).map((situation) => ({
          guideline,
          change: CHANGE.NEW_SITUATION,
          situation,
        })),
  );
}

/**
 * The lines of the list checked by hand that are no longer in their guideline, as
 * [{ guideline, line }]: an action that matches none, or the words that decided its answer.
 */
export function lostLines(listed, quizzedGuidelines) {
  return listed.flatMap(({ guideline, line, words }) => {
    const quizzed = quizzedGuidelines.find(({ number }) => number === guideline);
    if (!quizzed) return [{ guideline, line }];
    const actions = titledRounds(quizzed).flatMap((round) => round.actions);
    const texts = pageTexts(quizzed.guideline.b).map(normalisedText);
    const isActionThere = actions.some(({ text }) => isListedAction(line, text));
    const areWordsThere = !words || texts.some((text) => text.includes(normalisedText(words)));
    return [...(isActionThere ? [] : [line]), ...(areWordsThere ? [] : [words])].map((lost) => ({
      guideline,
      line: lost,
    }));
  });
}

/** What needs checking in today's content: { unchecked, lost }, both empty when nothing does. */
export function situationsToCheck() {
  const context = playContext(guidelineData.sections, {});
  const checked = JSON.parse(readFileSync(CHECKED_PATH, 'utf8'));
  return {
    unchecked: uncheckedChanges(todaysAnswers(context), checked),
    lost: lostLines(sharedSituationActions, context.quizzed),
  };
}

/** Writes today's answers as the checked ones. */
async function record() {
  const { format } = await import('prettier');
  const today = todaysAnswers(playContext(guidelineData.sections, {}));
  const text = await format(JSON.stringify(today), { parser: 'json', printWidth: 100 });
  writeFileSync(CHECKED_PATH, text);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--record')) await record();
  console.log(JSON.stringify(situationsToCheck(), null, 2));
}
