/*
 * Checks drafted and reviewed related-guideline lists (feature 35, docs/related-guidelines.md)
 * against the guideline data: every target exists, labels are known, and every quoted `words`
 * text is still in its guideline (the fidelity check, RL-Z). Pure functions; changes nothing.
 * An item added or re-judged by the reviewer (`byReviewer: true`) may have no quoted words.
 * Depends on scripts/lookupText.js and src/relatedLists.js.
 */
import { allGuidelines, blockLines } from './lookupText.js';
import { RELATED_LABELS, reversalMedicines } from '../src/relatedLists.js';

export { RELATED_LABELS };

/** Lower case, straight quotes and single spaces, so a quote matches however it was typed. */
export const normaliseText = (text) =>
  String(text)
    .toLowerCase()
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

/** { guideline id: normalised whole text } for every guideline, built once per check. */
export function guidelineTexts(data) {
  const texts = {};
  allGuidelines(data).forEach((item) => {
    texts[item.id] = normaliseText(item.b.flatMap(blockLines).join(' '));
  });
  return texts;
}

/**
 * The problems with one item's `words` list, as readable strings (empty when all are found). An
 * item the reviewer added or re-judged may rest on their judgement alone, with no words.
 */
function wordsProblems(item, texts, where) {
  const { words } = item;
  if (item.byReviewer && !words?.length) return [];
  if (!Array.isArray(words) || !words.length) return [`${where}: no words to check`];
  return words.flatMap(({ in: id, text } = {}) => {
    if (!texts[id]) return [`${where}: unknown guideline ${id} in words`];
    return texts[id].includes(normaliseText(text)) ? [] : [`${where}: "${text}" not in ${id}`];
  });
}

/** The problems with one tile: its target, label, reason and quoted words. */
function tileProblems(id, tile, index, texts) {
  const where = `${id} tile ${index + 1} (${tile.to})`;
  return [
    ...(texts[tile.to] && tile.to !== id ? [] : [`${where}: bad target`]),
    ...(RELATED_LABELS.includes(tile.label) ? [] : [`${where}: unknown label ${tile.label}`]),
    ...(tile.reason ? [] : [`${where}: no reason`]),
    ...wordsProblems(tile, texts, where),
  ];
}

/**
 * The problems with a "Not given here" line (its medicine, or on a medicine page the guideline
 * it names in `to`) and its quoted words.
 */
function lineProblems(id, line, texts) {
  const named = line.to || line.medicine;
  const where = `${id} line (${named})`;
  return [
    ...(texts[named] || (line.noPage && line.medicine) ? [] : [`${where}: unknown medicine`]),
    ...wordsProblems(line, texts, where),
  ];
}

/** The problems with a reversal line: one medicine or several, each a page, and its words. */
function reversalProblems(id, reversal, texts) {
  const ids = reversalMedicines(reversal);
  const where = `${id} reversal (${ids.join(', ')})`;
  return [
    ...(ids.length && ids.every((medicine) => texts[medicine])
      ? []
      : [`${where}: unknown medicine`]),
    ...wordsProblems(reversal, texts, where),
  ];
}

/** The problems with one guideline's list, as readable strings (empty when it is sound). */
export function relatedEntryProblems(id, entry, texts) {
  if (!texts[id]) return [`${id}: not a guideline`];
  return [
    ...(entry.tiles || []).flatMap((tile, index) => tileProblems(id, tile, index, texts)),
    ...(entry.medicines || []).flatMap((medicine) =>
      texts[medicine.page] || (medicine.noPage && medicine.name)
        ? []
        : [`${id} medicine ${medicine.page || medicine.name}: no page and not marked noPage`],
    ),
    ...(entry.notGiven || []).flatMap((line) => lineProblems(id, line, texts)),
    ...(entry.reversal ? reversalProblems(id, entry.reversal, texts) : []),
    ...(entry.leftOut || []).flatMap((item) =>
      texts[item.to] ? [] : [`${id} left out: unknown ${item.to}`],
    ),
  ];
}
