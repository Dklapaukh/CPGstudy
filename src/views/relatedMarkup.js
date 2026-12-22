/*
 * The Related guidelines card for a guideline with a reviewed list (feature 35,
 * docs/related-guidelines.md): tiles grouped under their labels, each with its reason; the
 * medicines row; "Not given here" lines and a reversal line. A medicine page has tiles only, under
 * Indications and Contraindications (principle 8). Shared by the study app (queueView.js) and the
 * editor page (editor/relatedView.js), so editors see lists as learners will (ED-G). Each function
 * takes prepared data and returns escaped text.
 * Depends on logic.js, constants.js and relatedLists.js.
 */
import { escapeHtml } from '../logic.js';
import { STATUS, DEFAULT_HEADER_COLOUR } from '../constants.js';
import { RELATED_LABEL_TEXT, groupTiles, setHintText, setRingLabel } from '../relatedLists.js';

export const RELATED_STATUS_TEXT = {
  [STATUS.INCOMPLETE]: 'Incomplete',
  [STATUS.REVIEW]: 'To revisit',
  [STATUS.COMPLETE]: 'Done',
};
// A related tile's look for each status: an empty slot, a To revisit outline, a Done sticker (RG-B).
export const RELATED_STATUS_CLASS = {
  [STATUS.INCOMPLETE]: 'related-item--todo',
  [STATUS.REVIEW]: 'related-item--review',
  [STATUS.COMPLETE]: 'related-item--done',
};
const NO_PAGE_TEXT = 'no medicine page';
const CLINICAL_KNOWLEDGE_TEXT = 'Clinical knowledge, not the guideline’s words';

/**
 * What the card needs from the page it is drawn on: `guidelineById`, `statusOf(id)`,
 * `addButtonHtml(guideline)` (the study app's +, or nothing), `addAllHtml`, and for the editor
 * page `after(key)` (controls drawn under an item), `itemClass(key)` (an extra class) and
 * `linkTo(id)` (the attributes of a link that opens a guideline; in the app `href="#<id>"`).
 * Item keys: `tile|<id>`, `medicines`, `not-given|<index>`, `reversal`.
 */
const withDefaults = (context) => ({
  statusOf: () => STATUS.INCOMPLETE,
  addButtonHtml: () => '',
  addAllHtml: '',
  after: () => '',
  itemClass: () => '',
  linkTo: (id) => `href="#${escapeHtml(id)}"`,
  ...context,
});

/** Escaped text of a medicine's name: its page's title, or the name of one with no page. */
const medicineName = (medicine, context) =>
  escapeHtml(
    medicine.page ? context.guidelineById(medicine.page)?.t || medicine.page : medicine.name,
  );

/**
 * One medicine chip: a link that opens the medicine page, or plain text marked "no medicine page"
 * (RL-AH). `medicine` is { page } or { name, noPage }.
 */
export function medicineChipHtml(medicine, context) {
  if (medicine.page && context.guidelineById(medicine.page)) {
    return `<li><a class="medicine-chip" ${context.linkTo(medicine.page)}>${medicineName(medicine, context)}</a></li>`;
  }
  return `<li><span class="medicine-chip medicine-chip--no-page">${medicineName(medicine, context)}
    <small>${NO_PAGE_TEXT}</small></span></li>`;
}

/** A row of chips under a small heading, with the editor's controls after it. */
const chipRowHtml = (key, heading, chips, context) =>
  `<div class="related-row ${context.itemClass(key)}"><h3 class="related-row__heading">${heading}</h3>
    <ul class="medicine-chips">${chips.join('')}</ul>${context.after(key)}</div>`;

/**
 * One tile: the round number chip, the title, the status and the reason (RG-C), the + to add it
 * to Learn next, and a mark when the link rests on clinical knowledge only (principle 6).
 */
