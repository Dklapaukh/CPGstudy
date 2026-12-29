/*
 * Copies the editors' changes from Supabase's edits table into the app: content/card-edits.yaml
 * (the readable record, one entry per edited question) and content/card-edits.js (what the app
 * loads), and the scenario edits (changed, new and deleted scenarios) into
 * content/scenario-edits.yaml and content/scenario-edits.js, the benchmark sets edit into
 * content/scenario-set-edits.yaml and .js (src/scenarioSets.js), the default debrief questions into
 * content/debrief-question-edits.yaml and .js (src/mentoring/items.js), and the editors' reviews of scenarios
 * into content/scenario-reviews.yaml (read before writing new scenarios), and the reviewed
 * related-guideline lists (feature 35) into content/related-reviewed.yaml (every review, the readable
 * record) and content/related-reviewed.js (the agreed lists whose quoted words are all still in
 * their guidelines, which the app loads). Anonymised jobs are
 * kept outside the app (AJ-L), so none are copied. Run every morning by .github/workflows/edits-sync.yml, or by hand with
 * `node scripts/sync-edits.js`. Prints how many edits need an editor's review after a guideline
 * update (the editor page lists them).
 * Depends on src/questionEdits.js, src/scenarioEdits.js, src/scenarioSets.js, src/mentoring/items.js,
 * src/scenarioReviews.js, src/scenarioComments.js, src/guidelines.js, src/relatedLists.js,
 * src/editor/relatedReview.js, src/editor/questions.js, scripts/relatedCheck.js, content/scenarios.js,
 * content/related-drafts/drafts.js, content/related-drafts/approved.js,
 * content/guidelines.js and the yaml package.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { stringify } from 'yaml';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '../src/constants.js';
import { EDIT_FIELDS, currentEdit, reviewState } from '../src/questionEdits.js';
import { questionBank } from '../src/editor/questions.js';
import {
  SCENARIO_EDIT_KIND,
  scenarioIdOfEdit,
  scenarioPathsToReview,
  cleanAddedScenario,
  scenarioEditDeleted,
} from '../src/scenarioEdits.js';
import { SCENARIO_SETS_EDIT_ID, cleanSetsEdit } from '../src/scenarioSets.js';
import { DEBRIEF_QUESTIONS_EDIT_ID, cleanDebriefQuestionsEdit } from '../src/mentoring/items.js';
import { isReviewEditId, cleanReview, reviewReport } from '../src/scenarioReviews.js';
import { allComments, partName } from '../src/scenarioComments.js';
import { guidelineById } from '../src/guidelines.js';
import {
  RELATED_EDIT_KIND,
  RELATED_VERDICTS,
  guidelineOfRelatedEdit,
  relatedEditId,
  isAgreed,
  approvedDrafts,
} from '../src/editor/relatedReview.js';
import { relatedDrafts } from '../content/related-drafts/drafts.js';
import { relatedApproval } from '../content/related-drafts/approved.js';
import { guidelineTexts, labelsForId, relatedEntryProblems } from './relatedCheck.js';
import { scenarios } from '../content/scenarios.js';
import { guidelineData } from '../content/guidelines.js';

const contentPath = (name) => fileURLToPath(new URL(`../content/${name}`, import.meta.url));
const KEPT_KEYS = ['kind', 'off', 'was'];

/** An edit with only the keys the app knows, or null when it is not an edit of a known kind. */
function cleanEdit(saved) {
  const edit = currentEdit(saved);
  if (!edit || !EDIT_FIELDS[edit.kind]) return null;
  const clean = {};
  [...EDIT_FIELDS[edit.kind], ...KEPT_KEYS].forEach((key) => {
    if (edit[key] !== undefined) clean[key] = edit[key];
  });
  return clean;
}

/** The edits sorted by question id, so the files only change when an edit changes. */
export function cleanEdits(edits) {
  const sorted = {};
  Object.keys(edits)
    .sort()
    .forEach((id) => {
      const clean = scenarioIdOfEdit(id) ? null : cleanEdit(edits[id]);
      if (clean) sorted[id] = clean;
    });
  return sorted;
}

