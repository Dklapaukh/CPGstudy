/*
 * Reviewing drafted related-guideline lists on the editor page (feature 35, RL-AY): the items a
 * reviewer chooses Keep, Change or Remove for, the list that results, what is saved in the edits
 * table (`related|<guideline id>`), when a saved review needs another look, and each batch's
 * progress. Pure logic: touches no page, storage or network.
 * Depends on ../relatedLists.js and ../questionEdits.js. Tested in tests/relatedReview.test.js.
 */
import { labelsFor, isMedicinePage } from '../relatedLists.js';
import { seededRandom } from '../questionEdits.js';

export const RELATED_EDIT_KIND = 'related';
const EDIT_ID_PREFIX = 'related|';
export const CHOICE = { KEEP: 'keep', CHANGE: 'change', REMOVE: 'remove' };
export const RELATED_VERDICTS = [
  { value: 'use', name: 'Use as it is' },
  { value: 'small', name: 'Small changes' },
  { value: 'redraft', name: 'Needs redrafting' },
];
const REDRAFT = 'redraft';
export const MAX_RELATED_NOTE = 2000;
export const MAX_REASON = 300;
// What the reviewer's own items stand on: their judgement, not quoted words (relatedCheck.js).
const BY_REVIEWER = { byReviewer: true };
// Parts of a draft that never reach the app; left out of the saved copy only if it is too long.
const REVIEWER_ONLY_PARTS = ['notes', 'leftOut', 'cutFirst'];

export const relatedEditId = (guidelineId) => `${EDIT_ID_PREFIX}${guidelineId}`;
/** The guideline of a `related|<id>` edit id, or '' for any other id. */
export const guidelineOfRelatedEdit = (id) =>
  String(id).startsWith(EDIT_ID_PREFIX) ? String(id).slice(EDIT_ID_PREFIX.length) : '';
/** True for a saved review the app takes: any verdict but "Needs redrafting" (RL-AY). */
export const isAgreed = (edit) =>
  edit?.kind === RELATED_EDIT_KIND &&
  RELATED_VERDICTS.some((verdict) => verdict.value === edit.verdict) &&
  edit.verdict !== REDRAFT;

/** A short key that changes whenever the draft does, so a redraft is noticed. */
export const draftKey = (draft) => String(seededRandom(JSON.stringify(draft ?? null))()).slice(2);

/**
 * The drafts the owner approved as a group (RL-BO) that are unchanged since: { guideline id:
 * draft }. `approval` is content/related-drafts/approved.js's { at, keys: { id: draftKey } }.
 */
export const approvedDrafts = (drafts, approval) =>
  Object.fromEntries(
    Object.entries(drafts).filter(([id, draft]) => approval.keys[id] === draftKey(draft)),
  );

/** A review with nothing chosen yet. */
export const emptyRelatedReview = () => ({
  choices: {},
  changes: {},
  added: [],
  verdict: '',
  note: '',
});

/**
 * The review form for a list: the saved review when it was made from this draft, otherwise a
 * fresh one (a redrafted list is reviewed again).
 */
export function reviewFormFor(saved, draft) {
  if (!saved || saved.draftKey !== draftKey(draft)) return emptyRelatedReview();
  const { choices = {}, changes = {}, added = [], verdict = '', note = '' } = saved;
  return { choices, changes, added, verdict, note };
}

/**
 * Every item of a draft a reviewer must choose for, in card order, then the tiles they added:
 * [{ key, kind ('tile', 'medicines', 'not-given', 'reversal'), item, closeCall, added }].
 */
export function reviewItems(draft, review) {
  const tile = (item, added = false) => ({
    key: `tile|${item.to}`,
    kind: 'tile',
    item,
    closeCall: item.closeCall || '',
    added,
  });
  return [
    ...(draft.tiles || []).map((item) => tile(item)),
    ...review.added.map((item) => tile(item, true)),
    ...(draft.medicines?.length
      ? [{ key: 'medicines', kind: 'medicines', item: draft.medicines }]
      : []),
    ...(draft.notGiven || []).map((item, index) => ({
      key: `not-given|${index}`,
      kind: 'not-given',
      item,
      closeCall: item.closeCall || '',
    })),
    ...(draft.reversal ? [{ key: 'reversal', kind: 'reversal', item: draft.reversal }] : []),
  ];
}

