/*
 * The related-guideline panel for the guideline screen, and the Learn next (review
 * queue) screen.
 * Drawn from the state. A guideline with a reviewed list (content/related-reviewed.js, feature
 * 35) shows it, drawn by relatedMarkup.js; the others keep the automatic five (RL-AZ).
 * Depends on state.js, guidelines.js, logic.js, queue.js, related.js, relatedLists.js,
 * queueState.js, relatedMarkup.js, content/related.js and content/related-reviewed.js.
 * Does not import the guideline screen (it imports us).
 */
import { state } from '../state.js';
import { guidelines, guidelineById } from '../guidelines.js';
import { getStatus, escapeHtml } from '../logic.js';
import { queueProgress, queueRoom } from '../queue.js';
import { rankRelated } from '../related.js';
import { getQueue } from '../queueState.js';
import { relatedLinks } from '../../content/related.js';
import { relatedReviewed } from '../../content/related-reviewed.js';
import { reviewedListFor, usedInFor } from '../relatedLists.js';
import { reviewedPanelHtml, RELATED_STATUS_TEXT, RELATED_STATUS_CLASS } from './relatedMarkup.js';
import { takeJustChanged, justChangedClass } from '../motion.js';
import {
  STATUS,
  RELATED_REASON_TEXT,
  MAX_QUEUE_SIZE,
  TAB,
  DEFAULT_HEADER_COLOUR,
} from '../constants.js';
import { tabBarHtml } from './tabBar.js';
import { guidelinePickerHtml } from './guidelinePickerView.js';

const app = document.getElementById('app');

const STATUS_TEXT = RELATED_STATUS_TEXT;
const STATUS_DOT_CLASS = {
  [STATUS.INCOMPLETE]: '',
  [STATUS.REVIEW]: ' status-dot--review',
  [STATUS.COMPLETE]: ' status-dot--complete',
};

/** The coloured dot for a status. */
function statusDotHtml(status) {
  return `<i class="status-dot${STATUS_DOT_CLASS[status]}"></i>`;
}

/** A guideline's reviewed list, or null when it keeps the automatic five (RL-AZ). */
const reviewedList = (guideline) => reviewedListFor(guideline, relatedReviewed, guidelines);

/** The related guidelines to show for one guideline: [{ id, reason }] (unknown ids dropped). */
function relatedItems(guidelineId) {
  const reviewed = reviewedList(guidelineById(guidelineId));
  if (reviewed) {
    return (reviewed.tiles || [])
      .filter((tile) => guidelineById(tile.to))
      .map((tile) => ({ id: tile.to }));
  }
  const ranked = rankRelated(relatedLinks[guidelineId] || [], state.entries);
  return ranked.filter((item) => guidelineById(item.id));
}

/**
 * What a related guideline's icon says to a screen reader, and the icon it shows: a + to add, a
 * ✓ once listed that removes it again (it fills on the drawing just after adding, RG-F), a grey +
 * when the list is full (UR-G).
 */
function addButtonState(guideline, queue) {
  const isQueued = queue.some((item) => item.id === guideline.id);
  const isJustAdded = isQueued && takeJustChanged(`queue-added:${guideline.id}`);
  if (isQueued) return { label: `Remove ${guideline.t} from Learn next`, icon: '✓', isJustAdded };
  if (queueRoom(queue) === 0) return { label: 'Learn next is full', icon: '+', isFull: true };
  return { label: `Add ${guideline.t} to Learn next`, icon: '+' };
}

/**
 * The small + icon of a related guideline (UR-G), disabled when the list is full; once listed a
 * ✓ that takes it off Learn next (RG-F).
 */
function addButtonHtml(guideline, queue) {
  const { label, icon, isJustAdded, isFull } = addButtonState(guideline, queue);
  const isListed = icon === '✓';
  const disabled = isFull ? ' disabled' : '';
  const action = isListed ? 'remove-from-queue' : 'add-to-queue';
  const classes = `queue-add-button${isListed ? ' queue-add-button--listed' : ''}${
    isJustAdded ? ' queue-add-button--just-added' : ''
  }`;
  return `<button class="${classes}" type="button" data-action="${action}"
    data-id="${escapeHtml(guideline.id)}" aria-label="${escapeHtml(label)}"
    title="${escapeHtml(label)}"${disabled}><span aria-hidden="true">${icon}</span></button>`;
}

/**
 * One related guideline as a tile: a round chip with its number in its own colour, the title,
 * the status and the add button. Only the best match (`isWide`, across the row) says why it is
 * related (RG-B, RG-C).
 */