// A scenario id the app can put in an address (as tests/scenarios.test.js checks).
const SCENARIO_ID_PATTERN = /^[a-z0-9-]+$/;
const isGuidelineId = (id) => Boolean(guidelineById(id));

/**
 * A scenario edit with only the keys the app knows, or null when it is not one. A new scenario
 * is kept only when it is whole and its id is safe; a deleted one keeps only that it is deleted.
 */
function cleanScenarioEdit(edit, scenarioId) {
  if (edit?.kind !== SCENARIO_EDIT_KIND) return null;
  if (edit.deleted) return scenarioEditDeleted();
  if (edit.added) {
    const added = SCENARIO_ID_PATTERN.test(scenarioId)
      ? cleanAddedScenario(edit.added, scenarioId, isGuidelineId)
      : null;
    return added ? { kind: SCENARIO_EDIT_KIND, ...(edit.off ? { off: true } : {}), added } : null;
  }
  if (!edit.fields || typeof edit.fields !== 'object') return null;
  const fields = {};
  Object.keys(edit.fields)
    .sort()
    .forEach((path) => {
      const { was, to } = edit.fields[path] || {};
      if (to !== undefined) fields[path] = { was, to };
    });
  return { kind: SCENARIO_EDIT_KIND, ...(edit.off ? { off: true } : {}), fields };
}

/** The scenario edits sorted by id, so the files only change when an edit changes. */
export function cleanScenarioEdits(edits) {
  const sorted = {};
  Object.keys(edits)
    .filter(scenarioIdOfEdit)
    .sort()
    .forEach((id) => {
      const clean = cleanScenarioEdit(edits[id], scenarioIdOfEdit(id));
      if (clean) sorted[id] = clean;
    });
  return sorted;
}

const WRITTEN_BY =
  "scripts/sync-edits.js from Supabase's edits table every morning; do not edit by hand.";
const FILES = {
  cards: {
    name: 'card-edits',
    exported: 'cardEdits',
    header: `Editors' changes to quiz questions, by question id (src/questionEdits.js). Written by\n${WRITTEN_BY}`,
  },
  scenarios: {
    name: 'scenario-edits',
    exported: 'scenarioEdits',
    header: `Editors' changes to scenarios, by edit id (src/scenarioEdits.js). Written by\n${WRITTEN_BY}`,
  },
  sets: {
    name: 'scenario-set-edits',
    exported: 'scenarioSetEdits',
    header: `Editors' changes to the benchmark sets, by edit id (src/scenarioSets.js). Written by\n${WRITTEN_BY}`,
  },
  debriefQuestions: {
    name: 'debrief-question-edits',
    exported: 'debriefQuestionEdits',
    header: `Editors' change to the default debrief questions, by edit id (src/mentoring/items.js). Written by\n${WRITTEN_BY}`,
  },
};

/**
 * The benchmark sets edit (SC-L) by its id, keeping only scenarios the app has (in the file or
 * added by editors, in `scenarioEditsById`); {} when there is none.
 */
export function cleanSetEdits(edits, scenarioEditsById) {
  const added = Object.values(scenarioEditsById).map((edit) => edit.added?.id);
  const ids = new Set([...scenarios.map((scenario) => scenario.id), ...added]);
  const clean = cleanSetsEdit(edits[SCENARIO_SETS_EDIT_ID], (id) => ids.has(id));
  return clean ? { [SCENARIO_SETS_EDIT_ID]: clean } : {};
}

/** The default debrief questions edit (MS-AO) by its id, checked; {} when there is none. */
export function cleanDebriefQuestions(edits) {
  const clean = cleanDebriefQuestionsEdit(edits[DEBRIEF_QUESTIONS_EDIT_ID]);
  return clean ? { [DEBRIEF_QUESTIONS_EDIT_ID]: clean } : {};
}

