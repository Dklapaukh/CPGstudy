/*
 * Decides whether a PDF update pull request may merge itself (Decision D2, plan 8.5 item 3).
 * Usage: node scripts/pdf-merge-decision.js <report.json> <levels-before.txt> <levels-after.txt>
 *   <check-result>
 * report.json is written by scripts/build-guidelines.js; the two levels files are the output of
 * scripts/practice-level-review.js on `main` and on the rebuilt content (a missing file means
 * the review could not run); check-result is "passed" or "FAILED" from `npm run check`.
 * The right answers of the Guideline quiz's situation questions are checked here, in the rebuilt content
 * (scripts/situationChecks.js).
 * Prints the decision as markdown for the pull request and, under GitHub Actions, writes
 * merge=true or merge=false to $GITHUB_OUTPUT. Run by .github/workflows/pdf-check.yml.
 */
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { updateHolds } from './contentUpdate.js';

/** The text of a file, or null when it does not exist (the step that writes it failed). */
const textOrNull = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : null);

/** The quiz questions to check in the rebuilt content, or null when that could not be worked out. */
async function situationsOrNull() {
  try {
    const { situationsToCheck } = await import('./situationChecks.js');
    return situationsToCheck();
  } catch (error) {
    console.error(error); // Shown in the run's log; the update then waits for the owner.
    return null;
  }
}

/** The decision as markdown: merges itself, or waits with the reasons listed. */
function decisionText(holds) {
  if (holds.length === 0) {
    return (
      '### Merging\nNothing was flagged and `npm run check` passed, so this pull request ' +
      'merges itself (Decision D2).\n'
    );
  }
  return ['### Waiting for you', 'This pull request does not merge itself because:']
    .concat(holds.map((hold) => `- ${hold}`))
    .join('\n')
    .concat('\n');
}

/** Runs the script from the command line arguments. */
async function main() {
  const [reportPath, beforePath, afterPath, checkResult] = process.argv.slice(2);
  if (!checkResult) {
    throw new Error(
      'Usage: node scripts/pdf-merge-decision.js <report.json> <levels-before.txt> ' +
        '<levels-after.txt> <check-result>',
    );
  }
  const holds = updateHolds({
    report: JSON.parse(readFileSync(reportPath, 'utf8')),
    checkPassed: checkResult.trim() === 'passed',
    levelsBefore: textOrNull(beforePath),
    levelsAfter: textOrNull(afterPath),
    situations: await situationsOrNull(),
  });
  console.log(decisionText(holds));
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `merge=${holds.length === 0}\n`);
  }
}

await main();
