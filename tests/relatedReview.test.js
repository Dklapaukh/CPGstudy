// Tests for reviewing related-guideline lists (feature 35): the pure logic (src/editor/relatedReview.js),
// the daily copy of agreed lists (scripts/sync-edits.js) and the editor page's Related lists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { guidelineData } from '../content/guidelines.js';
import { relatedDrafts } from '../content/related-drafts/drafts.js';
import { relatedReviewed } from '../content/related-reviewed.js';
import { guidelineTexts, normaliseText, relatedEntryProblems } from '../scripts/relatedCheck.js';
import {
  cleanEdits,
  cleanScenarioEdits,
  cleanRelatedEdits,
  addApprovedDrafts,
  relatedForApp,
} from '../scripts/sync-edits.js';
import { isStorableEdit } from '../src/editor/supabaseEdits.js';
import {
  CHOICE,
  reviewItems,
  unchosenItems,
  listWithReview,
  finalList,
  reviewProblem,
  relatedEdit,
  relatedReviewState,
  reviewFormFor,
  emptyRelatedReview,
  readAddedGuideline,
  readMedicines,
  batchProgress,
  nextToReview,
  isAgreed,
  addedTile,
  draftKey,
  approvedDrafts,
} from '../src/editor/relatedReview.js';

const draft = {
  batch: 1,
  tiles: [
    { to: 'cpg-3-7', label: 'used-together', reason: 'Grade', words: [{ in: 'a', text: 'x' }] },
    {
      to: 'cpg-3-8',
      label: 'can-look-like-this',
      reason: 'Mimic',
      words: [{ in: 'a', text: 'gone' }],
      closeCall: 'not named',
    },
  ],
  medicines: [{ page: 'cpg-14-2' }],
  notGiven: [{ medicine: 'cpg-14-2', reason: 'WPW', words: [{ in: 'a', text: 'x' }] }],
  leftOut: [{ to: 'cpg-6-2', why: 'sinus' }],
};
const holds = (word) => word.text !== 'gone';
const allChosen = () => ({
  ...emptyRelatedReview(),
  choices: {
    'tile|cpg-3-7': CHOICE.KEEP,
    'tile|cpg-3-8': CHOICE.CHANGE,
    medicines: CHOICE.KEEP,
    'not-given|0': CHOICE.REMOVE,
  },
  changes: { 'tile|cpg-3-8': { label: 'similar', reason: 'Alike' } },
  verdict: 'small',
});

test('every tile and line is an item to choose for, close calls marked', () => {
  const items = reviewItems(draft, emptyRelatedReview());
  assert.deepEqual(
    items.map((item) => item.key),
    ['tile|cpg-3-7', 'tile|cpg-3-8', 'medicines', 'not-given|0'],
  );
  assert.equal(items[1].closeCall, 'not named');
  assert.equal(unchosenItems(draft, emptyRelatedReview()).length, 4);
});

test('the list is reviewed only when every item has a choice (no "approve all")', () => {
  const review = { ...allChosen(), choices: { 'tile|cpg-3-7': CHOICE.KEEP }, verdict: 'use' };
  assert.match(reviewProblem(draft, review), /3 still to choose/);
  assert.equal(reviewProblem(draft, allChosen()), '');
  assert.match(reviewProblem(draft, { ...allChosen(), verdict: '' }), /Choose a verdict/);
});

test('"Needs redrafting" needs a note but not a choice for every item', () => {
  const review = { ...emptyRelatedReview(), verdict: 'redraft' };
  assert.match(reviewProblem(draft, review), /Say what needs redrafting/);
  assert.equal(reviewProblem(draft, { ...review, note: 'wrong tiles' }), '');
});

test('the final list keeps, changes and removes; quoted words a CPG update removed go', () => {
  const list = finalList(draft, allChosen(), holds);
  assert.deepEqual(list.tiles, [
    draft.tiles[0],
    { to: 'cpg-3-8', label: 'similar', reason: 'Alike', words: [], byReviewer: true },
  ]);
  assert.deepEqual(list.medicines, draft.medicines);
  assert.deepEqual(list.notGiven, []);
  const shown = listWithReview(draft, allChosen(), true);
  assert.equal(shown.notGiven[0].removed, true, 'the editor page still draws a removed line');
});

test('a tile the reviewer adds needs a reason and rests on their judgement', () => {
  const review = { ...allChosen(), added: [addedTile('cpg-6-2', { n: '3.9' })] };
  assert.match(reviewProblem(draft, review), /Every tile needs a reason/);
  review.added = [{ ...addedTile('cpg-6-2', { n: '3.9' }), reason: 'Exclude sinus tachycardia' }];
  assert.equal(reviewProblem(draft, review), '');
  const [, , added] = finalList(draft, review, holds).tiles;
  assert.deepEqual(added, {
    to: 'cpg-6-2',
    label: 'used-together',
    reason: 'Exclude sinus tachycardia',
    byReviewer: true,
  });
});

