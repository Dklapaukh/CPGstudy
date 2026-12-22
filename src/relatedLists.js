/*
 * Reviewed related-guideline lists (feature 35, docs/related-guidelines.md): the labels a list's
 * tiles can have, its tiles grouped by label, and the card's wording. Pure logic: touches no page,
 * storage or network. Depends on nothing. Tested in tests/relatedLists.test.js.
 */

// The three labels in card order (RL-D): Used together first, then Can look like this, then Similar.
export const RELATED_LABELS = ['used-together', 'can-look-like-this', 'similar'];
// A medicine page's only two labels: what its own Indications and Contraindications name (RL-BP).
export const MEDICINE_LABELS = ['indication', 'contraindication'];
export const RELATED_LABEL_TEXT = {
  'used-together': 'Used together',
  'can-look-like-this': 'Can look like this',
  similar: 'Similar',
  indication: 'Indications',
  contraindication: 'Contraindications',
};

// Medicine pages are chapter 14 of the guidelines (14.1 Medicines is its introduction).
const MEDICINE_CHAPTER = '14';

/** True for a medicine page (a guideline numbered 14.x). `guideline` is { n }. */
export const isMedicinePage = (guideline) =>
  String(guideline?.n || '').split('.')[0] === MEDICINE_CHAPTER;

/** The labels a guideline's tiles may have, in card order. `guideline` is { n }. */
export const labelsFor = (guideline) =>
  isMedicinePage(guideline) ? MEDICINE_LABELS : RELATED_LABELS;

/**
 * A list's tiles grouped by label in card order, each group keeping the list's own order:
 * [{ label, tiles }], empty groups left out. A tile with an unknown label is not shown.
 */
export const groupTiles = (tiles = []) =>
  [...RELATED_LABELS, ...MEDICINE_LABELS]
    .map((label) => ({
      label,
      tiles: tiles.filter((tile) => tile.label === label),
    }))
    .filter((group) => group.tiles.length);

/** The card's hint under its heading, worded for one tile or several. Plain text: escape it. */
export const setHintText = (total, number) =>
  total === 1
    ? `Finish this one to complete the ${number} set. Tap + to add it to Learn next.`
    : `Finish all ${total} to complete the ${number} set. Tap + to add one to Learn next.`;

/** The progress ring's spoken label: "0 of 1 related guideline done". */
export const setRingLabel = (done, total) =>
  `${done} of ${total} related guideline${total === 1 ? '' : 's'} done`;
