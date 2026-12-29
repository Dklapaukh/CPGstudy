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
import { CHANGE } from '../scripts/situationChecks.js';
import { haveNumbersChanged } from '../scripts/changedNumbers.js';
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
    numbersChanged: [],
    retitled: [],
    ...lists,
  };
}

// No situation question of the Guideline quiz needs checking (GQ-E).
const situations = { unchecked: [], lost: [] };
const levels = '===== EMT =====\nMedicines not studied at all (1): Ketamine\n';

test('updateHolds: a changed guideline with nothing flagged merges itself (D2)', () => {
  const holds = updateHolds({
    report: quietReport(),
    checkPassed: true,
    levelsBefore: levels,
    levelsAfter: levels,
    situations,
  });
  assert.deepEqual(holds, []);
});

test('updateHolds: each flag holds the update for the owner', () => {
  const holds = updateHolds({
    report: quietReport({ checkFormatting: ['3.14', '14.53'], added: ['14.53'], removed: ['2.9'] }),
    checkPassed: false,
    levelsBefore: levels,
    levelsAfter: `${levels}Dropped (1):\n`,
    situations,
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
    situations,
  });
  assert.deepEqual(holds, ['`scripts/practice-level-review.js` could not run.']);
});

/* ---------- Changed numbers (F16) and renumbered guidelines (F34) ---------- */

const versionHistory = (text) => ['p', `Version history ${text}`, 0];

test('haveNumbersChanged: any dose, unit, medicine of a dose or number word, but not the dates', () => {
  const before = { b: [['b', 'Administer 5 mg of midazolam IV, repeated once.', 1, '#00693C']] };
  const changed = (text) => haveNumbersChanged(before, { b: [['b', text, 1, '#00693C']] });
  assert.equal(changed('Administer 5 mg of midazolam IV, repeated once.'), false);
  assert.equal(changed('Give 5 mg of midazolam IV, repeated once.'), false, 'only the wording');
  assert.equal(changed('Administer 3 mg of midazolam IV, repeated once.'), true);
  assert.equal(changed('Administer 5 mcg of midazolam IV, repeated once.'), true);
  assert.equal(changed('Administer 5 mg of ketamine IV, repeated once.'), true);
  assert.equal(changed('Administer 5 mg of midazolam IV, repeated twice.'), true);
  const withHistory = (text) => ({ b: [...before.b, versionHistory(text)] });
  assert.equal(
    haveNumbersChanged(withHistory('22 May 2026 1.0'), withHistory('3 June 2027 1.1')),
    false,
  );
});

test('a guideline with a changed number is reported, and holds the update (F16)', () => {
  const data = { sections: [{ name: 'General', items: [published('1.1', 'Give 5 mg.')] }] };
  const { report } = mergeRebuilt(data, [rebuilt('1.1', 'Give 10 mg.')], null);
  assert.deepEqual(report.numbersChanged, ['1.1']);
  const holds = updateHolds({
    report: quietReport({ numbersChanged: report.numbersChanged }),
    checkPassed: true,
    levelsBefore: levels,
    levelsAfter: levels,
    situations,
  });
  assert.deepEqual(holds, ['A dose or another number changed: 1.1.']);
});

test('when a guideline takes another number, its id and so everyone’s marks go with it (F34)', () => {
  // A new guideline 1.1 pushes the old 1.1 to 1.2 and the old 1.2 to 1.3.
  const titled = (number, title) => ({ ...rebuilt(number, title), t: title });
  const items = [
    { id: 'cpg-1-1', ...titled('1.1', 'Asthma') },
    { id: 'cpg-1-2', ...titled('1.2', 'Croup') },
  ];
  const pdf = [titled('1.1', 'Anaphylaxis'), titled('1.2', 'Asthma'), titled('1.3', 'Croup')];
  const merged = mergeRebuilt({ sections: [{ name: 'General', items }] }, pdf, null);
  assert.deepEqual(
    merged.guidelineData.sections[0].items.map(({ id, n, t }) => [id, n, t]),
    [
      ['cpg-1-1-2', '1.1', 'Anaphylaxis'], // a new id: cpg-1-1 is Asthma's
      ['cpg-1-1', '1.2', 'Asthma'],
      ['cpg-1-2', '1.3', 'Croup'],
    ],
  );
  assert.deepEqual(merged.report.added, ['1.1']);
  assert.deepEqual(merged.report.removed, []);
  assert.deepEqual(merged.report.retitled, ['1.2 Asthma (was 1.1)', '1.3 Croup (was 1.2)']);
  const renamed = mergeRebuilt(
    { sections: [{ name: 'General', items: [items[0]] }] },
    [titled('1.1', 'Acute Asthma')],
    null,
  );
  assert.deepEqual(renamed.report.retitled, ['1.1 Acute Asthma (was “Asthma”)']);
  const holds = updateHolds({
    report: quietReport({ retitled: renamed.report.retitled }),
    checkPassed: true,
    levelsBefore: levels,
    levelsAfter: levels,
    situations,
  });
  assert.deepEqual(holds, ['Renumbered or renamed: 1.1 Acute Asthma (was “Asthma”).']);
});

/* ---------- Guideline quiz questions that nobody has checked (GQ-E) ---------- */

/** The holds of an update with nothing else flagged. */
const holdsFor = (toCheck) =>
  updateHolds({
    report: quietReport(),
    checkPassed: true,
    levelsBefore: levels,
    levelsAfter: levels,
    situations: toCheck,
  });

test('updateHolds: a changed situation or right answer, or a lost line, waits for the owner', () => {
  const [changed, ...noMore] = holdsFor({
    unchecked: [
      { guideline: '2.1', change: CHANGE.NEW_ACTION, line: 'Give a new treatment.' },
      { guideline: '2.2', change: CHANGE.NEW_SITUATION, situation: 'Very severe COPD' },
    ],
    lost: [],
  });
  assert.deepEqual(noMore, []);
  assert.match(changed, /a right answer could be marked wrong\. Before merging, ask Claude/);
  assert.match(
    changed,
    /2\.1: a new or reworded action, “Give a new treatment\.”; 2\.2: a new situation to choose from, “Very sev/,
  );
  const [lost, ...none] = holdsFor({
    unchecked: [],
    lost: [{ guideline: '2.9', line: `Encourage ${'small '.repeat(40)}feeds.` }],
  });
  assert.deepEqual(none, []);
  assert.match(lost, /worked out by hand.*2\.9: “Encourage small .*…”\.$/);
});

test('updateHolds: every change to the situations has words of its own', () => {
  Object.values(CHANGE).forEach((change) => {
    const [hold] = holdsFor({
      unchecked: [{ guideline: '2.1', change, situation: 'Severe', line: 'Sit up' }],
      lost: [],
    });
    assert.match(hold, /2\.1: .*(“(Severe|Sit up)”|outside its situations)/, change);
  });
});

test('updateHolds: quiz questions that could not be checked wait too, also when left out', () => {
  assert.equal(holdsFor(null).length, 1);
  assert.equal(holdsFor(undefined).length, 1);
});
