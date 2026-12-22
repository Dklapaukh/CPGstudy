/*
 * Editor page: reviewing drafted related-guideline lists (feature 35, RL-AY). Keeps the open
 * list's choices while the page is open, answers its buttons, and saves the review to the edits
 * table as `related|<guideline id>`; scripts/sync-edits.js copies agreed lists into the app.
 * main.js calls setUpRelated once, then the exported functions to draw and to handle clicks.
 * Depends on guidelines.js, relatedLists.js, relatedReview.js, relatedView.js, supabaseEdits.js, scripts/relatedCheck.js, content/guidelines.js,
 * content/related-drafts/drafts.js, content/related-drafts/batches.js, content/related-drafts/approved.js and content/related-reviewed.js.
 */
import { guidelines, guidelineById } from '../guidelines.js';
import { guidelineData } from '../../content/guidelines.js';
import { relatedDrafts } from '../../content/related-drafts/drafts.js';
import { relatedBatches } from '../../content/related-drafts/batches.js';
import { relatedApproval } from '../../content/related-drafts/approved.js';
import { relatedReviewed } from '../../content/related-reviewed.js';
import { guidelineTexts, normaliseText, relatedEntryProblems } from '../../scripts/relatedCheck.js';
import { usedInFor, isMedicinePage } from '../relatedLists.js';
import {
  CHOICE,
  RELATED_VERDICTS,
  relatedEditId,
  guidelineOfRelatedEdit,
  isAgreed,
  reviewFormFor,
  reviewItems,
  listWithReview,
  relatedEdit,
  relatedReviewState,
  draftKey,
  addedTile,
  readAddedGuideline,
  readMedicines,
  medicinesText,
  medicinePagesOf,
  batchProgress,
  nextToReview,
} from './relatedReview.js';
import { isStorableEdit } from './supabaseEdits.js';
import {
  RELATED_HASH_PREFIX,
  RELATED_FORM_ID,
  relatedSectionHtml,
  relatedScreenHtml,
  noDraftHtml,
} from './relatedView.js';

// The open list's review, kept while the page is open: see emptyPage.
const emptyPage = () => ({
  guidelineId: '', // the list the review belongs to
  review: null, // { choices, changes, added, verdict, note } (relatedReview.js)
  openKey: '', // the item whose Change box is open
  boxError: '', // why that box's text can't be kept
  addText: '', // "+ Add a guideline" box
  addError: '',
  error: '', // why the review can't be saved
  justSaved: false,
});
let page = emptyPage();
let deps = null; // { state, request, render } from main.js

/** Connects this part of the page to main.js's state, its request and its render. */
export function setUpRelated(given) {
  deps = given;
}

/* ---------- Reading the guidelines ---------- */

let texts = null; // every guideline's text, normalised, built on first use
const guidelineTextsNow = () => {
  texts = texts || guidelineTexts(guidelineData);
  return texts;
};
/** True when quoted words are still in their guideline. */
const holds = (word) => Boolean(guidelineTextsNow()[word.in]?.includes(normaliseText(word.text)));
const problemsOf = (guidelineId) => (list) =>
  relatedEntryProblems(guidelineId, list, guidelineTextsNow());
const numberOf = (id) => guidelineById(id)?.n || id;
const titleOf = (id) => guidelineById(id)?.t || id;

/* ---------- What the screens show ---------- */

const savedOf = (guidelineId) => deps.state.edits[relatedEditId(guidelineId)] || null;
const verdictName = (edit) =>
  RELATED_VERDICTS.find((verdict) => verdict.value === edit?.verdict)?.name || '';
/** True when the app's file already carries this saved list (nothing left to publish). */
const isPublished = (guidelineId, saved) =>
  !isAgreed(saved) || relatedReviewed[guidelineId]?.at === saved.at;
/** A list the owner approved with the rest, with no review of its own (RL-BO), or null. */
const approvedOf = (guidelineId) =>
  !savedOf(guidelineId) && relatedApproval.keys[guidelineId] ? relatedDrafts[guidelineId] : null;
/** Why a list needs another look, or '' (relatedReviewState), saved or approved as a group. */
function stateOf(guidelineId) {
  const draft = relatedDrafts[guidelineId];
  if (!approvedOf(guidelineId)) {
    return relatedReviewState(savedOf(guidelineId), draft, problemsOf(guidelineId));
  }
  if (relatedApproval.keys[guidelineId] !== draftKey(draft)) return 'redrafted';
  return problemsOf(guidelineId)(draft).length ? 'words changed' : '';
}
const progressNow = () => batchProgress(relatedBatches, relatedDrafts, deps.state.edits);

/** A drafted list's row on the first screen: what was drafted and its review badge. */
function listRow(id) {
  const draft = relatedDrafts[id];
  const saved = savedOf(id);
  const close = [...(draft.tiles || []), ...(draft.notGiven || [])].filter(
    (item) => item.closeCall,
  );
  const summary = `${(draft.tiles || []).length} tiles${close.length ? ` · ${close.length} close calls` : ''}`;
  let badge = saved ? verdictName(saved) : '';
  if (approvedOf(id)) badge = 'Approved as drafted';
  if (stateOf(id)) badge = 'Needs review';
  return { id, number: numberOf(id), title: titleOf(id), summary, badge };
}

