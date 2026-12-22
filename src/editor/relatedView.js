/*
 * Editor page: markup for reviewing related-guideline lists (feature 35, RL-AY). The Related
 * lists section of the first screen (batches in order with their progress), and one list's
 * screen: close calls first, the card drawn as learners will see it (views/relatedMarkup.js,
 * ED-G) with each item's quoted words and Keep / Change / Remove, the draft's left-out
 * candidates, "+ Add a guideline", a verdict and a note. Each function takes prepared data and
 * returns escaped text; relatedPage.js reads the form and saves it.
 * Depends on logic.js, constants.js, staffPage.js, relatedLists.js, relatedReview.js and
 * views/relatedMarkup.js.
 */
import { escapeHtml } from '../logic.js';
import { DEFAULT_HEADER_COLOUR } from '../constants.js';
import { warningHtml, noteHtml, actionButtonHtml, studyAppHref } from '../staffPage.js';
import { RELATED_LABELS, RELATED_LABEL_TEXT } from '../relatedLists.js';
import { CHOICE, RELATED_VERDICTS, MAX_RELATED_NOTE, MAX_REASON } from './relatedReview.js';
import { reviewedPanelHtml } from '../views/relatedMarkup.js';

export const RELATED_HASH_PREFIX = '#r-';
export const RELATED_FORM_ID = 'related-review';
const CHOICE_TEXT = { [CHOICE.KEEP]: 'Keep', [CHOICE.CHANGE]: 'Change', [CHOICE.REMOVE]: 'Remove' };
const STATE_TEXT = {
  redrafted: 'Redrafted since you agreed it: review it again.',
  'words changed':
    'A guideline update removed words this list quotes (marked below). Until you save it again, learners see the automatic five for this guideline.',
};
const SCREEN_NOTE =
  'The list as learners will see it, with your choices. Choose Keep, Change or Remove for every tile and line; close calls come first. Tiles and chips open the guideline in the study app. Agreed lists reach the app the next morning.';

/* ---------- The first screen ---------- */

/** One drafted list as a row: its number and title, what was drafted, and its review badge. */
function listRowHtml(row) {
  const badge = row.badge
    ? `<span class="row-meta"><span class="editor-badge">${escapeHtml(row.badge)}</span></span>`
    : '';
  return `<a class="guideline-row" href="${RELATED_HASH_PREFIX}${escapeHtml(row.id)}">
    <div class="guideline-row__text"><b>${escapeHtml(row.number)} ${escapeHtml(row.title)}</b>
    <small>${escapeHtml(row.summary)}</small></div>${badge}</a>`;
}

/** One batch: "Batch 1: dysrhythmias, 3 of 8 reviewed", then its drafted lists. */
function batchHtml(batch) {
  const drafted = batch.rows.length < batch.total ? ` · ${batch.rows.length} drafted so far` : '';
  return `<div class="related-batch"><h3>Batch ${batch.batch}: ${escapeHtml(batch.name)}, ${batch.reviewed} of ${batch.total} reviewed${drafted}</h3>
    ${batch.rows.map(listRowHtml).join('')}</div>`;
}

/** The Related lists section: every batch with a drafted list, in order (RL-AW). */
export function relatedSectionHtml(batches, isOpen) {
  const shown = batches.filter((batch) => batch.rows.length);
  const count = shown.reduce((sum, batch) => sum + batch.rows.length, 0);
  const body = shown.length
    ? shown.map(batchHtml).join('')
    : '<p class="empty-message">No lists drafted yet.</p>';
  return `<details class="section-group" data-section="Related lists"${isOpen ? ' open' : ''}>
    <summary><span class="section-name">Related lists</span>
    <span class="section-count">${count}</span></summary>${body}</details>`;
}

/* ---------- One list ---------- */

/** The quoted words an item rests on, each naming its guideline; missing ones are marked. */
function wordsHtml(words, view) {
  if (!words?.length) return '';
  const items = words.map((word) => {
    const number = view.numberOf(word.in);
    const gone = view.holds(word)
      ? ''
      : ` <b class="related-words__gone">No longer in ${escapeHtml(number)}</b>`;
    return `<li>“${escapeHtml(word.text)}” <small>${escapeHtml(number)}</small>${gone}</li>`;
  });
  return `<ul class="related-words">${items.join('')}</ul>`;
}

/** The three choices as buttons, the chosen one pressed; an added tile has no Keep. */
function choiceButtonsHtml(entry, view) {
  const chosen = entry.added ? CHOICE.CHANGE : view.review.choices[entry.key];
  const choices = entry.added ? [CHOICE.CHANGE, CHOICE.REMOVE] : Object.values(CHOICE);
  const buttons = choices.map(
    (
      choice,
    ) => `<button class="related-choice${chosen === choice ? ' related-choice--on' : ''}" type="button"
      data-action="related-choose" data-key="${escapeHtml(entry.key)}" data-choice="${choice}"
      aria-pressed="${chosen === choice}">${CHOICE_TEXT[choice]}</button>`,
  );
  return `<div class="related-choices" role="group" aria-label="Your choice">${buttons.join('')}</div>`;
}

