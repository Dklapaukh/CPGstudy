/*
 * The single guideline screen: the guideline text with folding headings and comment highlights,
 * then the status buttons and notes, then the review queue and related guidelines.
 * Drawn from the state. Depends on state.js, guidelines.js, logic.js, comments.js, templates.js.
 */
import { scenarioById, scenariosForGuideline } from './scenarioView.js';
import { state } from '../state.js';
import { saveEntry } from '../entryStore.js';
import { isPhoneFull } from '../phoneStorage.js';
import { withoutNhi } from '../nhiCheck.js';
import { guidelines } from '../guidelines.js';
import { getStatus, escapeHtml, formatUpdatedDate, markedTime } from '../logic.js';
import { notesHaveComment } from '../comments.js';
import { updateSyncStatus } from '../sync.js';
import { bodyHtml, aiNoticeHtml, quizIconHtml } from './templates.js';
import { reviewPanelsHtml, refreshQueueViews } from './queueView.js';
import { quizzedGuidelines } from '../guidelineQuizState.js';
import { getQuizSettings, quizMedicines, practiceLevels } from '../quizState.js';
import { medicineTestOptions } from '../medicineTestState.js';
import { testOptionButtonsHtml } from './medicineTestView.js';
import { documentInfo } from '../../content/guidelines.js';
import {
  STATUS,
  MESSAGES,
  UNDO_SHOW_MS,
  DEFAULT_HEADER_COLOUR,
  SCENARIO_HASH_PREFIX,
  MAX_ENTRY_NOTE_LENGTH,
  TAB,
  ACTIVITY_FAMILY,
  ALL_PRACTICE_LEVELS,
  SCENARIO_LINKS_SHOWN,
} from '../constants.js';
import { tabBarHtml } from './tabBar.js';
import { scenarioHref, foldHtml } from './scenarioMarkup.js';

const app = document.getElementById('app');
const byId = (id) => document.getElementById(id);

// No Incomplete button: a guideline leaves Incomplete by being marked, and tapping the selected
// button again clears it back to not marked (UR-D). Every change offers Undo for a few seconds.
const STATUS_BUTTONS = [
  [STATUS.REVIEW, 'review', 'To revisit'],
  [STATUS.COMPLETE, 'complete', 'Done'],
];