/** The reviews among the edits, each checked, oldest first; bad ones are dropped. */
export function cleanReviews(edits) {
  return Object.keys(edits)
    .filter(isReviewEditId)
    .map((id) => cleanReview(edits[id]))
    .filter(Boolean)
    .sort((first, second) => first.at - second.at);
}

const REVIEWS_HEADER = `Editors' reviews of scenarios (src/scenarioReviews.js): a summary, each level's notes,
then each reviewed scenario with its in-line comments (src/scenarioComments.js). Read this before writing new scenarios. Written by\n${WRITTEN_BY}`;

/**
 * Writes the reviews' and in-line comments' readable record; the app doesn't load it, so there
 * is no .js file.
 */
function writeReviews(reviews, comments, scenarioEditsById) {
  const added = Object.values(scenarioEditsById)
    .map((edit) => edit.added)
    .filter(Boolean);
  const scenarioOf = (id) => [...scenarios, ...added].find((scenario) => scenario.id === id);
  const names = {
    titleOf: (id) => scenarioOf(id)?.title || '',
    partNameOf: (id, part) => partName(part, scenarioOf(id)?.patients.length || 1),
    numberOf: (id) => guidelineById(id)?.n || id,
  };
  const header = REVIEWS_HEADER.replace(/^/gm, '# ');
  const report = reviewReport(reviews, names, comments);
  writeFileSync(contentPath('scenario-reviews.yaml'), `${header}\n${stringify(report)}`);
}

/* ---------- Reviewed related lists (feature 35) ---------- */

const isText = (value) => typeof value === 'string' && value.trim() !== '';
/** An object with only the named keys that are set. */
const pick = (object, keys) =>
  Object.fromEntries(
    keys.filter((key) => object[key] !== undefined).map((key) => [key, object[key]]),
  );
/** Quoted words as [{ in, text }], strings only. */
const cleanWords = (words) =>
  (Array.isArray(words) ? words : [])
    .filter((word) => isText(word?.in) && isText(word?.text))
    .map((word) => ({ in: word.in, text: word.text }));
/** The keys of an item the record keeps, words cleaned. */
const withWords = (item, keys) => ({
  ...pick(item, keys),
  ...(item.words ? { words: cleanWords(item.words) } : {}),
  ...(item.byReviewer ? { byReviewer: true } : {}),
});

/** A medicines row with only medicine pages the app has, or names marked as having no page. */
const cleanMedicines = (medicines) =>
  (Array.isArray(medicines) ? medicines : [])
    .filter(
      (medicine) => isGuidelineId(medicine?.page) || (isText(medicine?.name) && medicine.noPage),
    )
    .map((medicine) =>
      medicine.page ? { page: medicine.page } : { name: medicine.name, noPage: true },
    );

/** A saved list with only what the app knows: real guidelines, known labels, a reason each. */
function cleanList(list, guidelineId) {
  const tiles = (list?.tiles || [])
    .filter((tile) => isGuidelineId(tile?.to) && tile.to !== guidelineId)
    .filter((tile) => labelsForId(guidelineId).includes(tile.label) && isText(tile.reason))
    .map((tile) => withWords(tile, ['to', 'label', 'reason', 'clinicalKnowledge']));
  const notGiven = (list?.notGiven || [])
    .filter((line) => isText(line?.reason))
    .filter((line) => isGuidelineId(line.medicine) || (line.noPage && isText(line.medicine)))
    .map((line) => withWords(line, ['medicine', 'noPage', 'reason']));
  const reversal = list?.reversal;
  const clean = { tiles, medicines: cleanMedicines(list?.medicines), notGiven };
  if (isGuidelineId(reversal?.medicine)) {
    clean.reversal = withWords(reversal, ['medicine', 'reason']);
  }
  return clean;
}

/** What the app loads for one list: no quoted words (they are for the record and the check). */
export const relatedForApp = (list, at) => ({
  at,
  tiles: list.tiles.map((tile) => pick(tile, ['to', 'label', 'reason', 'clinicalKnowledge'])),
  medicines: list.medicines,
  notGiven: list.notGiven.map((line) => pick(line, ['medicine', 'noPage', 'reason'])),
  ...(list.reversal ? { reversal: pick(list.reversal, ['medicine', 'reason']) } : {}),
});

