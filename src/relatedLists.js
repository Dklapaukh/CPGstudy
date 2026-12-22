/*
 * Reviewed related-guideline lists (feature 35, docs/related-guidelines.md): which list a
 * guideline's Related guidelines card shows, its tiles grouped by label, and a medicine page's
 * "Used in" row built from the reviewed medicines rows. Pure logic: touches no page, storage or
 * network. Depends on nothing. Tested in tests/relatedLists.test.js.
 */

// The three labels in card order (RL-D): Used together first, then Can look like this, then Similar.
export const RELATED_LABELS = ['used-together', 'can-look-like-this', 'similar'];
export const RELATED_LABEL_TEXT = {
  'used-together': 'Used together',
  'can-look-like-this': 'Can look like this',
  similar: 'Similar',
};

// Medicine pages are chapter 14 of the guidelines (14.1 Medicines is its introduction).
const MEDICINE_CHAPTER = '14';

/** True for a medicine page (a guideline numbered 14.x). `guideline` is { n }. */
export const isMedicinePage = (guideline) =>
  String(guideline?.n || '').split('.')[0] === MEDICINE_CHAPTER;

/**
 * The reviewed list a guideline's card shows, or null for the automatic five (RL-AZ). A condition
 * guideline shows its own reviewed list; a medicine page shows its list only once every condition
 * guideline has one, because its "Used in" row is built from their medicines rows (RL-AR).
 * `guidelines` is every guideline ({ id, n }); `reviewed` is { guideline id: list }.
 */
export function reviewedListFor(guideline, reviewed, guidelines) {
  const list = reviewed[guideline.id];
  if (!list) return null;
  if (!isMedicinePage(guideline)) return list;
  const conditions = guidelines.filter((each) => !isMedicinePage(each));
  return conditions.every((each) => reviewed[each.id]) ? list : null;
}

/**
 * A list's tiles grouped by label in card order, each group keeping the list's own order:
 * [{ label, tiles }], empty groups left out. A tile with an unknown label is not shown.
 */
export const groupTiles = (tiles = []) =>
  RELATED_LABELS.map((label) => ({
    label,
    tiles: tiles.filter((tile) => tile.label === label),
  })).filter((group) => group.tiles.length);

/**
 * A medicine page's "Used in" row: the guidelines whose reviewed medicines rows give this
 * medicine, in `guidelines` order (RL-AR: built from the rows, so the two always agree).
 */
export const usedInFor = (medicineId, reviewed, guidelines) =>
  guidelines
    .filter((guideline) => !isMedicinePage(guideline))
    .filter((guideline) =>
      (reviewed[guideline.id]?.medicines || []).some((medicine) => medicine.page === medicineId),
    )
    .map((guideline) => guideline.id);

/** The card's hint under its heading, worded for one tile or several. Plain text: escape it. */
export const setHintText = (total, number) =>
  total === 1
    ? `Finish this one to complete the ${number} set. Tap + to add it to Learn next.`
    : `Finish all ${total} to complete the ${number} set. Tap + to add one to Learn next.`;

/** The progress ring's spoken label: "0 of 1 related guideline done". */
export const setRingLabel = (done, total) =>
  `${done} of ${total} related guideline${total === 1 ? '' : 's'} done`;

/** A reversal line's medicines as a list of ids: drafts may give one id or several. */
export const reversalMedicines = (reversal) =>
  [].concat(reversal?.medicine || []).filter((id) => typeof id === 'string' && id);

/** The guideline a medicine page's "Not given in" line names (`to`, or `in` as a fallback). */
export const notGivenTarget = (line) => line.to || line.in || line.medicine;