function relatedItemHtml(item, queue, isWide) {
  const guideline = guidelineById(item.id);
  const status = getStatus(state.entries, item.id);
  const reason = isWide
    ? ` · <span class="related-item__reason">${RELATED_REASON_TEXT[item.reason] || ''}</span>`
    : '';
  const classes = `related-item ${RELATED_STATUS_CLASS[status]}${isWide ? ' related-item--wide' : ''}`;
  return `<li class="${classes}" style="--header-colour:${escapeHtml(guideline.hc || DEFAULT_HEADER_COLOUR)}">
    <a class="related-item__link" href="#${escapeHtml(item.id)}">
    <span class="related-chip" aria-label="CPG ${escapeHtml(guideline.n)}">${escapeHtml(guideline.n)}</span>
    <b>${escapeHtml(guideline.t)}</b><small>${STATUS_TEXT[status]}${reason}</small></a>
    ${addButtonHtml(guideline, queue)}</li>`;
}

/**
 * The related guidelines card under a guideline, or nothing when there are none: an "Up next"
 * line, a ring counting the set's Done guidelines and a grid of tiles (RG-A to RG-C). It is meant
 * to look unlike the rest of the page. "Add all" sits by the heading while any of them can still
 * be added (UR-G).
 */
function relatedPanelHtml(guideline, queue) {
  const items = relatedItems(guideline.id);
  const reviewed = reviewedList(guideline);
  if (reviewed) return reviewedCardHtml(guideline, reviewed, items, queue);
  if (!items.length) return '';
  const addAll = addAllHtml(items, queue);
  const done = items.filter((item) => getStatus(state.entries, item.id) === STATUS.COMPLETE).length;
  return `<section class="related-panel" aria-labelledby="related-heading">
    <div class="related-panel__head"><p class="related-panel__eyebrow">Up next · because you read ${escapeHtml(guideline.n)}</p>${addAll}</div>
    <div class="related-panel__title"><h2 id="related-heading">Related guidelines</h2>
      <span class="set-ring" style="--done:${done / items.length}" role="img"
        aria-label="${done} of ${items.length} related guidelines done"><b>${done}/${items.length}</b></span></div>
    <p class="related-panel__hint">Finish all ${items.length} to complete the ${escapeHtml(guideline.n)} set.
      Tap + to add one to Learn next.</p>
    <ul class="related-list">${items.map((item, i) => relatedItemHtml(item, queue, i === 0)).join('')}</ul>
    </section>`;
}

/** "Add all" by the Up next line while any of `items` can still be added (UR-G), or nothing. */
function addAllHtml(items, queue) {
  const canAddMore =
    queueRoom(queue) > 0 && items.some((item) => !queue.some((q) => q.id === item.id));
  return canAddMore
    ? `<button class="queue-add-all-button" type="button" data-action="add-all-to-queue"
      aria-label="Add all related guidelines to Learn next">Add all</button>`
    : '';
}

/** The card for a reviewed list (feature 35), with the study app's + buttons and statuses. */
function reviewedCardHtml(guideline, list, items, queue) {
  const usedIn = usedInFor(guideline.id, relatedReviewed, guidelines);
  return reviewedPanelHtml(guideline, list, usedIn, {
    guidelineById,
    statusOf: (id) => getStatus(state.entries, id),
    addButtonHtml: (related) => addButtonHtml(related, queue),
    addAllHtml: addAllHtml(items, queue),
  });
}

/** One guideline in the review queue, ticked when done; one just added from the picker arrives. */
function queueItemHtml(item) {
  const guideline = guidelineById(item.id);
  const status = getStatus(state.entries, item.id);
  const tick = item.done ? '<span class="queue-item__tick">✓ Done</span>' : '';
  const arrived = takeJustChanged(`queue-added:${item.id}`) ? ' queue-item--just-added' : '';
  return `<li class="queue-item${arrived}"><a class="queue-item__link" href="#${escapeHtml(item.id)}">
    ${statusDotHtml(status)}<span><b>${escapeHtml(guideline.t)}</b>
    <small>CPG EAS ${guideline.n} · ${STATUS_TEXT[status]}</small></span></a>${tick}
    <button class="queue-remove-button" type="button" data-action="remove-from-queue"
      data-id="${escapeHtml(item.id)}"
      aria-label="${escapeHtml(`Remove ${guideline.t} from Learn next`)}">Remove</button></li>`;
}

