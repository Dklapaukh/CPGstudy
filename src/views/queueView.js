/*
 * The related-guideline panel for the guideline screen, and the Learn next (review
 * queue) screen.
 * Drawn from the state. Depends on state.js, guidelines.js, logic.js, queue.js, related.js,
 * queueState.js and content/related.js. Does not import the guideline screen (it imports us).
 */
import { state } from '../state.js';
import { guidelineById } from '../guidelines.js';
import { getStatus, escapeHtml } from '../logic.js';
import { queueProgress, queueRoom } from '../queue.js';
import { rankRelated } from '../related.js';
import { getQueue } from '../queueState.js';
import { relatedLinks } from '../../content/related.js';
import { takeJustChanged, justChangedClass } from '../motion.js';
import { STATUS, RELATED_REASON_TEXT, MAX_QUEUE_SIZE } from '../constants.js';

const app = document.getElementById('app');

const STATUS_TEXT = {
  [STATUS.INCOMPLETE]: 'Incomplete',
  [STATUS.REVIEW]: 'To revisit',
  [STATUS.COMPLETE]: 'Done',
};
const STATUS_DOT_CLASS = {
  [STATUS.INCOMPLETE]: '',
  [STATUS.REVIEW]: ' status-dot--review',
  [STATUS.COMPLETE]: ' status-dot--complete',
};

/** The coloured dot for a status. */
function statusDotHtml(status) {
  return `<i class="status-dot${STATUS_DOT_CLASS[status]}"></i>`;
}

/** The related guidelines to show for one guideline: [{ id, reason }] (unknown ids dropped). */
function relatedItems(guidelineId) {
  const ranked = rankRelated(relatedLinks[guidelineId] || [], state.entries);
  return ranked.filter((item) => guidelineById(item.id));
}

/**
 * What a related guideline's add icon says to a screen reader, and the icon it shows: a + to add,
 * a ✓ once listed (it bumps on the drawing just after adding), a grey + when the list is full (UR-G).
 */
function addButtonState(guideline, queue) {
  const isQueued = queue.some((item) => item.id === guideline.id);
  const isJustAdded = isQueued && takeJustChanged(`queue-added:${guideline.id}`);
  if (isQueued) return { label: `${guideline.t} is in Learn next`, icon: '✓', isJustAdded };
  if (queueRoom(queue) === 0) return { label: 'Learn next is full', icon: '+', isFull: true };
  return { label: `Add ${guideline.t} to Learn next`, icon: '+' };
}

/** The small + icon of a related guideline, disabled when listed or the list is full (UR-G). */
function addButtonHtml(guideline, queue) {
  const { label, icon, isJustAdded, isFull } = addButtonState(guideline, queue);
  const isListed = icon === '✓';
  const disabled = isListed || isFull ? ' disabled' : '';
  const classes = `queue-add-button${isListed ? ' queue-add-button--listed' : ''}${
    isJustAdded ? ' queue-add-button--just-added' : ''
  }`;
  return `<button class="${classes}" type="button" data-action="add-to-queue"
    data-id="${escapeHtml(guideline.id)}" aria-label="${escapeHtml(label)}"
    title="${escapeHtml(label)}"${disabled}><span aria-hidden="true">${icon}</span></button>`;
}

/** One related guideline: link, status, why it is related, and its add button. */
function relatedItemHtml(item, queue) {
  const guideline = guidelineById(item.id);
  const status = getStatus(state.entries, item.id);
  const reason = RELATED_REASON_TEXT[item.reason] || '';
  return `<li class="related-item"><a class="related-item__link" href="#${escapeHtml(item.id)}">
    ${statusDotHtml(status)}<span><b>${escapeHtml(guideline.t)}</b>
    <small>CPG EAS ${guideline.n} · ${STATUS_TEXT[status]} · ${reason}</small></span></a>
    ${addButtonHtml(guideline, queue)}</li>`;
}

/**
 * The related guidelines panel under a guideline, or nothing when there are none. "Add all" sits
 * by the heading while any of them can still be added (UR-G).
 */
function relatedPanelHtml(guideline, queue) {
  const items = relatedItems(guideline.id);
  if (!items.length) return '';
  const canAddMore =
    queueRoom(queue) > 0 && items.some((item) => !queue.some((q) => q.id === item.id));
  const addAll = canAddMore
    ? `<button class="queue-add-all-button" type="button" data-action="add-all-to-queue"
      aria-label="Add all related guidelines to Learn next">Add all</button>`
    : '';
  return `<section class="related-panel" aria-labelledby="related-heading">
    <div class="related-panel__head"><h2 id="related-heading">Related guidelines</h2>${addAll}</div>
    <p class="related-panel__hint">Studying related guidelines together helps you remember them.
      Tap + to add one to Learn next.</p>
    <ul class="related-list">${items.map((item) => relatedItemHtml(item, queue)).join('')}</ul>
    </section>`;
}

/** One guideline in the review queue, ticked when done. */
function queueItemHtml(item) {
  const guideline = guidelineById(item.id);
  const status = getStatus(state.entries, item.id);
  const tick = item.done ? '<span class="queue-item__tick">✓ Done</span>' : '';
  return `<li class="queue-item"><a class="queue-item__link" href="#${escapeHtml(item.id)}">
    ${statusDotHtml(status)}<span><b>${escapeHtml(guideline.t)}</b>
    <small>CPG EAS ${guideline.n} · ${STATUS_TEXT[status]}</small></span></a>${tick}
    <button class="queue-remove-button" type="button" data-action="remove-from-queue"
      data-id="${escapeHtml(item.id)}"
      aria-label="${escapeHtml(`Remove ${guideline.t} from Learn next`)}">Remove</button></li>`;
}

/** The queue with its progress, for example "2 of 5 done". Empty text when nothing is queued. */
function queuePanelHtml(queue) {
  const items = queue.filter((item) => guidelineById(item.id));
  if (!items.length) return '';
  const { done, total } = queueProgress(items);
  return `<section class="queue-panel" aria-labelledby="queue-heading">
    <h2 id="queue-heading">Learn next</h2>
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

/** The Learn next row at the foot of the progress card: how many of the 5 places are used (NV-I). */
export function queueRowHtml() {
  const count = getQueue().filter((item) => guidelineById(item.id)).length;
  return `<a class="queue-row" href="#queue"><span>Learn next</span>
    <span class="queue-row__count${justChangedClass('queue-count', 'queue-row__count--just-added')}">${count} of ${MAX_QUEUE_SIZE} <span aria-hidden="true">›</span></span></a>`;
}

/** Draws the Learn next screen. */
export function renderQueueScreen() {
  const panel = queuePanelHtml(getQueue());
  const body =
    panel ||
    `<p class="empty-message">Nothing in Learn next yet. Add guidelines from Related guidelines
    on any guideline page.</p>`;
  app.innerHTML = `<a class="back-link" href="#">‹ All guidelines</a>
    <div class="page-padding queue-screen"><span class="sync-status"></span>${body}</div>`;
  window.scrollTo(0, 0);
}

/** Redraws whichever of the guideline screen's panels or the queue screen is showing. */
export function refreshQueueViews() {
  if (app.querySelector('.queue-screen')) {
    renderQueueScreen();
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
