/*
 * Pure functions that merge guidelines rebuilt from a new EAS PDF into the published content
 * (feature 6 stage B, Decision Y Option 2) and write content/guidelines.js.
 * The converter does not rebuild every guideline exactly (175 of 180 for the 24.09.2026 PDF),
 * so a guideline whose rebuilt version has not changed since the last PDF keeps its published
 * text untouched. Only guidelines that changed in the PDF take the converter's version.
 * content/pdf-rebuild.json records, for each guideline, a fingerprint of its rebuilt version and
 * whether the published text differs from it ("notExact").
 * Table headings are put back after the fingerprint is taken (scripts/tableHeadings.js).
 * Used by scripts/build-guidelines.js and tests/contentUpdate.test.js. Depends on node:crypto
 * scripts/tableHeadings.js and scripts/changedNumbers.js.
 */
import { createHash } from 'node:crypto';
import { withTableHeadings } from './tableHeadings.js';
import { haveNumbersChanged } from './changedNumbers.js';

/** Fingerprint of a rebuilt guideline: a SHA-256 of its JSON, shortened to 16 hex characters. */
export function guidelineFingerprint(guideline) {
  return createHash('sha256').update(JSON.stringify(guideline)).digest('hex').slice(0, 16);
}

/** The id used for a new guideline number, for example "cpg-14-53" for 14.53. */
export function guidelineId(number) {
  return `cpg-${number.replace('.', '-')}`;
}

/** True when a published guideline item has exactly the rebuilt content. */
export function isExactRebuild(item, rebuilt) {
  const published = { n: item.n, t: item.t, hc: item.hc, b: item.b };
  return (
    JSON.stringify(published) === JSON.stringify({ ...rebuilt, b: withTableHeadings(rebuilt.b) })
  );
}

/** The published item for a rebuilt guideline: id first, then the rebuilt fields. */
function itemFrom(id, rebuilt) {
  return { id, n: rebuilt.n, t: rebuilt.t, hc: rebuilt.hc, b: withTableHeadings(rebuilt.b) };
}

/** Published guideline items by number. */
export function itemsByNumber(guidelineData) {
  return new Map(
    guidelineData.sections.flatMap((section) => section.items.map((item) => [item.n, item])),
  );
}

/**
 * The published item each rebuilt guideline continues, by its new number (F34). Normally the one
 * with the same number; when the numbers have moved, the one with the same title, so its id, and
 * with it everyone's marks and notes, goes with the guideline and not with the number.
 */
function continuedItems(rebuiltList, publishedItems) {
  const byTitle = new Map([...publishedItems.values()].map((item) => [item.t, item]));
  const continued = new Map();
  const taken = new Set();
  const take = (rebuilt, item) => {
    if (!item || taken.has(item) || continued.has(rebuilt.n)) return;
    continued.set(rebuilt.n, item);
    taken.add(item);
  };
  // Titles first: a number may now belong to another guideline.
  rebuiltList.forEach((rebuilt) => take(rebuilt, byTitle.get(rebuilt.t)));
  rebuiltList.forEach((rebuilt) => take(rebuilt, publishedItems.get(rebuilt.n)));
  return continued;
}

/** An id for a new guideline that no other guideline has or had: a moved one keeps its old id. */
function unusedId(number, usedIds) {
  const id = guidelineId(number);
  let unused = id;
  for (let copy = 2; usedIds.has(unused); copy++) unused = `${id}-${copy}`;
  return unused;
}

/** Section name of every published guideline number. */
function sectionsByNumber(guidelineData) {
  const sectionOf = new Map();
  guidelineData.sections.forEach((section) => {
    section.items.forEach((item) => sectionOf.set(item.n, section.name));
  });
  return sectionOf;
}