/** The label picker of a tile's Change box. */
const labelPickerHtml = (label) =>
  `<label class="editor-label" for="related-label">Label</label>
  <select class="text-input" id="related-label">${RELATED_LABELS.map(
    (value) =>
      `<option value="${value}"${value === label ? ' selected' : ''}>${RELATED_LABEL_TEXT[value]}</option>`,
  ).join('')}</select>`;

/** The Change box of one item: label and reason for a tile, the reason of a line, the medicines. */
function changeBoxHtml(entry, view) {
  const shown = view.shownItem(entry);
  const boxes =
    entry.kind === 'medicines'
      ? `<label class="editor-label" for="related-medicines">Medicines, one per line</label>
        ${noteHtml('A medicine page by its CPG number (14.2) or name; anything else is shown as “no medicine page”.')}
        <textarea class="text-input editor-box" id="related-medicines" rows="5">${escapeHtml(view.medicinesText)}</textarea>`
      : `${entry.kind === 'tile' ? labelPickerHtml(shown.label) : ''}
        <label class="editor-label" for="related-reason">${entry.kind === 'reversal' ? 'Lead-in' : 'Reason'}</label>
        <textarea class="text-input editor-box" id="related-reason" rows="3" maxlength="${MAX_REASON}">${escapeHtml(shown.reason || '')}</textarea>`;
  return `<div class="editor-inline">${boxes}${warningHtml(view.boxError)}
    <div class="editor-buttons">${actionButtonHtml('related-change-save', 'Save change', ` data-key="${escapeHtml(entry.key)}"`, 'button')}
    ${actionButtonHtml('related-change-cancel', 'Cancel')}</div></div>`;
}

/** Choices, and the Change box when this item's is open. */
const controlsHtml = (entry, view) =>
  `${choiceButtonsHtml(entry, view)}${view.openKey === entry.key ? changeBoxHtml(entry, view) : ''}`;

/** What is drawn under an item in the card: its words, then its choices (close calls: above). */
function afterItemHtml(entry, view) {
  if (!entry) return '';
  const words = wordsHtml(entry.kind === 'medicines' ? [] : entry.item.words, view);
  const added = entry.added ? '<p class="related-review__mark">Added by you</p>' : '';
  if (entry.closeCall) {
    const chosen = view.review.choices[entry.key];
    const text = chosen ? `chosen above: ${CHOICE_TEXT[chosen]}` : 'choose above';
    return `<div class="related-review">${words}<p class="related-review__mark">Close call · ${text}</p></div>`;
  }
  return `<div class="related-review">${added}${words}${controlsHtml(entry, view)}</div>`;
}

/** How an item of the close calls block is named: the tile's guideline, or the line's medicine. */
function closeCallTitle(entry, view) {
  if (entry.kind === 'tile') {
    return `${view.numberOf(entry.item.to)} ${view.titleOf(entry.item.to)} · ${RELATED_LABEL_TEXT[entry.item.label] || ''}`;
  }
  return `Not given: ${view.titleOf(entry.item.to || entry.item.medicine)}`;
}

/** The close calls, first and marked: why each is close, and its choices. */
function closeCallsHtml(view) {
  const close = view.items.filter((entry) => entry.closeCall);
  if (!close.length) return '';
  const items = close.map(
    (entry) => `<li class="related-close"><b>${escapeHtml(closeCallTitle(entry, view))}</b>
      <p>${escapeHtml(entry.closeCall)}</p>${controlsHtml(entry, view)}</li>`,
  );
  return `<section class="related-close-calls"><h2 class="scenario-group-title">Close calls (${close.length})</h2>
    <ul>${items.join('')}</ul></section>`;
}

/** The draft's left-out candidates with their reasons, each with "Add as a tile". */
function leftOutHtml(view) {
  const leftOut = view.draft.leftOut || [];
  if (!leftOut.length) return '';
  const items = leftOut.map((item) => {
    const add = view.tileIds.includes(item.to)
      ? '<small>Added as a tile</small>'
      : actionButtonHtml('related-add-left', 'Add as a tile', ` data-id="${escapeHtml(item.to)}"`);
    const close = item.closeCall ? ' <span class="editor-badge">Close call</span>' : '';
    return `<li><b>${escapeHtml(view.numberOf(item.to))} ${escapeHtml(view.titleOf(item.to))}</b>${close}
      <p>${escapeHtml(item.why)}</p>${add}</li>`;
  });
  return `<section class="related-left-out"><h2 class="scenario-group-title">Left out by the draft</h2>
    <ul>${items.join('')}</ul></section>`;
}

