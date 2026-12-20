/*
 * Checks related-guideline draft files (feature 35): every target exists, labels are known and
 * every quoted reason is still in its guideline. Usage:
 *   node scripts/check-related-drafts.js [file.yaml ...]   (default: every file in content/related-drafts)
 * Prints each problem and exits 1 if there are any. Depends on scripts/relatedCheck.js.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { guidelineData } from '../content/guidelines.js';
import { guidelineTexts, relatedEntryProblems } from './relatedCheck.js';

const folder = new URL('../content/related-drafts/', import.meta.url);
const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(folder)
      .filter((name) => name.endsWith('.yaml'))
      .map((name) => new URL(name, folder));
const texts = guidelineTexts(guidelineData);
const problems = files.flatMap((file) =>
  Object.entries(parse(readFileSync(file, 'utf8')) || {}).flatMap(([id, entry]) =>
    relatedEntryProblems(id, entry, texts),
  ),
);
problems.forEach((problem) => console.log(problem));
console.log(problems.length ? `${problems.length} problems` : 'All drafts check out.');
process.exit(problems.length ? 1 : 0);
