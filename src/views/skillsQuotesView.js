/*
 * Memorable quotes (feature 30, SK-BW, docs/skills-log.md): the log form's folded section, a box
 * per quote with who said it, and the Skills tab's page of every quote, newest first.
 * Depends on state.js (through its callers), logic.js, skillsLog.js, skillsView.js and constants.js.
 */
import { escapeHtml, plural } from '../logic.js';
import { cleanQuotes, quoteInWords } from '../skillsLog.js';
import { sectionHtml, openRowHtml, segmentHtml, segmentBarHtml } from './skillsView.js';
import {
  ENTRY_TYPE_NAMES,
  MAX_ENTRY_QUOTES,
  MAX_SKILL_LOG_TEXT,
  QUOTE_SPEAKERS,
} from '../constants.js';

/** One quote's box: its words, who said it (optional) and × to take it off. */
function quoteBoxHtml({ text, by }, index) {
  const name = `Quote ${index + 1}`;
  const speakers = QUOTE_SPEAKERS.map((speaker) =>
    segmentHtml(
      speaker.name,
      by === speaker.id,
      'skills-quote-by',
      `data-index="${index}" data-by="${speaker.id}"`,
    ),
  ).join('');
  const chosen = QUOTE_SPEAKERS.findIndex((speaker) => speaker.id === by);
  return `<div class="skills-line skills-line--stack"><div class="skills-quote__top"><span
    class="skills-line__label">${name}</span><button class="skills-remove" type="button"
    data-action="skills-quote-remove" data-index="${index}" aria-label="Remove ${name.toLowerCase()}">×</button></div>
    <textarea class="skills-field skills-notes" rows="2" maxlength="${MAX_SKILL_LOG_TEXT}"
    data-skills-text="quote" data-index="${index}" aria-label="${name}"
    placeholder="What was said">${escapeHtml(text)}</textarea>
    <span class="skills-line__label">Who said it</span>${segmentBarHtml(
      `Who said ${name.toLowerCase()}`,
      speakers,
      QUOTE_SPEAKERS.length,
      chosen,
    )}</div>`;
}

/** The form's section, folded to one row until opened. */
export function quotesSectionHtml(draft) {
  const quotes = draft.quotes || []; // a draft kept on the phone from before has none
  const written = cleanQuotes(quotes).length;
  const row = `<h3 class="skills-fold-heading">${openRowHtml(
    'Quotes',
    written ? `${written} written` : '',
    `data-action="skills-quotes-open" aria-expanded="${Boolean(draft.quotesOpen)}" aria-controls="skills-quotes-body"`,
  )}</h3>`;
  const add =
    quotes.length < MAX_ENTRY_QUOTES
      ? `<button class="skills-line skills-line--button" type="button" data-action="skills-quote-add"
          data-accent><span class="skills-line__label">Add a quote</span></button>`
      : '';
  const body = draft.quotesOpen
    ? `<div class="skills-fold-body" id="skills-quotes-body">${quotes.map(quoteBoxHtml).join('')}${add}</div>`
    : '<div id="skills-quotes-body" hidden></div>';
  return sectionHtml('skills-form-quotes', 'Memorable quotes', 'Optional', `${row}${body}`);
}

/** Every quote with its entry, newest entry first: [{ quote, entry }]. */
const allQuotes = (entries) =>
  entries.flatMap((entry) => cleanQuotes(entry.quotes).map((quote) => ({ quote, entry })));

/** "3 quotes", for the Skills home's row. */
export function quotesSummary(entries) {
  const count = allQuotes(entries).length;
  return count ? plural(count, 'quote') : 'None yet';
}

/** The page of every quote; tapping one opens the entry it was logged with. */
export function quotesPageHtml(entries) {
  const rows = allQuotes(entries).map(({ quote, entry }) => {
    const { words, speaker } = quoteInWords(quote);
    const date = new Date(entry.at).toLocaleDateString('en-NZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const from = [speaker, date, ENTRY_TYPE_NAMES[entry.type].tab].filter(Boolean).join(' · ');
    return `<li><button class="skills-entry" type="button" data-action="skills-edit"
      data-entry="${escapeHtml(entry.entryId)}"><span class="skills-quote__words"><span>${escapeHtml(words)}</span><small>${escapeHtml(
        from,
      )}</small></span><span aria-hidden="true">›</span></button></li>`;
  });
  return rows.length
    ? `<ul class="skills-list">${rows.join('')}</ul>`
    : '<p class="skills-note">No quotes yet. Add them under Memorable quotes when you log a job.</p>';
}