/**
 * The reviewed related lists among the edits: `record` (every review with a known verdict, by
 * guideline id, for content/related-reviewed.yaml), `reviewed` (the agreed lists the app loads)
 * and `toReview` (agreed lists left out because a CPG update removed words they quote; until the
 * owner saves them again, those guidelines keep the automatic five). `texts` is
 * relatedCheck.js's guidelineTexts. Rows of other kinds are ignored.
 */
export function cleanRelatedEdits(edits, texts) {
  const verdicts = RELATED_VERDICTS.map((verdict) => verdict.value);
  const result = { record: {}, reviewed: {}, toReview: [] };
  Object.keys(edits)
    .filter((id) => isGuidelineId(guidelineOfRelatedEdit(id)))
    .sort()
    .forEach((id) => {
      const edit = edits[id];
      if (edit?.kind !== RELATED_EDIT_KIND || !verdicts.includes(edit.verdict)) return;
      const guidelineId = guidelineOfRelatedEdit(id);
      const list = cleanList(edit.list, guidelineId);
      const meta = pick(edit, ['verdict', 'note', 'reviewer', 'at']);
      const isSound = relatedEntryProblems(guidelineId, list, texts).length === 0;
      result.record[guidelineId] = {
        ...meta,
        ...list,
        ...(isSound ? {} : { waiting: 'quoted words changed' }),
      };
      if (!isAgreed(edit)) return;
      if (isSound) result.reviewed[guidelineId] = relatedForApp(list, edit.at);
      else result.toReview.push(id);
    });
  return result;
}

/**
 * Adds to cleanRelatedEdits's `result` the drafts the owner approved as a group (RL-BO), for
 * guidelines with no saved review: a review saved in the editor page always comes first. `approved`
 * is { guideline id: draft }, `at` when they were approved. Returns `result`.
 */
export function addApprovedDrafts(result, approved, at, texts) {
  Object.keys(approved)
    .filter((id) => isGuidelineId(id) && !result.record[id])
    .sort()
    .forEach((id) => {
      const list = cleanList(approved[id], id);
      const isSound = relatedEntryProblems(id, list, texts).length === 0;
      result.record[id] = {
        approvedAsGroup: true,
        at,
        ...list,
        ...(isSound ? {} : { waiting: 'quoted words changed' }),
      };
      if (isSound) result.reviewed[id] = relatedForApp(list, at);
      else result.toReview.push(relatedEditId(id));
    });
  return result;
}

const RELATED_HEADER = `Reviewed related-guideline lists (feature 35, docs/related-guidelines.md), by guideline id:
every saved review with its verdict and note, and the drafts the owner approved as a group without
an item-by-item review ("approvedAsGroup", RL-BO); "waiting" marks an agreed list a CPG update broke,
left out of the app until it is reviewed again. content/related-reviewed.js holds the agreed lists
the app loads. Written by\n${WRITTEN_BY}`;
const RELATED_JS_HEADER = `Reviewed related-guideline lists (feature 35, docs/related-guidelines.md), by guideline id: the
lists the owner agreed in the editor page or approved as a group, as the Related guidelines card shows them. Written by\n${WRITTEN_BY}`;

/** Writes the related lists' record and the app's file; returns the ids that need review. */
export function writeRelated(sheetEdits) {
  const texts = guidelineTexts(guidelineData);
  const { record, reviewed, toReview } = addApprovedDrafts(
    cleanRelatedEdits(sheetEdits, texts),
    approvedDrafts(relatedDrafts, relatedApproval),
    relatedApproval.at,
    texts,
  );
  const yamlHeader = RELATED_HEADER.replace(/^/gm, '# ');
  writeFileSync(contentPath('related-reviewed.yaml'), `${yamlHeader}\n${stringify(record)}`);
  const jsHeader = RELATED_JS_HEADER.replace(/^/gm, '// ');
  writeFileSync(
    contentPath('related-reviewed.js'),
    `${jsHeader}\nexport const relatedReviewed = ${JSON.stringify(reviewed, null, 2)};\n`,
  );
  console.log(`${Object.keys(reviewed).length} reviewed related lists written.`);
  return toReview;
}