function tileHtml(tile, context) {
  const guideline = context.guidelineById(tile.to);
  if (!guideline) return '';
  const key = `tile|${tile.to}`;
  const status = context.statusOf(tile.to);
  const known = tile.clinicalKnowledge
    ? `<small class="related-item__known">${CLINICAL_KNOWLEDGE_TEXT}</small>`
    : '';
  const classes = `related-item related-item--wide ${RELATED_STATUS_CLASS[status]} ${context.itemClass(key)}`;
  return `<li class="${classes}" style="--header-colour:${escapeHtml(guideline.hc || DEFAULT_HEADER_COLOUR)}">
    <a class="related-item__link" ${context.linkTo(tile.to)}>
    <span class="related-chip" aria-label="CPG ${escapeHtml(guideline.n)}">${escapeHtml(guideline.n)}</span>
    <b>${escapeHtml(guideline.t)}</b><small>${RELATED_STATUS_TEXT[status]}</small>
    <span class="related-item__why">${escapeHtml(tile.reason)}</span>${known}</a>
    ${context.addButtonHtml(guideline)}${context.after(key)}</li>`;
}

/** The tiles under their labels, in card order. */
const tileGroupsHtml = (tiles, context) =>
  groupTiles(tiles)
    .map(
      (group) => `<h3 class="related-group">${RELATED_LABEL_TEXT[group.label]}</h3>
      <ul class="related-list related-list--reviewed">${group.tiles.map((tile) => tileHtml(tile, context)).join('')}</ul>`,
    )
    .join('');

/** The "Not given here" lines: a medicine and the guideline's reason (RL-U). */
function notGivenHtml(lines, context) {
  if (!lines?.length) return '';
  const items = lines.map((line, index) => {
    const name = medicineName({ page: line.medicine, name: line.medicine }, context);
    const key = `not-given|${index}`;
    return `<li class="${context.itemClass(key)}"><b>${name}</b>: ${escapeHtml(line.reason)}${context.after(key)}</li>`;
  });
  return `<div class="related-row"><h3 class="related-row__heading">Not given here</h3>
    <ul class="related-lines">${items.join('')}</ul></div>`;
}

/**
 * The reversal line: the medicine that reverses one this guideline gives, after its lead-in ("If
 * opiates cause too much effect", RL-AP).
 */
function reversalHtml(reversal, context) {
  if (!reversal?.medicine) return '';
  const chips = [medicineChipHtml({ page: reversal.medicine }, context)];
  return chipRowHtml('reversal', escapeHtml(reversal.reason || 'Reversed by'), chips, context);
}

/** Everything under the tiles: the medicines row, Not given here lines and the reversal line. */
function rowsHtml(list, context) {
  const chips = (list.medicines || []).map((medicine) => medicineChipHtml(medicine, context));
  const medicines = chips.length
    ? chipRowHtml('medicines', 'Medicines used here', chips, context)
    : '';
  return `${medicines}${notGivenHtml(list.notGiven, context)}${reversalHtml(list.reversal, context)}`;
}

/** The heading, the ring counting the set's Done tiles and the hint; nothing without tiles. */
function setHeadHtml(guideline, tiles, context) {
  const shown = tiles.filter((tile) => context.guidelineById(tile.to));
  if (!shown.length) return '<h2 id="related-heading">Related guidelines</h2>';
  const done = shown.filter((tile) => context.statusOf(tile.to) === STATUS.COMPLETE).length;
  return `<div class="related-panel__title"><h2 id="related-heading">Related guidelines</h2>
      <span class="set-ring" style="--done:${done / shown.length}" role="img"
        aria-label="${setRingLabel(done, shown.length)}"><b>${done}/${shown.length}</b></span></div>
    <p class="related-panel__hint">${escapeHtml(setHintText(shown.length, guideline.n))}</p>`;
}

/**
 * The whole card for a reviewed list: the Up next line (with "Add all"), heading and ring, the
 * labelled tiles, then the rows and lines.
 */
export function reviewedPanelHtml(guideline, list, pageContext) {
  const context = withDefaults(pageContext);
  const tiles = list.tiles || [];
  return `<section class="related-panel related-panel--reviewed" aria-labelledby="related-heading">
    <div class="related-panel__head"><p class="related-panel__eyebrow">Up next · because you read ${escapeHtml(guideline.n)}</p>${context.addAllHtml}</div>
    ${setHeadHtml(guideline, tiles, context)}${tileGroupsHtml(tiles, context)}
    ${rowsHtml(list, context)}</section>`;
}
