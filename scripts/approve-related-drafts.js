/*
 * Records the owner's approval of drafted related-guideline lists as a group (feature 35, RL-BO)
 * in content/related-drafts/approved.js: when, and each list's draftKey, so a list redrafted later
 * is not covered. Run only when the owner says so: `node scripts/approve-related-drafts.js 0-15`
 * (batches), then `node scripts/sync-edits.js` to put the lists into the app's file. Lists approved
 * earlier in other batches are kept.
 * Depends on content/related-drafts/drafts.js, approved.js and src/editor/relatedReview.js.
 */
import { writeFileSync } from 'node:fs';
import { relatedDrafts } from '../content/related-drafts/drafts.js';
import { relatedApproval } from '../content/related-drafts/approved.js';
import { draftKey } from '../src/editor/relatedReview.js';

const HEADER = `/*
 * Drafted related-guideline lists the owner approved as a group, without an item-by-item review
 * (feature 35, RL-BO): when, and each list's draftKey. Written by
 * scripts/approve-related-drafts.js; do not edit by hand.
 */`;

const [first, last = first] = String(process.argv[2] || '')
  .split('-')
  .map(Number);
if (!process.argv[2] || Number.isNaN(first) || Number.isNaN(last)) {
  console.error('Name the batches: node scripts/approve-related-drafts.js 0-15');
  process.exit(1);
}
const keys = { ...relatedApproval.keys };
Object.entries(relatedDrafts)
  .filter(([, draft]) => draft.batch >= first && draft.batch <= last)
  .forEach(([id, draft]) => {
    keys[id] = draftKey(draft);
  });
writeFileSync(
  new URL('../content/related-drafts/approved.js', import.meta.url),
  `${HEADER}\nexport const relatedApproval = ${JSON.stringify({ at: Date.now(), keys }, null, 2)};\n`,
);
console.log(`${Object.keys(keys).length} drafted lists approved as a group.`);
