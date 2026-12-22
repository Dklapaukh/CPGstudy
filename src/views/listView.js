/*
 * The Guidelines tab home: a header (top bar, completion ring, random button, Learn next row,
 * filters and search) above the sections, then the tab bar. Until today's Guideline of the day
 * is done, its card takes the place of the ring and random button (feature 33, GD-38).
 * Drawn entirely from the state. Depends on state.js, guidelines.js, logic.js, templates.js,
 * guidelineOfDayCard.js and guidelineQuizState.js (the most recent quiz score on each row).
 */
import { state } from '../state.js';
import { guidelines, sections } from '../guidelines.js';
import {
  countStatuses,
  getStatus,
  guidelineMatches,
  isBestMatch,
  searchSnippet,
  escapeHtml,
  ringArcs,
  suggestionCandidates,
  pickSuggestion,
  markedTime,
  formatUpdatedDate,
} from '../logic.js';
import { guidelineOfDayHtml } from './guidelineOfDayCard.js';
import { queueRowHtml } from './queueView.js';
import { topBarHtml, tabBarHtml } from './tabBar.js';
import { footerHtml, drawUpdateStatus } from './updateView.js';
import { lastScore } from '../guidelineQuizState.js';
import { isDemoTracker } from '../streakState.js';
import { FILTER, STATUS, MESSAGES, TAB } from '../constants.js';

const app = document.getElementById('app');
const OVERALL_RING_NAME = '\u0000overall'; // cannot clash with a section name

// Rings that were closed the last time the list was drawn, by ring name. A ring plays its
// closing animation only when it was not in this set before; the first drawing never animates.
let closedRingNames = null;
let closedRingsOwner = '';

/**
 * Works out which rings have just closed since the list was last drawn.
 * Takes the names of the rings that are closed now; returns the set of newly closed names.
 * The memory is reset when a different tracker is shown, so switching never plays animations.
 */
function takeNewlyClosedRings(closedNow) {
  const newlyClosed = new Set();
  if (closedRingsOwner === state.trackerKey && closedRingNames) {
    closedNow.forEach((name) => {
      if (!closedRingNames.has(name)) newlyClosed.add(name);
    });
  }
  closedRingNames = closedNow;
  closedRingsOwner = state.trackerKey;
  return newlyClosed;
}

/** SVG ring: green arc for Complete, orange arc for Needs review, empty track for the rest. */
function ringHtml(counts, total, sizeClass, justClosed, centreHtml = '') {
  const { completePercent, reviewPercent, isClosed } = ringArcs(counts, total);
  const label = `${counts[STATUS.COMPLETE]} of ${total} done, ${counts[STATUS.REVIEW]} to revisit`;
  const closedClass = isClosed ? ' completion-ring--closed' : '';
  const animateClass = justClosed ? ' completion-ring--just-closed' : '';
  const arc = (kind, percent, offset) =>
    percent
      ? `<circle class="completion-ring__arc completion-ring__arc--${kind}" cx="20" cy="20"
          r="16" pathLength="100" stroke-dasharray="${percent} 100"
          stroke-dashoffset="${-offset}"></circle>`
      : '';
  return `<span class="completion-ring ${sizeClass}${closedClass}${animateClass}" role="img"
    aria-label="${label}">
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle class="completion-ring__track" cx="20" cy="20" r="16"></circle>
      ${arc('review', reviewPercent, completePercent)}${arc('complete', completePercent, 0)}
      <path class="completion-ring__tick" d="M12.5 20.5l5 5 10-11" pathLength="100"></path>
    </svg>${centreHtml}</span>`;
}

const SHUFFLE_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c2 0 3.2 1
  4.3 2.6l2.4 4.8c1.1 1.6 2.3 2.6 4.3 2.6H21M3 17h3.5c1.6 0 2.7-.7 3.6-1.8M14.6 8.8c.9-1.1
  2-1.8 3.4-1.8H21M18 4l3 3-3 3M18 14l3 3-3 3" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;

/** The ring and its legend, with the round Random guideline button in line on the right. */
function progressHtml(counts, total, justClosed) {
  const percent = Math.round((counts[STATUS.COMPLETE] / total) * 100);
  const centre = `<span class="completion-ring__percent">${percent}%</span>`;
  return `<div class="overall-progress">
    ${ringHtml(counts, total, 'completion-ring--large', justClosed, centre)}
    <div class="progress-legend"><span>${counts[STATUS.COMPLETE]} of ${total} done</span>
    <span>${counts[STATUS.REVIEW]} to revisit</span>
    <span>${counts[STATUS.INCOMPLETE]} not done</span></div>
    <button class="random-button" id="random-guideline-button" type="button"
      aria-label="Random guideline" title="Random guideline">${SHUFFLE_ICON}</button></div>`;
}