/**
 * Decides what one rebuilt guideline becomes. Takes the rebuilt guideline, its fingerprint, the
 * published item it continues (undefined for a new guideline), the stored record as
 * { fingerprints, notExact (a Set) } and the ids in use. Returns { item, outcome, notExact, checkFormatting }:
 * outcome is 'unchanged', 'changed' or 'added', notExact says the kept published text differs
 * from the rebuilt version, and checkFormatting says the rebuilt layout is not proven exact.
 */
function mergeOne(rebuilt, fingerprint, published, stored, usedIds) {
  const isSameNumber = published?.n === rebuilt.n;
  if (isSameNumber && stored.fingerprints[rebuilt.n] === fingerprint) {
    // Unchanged in the PDF: keep the published text, even where the converter's version differs.
    const notExact = !isExactRebuild(published, rebuilt);
    return { item: published, outcome: 'unchanged', notExact, checkFormatting: false };
  }
  if (published) {
    // Changed in the PDF: take the rebuilt version. The id stays, so progress is kept.
    const unproven = stored.notExact.has(published.n) || !stored.fingerprints[published.n];
    const item = itemFrom(published.id, rebuilt);
    return { item, outcome: 'changed', notExact: false, checkFormatting: unproven };
  }
  const item = itemFrom(unusedId(rebuilt.n, usedIds), rebuilt);
  return { item, outcome: 'added', notExact: false, checkFormatting: true };
}

/** The published sections holding the placed items ({ sectionName, item }), empty ones dropped. */
function sectionsOf(guidelineData, placed) {
  return guidelineData.sections
    .map((section) => ({
      name: section.name,
      items: placed
        .filter((entry) => entry.sectionName === section.name)
        .map((entry) => entry.item),
    }))
    .filter((section) => section.items.length > 0);
}

/** What changed in a guideline's number or title, for the report, or '' when neither did. */
function nameChangeText(rebuilt, published) {
  if (!published) return '';
  if (published.n !== rebuilt.n) return `${rebuilt.n} ${rebuilt.t} (was ${published.n})`;
  if (published.t !== rebuilt.t) return `${rebuilt.n} ${rebuilt.t} (was “${published.t}”)`;
  return '';
}

/**
 * Merges rebuilt guidelines into the published content.
 * Takes the published guidelineData, the rebuilt guidelines in PDF order and the stored rebuild
 * record ({ fingerprints, notExact }, or null on the first run).
 * Returns { guidelineData, record, report } where report lists the guideline numbers that are
 * unchanged, changed, added, removed and "checkFormatting" (changed or new guidelines whose
 * rebuilt version replaces text the converter could not, or cannot be shown to, rebuild exactly),
 * numbersChanged (a dose or number differs, F16) and retitled (the number had another title, F34:
 * "3.4 A (was 3.3)" when the guideline moved, "3.4 A (was “B”)" when only its title changed).
 */
export function mergeRebuilt(guidelineData, rebuiltList, storedRecord) {
  const publishedItems = itemsByNumber(guidelineData);
  const sectionOf = sectionsByNumber(guidelineData);
  const stored = {
    fingerprints: storedRecord ? storedRecord.fingerprints : {},
    notExact: new Set(storedRecord ? storedRecord.notExact : []),
  };
  const report = {
    unchanged: [],
    changed: [],
    added: [],
    removed: [],
    checkFormatting: [],
    numbersChanged: [],
    retitled: [],
  };
  const continued = continuedItems(rebuiltList, publishedItems);
  const usedIds = new Set([...publishedItems.values()].map((item) => item.id));
  const fingerprints = {};
  const notExact = [];
  const placed = []; // { sectionName, item } in PDF order
  // A new guideline joins the section of the guideline before it in the PDF (the first section
  // when nothing comes before it).
  let previousSection = guidelineData.sections[0].name;

  for (const rebuilt of rebuiltList) {
    const fingerprint = guidelineFingerprint(rebuilt);
    fingerprints[rebuilt.n] = fingerprint;
    const published = continued.get(rebuilt.n);
    const merged = mergeOne(rebuilt, fingerprint, published, stored, usedIds);
    usedIds.add(merged.item.id);
    report[merged.outcome].push(rebuilt.n);
    if (merged.notExact) notExact.push(rebuilt.n);
    if (merged.checkFormatting) report.checkFormatting.push(rebuilt.n);
    if (published && haveNumbersChanged(published, merged.item)) {
      report.numbersChanged.push(rebuilt.n);
    }
    const nameChange = nameChangeText(rebuilt, published);
    if (nameChange) report.retitled.push(nameChange);
    const sectionName = sectionOf.get(rebuilt.n) || previousSection;
    previousSection = sectionName;
    placed.push({ sectionName, item: merged.item });
  }

  const kept = new Set(continued.values());
  report.removed = [...publishedItems.values()]
    .filter((item) => !kept.has(item))
    .map((item) => item.n);
  const sections = sectionsOf(guidelineData, placed);
  return { guidelineData: { sections }, record: { fingerprints, notExact }, report };
}