/** Writes one kind of edit to its two files (see FILES). */
function writeEdits(file, edits) {
  const yamlHeader = file.header.replace(/^/gm, '# ');
  writeFileSync(contentPath(`${file.name}.yaml`), `${yamlHeader}\n${stringify(edits)}`);
  const jsHeader = file.header.replace(/^/gm, '// ');
  writeFileSync(
    contentPath(`${file.name}.js`),
    `${jsHeader}\nexport const ${file.exported} = ${JSON.stringify(edits, null, 2)};\n`,
  );
}

/** The ids of edits whose question or scenario changed or went since they were made. */
function editsToReview(edits, scenarioEditsById) {
  const { byId } = questionBank();
  const scenarioOf = (id) => scenarios.find((scenario) => scenario.id === scenarioIdOfEdit(id));
  return [
    ...Object.keys(edits).filter((id) => reviewState(byId[id]?.question, edits[id])),
    ...Object.keys(scenarioEditsById).filter(
      (id) => scenarioPathsToReview(scenarioOf(id), scenarioEditsById[id]).length,
    ),
  ];
}

/** Writes the question, scenario, benchmark set and debrief question edits; returns the question and scenario edits, cleaned. */
function writeAllEdits(sheetEdits) {
  const edits = cleanEdits(sheetEdits);
  const scenarioEditsById = cleanScenarioEdits(sheetEdits);
  writeEdits(FILES.cards, edits);
  writeEdits(FILES.scenarios, scenarioEditsById);
  writeEdits(FILES.sets, cleanSetEdits(sheetEdits, scenarioEditsById));
  writeEdits(FILES.debriefQuestions, cleanDebriefQuestions(sheetEdits));
  return { edits, scenarioEditsById };
}

/**
 * The editors' edits as { ok, edits } or { ok: false, error }, from Supabase's edits table, which
 * anyone may read (feature 25). Supabase sends at most 1000 rows at a time, so it is read page
 * by page.
 */
async function fetchEdits() {
  const edits = {};
  const pageSize = 1000;
  for (let offset = 0; ; offset += pageSize) {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/edits?select=id,edit&order=id&limit=${pageSize}&offset=${offset}`,
      { headers: { apikey: SUPABASE_PUBLISHABLE_KEY } },
    );
    if (!response.ok) return { ok: false, error: `Supabase answered ${response.status}` };
    const rows = await response.json();
    rows.forEach((row) => {
      edits[row.id] = row.edit;
    });
    if (rows.length < pageSize) break;
  }
  // An empty table means something went wrong: writing nothing would take every published
  // edit out of the app, so stop instead.
  if (Object.keys(edits).length === 0) {
    return { ok: false, error: 'no edits in Supabase (the table is empty)' };
  }
  return { ok: true, edits };
}

/** Fetches the edits, writes their files and lists the edits that need review. */
async function main() {
  const reply = await fetchEdits();
  if (!reply.ok) {
    console.error(`Supabase refused: ${reply.error}.`);
    process.exit(1);
  }
  const { edits, scenarioEditsById } = writeAllEdits(reply.edits || {});
  const reviews = cleanReviews(reply.edits || {});
  const comments = allComments(reply.edits || {}, isGuidelineId);
  writeReviews(reviews, comments, scenarioEditsById);
  console.log(
    `${reviews.length} scenario reviews and ${comments.length} editors' comments written.`,
  );
  const toReview = [...editsToReview(edits, scenarioEditsById), ...writeRelated(reply.edits || {})];
  const count = Object.keys(edits).length + Object.keys(scenarioEditsById).length;
  console.log(`${count} edits written; ${toReview.length} need review.`);
  toReview.forEach((id) => console.log(`  needs review: ${id}`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
