/*
 * The "Which situation is this action for?" questions of the Guideline quiz that were checked to
 * have one right answer (docs/guideline-quiz.md GQ-B), and what a guidelines update changes in
 * them. An update with something to check waits for the owner (updateHolds in contentUpdate.js).
 * content/situation-questions-checked.json holds the checked questions, by guideline number and
 * situation: { "2.1": { "Severe asthma": ["line", …], … }, … }. Every situation offered as a
 * choice is there, also one with no question of its own.
 * Usage: node scripts/situationChecks.js            says what is not checked yet
 *        node scripts/situationChecks.js --record   after checking: records today's questions
 * Used by scripts/pdf-merge-decision.js. Depends on src/guidelineQuizPlay.js,
 * src/guidelineQuizRounds.js, src/situationAnswers.js, content/ and prettier (--record only).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { guidelineData } from '../content/guidelines.js';
import { sharedSituationActions } from '../content/shared-situation-actions.js';
import { guidelineQuestions, playContext } from '../src/guidelineQuizPlay.js';
import { normalisedText } from '../src/guidelineQuizRounds.js';
import { isListedAction } from '../src/situationAnswers.js';

const CHECKED_PATH = new URL('../content/situation-questions-checked.json', import.meta.url);

/** The situation questions asked today, in the layout of the checked file. */
export function askedQuestions(context) {
  const asked = {};
  for (const quizzed of context.quizzed) {
    const questions = guidelineQuestions(quizzed, context).filter(
      ({ kind }) => kind === 'situation',
    );
    if (questions.length === 0) continue;
    const titles = quizzed.rounds.map(({ title }) => title).filter(Boolean);
    asked[quizzed.number] = Object.fromEntries(titles.map((title) => [title, []]));
    questions.forEach(({ answer, line }) => asked[quizzed.number][answer].push(line));
  }
  return asked;
}

/**
 * What is asked but not checked, as [{ guideline, situation, line }]. A situation that is a new
 * choice for checked questions is listed without a line.
 */
export function uncheckedQuestions(asked, checked) {
  return Object.entries(asked).flatMap(([guideline, situations]) =>
    Object.entries(situations).flatMap(([situation, lines]) => {
      const known = checked[guideline]?.[situation];
      const isKnown = (line) =>
        (known || []).some((other) => normalisedText(other) === normalisedText(line));
      const added = lines.filter((line) => !isKnown(line));
      if (!known && added.length === 0) return [{ guideline, situation }];
      return added.map((line) => ({ guideline, situation, line }));
    }),
  );
}

/** The lines left out by hand ({ guideline, line }) that match no action of their guideline. */
export function lostLines(listed, quizzedGuidelines) {
  return listed
    .filter(({ guideline, line }) => {
      const quizzed = quizzedGuidelines.find(({ number }) => number === guideline);
      const actions = (quizzed?.rounds || []).filter(({ title }) => title);
      return !actions.some((round) => round.actions.some(({ text }) => isListedAction(line, text)));
    })
    .map(({ guideline, line }) => ({ guideline, line }));
}

/** What needs checking in today's content: { unchecked, lost }, both empty when nothing does. */
export function situationsToCheck() {
  const context = playContext(guidelineData.sections, {});
  const checked = JSON.parse(readFileSync(CHECKED_PATH, 'utf8'));
  return {
    unchecked: uncheckedQuestions(askedQuestions(context), checked),
    lost: lostLines(sharedSituationActions, context.quizzed),
  };
}

/** Writes today's questions as the checked ones. */
async function record() {
  const { format } = await import('prettier');
  const asked = askedQuestions(playContext(guidelineData.sections, {}));
  const text = await format(JSON.stringify(asked), { parser: 'json', printWidth: 100 });
  writeFileSync(CHECKED_PATH, text);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--record')) await record();
  console.log(JSON.stringify(situationsToCheck(), null, 2));
}
