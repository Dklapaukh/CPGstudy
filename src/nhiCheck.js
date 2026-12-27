/*
 * Finding NHI numbers (New Zealand patient numbers) in typed text (feature 53, docs/nhi-block.md): text
 * with one is never saved or sent. ABC1234 and the newer ABC12DE, in capitals or not. The database keeps
 * the same rule (private.has_nhi in supabase/schema.sql); tests/nhiCheck.test.js runs one list of
 * examples through both. Pure: depends on nothing.
 */

// Three letters (an NHI has no I or O), then four digits, or two digits and two letters, with no letter
// or digit on either side. "NHI" may be joined on in front.
const NHI = /(^|[^a-z0-9])((?:nhi)?([a-hj-np-z]{3})(\d{4}|\d{2}[a-hj-np-z]{2}))(?![a-z0-9])/gi;
const MONTH = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)$/i;
const YEAR = /^(19|20)\d{2}$/;
const AMOUNT = /^\d{2}(mg|ml|kg|mm|cm|hr)$/i;
// Medicines written as three letters: their dose may be all in capitals, as TXA10MG.
const SHORT_MEDICINE = /^(txa|gtn)$/i;

/** True for what is written like an NHI but is a month and year (Dec2026) or an amount (TXA10mg). */
function isDateOrAmount(letters, rest) {
  if (MONTH.test(letters) && YEAR.test(rest)) return true;
  if (!AMOUNT.test(rest)) return false;
  // All in capitals, ABC12MG is as likely an NHI, so only a known medicine's dose is let through.
  const isAllCapitals = `${letters}${rest}` === `${letters}${rest}`.toUpperCase();
  return !isAllCapitals || SHORT_MEDICINE.test(letters);
}

/** The first NHI in a text as it was typed, or ''. */
export function findNhi(text) {
  for (const [, , found, letters, rest] of String(text || '').matchAll(NHI)) {
    if (!isDateOrAmount(letters, rest)) return found;
  }
  return '';
}

/** The text with only its NHIs cut out, and one of the two spaces each leaves behind. */
export function withoutNhi(text) {
  if (!findNhi(text)) return text;
  return text
    .replace(NHI, (whole, before, found, letters, rest, offset) => {
      if (isDateOrAmount(letters, rest)) return whole;
      const after = text[offset + whole.length];
      return before === ' ' && (after === undefined || /\s/.test(after)) ? '' : before;
    })
    .replace(/^ /, text.startsWith(' ') ? ' ' : '');
}

// Not what someone typed in a note: ids and codes the app makes, a link's address, and copies of what is
// already saved, kept to tell whether it changed.
const NOT_NOTES = new Set(['id', 'url', 'taken', 'openedNote', 'openedText', 'shownText']);

/** Goes through every text in a value, lists and objects included, changing each with `change`. */
function changeTexts(value, change) {
  if (typeof value === 'string') return change(value);
  if (Array.isArray(value)) return value.map((part) => changeTexts(part, change));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, part]) => [
      key,
      NOT_NOTES.has(key) ? part : changeTexts(part, change),
    ]),
  );
}

/** A copy of a half-written form with the NHIs cut out of every text in it. */
export const withoutNhiIn = (value) => changeTexts(value, withoutNhi);

/** The first NHI in any text of a value (a text, a list, a form), or ''. */
export function findNhiIn(value) {
  let found = '';
  changeTexts(value, (text) => {
    found = found || findNhi(text);
    return text;
  });
  return found;
}