/** The items still without a choice; a tile the reviewer added counts as chosen. */
export const unchosenItems = (draft, review) =>
  reviewItems(draft, review).filter((entry) => !entry.added && !review.choices[entry.key]);

/** One tile or line with the reviewer's change applied (label and reason), close call dropped. */
function changedItem(entry, review) {
  const item = { ...entry.item };
  delete item.closeCall;
  const change = review.choices[entry.key] === CHOICE.CHANGE ? review.changes[entry.key] : null;
  return change ? { ...item, ...change } : item;
}

/**
 * The list as it will be with the review applied. With `keepRemoved`, removed items stay in,
 * marked `removed`, so the editor page can still draw them (and undo the choice).
 */
export function listWithReview(draft, review, keepRemoved = false) {
  const items = reviewItems(draft, review);
  const isRemoved = (entry) => review.choices[entry.key] === CHOICE.REMOVE;
  const shown = (kind) =>
    items
      .filter((entry) => entry.kind === kind && (keepRemoved || !isRemoved(entry)))
      .map((entry) => ({
        ...(entry.added ? { ...entry.item, ...BY_REVIEWER } : changedItem(entry, review)),
        ...(keepRemoved && isRemoved(entry) ? { removed: true } : {}),
      }));
  const list = { tiles: shown('tile'), notGiven: shown('not-given') };
  const medicines = items.find((entry) => entry.kind === 'medicines');
  if (medicines && (keepRemoved || !isRemoved(medicines))) {
    const changed = review.choices.medicines === CHOICE.CHANGE && review.changes.medicines;
    list.medicines = changed ? changed.medicines : draft.medicines;
  }
  const [reversal] = shown('reversal');
  if (reversal) list.reversal = reversal;
  return list;
}

/**
 * An item with only the quoted words still in their guideline; one left with none rests on the
 * reviewer's judgement (they kept it after a CPG update took its words). `holds(word)` checks one.
 */
function withWordsFound(item, holds) {
  if (!item?.words?.length) return item;
  const words = item.words.filter(holds);
  return words.length ? { ...item, words } : { ...item, words: [], ...BY_REVIEWER };
}

/** The final list: the review applied, and quoted words a CPG update removed left out. */
export function finalList(draft, review, holds) {
  const list = listWithReview(draft, review);
  const found = (item) => withWordsFound(item, holds);
  return {
    ...list,
    tiles: list.tiles.map(found),
    notGiven: list.notGiven.map(found),
    ...(list.reversal ? { reversal: found(list.reversal) } : {}),
  };
}

/** Why a review can't be saved yet, or '' when it can. */
export function reviewProblem(draft, review) {
  if (!review.verdict) return 'Choose a verdict: Use as it is, Small changes or Needs redrafting.';
  if (review.verdict === REDRAFT) {
    return review.note.trim() ? '' : 'Say what needs redrafting in “Anything unsafe or wrong?”.';
  }
  const left = unchosenItems(draft, review).length;
  if (left) {
    return `Choose Keep, Change or Remove for every tile and line: ${left} still to choose.`;
  }
  const items = listWithReview(draft, review);
  if (items.tiles.some((tile) => !String(tile.reason || '').trim())) {
    return 'Every tile needs a reason: open Change on the tile without one.';
  }
  return '';
}

/**
 * The edit to save for a reviewed list, or { error }. `meta` is { guidelineId, reviewer, at,
 * holds, fits }: `holds(word)` says whether quoted words are still in their guideline and
 * `fits(edit)` whether the edits table will keep it (a long draft is saved without its notes).
 */
export function relatedEdit(draft, review, meta) {
  const error = reviewProblem(draft, review);
  if (error) return { error };
  const edit = {
    kind: RELATED_EDIT_KIND,
    guideline: meta.guidelineId,
    reviewer: meta.reviewer,
    at: meta.at,
    verdict: review.verdict,
    note: review.note.trim().slice(0, MAX_RELATED_NOTE),
    list: finalList(draft, review, meta.holds),
    choices: review.choices,
    changes: review.changes,
    added: review.added,
    draftKey: draftKey(draft),
    draft,
  };
  if (meta.fits(edit)) return { edit };
  const shortDraft = Object.fromEntries(
    Object.entries(draft).filter(([part]) => !REVIEWER_ONLY_PARTS.includes(part)),
  );
  return { edit: { ...edit, draft: shortDraft } };
}

