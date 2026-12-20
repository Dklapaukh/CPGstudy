// Tests for the related-guideline drafts (content/related-drafts/*.yaml) and their checker
// (scripts/relatedCheck.js): targets exist, labels are known, quoted words are in the guidelines.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { guidelineData } from '../content/guidelines.js';
import { guidelineTexts, normaliseText, relatedEntryProblems } from '../scripts/relatedCheck.js';
import { draftsModuleText, draftsModuleOnDisk } from '../scripts/build-related-drafts.js';

const texts = guidelineTexts(guidelineData);
const folder = new URL('../content/related-drafts/', import.meta.url);
const drafts = Object.assign(
  {},
  ...readdirSync(folder)
    .filter((name) => name.endsWith('.yaml'))
    .map((name) => parse(readFileSync(new URL(name, folder), 'utf8')) || {}),
);

test('normaliseText ignores case, curly quotes and spacing', () => {
  assert.equal(
    normaliseText('See the ‘Preparation’\n  checklist'),
    "see the 'preparation' checklist",
  );
});

test('every drafted list is sound and its quoted words are in the guidelines', () => {
  const problems = Object.entries(drafts).flatMap(([id, entry]) =>
    relatedEntryProblems(id, entry, texts),
  );
  assert.deepEqual(problems, []);
});

test('the checker reports a quote a CPG update removed, a bad label and an unmarked medicine', () => {
  const entry = {
    tiles: [
      {
        to: 'cpg-3-7',
        label: 'nearby',
        reason: 'x',
        words: [{ in: 'cpg-3-9', text: 'not there at all' }],
      },
    ],
    medicines: [{ name: 'Oxygen' }],
  };
  assert.deepEqual(relatedEntryProblems('cpg-3-9', entry, texts), [
    'cpg-3-9 tile 1 (cpg-3-7): unknown label nearby',
    'cpg-3-9 tile 1 (cpg-3-7): "not there at all" not in cpg-3-9',
    'cpg-3-9 medicine Oxygen: no page and not marked noPage',
  ]);
});

test('content/related-drafts/drafts.js is up to date (run node scripts/build-related-drafts.js)', () => {
  assert.equal(draftsModuleOnDisk(), draftsModuleText());
});

test('the batch table holds every condition guideline once, and only real guidelines', async () => {
  const { relatedBatches } = await import('../content/related-drafts/batches.js');
  const listed = relatedBatches.flatMap((batch) => batch.guidelines);
  assert.deepEqual(
    listed.filter((id) => !texts[id]),
    [],
  );
  assert.equal(new Set(listed).size, listed.length);
  const conditions = guidelineData.sections
    .flatMap((section) => section.items)
    .filter((item) => !item.n.startsWith('14.'))
    .map((item) => item.id);
  assert.deepEqual(
    conditions.filter((id) => !listed.includes(id)),
    [],
  );
});
