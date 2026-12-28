/*
 * Pure logic: takes input and returns a result, touches no page, storage or network.
 * Depends on constants.js only. Tested in tests/logic.test.js.
 */
import {
  APP_NAME,
  BLOCK,
  STATUS,
  FILTER,
  SUGGESTION_WEIGHT,
  MARKED_ENTRY_PREFIX,
} from './constants.js';

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/** Makes text safe to put inside page markup. */
export function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, (character) => HTML_ESCAPES[character]);
}

/** Makes text safe to put inside a regular expression as literal characters. */
export const escapeForPattern = (text) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/** Up to two capital initials for a name ("Alex Paramedic" gives "AP"), or "?" for none. */
export function initialsOf(name) {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  const letters = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]];
  return letters.map((word) => [...word][0].toUpperCase()).join('');
}

/** "1 card", "2 cards": a count with its word, plural unless the count is one. */
export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** An entry's note read as a JSON object; {} when there is no entry or the note is damaged. */
export function noteObject(entry) {
  if (!entry) return {};
  try {
    const parsed = JSON.parse(entry.n);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {}; // a damaged note falls back to the defaults
  }
}

/** Flattens the sections into one list, each guideline remembering its section name (`sec`). */
export function flattenGuidelines(guidelineData) {
  const guidelines = [];
  guidelineData.sections.forEach((section) => {
    section.items.forEach((guideline) => {
      guideline.sec = section.name;
      guidelines.push(guideline);
    });
  });
  return guidelines;
}

/** Status code of a guideline; anything not yet recorded counts as incomplete. */
export function getStatus(entries, guidelineId) {
  return (entries[guidelineId] && entries[guidelineId].s) || STATUS.INCOMPLETE;
}

/** Returns how many guidelines are in each status, keyed by status code. */
export function countStatuses(guidelines, entries) {
  const counts = { [STATUS.INCOMPLETE]: 0, [STATUS.REVIEW]: 0, [STATUS.COMPLETE]: 0 };
  guidelines.forEach((guideline) => {
    counts[getStatus(entries, guideline.id)]++;
  });
  return counts;
}

/**
 * Sizes of the two coloured arcs of a completion ring, as percentages (0 to 100) of the circle.
 * Takes the status counts and the total; returns { completePercent, reviewPercent, isClosed }.
 * `isClosed` is true only when every guideline is Complete (an empty group is never closed).
 */
export function ringArcs(counts, total) {
  if (!total) return { completePercent: 0, reviewPercent: 0, isClosed: false };
  return {
    completePercent: (counts[STATUS.COMPLETE] / total) * 100,
    reviewPercent: (counts[STATUS.REVIEW] / total) * 100,
    isClosed: counts[STATUS.COMPLETE] === total,
  };
}

/** The strings of text inside one content block (see BLOCK in constants.js for the kinds). */
function blockTexts(block) {
  const [kind] = block;
  if (kind === BLOCK.BOX) return block[1].flatMap(blockTexts);
  if (kind === BLOCK.TABLE) {
    return block[1]
      .flat()
      .filter(Boolean)
      .map((cell) => cell.t);
  }
  if (kind === BLOCK.KEY) return [block[1], block[2]];
  return [block[1]];
}

/**
 * The body of a guideline as plain lower-case text for searching: the words a person sees, with
 * the markup removed, so that "b" or "tbl" no longer matches every guideline and a phrase is
 * found even when part of it is bold.
 */
