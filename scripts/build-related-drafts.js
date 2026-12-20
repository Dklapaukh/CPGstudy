/*
 * Builds content/related-drafts/drafts.js, the drafted related-guideline lists (feature 35) as one
 * module the editor page can import: every file in content/related-drafts/, merged by guideline
 * id. Run `node scripts/build-related-drafts.js` after changing a draft file;
 * tests/relatedDrafts.test.js fails while the module is out of date.
 * Depends on the yaml package.
 */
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

/** Every draft file's lists merged into one object, files in name order, ids as written. */
export function readDrafts() {
  return Object.assign(
    {},
    ...readdirSync(folder)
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