// The tick drawn on the Complete button when it is pressed (plan 14 item 10). pathLength lets
// the CSS draw it with stroke-dashoffset whatever the path's real length.
const COMPLETE_TICK_SVG = `<svg class="status-button__tick" viewBox="0 0 24 24" aria-hidden="true"
  focusable="false"><path pathLength="100" d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

/** True when the guideline quiz has a play for this guideline (treatment guidelines only). */
const hasGuidelineQuiz = (guidelineId) =>
  quizzedGuidelines().some((quizzed) => quizzed.id === guidelineId);

/** The To revisit and Done pills, after the guideline text only (UR-U: none under the title). */
function statusButtonsHtml(currentStatus) {
  const buttons = STATUS_BUTTONS.map(
    ([code, name, text]) => `<button class="status-button status-button--${name}"
      type="button" data-action="set-status" data-status="${code}"
      aria-pressed="${currentStatus === code}"
      >${code === STATUS.COMPLETE ? COMPLETE_TICK_SVG : ''}${text}</button>`,
  ).join('');
  return `<div class="status-buttons status-buttons--bottom" role="group"
    aria-label="Status">${buttons}</div>`;
}

/**
 * The bar that offers Undo after a status change (UR-D): part of the guideline page, so leaving
 * the page removes it. `text` says what changed; hidden until showUndoBar.
 */
const undoBarHtml = () => `<div class="undo-bar" id="undo-bar" role="status" hidden>
  <span id="undo-bar-text"></span>
  <button class="undo-bar__button" type="button" data-action="undo-status">Undo</button></div>`;

let undoTimer = 0;

/** Shows the Undo bar with `text` for UNDO_SHOW_MS; a newer change replaces the older one. */
export function showUndoBar(text) {
  const bar = byId('undo-bar');
  if (!bar) return;
  byId('undo-bar-text').textContent = text;
  bar.hidden = false;
  clearTimeout(undoTimer);
  undoTimer = setTimeout(hideUndoBar, UNDO_SHOW_MS);
}

/** Hides the Undo bar (its time ran out, or Undo was used). */
export function hideUndoBar() {
  clearTimeout(undoTimer);
  const bar = byId('undo-bar');
  if (bar) bar.hidden = true;
}

/**
 * The "Quiz this guideline" card below the notes, or nothing when the guideline has no guideline
 * quiz (NV-G). Like the Guideline quiz row on Activities (NV-K, NV-P), in the guidelines' colour
 * (NV-Q). Only at the bottom, so the guideline is read before it is quizzed (UR-V).
 */
function quizLinkHtml(guidelineId) {
  if (!hasGuidelineQuiz(guidelineId)) return '';
  return `<button class="quiz-link quiz-link--bottom family--${ACTIVITY_FAMILY.GUIDELINES}" type="button"
    data-action="quiz-this-guideline">${quizIconHtml('book')}<span class="activity-row__text"><b>Quiz this guideline</b>
    <small>Steps, numbers and decisions</small></span>
    <span class="quiz-link__arrow" aria-hidden="true">›</span></button>`;
}

/** One verbal scenario as a card in the scenarios' colour, opening it (AC-F). */
const scenarioLinkHtml = (scenario) =>
  `<a class="quiz-link quiz-link--bottom family--${ACTIVITY_FAMILY.SCENARIOS}"
    href="${scenarioHref(scenario)}">${quizIconHtml('pulse')}<span class="activity-row__text"><b>${escapeHtml(
      scenario.title,
    )}</b><small>Verbal scenario</small></span>
    <span class="quiz-link__arrow" aria-hidden="true">›</span></a>`;

/**
 * The verbal scenarios that use this guideline (AC-F), below "Quiz this guideline": the first
 * SCENARIO_LINKS_SHOWN as cards, any others folded under "n more". Nothing when none uses it.
 */
function scenarioLinksHtml(guidelineId) {
  const found = scenariosForGuideline(guidelineId);
  if (!found.length) return '';
  const shown = found.slice(0, SCENARIO_LINKS_SHOWN).map(scenarioLinkHtml).join('');
  const rest = found.slice(SCENARIO_LINKS_SHOWN);
  const more = rest.length
    ? foldHtml(`${rest.length} more`, rest.map(scenarioLinkHtml).join(''), false)
    : '';
  return `<h2 class="scenario-links__title">Verbal scenarios with this guideline</h2>${shown}${more}`;
}

/**
 * When the chosen practice level misses some of a medicine's cards, what the "Test this
 * medicine" card opens instead of the test (MT-I, MT-J): how many the level has, then one
 * button per level's test with its card count, the learner's own (if any) the main one.
 */
function testOfferHtml(guideline, offer) {
  const level = escapeHtml(getQuizSettings().practiceLevel);
  const name = escapeHtml(guideline.t);
  const line =
    offer.own === 0
      ? `The ATP you’re studying to (${level}) has no ${name} cards.`
      : `The ATP you’re studying to (${level}) has ${offer.own} of the ${offer.all} ${name} cards.`;
  const own = offer.options.find((option) => option.isOwn) || offer.options[0];
  return `<div class="test-offer family--${ACTIVITY_FAMILY.MEDICINES}" id="test-offer" hidden>
    <p>${line} Choose a level to test:</p>
    ${testOptionButtonsHtml(offer.options, 'test-this-medicine-level', own.level)}</div>`;
}

/**
 * What "Test this medicine" opens when no practice level was ever chosen (PL-B): the question,
 * then one button per level and All levels. The answer is saved, then the test starts (or the
 * choice of each level's test, when that level misses cards).
 */
function levelAskHtml() {
  const levels = practiceLevels()
    .map((level) => ({ level, label: level }))
    .concat({ level: ALL_PRACTICE_LEVELS, label: 'All levels' });
  const buttons = levels
    .map(
      ({ level, label }) => `<button class="quiz-end-button test-option" type="button"
        data-action="test-this-medicine-set-level" data-level="${escapeHtml(level)}">${escapeHtml(label)}</button>`,
    )
    .join('');
  return `<div class="test-offer family--${ACTIVITY_FAMILY.MEDICINES}" id="test-offer" hidden>
    <p>What ATP are you studying to? It is kept for the Medicines quiz, the tests and the Skills
    log, and you can change it in Settings.</p>${buttons}</div>`;
}

/**
 * The "Test this medicine" card below the notes of a medicine guideline (MT-H), like the bottom
 * "Quiz this guideline" card but in the medicines' colour with the Medicine test's icon. It first
 * asks for the practice level if none was ever chosen (PL-B); when the level misses some of its
 * cards it opens a choice of level first (MT-I, MT-J).
 */
function testLinkHtml(guideline) {
  if (!quizMedicines(true).some((medicine) => medicine.id === guideline.id)) return '';
  const ask = !getQuizSettings().practiceLevelChosen;
  const offer = ask ? null : medicineTestOptions(guideline.id);
  const panel = ask ? levelAskHtml() : offer ? testOfferHtml(guideline, offer) : '';
  const opens = panel ? ' aria-expanded="false" aria-controls="test-offer"' : '';
  return `<button class="quiz-link quiz-link--bottom family--${ACTIVITY_FAMILY.MEDICINES}"
    type="button" data-action="test-this-medicine"${opens}>${quizIconHtml('clipboard')}
    <span class="activity-row__text"><b>Test this medicine</b></span>
    <span class="quiz-link__arrow" aria-hidden="true">›</span></button>${panel}`;
}

/** Draws the open guideline's "Test this medicine" card again, after the level was chosen (PL-B). */
export function redrawTestLink() {
  const button = app.querySelector('[data-action="test-this-medicine"]');
  if (!button) return;
  app.querySelector('#test-offer')?.remove();
  button.outerHTML = testLinkHtml(state.currentGuideline);
}

/** The line under the status buttons: when the guideline was last marked, or nothing. */
function markedLineText(guidelineId) {
  const markedAt = markedTime(state.entries, guidelineId);
  // No instructions under the buttons (owner, 13 Dec 2026): only when it was marked, if it was.
  if (!markedAt) return '';
  const prefix = MESSAGES.MARKED_PREFIX[getStatus(state.entries, guidelineId)];
  return `${prefix} ${formatUpdatedDate(markedAt)}`;
}

/** The link to the previous or next guideline, or an empty spacer at either end. */
function neighbourLinkHtml(guideline, isNext) {
  if (!guideline) return '<span class="neighbour-nav__spacer"></span>';
  const cssClass = isNext ? ' class="neighbour-nav__next"' : '';
  const caption = isNext ? 'Next ›' : '‹ Previous';
  return `<a${cssClass} href="#${guideline.id}"><small>${caption}</small>
    ${escapeHtml(guideline.t)}</a>`;
}

/** Back to the scenario this guideline was opened from, or to the list. */
function backLinkHtml(guidelineId) {
  const scenario = state.scenarioReturn && scenarioById(state.scenarioReturn);
  if (scenario && scenario.guidelines.includes(guidelineId)) {
    return `<a class="back-link" href="#${SCENARIO_HASH_PREFIX}${escapeHtml(scenario.id)}">‹ Back to verbal scenario: ${escapeHtml(scenario.title)}</a>`;
  }
  return '<a class="back-link" href="#">‹ All guidelines</a>';
}

/**
 * The progress section after the guideline text: the status buttons, when it was marked, the
 * notes and the links to its quizzes. With no note yet the box stays closed behind "Add a note",
 * and the "Updated" and "Saved" line shows only under a note (UR-E, UR-F).
 */
function progressSectionHtml(guideline, status) {
  const entry = state.entries[guideline.id] || {};
  const notes = entry.n || '';
  const updated = entry.t ? `Updated ${formatUpdatedDate(entry.t)}` : '';
  return `<section class="guideline-progress" aria-label="Your progress on this guideline">
      ${statusButtonsHtml(status)}
      <p class="marked-line" id="marked-line">${markedLineText(guideline.id)}</p>
      <button class="note-prompt" id="note-prompt" type="button" data-action="focus-notes"
        ${notes ? 'hidden' : ''}>Add a note</button>
      <div class="notes-area" id="notes-area"${notes ? '' : ' hidden'}>
        <textarea id="notes-input" maxlength="${MAX_ENTRY_NOTE_LENGTH}"
          aria-label="Notes for this guideline"
          placeholder="Notes for this guideline (what you covered, what to revisit)"
          >${escapeHtml(notes)}</textarea>
        <div class="save-hint"${notes ? '' : ' hidden'}><span id="updated-date">${updated}</span><span class="sync-status" hidden></span></div></div>
      ${quizLinkHtml(guideline.id)}${testLinkHtml(guideline)}${scenarioLinksHtml(guideline.id)}</section>`;
}

/** Draws the guideline at `index` in the guideline list. */
export function renderGuidelineDetail(index) {
  const guideline = guidelines[index];
  const status = getStatus(state.entries, guideline.id);
  hideUndoBar(); // an Undo belongs to the guideline it was offered on
  app.innerHTML = `${backLinkHtml(guideline.id)}
    <div class="guideline-header"
      style="--header-colour:${guideline.hc || DEFAULT_HEADER_COLOUR}">
      <h1>${escapeHtml(guideline.t)}</h1>
      <div class="guideline-meta">CPG EAS ${guideline.n} St John New Zealand<br>
        Uncontrolled document exported ${documentInfo.exportedOn}<br>
        ${documentInfo.sourceLine}</div></div>
    <div class="page-padding"><div class="guideline-body">${bodyHtml(guideline.b)}</div>
      ${progressSectionHtml(guideline, status)}
      <div id="review-panels">${reviewPanelsHtml(guideline)}</div>${aiNoticeHtml()}</div>
    <div class="neighbour-nav">${neighbourLinkHtml(guidelines[index - 1], false)}
      ${neighbourLinkHtml(guidelines[index + 1], true)}</div>${undoBarHtml()}${tabBarHtml(TAB.GUIDELINES)}`;
  window.scrollTo(0, 0);
  openGuideline(guideline);
  updateSyncStatus();
  updateCommentHighlights();
}

// How long the line a search found stays highlighted before it fades (UR-L).
const SEARCH_HIT_MS = 2000;
// The line a search found is scrolled to a third of the way down the screen, under the header.
const SEARCH_HIT_PLACE = 3;

/** Text as searched: spaces collapsed, lower case, subscript digits as plain ones ("spo2"). */
const searchForm = (text) =>
  text
    .replace(/[₀-₉]/g, (digit) => digit.normalize('NFKC'))
    .replace(/\s+/g, ' ')
    .toLowerCase();

/**
 * Opened from a search result found by its text (UR-L): scrolls the open guideline to the first
 * point holding `searchText`, opening its fold, and highlights it for SEARCH_HIT_MS. Nothing when no point holds it.
 */
export function showSearchMatch(searchText) {
  const wanted = searchForm(searchText).trim();
  const holds = (element) => searchForm(element.textContent).includes(wanted);
  const found = [...app.querySelectorAll('.guideline-body *')].find(
    (element) => holds(element) && ![...element.children].some(holds),
  );
  if (!wanted || !found) return;
  const point = found.closest('.bullet-row, .key-row, p, td, th, h2, h3') || found;
  const section = point.closest('.heading-section');
  if (section && section.hidden) toggleHeading(section.previousElementSibling); // its fold opens
  point.classList.add('search-hit-line', 'search-hit'); // the first class makes it fade
  const top = point.getBoundingClientRect().top + window.scrollY;
  window.scrollTo(0, Math.max(0, top - window.innerHeight / SEARCH_HIT_PLACE));
  setTimeout(() => point.classList.remove('search-hit'), SEARCH_HIT_MS);
}

/**
 * Records a status or notes change for the open guideline: updates the state, queues the change
 * for upload and saves it on the phone. An NHI number typed in the notes is cut out of what is saved
 * (NH-C); the box still shows it, and the line under it says so.
 */
export function recordEdit(status, notes) {
  const id = state.currentGuideline.id;
  const savedNotes = withoutNhi(notes);
  const timestamp = saveEntry(id, savedNotes, status).t;
  byId('updated-date').textContent = isPhoneFull()
    ? MESSAGES.SAVE_FAILED
    : savedNotes === notes
      ? `Updated ${formatUpdatedDate(timestamp)}`
      : MESSAGES.NOTE_WITHOUT_NHI;
  // "Saved" shows only once something on this guideline was changed, not on every visit, and
  // the line only under a note (UR-F).
  app.querySelector('.save-hint .sync-status').hidden = false;
  app.querySelector('.save-hint').hidden = !notes;
  updateSyncStatus();
}

/** Shows which status button is selected and when the guideline was last marked. */
export function showSelectedStatus(status) {
  app.querySelectorAll('[data-action="set-status"]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.status === status);
  });
  const markedLine = byId('marked-line');
  if (markedLine && state.currentGuideline) {
    markedLine.textContent = markedLineText(state.currentGuideline.id);
  }
}

/**
 * Opens the notes box (hiding "Add a note"), or, with `isOpen` false and no note, closes it back
 * behind the link (UR-E).
 */
export function showNotesArea(isOpen) {
  const area = byId('notes-area');
  const prompt = byId('note-prompt');
  if (!area || !prompt) return;
  const open = isOpen || Boolean(byId('notes-input').value);
  area.hidden = !open;
  prompt.hidden = open;
}

// While a word is being composed (predictive text), the box must not be changed.
let isComposing = false;
document.addEventListener('compositionstart', () => (isComposing = true));
document.addEventListener('compositionend', () => (isComposing = false));

/** Re-reads the open guideline from the state after new data arrived from the server. */
export function refreshDetailFromState() {
  const entry = state.entries[state.currentGuideline.id] || {};
  showSelectedStatus(entry.s || STATUS.INCOMPLETE);
  const notes = byId('notes-input');
  const isWriting = document.activeElement === notes;
  if (notes && !(isWriting && isComposing) && withoutNhi(notes.value) !== (entry.n || '')) {
    // Every letter is saved as it is typed, so what the state has includes them. The box is brought
    // up to date even with the cursor in it, or the next letter would undo the other phone's (T11).
    const { selectionStart, selectionEnd } = notes;
    notes.value = entry.n || '';
    if (isWriting) notes.setSelectionRange(selectionStart, selectionEnd);
  }
  if (notes && !isWriting) {
    showNotesArea(false);
    app.querySelector('.save-hint').hidden = !notes.value;
  }
  updateCommentHighlights();
  refreshQueueViews();
}

/** Makes `guideline` the open one; a different guideline starts with no 💬 shown (item 23). */
function openGuideline(guideline) {
  if (state.currentGuideline !== guideline) state.shownCommentPoint = -1;
  state.currentGuideline = guideline;
}

// Guideline points that can take a comment; a tap shows their 💬 (item 23).
export const COMMENT_POINT_SELECTOR = '.bullet-row, .key-row';

/**
 * A tap on a guideline point (item 23, CM-A): shows that point's 💬 button, or hides it when it
 * was already shown; only one point shows it at a time. Takes the tapped row; false when the
 * row is not a point that takes comments (a quiz answer).
 */
export function toggleCommentPoint(row) {
  if (!row.querySelector('.comment-button')) return false;
  const index = [...app.querySelectorAll(COMMENT_POINT_SELECTOR)].indexOf(row);
  state.shownCommentPoint = index === state.shownCommentPoint ? -1 : index;
  updateCommentHighlights();
  return true;
}

/** The text of every point of the open guideline that can take a comment, in page order. */
export function commentPointTexts() {
  return [...app.querySelectorAll(COMMENT_POINT_SELECTOR)].map((row) => {
    const span = row.querySelector('span');
    return span ? span.textContent : '';
  });
}

/**
 * Highlights the points that have a comment in the notes, and marks a heading when any point
 * under it has one. Called after every draw and every notes change (no timer needed).
 */
export function updateCommentHighlights() {
  const notes = byId('notes-input');
  const notesText = notes ? notes.value : '';
  const pointTexts = commentPointTexts();
  app.querySelectorAll(COMMENT_POINT_SELECTOR).forEach((row, index) => {
    row.classList.toggle('has-comment', notesHaveComment(notesText, pointTexts[index], pointTexts));
    row.classList.toggle('comment-point--shown', index === state.shownCommentPoint);
  });
  app.querySelectorAll('.heading-section').forEach((section) => {
    const heading = section.previousElementSibling;
    if (heading) {
      heading.classList.toggle(
        'heading-bar--has-comment',
        Boolean(section.querySelector('.has-comment')),
      );
    }
  });
}

/**
 * Where the student is on the open guideline: its id, the scroll position and which headings
 * are unfolded. Saved before "Quiz this guideline" opens the quiz, so the quiz can come back here.
 */
export function currentGuidelinePlace() {
  return {
    guidelineId: state.currentGuideline.id,
    scrollY: window.scrollY,
    openHeadings: [...app.querySelectorAll('.heading-section')].map((section) => !section.hidden),
  };
}

/** Puts the open guideline back to a place saved by currentGuidelinePlace. */
export function restoreGuidelinePlace(place) {
  app.querySelectorAll('.heading-section').forEach((section, index) => {
    if (index >= place.openHeadings.length) return;
    section.hidden = !place.openHeadings[index];
    const heading = section.previousElementSibling;
    if (heading) heading.setAttribute('aria-expanded', place.openHeadings[index]);
  });
  window.scrollTo(0, place.scrollY);
}

/** Folds or unfolds the content under a heading. */
export function toggleHeading(heading) {
  const section = heading.nextElementSibling;
  const willOpen = section.hidden;
  section.hidden = !willOpen;
  heading.setAttribute('aria-expanded', willOpen);
}