export function guidelineSearchText(guideline) {
  return guideline.b
    .flatMap(blockTexts)
    .join(' ')
    .replace(/<br>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&')
    .replace(/[₀-₉]/g, (digit) => digit.normalize('NFKC')) // so "spo2" finds "SpO₂"
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

// Making the search text is slow, so it is made once for each guideline, when first needed.
const searchTextCache = new WeakMap();

/** A guideline's searchable text, worked out once and kept. */
function getSearchText(guideline) {
  if (!searchTextCache.has(guideline)) {
    searchTextCache.set(guideline, guidelineSearchText(guideline));
  }
  return searchTextCache.get(guideline);
}

/** True when the guideline passes the status filter and the search text (as typed). */
export function guidelineMatches(guideline, status, filter, searchText) {
  if (filter === FILTER.INCOMPLETE && status !== STATUS.INCOMPLETE) return false;
  if (filter === FILTER.REVIEW && status !== STATUS.REVIEW) return false;
  if (filter === FILTER.COMPLETE && status !== STATUS.COMPLETE) return false;
  const wanted = searchText.replace(/\s+/g, ' ').trim().toLowerCase();
  if (!wanted) return true;
  const heading = `${guideline.n} ${guideline.t} ${guideline.sec}`.toLowerCase();
  return heading.includes(wanted) || getSearchText(guideline).includes(wanted);
}

// A search snippet shows about this many characters of the matching line (UR-K).
const SNIPPET_LENGTH = 90;

/** One line of a guideline as a person reads it: markup removed, spaces collapsed. */
const plainLine = (text) =>
  text
    .replace(/<br>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** Lower case, with subscript digits as plain ones ("SpO₂" as "spo2"), keeping each place. */
const searchable = (text) =>
  text.replace(/[₀-₉]/g, (digit) => digit.normalize('NFKC')).toLowerCase();

/**
 * For a guideline found by its text rather than its title or number, the first line holding the
 * search, cut to about SNIPPET_LENGTH characters around it at word ends (UR-K). Returns
 * { before, match, after } (plain text; before and after start or end with "…" where cut) or
 * null when the heading matches or no single line holds the search.
 */
export function searchSnippet(guideline, searchText) {
  const wanted = searchText.replace(/\s+/g, ' ').trim().toLowerCase();
  if (!wanted) return null;
  const heading = `${guideline.n} ${guideline.t} ${guideline.sec}`.toLowerCase();
  if (heading.includes(wanted)) return null;
  for (const line of guideline.b.flatMap(blockTexts).map(plainLine)) {
    const at = searchable(line).indexOf(wanted);
    if (at < 0) continue;
    const room = Math.max(0, SNIPPET_LENGTH - wanted.length);
    let start = Math.max(0, at - Math.floor(room / 3)); // more after the match than before
    let end = Math.min(line.length, start + wanted.length + room);
    start = Math.max(0, end - wanted.length - room);
    if (start > 0) start = line.indexOf(' ', start) + 1 || start; // a whole first word
    if (start > at) start = at;
    if (end < line.length) end = Math.max(line.lastIndexOf(' ', end), at + wanted.length);
    return {
      before: (start > 0 ? '…' : '') + line.slice(start, at),
      match: line.slice(at, at + wanted.length),
      after: line.slice(at + wanted.length, end) + (end < line.length ? '…' : ''),
    };
  }
  return null;
}

/**
 * True when a search is a best match for a guideline (shown first while searching): its title
 * holds the search, or a search starting with a digit ("4.22", "CPG 4.2") matches the start of
 * its number, so 4.22 does not find 14.22.
 */
export function isBestMatch(guideline, searchText) {
  const wanted = searchText
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/^cpg\s*(eas\s*)?/, '');
  if (!wanted) return false;
  if (/^\d/.test(wanted)) return guideline.n.startsWith(wanted);
  return guideline.t.toLowerCase().includes(wanted);
}

/**
 * Best matches in the order a person expects (F27): a title that starts with the search, then one
 * with it at the start of a word, then the rest ("rsi" inside "Cardioversion" comes last).
 */
export function orderBestMatches(best, searchText) {
  const wanted = searchText.replace(/\s+/g, ' ').trim().toLowerCase();
  const rankOf = ({ t }) => {
    const title = t.toLowerCase();
    if (title.startsWith(wanted)) return 0;
    return title
      .split(/[\s(/-]+/)
      .some((word, at, words) => words.slice(at).join(' ').startsWith(wanted))
      ? 1
      : 2;
  };
  return [...best].sort((first, second) => rankOf(first) - rankOf(second));
}

/**
 * The `since` time for a sync: the newest entry's `t` less `marginMs`, never below 0 (0 asks
 * the backend for every entry, as for a phone with none).
 */
export function syncSinceTime(entries, marginMs) {
  const newest = Object.values(entries).reduce((max, entry) => Math.max(max, entry.t || 0), 0);
  return newest ? Math.max(0, newest - marginMs) : 0;
}

/** Time to stamp on an edit. Always later than the previous edit, so two fast edits keep order. */
export function nextTimestamp(previousTimestamp, now) {
  return previousTimestamp >= now ? previousTimestamp + 1 : now;
}

/** Date as shown under the notes box, for example "5 Nov 2026". */
export function formatUpdatedDate(milliseconds) {
  return new Date(milliseconds).toLocaleDateString('en-NZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * When a guideline was last marked Review or Complete, in milliseconds, or 0 when it is
 * Incomplete. Uses the guideline's marked entry; a guideline marked before that entry existed
 * falls back to the time of its last edit.
 */
export function markedTime(entries, guidelineId) {
  if (getStatus(entries, guidelineId) === STATUS.INCOMPLETE) return 0;
  const marked = entries[MARKED_ENTRY_PREFIX + guidelineId];
  const markedAt = marked ? Number(marked.n) : 0;
  if (markedAt > 0) return markedAt;
  return entries[guidelineId].t || 0;
}

/** The feedback address joined from its parts (see FEEDBACK_ADDRESS_PARTS), or ''. */
export const joinAddress = (parts) => (parts.length === 2 ? parts.join('@') : '');

/**
 * Subject and body of a report email. `context` is { title, lines }: title names what was on
 * screen ("CPG EAS 3.8 Ventricular Tachycardia") and lines give the details. The guidelines'
 * export date is added so a report can be matched to the content it was about.
 */
export function reportMessage(context, exportedOn) {
  return {
    subject: `${APP_NAME}: ${context.title}`,
    body:
      `${[...context.lines, `Guidelines exported: ${exportedOn}`].join('\n')}\n\n` +
      'What is wrong or what would you like?\n',
  };
}

/**
 * Subject and body of the email a learner sends the owner from the sign-in screen's "Ask the
 * owner to reset it" link. The owner's steps follow the request, since the owner reads it later
 * (docs/supabase.md, SB-N). `managerUrl` is the manager page's address.
 */
export function passwordResetRequest(email, managerUrl) {
  const steps = [
    `1. Check it is really them: this email should come from ${email}. If it comes from another address, check with them first (anyone can ask for someone else's reset).`,
    '2. If they normally use "Continue with Google", they have no app password: tell them to tap that button instead. Stop here.',
    `3. Open the manager page and sign in with your own account: ${managerUrl}`,
    '4. Scroll down to "Reset a password".',
    `5. Type ${email} in "Their email" and tap "Make a new password".`,
    '6. Copy the new password it shows (it is shown only once). If it says no account has that email, tell them to check the address or make an account.',
    '7. Send it to them privately, by text or in person if you can.',
    '8. They can sign in with it straight away; they have been signed out everywhere else.',
  ];
  return {
    subject: `${APP_NAME}: password reset for ${email}`,
    body:
      `Hi, I've forgotten my password for ${APP_NAME}. My account email is ${email}.\n\n` +
      `Thanks!\n\n---\nFor the app's owner, how to reset it:\n${steps.join('\n')}\n`,
  };
}

/** A mailto: link with the subject and body filled in, or '' when there is no address. */
export function feedbackMailto(address, subject, body) {
  if (!address) return '';
  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return `mailto:${address}?${query}`;
}

/** Text of the small save indicator. */
export function syncStatusText({
  lastSyncFailed,
  isOnline,
  pendingCount,
  unsendableCount = 0,
  refusedCount = 0,
}) {
  if (unsendableCount > 0) return 'Note too long to save online';
  if (refusedCount > 0) return 'Not saved online';
  if (lastSyncFailed || !isOnline) return 'Waiting for signal';
  return pendingCount > 0 ? 'Saving…' : 'Saved';
}

/**
 * Picks the guidelines a random suggestion may come from: the one open section when exactly
 * one section is open, otherwise every guideline. Takes the sections and the names of the
 * sections that are open; returns a list of guidelines.
 */
export function suggestionCandidates(sections, openSectionNames) {
  const openSections = sections.filter((section) => openSectionNames.includes(section.name));
  const chosenSections = openSections.length === 1 ? openSections : sections;
  return chosenSections.flatMap((section) => section.items);
}

/**
 * Picks one guideline at random, favouring Incomplete, then Needs review, then Complete
 * (weights in SUGGESTION_WEIGHT). `randomNumber` is a number from 0 up to but not including 1;
 * it is passed in so tests can control it. Returns undefined when there are no guidelines.
 */
export function pickSuggestion(candidates, entries, randomNumber) {
  const weights = candidates.map(
    (guideline) => SUGGESTION_WEIGHT[getStatus(entries, guideline.id)],
  );
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let remaining = randomNumber * totalWeight;
  for (let index = 0; index < candidates.length; index++) {
    remaining -= weights[index];
    if (remaining < 0) return candidates[index];
  }
  return candidates[candidates.length - 1];
}

/**
 * True when every address is a real one, that is none of them is still a placeholder (used to
 * hide the Anonymised jobs links until both addresses are given, NV-C).
 */
export const addressesAreReal = (addresses, placeholders) =>
  addresses.every((address) => address && !placeholders.includes(address));

/** A time (milliseconds) as the phone's own clock says it, 'YYYY-MM-DDTHH:MM', for date boxes; '' for none. */
export function localDateTime(time) {
  if (!Number.isFinite(time)) return ''; // emptied: Save asks for it (F39)
  const offset = new Date(time).getTimezoneOffset() * 60000;
  return new Date(time - offset).toISOString().slice(0, 16);
}