/** The queue with its progress, for example "2 of 10 done". Empty text when nothing is queued. */
function queuePanelHtml(queue) {
  const items = queue.filter((item) => guidelineById(item.id));
  if (!items.length) return '';
  const { done, total } = queueProgress(items);
  return `<section class="queue-panel" aria-label="Guidelines in Learn next">
    <p class="queue-panel__progress">${done} of ${total} done</p>
    <ul class="queue-list">${items.map(queueItemHtml).join('')}</ul></section>`;
}

/**
 * The panel for the guideline screen: related guidelines only. The Learn next list is
 * kept off the guideline page (owner's choice, 14 Nov 2026) and shows on its own screen.
 */
export function reviewPanelsHtml(guideline) {
  return relatedPanelHtml(guideline, getQueue());
}

/** The Learn next row at the foot of the progress card: how many of its places are used (NV-I). */
export function queueRowHtml() {
  const count = getQueue().filter((item) => guidelineById(item.id)).length;
  return `<a class="queue-row" href="#queue"><span>Learn next</span>
    <span class="queue-row__count${justChangedClass('queue-count', 'queue-row__count--just-added')}">${count} of ${MAX_QUEUE_SIZE} <span aria-hidden="true">›</span></span></a>`;
}

// Whether the Learn next screen shows its guideline picker (UR-H); a new visit starts closed.
let pickerOpen = false;

/** Opens or closes the Learn next screen's guideline picker and redraws the screen. */
export function showQueuePicker(isOpen) {
  pickerOpen = isOpen;
  renderQueueScreen(true);
}

/** The guideline picker for adding to Learn next: every guideline not already in it (UR-H). */
function queuePickerHtml(queue) {
  const listed = new Set(queue.map((item) => item.id));
  const choices = guidelines
    .filter((guideline) => !listed.has(guideline.id))
    .map((guideline) => ({
      id: guideline.id,
      number: guideline.n,
      title: guideline.t,
      section: guideline.sec,
    }));
  return `<div class="queue-picker"><div class="queue-picker__head">
      <h2>Add a guideline</h2><button class="queue-picker__close" type="button"
      data-action="queue-picker-close">Cancel</button></div>
    ${guidelinePickerHtml({
      name: 'queue-add',
      guidelines: choices,
      action: 'queue-pick',
      label: 'Search guidelines to add to Learn next',
    })}</div>`;
}

/** "Add a guideline" (UR-H), while Learn next has room: opens the picker. */
function addGuidelineButtonHtml(queue) {
  if (queueRoom(queue) === 0) return '<p class="queue-full">Learn next is full.</p>';
  return `<button class="quiz-start-button queue-add-guideline" type="button"
    data-action="queue-picker-open">Add a guideline</button>`;
}

/**
 * Draws the Learn next screen: its title, the list (or what it is for), "Add a guideline" or its
 * picker, and the tab bar (UR-H). `keepPicker` keeps the picker open across a redraw.
 */
export function renderQueueScreen(keepPicker = false) {
  if (!keepPicker) pickerOpen = false;
  const queue = getQueue();
  if (queueRoom(queue) === 0) pickerOpen = false;
  const panel =
    queuePanelHtml(queue) ||
    `<p class="empty-message queue-empty">Nothing in Learn next yet. Add up to ${MAX_QUEUE_SIZE}
    guidelines to study next: here, with + under Related guidelines on any guideline page, or
    from a verbal scenario's Finish or a Skills entry's Guidelines to learn.</p>`;
  const action = pickerOpen ? queuePickerHtml(queue) : addGuidelineButtonHtml(queue);
  app.innerHTML = `<a class="back-link" href="#">‹ All guidelines</a>
    <div class="page-padding queue-screen"><h1 class="quiz-title">Learn next</h1>
    <span class="sync-status"></span>${panel}${action}</div>${tabBarHtml(TAB.GUIDELINES)}`;
  if (!keepPicker) window.scrollTo(0, 0);
}

/** Redraws whichever of the guideline screen's panels or the queue screen is showing. */
export function refreshQueueViews() {
  if (app.querySelector('.queue-screen')) {
    renderQueueScreen(true);
    return;
  }
  const container = app.querySelector('#review-panels');
  if (container && state.currentGuideline) {
    container.innerHTML = reviewPanelsHtml(state.currentGuideline);
  }
}

/** Ids of the related guidelines shown for the open guideline, for "Add all". */
export function shownRelatedIds() {
  return state.currentGuideline ? relatedItems(state.currentGuideline.id).map((i) => i.id) : [];
}
