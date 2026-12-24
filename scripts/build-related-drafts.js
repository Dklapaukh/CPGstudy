/*
 * Builds content/related-drafts/drafts.js, the drafted related-guideline lists (feature 35) as one
 * module the editor page can import: every file in content/related-drafts/, merged by guideline
 * id. Only files git tracks count (all files where git is missing), so a draft still being
 * written, not yet added, never reaches the module or its up-to-date test. Run
 * `node scripts/build-related-drafts.js` after committing (or `git add`) a draft file;
 * tests/relatedDrafts.test.js fails while the module is out of date.
 * Depends on the yaml package.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const folder = new URL('../content/related-drafts/', import.meta.url);
const target = new URL('../content/related-drafts/drafts.js', import.meta.url);
const HEADER = `/*
 * Drafted related-guideline lists waiting for the owner's review (feature 35), by guideline id,
 * from content/related-drafts/*.yaml. Built by scripts/build-related-drafts.js; do not edit by
 * hand: change the YAML and run the script again.
 */`;

/** The draft files' names: those git tracks, or every file in the folder where git is missing. */
function draftFileNames() {
  try {
    return execFileSync('git', ['ls-files', '--', '*.yaml'], { cwd: fileURLToPath(folder) })
      .toString()
      .split('\n')
      .filter(Boolean);
  } catch {
    return readdirSync(folder);
  }
}

/** Every draft file's lists merged into one object, files in name order, ids as written. */
export function readDrafts() {
  return Object.assign(
    {},
    ...draftFileNames()
      .filter((name) => name.endsWith('.yaml'))
      .sort()
      .map((name) => parse(readFileSync(new URL(name, folder), 'utf8')) || {}),
  );
}

/** The text of content/related-drafts/drafts.js for the drafts as they are now. */
export const draftsModuleText = () =>
  `${HEADER}\nexport const relatedDrafts = ${JSON.stringify(readDrafts(), null, 2)};\n`;

/** The text content/related-drafts/drafts.js holds now. */
export const draftsModuleOnDisk = () => readFileSync(target, 'utf8');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(target, draftsModuleText());
  console.log(
    `content/related-drafts/drafts.js: ${Object.keys(readDrafts()).length} drafted lists.`,
  );
}