/** "+ Add a guideline": a CPG number, checked when added. */
const addGuidelineHtml = (view) =>
  `<div class="related-add"><label class="editor-label" for="related-add-number">+ Add a guideline</label>
    <div class="related-add__row"><input class="text-input" id="related-add-number" type="text"
      inputmode="decimal" placeholder="CPG number, such as 3.8" value="${escapeHtml(view.addText)}">
    ${actionButtonHtml('related-add', 'Add')}</div>${warningHtml(view.addError)}</div>`;

/** The verdict, the note, why it can't be saved yet, and the save buttons. */
function verdictHtml(view) {
  const pills = RELATED_VERDICTS.map(
    ({ value, name }) => `<label class="rating-pill"><input type="radio" name="related-verdict"
      value="${value}"${view.review.verdict === value ? ' checked' : ''}><span>${name}</span></label>`,
  ).join('');
  const next = view.nextId
    ? actionButtonHtml('related-save-next', 'Save and next', '', 'button')
    : '';
  const saved = view.justSaved ? noteHtml('Saved.') : '';
  return `<section class="scenario-card review-card" id="${RELATED_FORM_ID}">
    <fieldset class="scenario-outcome"><legend>Verdict</legend>
      <div class="rating-pills review-pills">${pills}</div></fieldset>
    <label class="scenario-label" for="related-note">Anything unsafe or wrong?</label>
    <textarea class="text-input scenario-note" id="related-note" rows="3"
      maxlength="${MAX_RELATED_NOTE}">${escapeHtml(view.review.note)}</textarea>
    ${warningHtml(view.error)}${saved}
    <div class="editor-buttons">${next}${actionButtonHtml('related-save', 'Save review', '', next ? 'switch-button' : 'button')}</div>
  </section>`;
}

/** Labels beside the list: its verdict, not yet in the app, needs review. */
function badgesHtml(view) {
  const badges = [];
  if (view.saved) badges.push(view.verdictName);
  if (view.isApproved) badges.push('Approved as drafted');
  if (view.saved && !view.isPublished) badges.push('Not in the app yet');
  if (view.reviewState) badges.push('Needs review');
  return badges.map((badge) => `<span class="editor-badge">${escapeHtml(badge)}</span>`).join(' ');
}

/** What the card needs on the editor page: items' controls, classes and study-app links. */
const cardContext = (view) => ({
  guidelineById: view.guidelineById,
  linkTo: (id) => `href="${escapeHtml(studyAppHref(`#${id}`))}" target="_blank" rel="noopener"`,
  after: (key) => afterItemHtml(view.entryOf(key), view),
  itemClass: (key) => view.itemClassOf(key),
});

/**
 * One list's screen. `view` holds the guideline, draft, review, items, the list as shown, its
 * Used in row, the open Change box and the helpers the markup needs (see relatedPage.js).
 */
export function relatedScreenHtml(viewer, view, signedInButtons) {
  const { guideline } = view;
  return `<div class="editor-back-bar"><a class="back-link" href="#">‹ All guidelines</a>
    ${signedInButtons}</div>
    <div class="guideline-header" style="--header-colour:${escapeHtml(guideline.hc || DEFAULT_HEADER_COLOUR)}">
      <h1>${escapeHtml(guideline.t)}</h1>
      <div class="guideline-meta">Related list · CPG EAS ${escapeHtml(guideline.n)} · ${escapeHtml(view.batchName)}<br>
        Signed in as ${escapeHtml(viewer.name)}</div></div>
    <main class="page-padding">${warningHtml(viewer.message)}${noteHtml(SCREEN_NOTE)}
    <p>${badgesHtml(view)}</p>${view.reviewState ? noteHtml(STATE_TEXT[view.reviewState]) : ''}
    ${(view.draft.notes || []).map((note) => noteHtml(`Draft note: ${escapeHtml(note)}`)).join('')}
    ${closeCallsHtml(view)}
    <div class="editor-preview">${reviewedPanelHtml(guideline, view.shownList, view.usedIn, cardContext(view))}</div>
    ${leftOutHtml(view)}${addGuidelineHtml(view)}${verdictHtml(view)}</main>`;
}

/** A list with no draft: nothing to review. */
export const noDraftHtml = (viewer, signedInButtons) =>
  `<div class="editor-back-bar"><a class="back-link" href="#">‹ All guidelines</a>${signedInButtons}</div>
  <main class="page-padding">${warningHtml(viewer.message)}<p class="empty-message">This guideline has no drafted related list.</p></main>`;
