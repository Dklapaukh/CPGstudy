/*
 * Checks drafted and reviewed related-guideline lists (feature 35, docs/related-guidelines.md)
 * against the guideline data: every target exists, labels are known, and every quoted `words`
 * text is still in its guideline (the fidelity check, RL-Z). Pure functions; changes nothing.
 * Depends on scripts/lookupText.js.
 */
import { allGuidelines, blockLines } from './lookupText.js';

export const RELATED_LABELS = ['used-together', 'can-look-like-this', 'similar'];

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

/** The problems with one `words` list, as readable strings (empty when all are found). */
function wordsProblems(words, texts, where) {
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
    ...wordsProblems(tile.words, texts, where),
  ];
}

/** The problems with a "Not given here" or reversal line: its medicine and quoted words. */
function lineProblems(id, line, texts) {
  const where = `${id} line (${line.medicine})`;
  return [
    ...(texts[line.medicine] || line.noPage ? [] : [`${where}: unknown medicine`]),
    ...wordsProblems(line.words, texts, where),
  ];
}

/** The problems with one guideline's list, as readable strings (empty when it is sound). */
export function relatedEntryProblems(id, entry, texts) {
  if (!texts[id]) return [`${id}: not a guideline`];
  const lines = [...(entry.notGiven || []), ...(entry.reversal ? [entry.reversal] : [])];
  return [
    ...(entry.tiles || []).flatMap((tile, index) => tileProblems(id, tile, index, texts)),
    ...(entry.medicines || []).flatMap((medicine) =>
      texts[medicine.page] || (medicine.noPage && medicine.name)
        ? []
        : [`${id} medicine ${medicine.page || medicine.name}: no page and not marked noPage`],
    ),
    ...lines.flatMap((line) => lineProblems(id, line, texts)),
    ...(entry.leftOut || []).flatMap((item) =>
      texts[item.to] ? [] : [`${id} left out: unknown ${item.to}`],
    ),
  ];
}