/**
 * The text of content/guidelines.js for the given document info and guideline data, in the
 * layout of the published file (one guideline per line so an update shows as a small diff).
 */
export function guidelineFileText(documentInfo, guidelineData) {
  const sectionTexts = guidelineData.sections.map((section) => {
    const itemLines = section.items.map((item) => `        ${JSON.stringify(item)},`).join('\n');
    return [
      '    {',
      `      name: ${JSON.stringify(section.name)},`,
      '      items: [',
      itemLines,
      '      ],',
      '    },',
    ].join('\n');
  });
  return [
    '/*',
    ' * Guideline content for the NZCPG study app.',
    ' * Data only, no logic. One guideline per line so that a content update shows as a small diff.',
    ' * Source: CPG EAS, St John New Zealand. Do not edit by hand; it is rebuilt from the PDF.',
    ' */',
    '',
    'export const documentInfo = {',
    `  exportedOn: ${JSON.stringify(documentInfo.exportedOn)},`,
    `  sourceLine: ${JSON.stringify(documentInfo.sourceLine)},`,
    '};',
    '',
    'export const guidelineData = {',
    '  sections: [',
    ...sectionTexts,
    '  ],',
    '};',
    '',
  ].join('\n');
}

/** A markdown list of guideline numbers with their titles, or "None." when empty. */
function numberList(numbers, titleOf) {
  if (numbers.length === 0) return 'None.';
  return numbers.map((number) => `- ${number} ${titleOf(number)}`).join('\n');
}

/**
 * The pull request report of a content merge. Takes the report from mergeRebuilt and a function
 * giving a guideline's title. Returns markdown.
 */
export function mergeReport(report, titleOf) {
  return [
    `### Content rebuilt from the PDF`,
    `${report.changed.length} changed, ${report.added.length} new, ` +
      `${report.removed.length} removed, ${report.unchanged.length} unchanged (kept as published).`,
    '',
    '#### Check formatting (compare on your phone before merging)',
    'The converter rebuilt these; its layout is not proven exact for them, or they are new.',
    numberList(report.checkFormatting, titleOf),
    '',
    '#### A dose or another number changed (read these against the PDF)',
    numberList(report.numbersChanged, titleOf),
    '',
    '#### Renumbered or renamed (marks and notes stay with the guideline of the same title)',
    report.retitled.length ? report.retitled.map((line) => `- ${line}`).join('\n') : 'None.',
    '',
    '#### Changed (rebuilt from the PDF)',
    numberList(report.changed, titleOf),
    '',
    '#### New (placed in the section of the guideline before them in the PDF; check the section)',
    numberList(report.added, titleOf),
    '',
    '#### Removed (no longer in the PDF; saved progress stays in the Sheet but is not shown)',
    numberList(report.removed, titleOf),
    '',
  ].join('\n');
}

const LONGEST_QUOTE = 120;