/**
 * Why a saved review needs another look, or '': 'redrafted' when the draft changed since, or
 * 'words changed' when the list's quoted words are no longer all in their guidelines
 * (`problems(list)` is relatedCheck's list of problems).
 */
export function relatedReviewState(saved, draft, problems) {
  if (saved?.kind !== RELATED_EDIT_KIND) return '';
  if (draft && saved.draftKey !== draftKey(draft)) return 'redrafted';
  return problems(saved.list || {}).length ? 'words changed' : '';
}

/**
 * A tile the reviewer adds to `guideline`'s list: its first label (Used together, or Indications on
 * a medicine page) until they change it, with no reason yet.
 */
export const addedTile = (guidelineId, guideline) => ({
  to: guidelineId,
  label: labelsFor(guideline)[0],
  reason: '',
});

/**
 * The guideline "+ Add a guideline" names, checked: { value: id } or { error }. `idOfNumber`
 * finds a guideline by its CPG number; a medicine page is not a tile on a condition's list.
 */
export function readAddedGuideline(text, idOfNumber, guideline, tileIds) {
  const number = String(text).trim();
  if (!number) return { error: 'Type a CPG number, such as 3.8.' };
  const id = idOfNumber(number);
  if (!id) return { error: `No guideline numbered ${number}.` };
  if (id === guideline.id) return { error: 'A list can’t link to its own guideline.' };
  if (tileIds.includes(id)) return { error: `${number} is already a tile.` };
  return { value: id };
}

/**
 * The medicines row typed one per line: a medicine page's CPG number or title opens its page;
 * anything else is a medicine with no page (RL-AH). `medicinePages` is [{ id, n, t }].
 */
export function readMedicines(text, medicinePages) {
  const lines = String(text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (!lines.length) return { error: 'List at least one medicine, or choose Remove.' };
  const pageOf = (line) =>
    medicinePages.find((page) => page.n === line || page.t.toLowerCase() === line.toLowerCase());
  return {
    value: lines.map((line) =>
      pageOf(line) ? { page: pageOf(line).id } : { name: line, noPage: true },
    ),
  };
}

/** The medicines row as the Change box shows it: one per line, a page as its CPG number. */
export const medicinesText = (medicines, guidelineById) =>
  (medicines || [])
    .map((medicine) =>
      medicine.page ? guidelineById(medicine.page)?.n || medicine.page : medicine.name,
    )
    .join('\n');

/** The medicine pages of the guidelines, for readMedicines. */
export const medicinePagesOf = (guidelines) => guidelines.filter(isMedicinePage);

/**
 * Each batch's progress for the editor page: { batch, name, ids (drafted, in batch order),
 * total, reviewed }. A batch's total is its guidelines, or what is drafted when more.
 */
export function batchProgress(batches, drafts, edits) {
  const drafted = Object.keys(drafts);
  return batches.map(({ batch, name, guidelines }) => {
    const extra = drafted.filter((id) => drafts[id].batch === batch && !guidelines.includes(id));
    const ids = [...guidelines, ...extra].filter((id) => drafts[id]);
    const reviewed = ids.filter((id) => edits[relatedEditId(id)]?.kind === RELATED_EDIT_KIND);
    return {
      batch,
      name,
      ids,
      total: Math.max(guidelines.length, ids.length),
      reviewed: reviewed.length,
    };
  });
}

/** The next drafted list after `currentId`, in batch order, with no saved review; '' if none. */
export function nextToReview(progress, edits, currentId) {
  const order = progress.flatMap((batch) => batch.ids);
  const start = order.indexOf(currentId);
  const after = [...order.slice(start + 1), ...order.slice(0, Math.max(start, 0))];
  return after.find((id) => !edits[relatedEditId(id)]) || '';
}