/**
 * The header: the top bar (title, streak, Settings), the progress card with the Learn next row,
 * then the filter pills and search (NV-A, NV-H, NV-I). Switch tracker lives on Settings.
 */
function homeHeaderHtml(counts, justClosed) {
  return `<header class="home-header">${topBarHtml()}
    <h1 class="visually-hidden">Guidelines</h1>
    <div class="home-card">${guidelineOfDayHtml() || progressHtml(counts, guidelines.length, justClosed)}${queueRowHtml()}</div>
    ${filtersHtml(counts, guidelines.length)}</header>`;
}

/**
 * Opens a random guideline straight away. The scope is the one open section if exactly one is
 * open, otherwise all guidelines. Filters and search do not limit the choice.
 * The listener is attached here (not in the shared click handler) so this file is self-contained.
 */
function addRandomGuidelineButtonListener() {
  const button = app.querySelector('#random-guideline-button');
  if (!button) return; // the Guideline of the day card is showing instead
  button.addEventListener('click', () => {
    const openSectionNames = [...app.querySelectorAll('details.section-group[open]')].map(
      (details) => details.dataset.section,
    );
    const candidates = suggestionCandidates(sections, openSectionNames);
    const suggestion = pickSuggestion(candidates, state.entries, Math.random());
    if (suggestion) location.hash = `#${suggestion.id}`;
  });
}

/** The status filter pills with their counts, and the search box. */
function filtersHtml(counts, total) {
  const filters = [
    [FILTER.ALL, `All (${total})`],
    [FILTER.INCOMPLETE, `Incomplete (${counts[STATUS.INCOMPLETE]})`],
    [FILTER.REVIEW, `To revisit (${counts[STATUS.REVIEW]})`],
    [FILTER.COMPLETE, `Done (${counts[STATUS.COMPLETE]})`],
  ];
  const chips = filters
    .map(
      ([filter, text]) => `<button class="filter-chip" data-action="set-filter"
        data-filter="${filter}" aria-pressed="${state.filter === filter}">${text}</button>`,
    )
    .join('');
  return `<div class="filter-chips">${chips}</div>
    <input class="text-input" id="search-input" type="search"
      placeholder="Search title or text" aria-label="Search guidelines by title or text" value="${escapeHtml(state.searchText)}"
      autocomplete="off">`;
}

/**
 * While searching, under a row found by its text: the matching line with the search marked
 * (UR-K). Such a row opens the guideline at that line (UR-L, `jump-to-match`). '' otherwise.
 */
function snippetHtml(snippet) {
  if (!snippet) return '';
  const { before, match, after } = snippet;
  return `<span class="search-snippet">${escapeHtml(before)}<mark>${escapeHtml(match)}</mark>${escapeHtml(after)}</span>`;
}

/** One guideline row: status dot, title, number and, on the right, score and date. */
function rowHtml(guideline) {
  const status = getStatus(state.entries, guideline.id);
  let dotClass = '';
  if (status === STATUS.COMPLETE) dotClass = ' status-dot--complete';
  if (status === STATUS.REVIEW) dotClass = ' status-dot--review';
  const entry = state.entries[guideline.id];
  const notesNote = entry && entry.n ? ' · has notes' : '';
  const updatedTag = state.updatedGuidelineIds.has(guideline.id)
    ? ` <span class="updated-tag">${MESSAGES.UPDATED_TAG}</span>`
    : '';
  const snippet = searchSnippet(guideline, state.searchText);
  const jump = snippet ? ' data-action="jump-to-match"' : '';
  return `<a class="guideline-row" href="#${guideline.id}"${jump}><i class="status-dot${dotClass}"></i>
    <div class="guideline-row__text"><b>${escapeHtml(guideline.t)}${updatedTag}</b><small>CPG EAS ${guideline.n}${notesNote}</small>${snippetHtml(snippet)}</div>${rowMetaHtml(guideline.id, status)}</a>`;
}

/**
 * The right of a row: the most recent guideline quiz score (if played) beside the marked date
 * (if marked). Nothing when there is neither.
 */
function rowMetaHtml(guidelineId, status) {
  const recent = lastScore(guidelineId);
  const score = recent
    ? `<span class="row-quiz-score" title="Most recent guideline quiz score"><span class="visually-hidden">Most recent quiz score </span>${recent.last}%</span>`
    : '';
  const date = markedDateHtml(guidelineId, status);
  return score || date ? `<span class="row-meta">${score}${date}</span>` : '';
}