test('the saved edit holds the list, verdict, note and the draft; a long draft drops its notes', () => {
  const meta = { guidelineId: 'cpg-3-9', reviewer: 'Eve', at: 5, holds, fits: () => true };
  const { edit } = relatedEdit(draft, { ...allChosen(), note: ' fine ' }, meta);
  assert.equal(edit.kind, 'related');
  assert.equal(edit.note, 'fine');
  assert.deepEqual(edit.draft, draft);
  assert.equal(edit.draftKey, draftKey(draft));
  assert.ok(isAgreed(edit));
  const short = relatedEdit(draft, allChosen(), { ...meta, fits: () => false }).edit;
  assert.equal(short.draft.leftOut, undefined);
  assert.equal(short.draftKey, draftKey(draft), 'a redraft is still noticed');
  assert.equal(isAgreed({ ...edit, verdict: 'redraft' }), false);
});

test('a saved review needs another look after a redraft or when its quoted words go', () => {
  const meta = { guidelineId: 'cpg-3-9', reviewer: 'Eve', at: 5, holds, fits: () => true };
  const { edit } = relatedEdit(draft, allChosen(), meta);
  const none = () => [];
  assert.equal(relatedReviewState(edit, draft, none), '');
  assert.equal(relatedReviewState(edit, { ...draft, batch: 2 }, none), 'redrafted');
  assert.equal(
    relatedReviewState(edit, draft, () => ['gone']),
    'words changed',
  );
  assert.deepEqual(reviewFormFor(edit, draft).choices, allChosen().choices);
  assert.deepEqual(reviewFormFor(edit, { ...draft, batch: 2 }), emptyRelatedReview());
});

test('"+ Add a guideline" checks the CPG number', () => {
  const idOf = (number) => ({ 3.8: 'cpg-3-8', 6.2: 'cpg-6-2', 3.9: 'cpg-3-9' })[number];
  const guideline = { id: 'cpg-3-9' };
  assert.deepEqual(readAddedGuideline('6.2', idOf, guideline, ['cpg-3-8']), { value: 'cpg-6-2' });
  assert.match(readAddedGuideline('99.9', idOf, guideline, []).error, /No guideline numbered/);
  assert.match(readAddedGuideline('3.8', idOf, guideline, ['cpg-3-8']).error, /already a tile/);
  assert.match(readAddedGuideline('3.9', idOf, guideline, []).error, /its own guideline/);
});

test('the medicines row is typed one per line: a page by number or title, else no page', () => {
  const pages = [{ id: 'cpg-14-2', n: '14.2', t: 'Adenosine' }];
  assert.deepEqual(readMedicines('14.2\nadenosine\nOxygen', pages).value, [
    { page: 'cpg-14-2' },
    { page: 'cpg-14-2' },
    { name: 'Oxygen', noPage: true },
  ]);
  assert.ok(readMedicines('  ', pages).error);
});

test('batch progress counts saved reviews; the next list is the first not reviewed', () => {
  const batches = [{ batch: 1, name: 'dysrhythmias', guidelines: ['a', 'b', 'c'] }];
  const drafts = { a: { batch: 1 }, b: { batch: 1 }, z: { batch: 1 } };
  const edits = { 'related|a': { kind: 'related' } };
  const [progress] = batchProgress(batches, drafts, edits);
  assert.deepEqual(progress, {
    batch: 1,
    name: 'dysrhythmias',
    ids: ['a', 'b', 'z'],
    total: 3,
    reviewed: 1,
  });
  assert.equal(nextToReview([progress], edits, 'a'), 'b');
  assert.equal(nextToReview([progress], { ...edits, 'related|b': {}, 'related|z': {} }, 'a'), '');
});

/* ---------- The daily copy and the fidelity check ---------- */

const texts = guidelineTexts(guidelineData);
const realDraft = relatedDrafts['cpg-3-9'];
const keepAll = (list) => ({
  ...emptyRelatedReview(),
  choices: Object.fromEntries(
    reviewItems(list, emptyRelatedReview()).map((entry) => [entry.key, CHOICE.KEEP]),
  ),
  verdict: 'use',
});
const realHolds = (word) => texts[word.in]?.includes(normaliseText(word.text));
const savedEdit = (review, at = 7) =>
  relatedEdit(realDraft, review, {
    guidelineId: 'cpg-3-9',
    reviewer: 'Eve',
    at,
    holds: realHolds,
    fits: (edit) => isStorableEdit('related|cpg-3-9', edit),
  }).edit;