/** The Related lists section of the first screen. */
export function relatedHomeSectionHtml(isOpen) {
  const batches = progressNow().map((batch) => ({ ...batch, rows: batch.ids.map(listRow) }));
  return relatedSectionHtml(batches, isOpen);
}

/** Saved reviews that need another look, as rows for the first screen's "Needs review". */
export function relatedReviewRows() {
  const saved = Object.keys(deps.state.edits).map(guidelineOfRelatedEdit);
  return [...new Set([...saved, ...Object.keys(relatedApproval.keys)])]
    .filter((id) => id && guidelineById(id) && stateOf(id))
    .map((id) => ({
      href: `${RELATED_HASH_PREFIX}${encodeURIComponent(id)}`,
      where: `${numberOf(id)} ${titleOf(id)}`,
      small: 'Related list',
      reviewLabel: stateOf(id) === 'redrafted' ? 'list redrafted' : 'quoted words changed',
    }));
}

/** The guideline in the address ("#r-cpg-3-9"), or ''. */
function currentId() {
  if (!location.hash.startsWith(RELATED_HASH_PREFIX)) return '';
  return decodeURIComponent(location.hash.slice(RELATED_HASH_PREFIX.length));
}

/** The open list's review, read from its saved edit the first time the list is drawn. */
function reviewNow(guidelineId) {
  if (page.guidelineId !== guidelineId) {
    page = { ...emptyPage(), guidelineId };
    page.review = reviewFormFor(savedOf(guidelineId), relatedDrafts[guidelineId]);
  }
  return page.review;
}

/** A medicine page's Used in row: from agreed lists, and the drafts of lists not yet agreed. */
function usedInNow(guideline) {
  if (!isMedicinePage(guideline)) return [];
  const lists = {};
  guidelines.forEach(({ id }) => {
    const saved = savedOf(id);
    lists[id] = isAgreed(saved) ? saved.list : relatedDrafts[id];
  });
  return usedInFor(guideline.id, lists, guidelines);
}

/** The class an item gets in the card: removed or changed by the reviewer. */
function itemClassOf(review, key) {
  const choice = review.choices[key];
  if (choice === CHOICE.REMOVE) return 'related-review--removed';
  return choice === CHOICE.CHANGE ? 'related-review--changed' : '';
}

// What the markup looks up: guidelines by id, and whether quoted words are still there.
const LOOKUPS = { guidelineById, holds, numberOf, titleOf };

/** Everything one list's screen needs (see relatedScreenHtml). */
function screenView(guideline, draft) {
  const review = reviewNow(guideline.id);
  const items = reviewItems(draft, review);
  const shownList = listWithReview(draft, review, true);
  const saved = savedOf(guideline.id);
  const batch = progressNow().find((each) => each.ids.includes(guideline.id));
  return {
    guideline,
    draft,
    review,
    items,
    shownList,
    usedIn: usedInNow(guideline),
    saved,
    verdictName: verdictName(saved),
    isPublished: isPublished(guideline.id, saved),
    isApproved: Boolean(approvedOf(guideline.id)),
    reviewState: stateOf(guideline.id),
    batchName: batch ? `Batch ${batch.batch}: ${batch.name}` : '',
    tileIds: items.filter((entry) => entry.kind === 'tile').map((entry) => entry.item.to),
    nextId: nextToReview(progressNow(), deps.state.edits, guideline.id),
    medicinesText: medicinesText(shownList.medicines || draft.medicines, guidelineById),
    ...page,
    ...LOOKUPS,
    entryOf: (key) => items.find((entry) => entry.key === key),
    itemClassOf: (key) => itemClassOf(review, key),
    shownItem: (entry) => shownItemOf(shownList, entry),
  };
}

/** An item as the card shows it now (with any change), for its Change box's values. */
function shownItemOf(shownList, entry) {
  if (entry.kind === 'tile') return shownList.tiles.find((tile) => tile.to === entry.item.to);
  if (entry.kind === 'not-given') return shownList.notGiven[Number(entry.key.split('|')[1])];
  return entry.kind === 'reversal' ? shownList.reversal : entry.item;
}

/** Draws a list's screen if the address names one; true when it drew. */
export function renderRelated(app, viewer, signedInButtons) {
  const guidelineId = currentId();
  if (!guidelineId) return false;
  const guideline = guidelineById(guidelineId);
  const draft = relatedDrafts[guidelineId];
  app.innerHTML =
    guideline && draft
      ? relatedScreenHtml(viewer, screenView(guideline, draft), signedInButtons)
      : noDraftHtml(viewer, signedInButtons);
  return true;
}

/** Forgets the open list's unsaved choices when the address changes to another screen. */
export function leaveRelated() {
  if (currentId() !== page.guidelineId) page = emptyPage();
}

/* ---------- Choosing ---------- */