/**
 * The date a guideline was last marked Review or Complete, at the right of its row, in the
 * status colour. Nothing for an Incomplete guideline.
 */
function markedDateHtml(guidelineId, status) {
  const markedAt = markedTime(state.entries, guidelineId);
  if (!markedAt) return '';
  const kind = status === STATUS.COMPLETE ? 'complete' : 'review';
  const date = formatUpdatedDate(markedAt);
  const day = new Date(markedAt);
  const pad = (number) => String(number).padStart(2, '0');
  const isoDay = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
  return `<time class="marked-date marked-date--${kind}" datetime="${isoDay}"
    title="${MESSAGES.MARKED_PREFIX[status]} ${date}"><span class="visually-hidden">${MESSAGES.MARKED_PREFIX[status]} </span>${date}</time>`;
}

/** True when a guideline passes the status filter and the search. */
const passes = (guideline) =>
  guidelineMatches(
    guideline,
    getStatus(state.entries, guideline.id),
    state.filter,
    state.searchText,
  );

/**
 * While searching, the guidelines whose title or number match (isBestMatch), shown first in their
 * own part; [] when there are none, or when nothing else matches (the sections then say it all).
 */
function bestMatches() {
  if (!state.searchText.trim()) return [];
  const matching = guidelines.filter(passes);
  const best = matching.filter((guideline) => isBestMatch(guideline, state.searchText));
  return best.length < matching.length ? best : [];
}

/**
 * The folding sections with the guidelines that match the filter and search, after a "Best
 * matches" part while searching (owner, 12 Dec 2026): one full-width list with dividers (DD-V).
 */
function sectionsHtml(newlyClosed) {
  const isFiltering = state.filter !== FILTER.ALL || state.searchText.trim();
  const best = bestMatches();
  const bestIds = new Set(best.map((guideline) => guideline.id));
  let html = best.length
    ? `<section class="best-matches" aria-labelledby="best-matches-title">
      <h2 class="best-matches__title" id="best-matches-title">Best matches</h2>${best.map(rowHtml).join('')}</section>`
    : '';
  let anyMatch = best.length > 0;
  sections.forEach((section) => {
    const matching = section.items.filter(
      (guideline) => !bestIds.has(guideline.id) && passes(guideline),
    );
    if (!matching.length) return;
    anyMatch = true;
    const sectionCounts = countStatuses(section.items, state.entries);
    const done = sectionCounts[STATUS.COMPLETE];
    html += `<details class="section-group"${isFiltering ? ' open' : ''}
      data-section="${escapeHtml(section.name)}"><summary><span class="section-name">${escapeHtml(section.name)}</span>
      <span class="section-count">${done}/${section.items.length}</span>
      ${ringHtml(sectionCounts, section.items.length, 'completion-ring--small', newlyClosed.has(section.name))}</summary>${matching.map(rowHtml).join('')}
      </details>`;
  });
  if (!anyMatch) return '<p class="empty-message">Nothing matches this filter.</p>';
  return `<div class="section-list">${html}</div>`;
}

/** On the demo tracker: the Make an account button, and a way in for people with an account. */
function demoBannerHtml() {
  if (!isDemoTracker()) return '';
  return `<div class="demo-banner"><p>${MESSAGES.DEMO_BANNER}</p>
    <button class="button" data-action="show-signup">Make an account</button>
    <button class="demo-banner__sign-in" type="button" data-action="switch-tracker">
      I already have an account</button></div>`;
}

/** Draws the list screen: rings, sections and footer, celebrating any ring just closed. */
export function renderList() {
  const counts = countStatuses(guidelines, state.entries);
  const closedNow = new Set();
  if (ringArcs(counts, guidelines.length).isClosed) closedNow.add(OVERALL_RING_NAME);
  sections.forEach((section) => {
    const sectionCounts = countStatuses(section.items, state.entries);
    if (ringArcs(sectionCounts, section.items.length).isClosed) closedNow.add(section.name);
  });
  const newlyClosed = takeNewlyClosedRings(closedNow);
  const warning = state.storageBlocked
    ? `<div class="warning-message">${MESSAGES.STORAGE_BLOCKED}</div>`
    : '';
  app.innerHTML = `${demoBannerHtml()}${homeHeaderHtml(counts, newlyClosed.has(OVERALL_RING_NAME))}
    <div class="page-padding">${warning}${sectionsHtml(newlyClosed)}${footerHtml()}</div>
    ${tabBarHtml(TAB.GUIDELINES)}`;
  app.querySelectorAll('details.section-group').forEach((details) => {
    if (state.openSections[details.dataset.section]) details.open = true;
  });
  addRandomGuidelineButtonListener();
  drawUpdateStatus();
}
