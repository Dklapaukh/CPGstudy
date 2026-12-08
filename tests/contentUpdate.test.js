// Tests for merging a rebuilt PDF into the content (scripts/contentUpdate.js, feature 6 stage B).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  guidelineFileText,
  guidelineFingerprint,
  guidelineId,
  mergeRebuilt,
  mergeReport,
  updateHolds,
} from '../scripts/contentUpdate.js';
import { documentInfo, guidelineData } from '../content/guidelines.js';

/** A rebuilt guideline with one paragraph. */
function rebuilt(number, text) {
  return { n: number, t: `Guideline ${number}`, hc: '#00693C', b: [['p', text, 0]] };
}

/** A published item, optionally with hand-made text the converter does not produce. */
function published(number, text) {
  return { id: guidelineId(number), ...rebuilt(number, text) };
}

const publishedData = {
  sections: [
    { name: 'General', items: [published('1.1', 'One'), published('1.2', 'Two, by hand')] },
    { name: 'Cardiac', items: [published('3.1', 'Three'), published('3.2', 'Gone')] },
  ],
};
const storedRecord = {
  fingerprints: Object.fromEntries(
    [
      rebuilt('1.1', 'One'),
      rebuilt('1.2', 'Two'),
      rebuilt('3.1', 'Three'),
      rebuilt('3.2', 'Gone'),
    ].map((guideline) => [guideline.n, guidelineFingerprint(guideline)]),
  ),
  notExact: ['1.2'],
};

test('an unchanged guideline keeps its published text, even when the converter differs', () => {
  const pdf = [
    rebuilt('1.1', 'One'),
    rebuilt('1.2', 'Two'),
    rebuilt('3.1', 'Three'),
    rebuilt('3.2', 'Gone'),
  ];
  const merged = mergeRebuilt(publishedData, pdf, storedRecord);
  assert.deepEqual(merged.guidelineData, publishedData);
  assert.deepEqual(merged.report.unchanged, ['1.1', '1.2', '3.1', '3.2']);
  assert.deepEqual(merged.record.notExact, ['1.2']);
});

test('changed, new and removed guidelines are applied and reported', () => {
  const pdf = [
    rebuilt('1.1', 'One'),
    rebuilt('1.2', 'Two, updated'),
    rebuilt('1.3', 'New'),
    rebuilt('3.1', 'Three, updated'),
  ];
  const merged = mergeRebuilt(publishedData, pdf, storedRecord);
  const [general, cardiac] = merged.guidelineData.sections;
  assert.deepEqual(
    general.items.map((item) => item.n),
    ['1.1', '1.2', '1.3'],
  );
  assert.deepEqual(
    cardiac.items.map((item) => item.n),
    ['3.1'],
  );
  assert.equal(general.items[1].b[0][1], 'Two, updated');
  assert.equal(general.items[1].id, 'cpg-1-2'); // the id stays, so saved progress is kept
  assert.equal(general.items[2].id, 'cpg-1-3');
  assert.deepEqual(merged.report.changed, ['1.2', '3.1']);
  assert.deepEqual(merged.report.added, ['1.3']);
  assert.deepEqual(merged.report.removed, ['3.2']);
  assert.deepEqual(merged.report.checkFormatting, ['1.2', '1.3']);
  assert.deepEqual(merged.record.notExact, []);
  const report = mergeReport(merged.report, (number) => `Guideline ${number}`);
  assert.match(report, /2 changed, 1 new, 1 removed, 1 unchanged/);
  assert.match(report, /- 1\.3 Guideline 1\.3/);
});

test('the file layout reproduces content/guidelines.js exactly', () => {
  const fileText = readFileSync('content/guidelines.js', 'utf8');
  assert.equal(guidelineFileText(documentInfo, guidelineData), fileText);
});

test('content/pdf-rebuild.json matches the published content', () => {
  const record = JSON.parse(readFileSync('content/pdf-rebuild.json', 'utf8'));
  const numbers = guidelineData.sections.flatMap((section) => section.items.map((item) => item.n));
  assert.equal(record.exportedOn, documentInfo.exportedOn);
  assert.deepEqual(Object.keys(record.fingerprints).sort(), [...numbers].sort());
  record.notExact.forEach((number) => assert.ok(numbers.includes(number), number));
});

/** A merge report with nothing flagged, with the given lists replaced. */
function quietReport(lists = {}) {
  return {
    unchanged: ['1.1'],
    changed: ['1.2'],
    added: [],
    removed: [],
    checkFormatting: [],
    ...lists,
  };
}

const levels = '===== EMT =====\nMedicines not studied at all (1): Ketamine\n';

test('updateHolds: a changed guideline with nothing flagged merges itself (D2)', () => {
  const holds = updateHolds({
    report: quietReport(),
    checkPassed: true,
    levelsBefore: levels,
    levelsAfter: levels,
  });
  assert.deepEqual(holds, []);
});

test('updateHolds: each flag holds the update for the owner', () => {
  const holds = updateHolds({
    report: quietReport({ checkFormatting: ['3.14', '14.53'], added: ['14.53'], removed: ['2.9'] }),
    checkPassed: false,
    levelsBefore: levels,
    levelsAfter: `${levels}Dropped (1):\n`,
  });
  assert.deepEqual(holds, [
    '`npm run check` failed on the rebuilt content.',
    'Guidelines under "Check formatting": 3.14, 14.53.',
    'New guidelines whose section needs checking: 14.53.',
    'Removed from the PDF: 2.9.',
    'What a practice level is shown in the Medicines quiz has changed.',
  ]);
});

test('updateHolds: a practice level review that could not run holds the update', () => {
  const holds = updateHolds({
    report: quietReport(),
    checkPassed: true,
    levelsBefore: levels,
    levelsAfter: null,
  });
  assert.deepEqual(holds, ['`scripts/practice-level-review.js` could not run.']);
});