/** Sets one item's choice (Change opens its box; the choice is set when the box is saved). */
function choose(key, choice) {
  const { review } = page;
  page.boxError = '';
  page.error = '';
  page.justSaved = false;
  if (choice === CHOICE.CHANGE) page.openKey = key;
  else if (review.added.some((tile) => `tile|${tile.to}` === key)) {
    review.added = review.added.filter((tile) => `tile|${tile.to}` !== key);
    page.openKey = '';
  } else {
    review.choices = { ...review.choices, [key]: choice };
    page.openKey = page.openKey === key ? '' : page.openKey;
  }
  deps.render();
  if (choice === CHOICE.CHANGE) document.getElementById('related-reason')?.focus();
}

/** The open Change box's values: { change } to keep, or { error }. */
function readChangeBox(entry) {
  if (entry.kind === 'medicines') {
    const read = readMedicines(
      document.getElementById('related-medicines').value,
      medicinePagesOf(guidelines),
    );
    return read.error ? { error: read.error } : { change: { medicines: read.value } };
  }
  const reason = document.getElementById('related-reason').value.trim();
  if (!reason) return { error: 'Write the reason learners will see.' };
  const label = document.getElementById('related-label')?.value;
  return { change: entry.kind === 'tile' ? { label, reason } : { reason } };
}

/** Keeps the open Change box: a change to a drafted item, or the whole of an added tile. */
function saveChange(key) {
  const entry = reviewItems(relatedDrafts[page.guidelineId], page.review).find(
    (each) => each.key === key,
  );
  const read = readChangeBox(entry);
  if (read.error) {
    page.boxError = read.error;
    deps.render();
    return;
  }
  const { review } = page;
  if (entry.added) {
    review.added = review.added.map((tile) =>
      tile.to === entry.item.to ? { ...tile, ...read.change } : tile,
    );
  } else {
    review.choices = { ...review.choices, [key]: CHOICE.CHANGE };
    review.changes = { ...review.changes, [key]: read.change };
  }
  page.openKey = '';
  page.boxError = '';
  deps.render();
}

/** Adds a tile for `id` and opens its box for the label and reason. */
function addTile(id) {
  page.review.added = [...page.review.added, addedTile(id)];
  page.addText = '';
  page.addError = '';
  choose(`tile|${id}`, CHOICE.CHANGE);
}

/** "+ Add a guideline": checks the CPG number typed, then adds it as a tile. */
function addTypedGuideline() {
  const text = document.getElementById('related-add-number').value;
  const tileIds = reviewItems(relatedDrafts[page.guidelineId], page.review)
    .filter((entry) => entry.kind === 'tile')
    .map((entry) => entry.item.to);
  const idOfNumber = (number) => guidelines.find((guideline) => guideline.n === number)?.id;
  const read = readAddedGuideline(text, idOfNumber, { id: page.guidelineId }, tileIds);
  if (read.error) {
    page.addText = text;
    page.addError = read.error;
    deps.render();
    return;
  }
  addTile(read.value);
}

/** Saves the open review; then opens the next list to review, if asked. */
async function saveReview(goNext) {
  const guidelineId = page.guidelineId;
  const id = relatedEditId(guidelineId);
  const read = relatedEdit(relatedDrafts[guidelineId], page.review, {
    guidelineId,
    reviewer: deps.state.name,
    at: Date.now(),
    holds,
    fits: (edit) => isStorableEdit(id, edit),
  });
  page.error = read.error || '';
  page.justSaved = false;
  if (read.error) {
    deps.render();
    return;
  }
  if (!(await deps.request({ action: 'edit-save', id, edit: read.edit }))) {
    // Show why by the buttons, where the editor is looking.
    page.error = deps.state.message;
    deps.state.message = '';
    deps.render();
    return;
  }
  page.justSaved = true;
  const nextId = nextToReview(progressNow(), deps.state.edits, guidelineId);
  if (goNext && nextId) location.hash = `${RELATED_HASH_PREFIX}${encodeURIComponent(nextId)}`;
  else deps.render();
}

const ACTIONS = {
  'related-choose': (button) => choose(button.dataset.key, button.dataset.choice),
  'related-change-save': (button) => saveChange(button.dataset.key),
  'related-change-cancel': () => {
    page.openKey = '';
    page.boxError = '';
    deps.render();
  },
  'related-add-left': (button) => addTile(button.dataset.id),
  'related-add': addTypedGuideline,
  'related-save': () => saveReview(false),
  'related-save-next': () => saveReview(true),
};

/** Handles a click on one of this screen's buttons; true when it was one. */
export function relatedClick(action, button) {
  if (!ACTIONS[action]) return false;
  ACTIONS[action](button);
  return true;
}

/** Keeps the verdict and note as they are typed, without redrawing; true when it was them. */
export function relatedInput(target) {
  if (!target.closest(`#${RELATED_FORM_ID}`) || !page.review) return false;
  page.review.note = document.getElementById('related-note').value;
  const verdict = document.querySelector('input[name="related-verdict"]:checked');
  page.review.verdict = verdict ? verdict.value : '';
  return true;
}