/** A guideline line in quotation marks, cut short when it is long. */
const quoted = (line) =>
  line.length > LONGEST_QUOTE ? `“${line.slice(0, LONGEST_QUOTE).trim()}…”` : `“${line}”`;

// How each change of scripts/situationChecks.js is said to the owner.
const SITUATION_CHANGES = {
  'new situation': ({ situation }) => `a new situation to choose from, “${situation}”`,
  'gone situation': ({ situation }) => `“${situation}” is no longer a situation`,
  'changed situation': ({ situation }) => `something under “${situation}” changed`,
  'new action': ({ line }) => `a new or reworded action, ${quoted(line)}`,
  'gone action': ({ line }) => `no longer there, ${quoted(line)}`,
  'other answers': ({ line }) => `the app now works out other right answers for ${quoted(line)}`,
  'changed text': () => 'something outside its situations changed',
};

/**
 * Why an update waits because of the Guideline quiz's "Which situations is this action for?"
 * questions (GQ-E). Takes situationsToCheck() (scripts/situationChecks.js), or null when it could
 * not run. Written for the owner, who is not technical.
 */
function situationHolds(toCheck) {
  if (!toCheck) return ['The Guideline quiz questions could not be checked. Ask Claude to look.'];
  const askClaude = 'Before merging, ask Claude to check';
  const holds = [];
  if (toCheck.unchecked.length) {
    const places = toCheck.unchecked.map(
      (each) => `${each.guideline}: ${SITUATION_CHANGES[each.change](each)}`,
    );
    holds.push(
      'The Guideline quiz asks “Which situations is this action for?”, and the new PDF changed ' +
        'guidelines it asks about. Nobody has checked the right answers since, so a right answer ' +
        `could be marked wrong. ${askClaude} these: ${places.join('; ')}.`,
    );
  }
  if (toCheck.lost.length) {
    const places = toCheck.lost.map(({ guideline, line }) => `${guideline}: ${quoted(line)}`);
    holds.push(
      'Some right answers in the Guideline quiz were worked out by hand from these lines, which ' +
        `were reworded or removed in the new PDF. ${askClaude} them: ${places.join('; ')}.`,
    );
  }
  return holds;
}

/**
 * Why a PDF update must wait for the owner instead of merging itself (Decision D2). Takes the
 * report from mergeRebuilt, whether `npm run check` passed, and the output of
 * scripts/practice-level-review.js before and after the update (null when it could not run), and
 * the quiz questions to check (see situationHolds).
 * Returns one sentence per reason; an empty list means the update may merge itself.
 */
export function updateHolds({ report, checkPassed, levelsBefore, levelsAfter, situations }) {
  const holds = [];
  if (!checkPassed) holds.push('`npm run check` failed on the rebuilt content.');
  if (report.checkFormatting.length) {
    holds.push(`Guidelines under "Check formatting": ${report.checkFormatting.join(', ')}.`);
  }
  if (report.added.length) {
    holds.push(`New guidelines whose section needs checking: ${report.added.join(', ')}.`);
  }
  // Owner, 8 Dec 2026: a removal also waits, in case it is a converter mistake.
  if (report.removed.length) holds.push(`Removed from the PDF: ${report.removed.join(', ')}.`);
  // Owner, 23 Dec 2026 (F16): someone reads every changed dose or number before it is published.
  if (report.numbersChanged.length) {
    holds.push(`A dose or another number changed: ${report.numbersChanged.join(', ')}.`);
  }
  // F34: marks and notes must be on the right guideline.
  if (report.retitled.length) holds.push(`Renumbered or renamed: ${report.retitled.join('; ')}.`);
  if (levelsBefore === null || levelsAfter === null) {
    holds.push('`scripts/practice-level-review.js` could not run.');
  } else if (levelsBefore !== levelsAfter) {
    // Owner, 8 Dec 2026: any difference counts, including reworded card text.
    holds.push('What a practice level is shown in the Medicines quiz has changed.');
  }
  return [...holds, ...situationHolds(situations)];
}