test('a real drafted list, kept whole, fits in one row of the edits table', () => {
  const edit = savedEdit(keepAll(realDraft));
  assert.ok(isStorableEdit('related|cpg-3-9', edit));
  assert.deepEqual(edit.draft, realDraft);
});

test('the daily copy writes agreed lists for the app, without words, and records every review', () => {
  const redraft = { ...savedEdit(keepAll(realDraft)), verdict: 'redraft', note: 'too long' };
  const edits = {
    'related|cpg-3-9': savedEdit(keepAll(realDraft)),
    'related|cpg-3-8': { ...redraft, guideline: 'cpg-3-8', list: { tiles: [] } },
    'related|nope': savedEdit(keepAll(realDraft)),
    'cpg-3-9|x': { kind: 'card', prompt: 'p' },
  };
  const { record, reviewed, toReview } = cleanRelatedEdits(edits, texts);
  assert.deepEqual(Object.keys(record), ['cpg-3-8', 'cpg-3-9']);
  assert.equal(record['cpg-3-8'].note, 'too long', 'a redraft request is kept for the next draft');
  assert.deepEqual(Object.keys(reviewed), ['cpg-3-9']);
  assert.equal(reviewed['cpg-3-9'].at, 7);
  assert.equal(reviewed['cpg-3-9'].tiles.length, realDraft.tiles.length);
  assert.equal(reviewed['cpg-3-9'].tiles[0].words, undefined, 'the app gets no quoted words');
  assert.deepEqual(record['cpg-3-9'].tiles[0].words, realDraft.tiles[0].words);
  assert.deepEqual(toReview, []);
});

test('rows of kinds the daily copy does not know are still dropped', () => {
  const edits = { 'related|cpg-3-9': savedEdit(keepAll(realDraft)), 'x|y': { kind: 'mystery' } };
  assert.deepEqual(cleanEdits(edits), {});
  assert.deepEqual(cleanScenarioEdits(edits), {});
  assert.deepEqual(Object.keys(cleanRelatedEdits(edits, texts).record), ['cpg-3-9']);
});

test('an agreed list whose quoted words a CPG update removed stays out of the app', () => {
  const edit = savedEdit(keepAll(realDraft));
  edit.list.tiles[0].words = [{ in: 'cpg-3-9', text: 'words no update would keep' }];
  const { record, reviewed, toReview } = cleanRelatedEdits({ 'related|cpg-3-9': edit }, texts);
  assert.deepEqual(reviewed, {});
  assert.deepEqual(toReview, ['related|cpg-3-9']);
  assert.equal(record['cpg-3-9'].waiting, 'quoted words changed');
});

test('drafts approved as a group reach the app, unless redrafted or reviewed since (RL-BO)', () => {
  const approval = { at: 9, keys: { 'cpg-3-9': draftKey(realDraft) } };
  const approved = approvedDrafts({ 'cpg-3-9': realDraft }, approval);
  assert.deepEqual(approvedDrafts({ 'cpg-3-9': { ...realDraft, tiles: [] } }, approval), {});
  const add = (edits) => addApprovedDrafts(cleanRelatedEdits(edits, texts), approved, 9, texts);
  const { record, reviewed } = add({});
  assert.equal(record['cpg-3-9'].approvedAsGroup, true);
  assert.equal(record['cpg-3-9'].verdict, undefined, 'not recorded as a review');
  assert.equal(reviewed['cpg-3-9'].tiles.length, realDraft.tiles.length);
  const redraft = { ...savedEdit(keepAll(realDraft)), verdict: 'redraft' };
  assert.deepEqual(add({ 'related|cpg-3-9': redraft }).reviewed, {}, 'a saved review comes first');
  const broken = { 'cpg-3-9': { ...realDraft, tiles: [{ ...realDraft.tiles[0], words: [] }] } };
  const result = addApprovedDrafts(cleanRelatedEdits({}, texts), broken, 9, texts);
  assert.deepEqual(result.reviewed, {});
  assert.deepEqual(result.toReview, ['related|cpg-3-9']);
});

// A PDF update that removes quoted words must not stop the update publishing itself (RL-BN): the
// list stays in the app file until the next daily sync drops it (RL-BH), so this only warns.
test('every reviewed list the app loads matches its record; quotes a PDF update removed only warn', () => {
  const record = parse(readFileSync('content/related-reviewed.yaml', 'utf8')) || {};
  Object.entries(relatedReviewed).forEach(([id, list]) => {
    const problems = relatedEntryProblems(id, record[id], texts);
    if (problems.length)
      console.warn(`${id}: quoted words now gone; the next daily sync drops it`, problems);
    assert.deepEqual(list, relatedForApp(record[id], list.at), `${id} differs from its record`);
  });
});
