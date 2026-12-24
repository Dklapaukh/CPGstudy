/*
 * Reading and saving the review queue in the state. The queue is stored as one extra entry
 * (QUEUE_ENTRY_ID) so it is saved, uploaded and merged by the same code as the guidelines,
 * works offline, and belongs to the signed-in account.
 * Depends on state.js, entryStore.js, guidelines.js and queue.js.
 */
import { state } from './state.js';
import { saveEntry } from './entryStore.js';
import { parseQueue, serialiseQueue, markQueueItemDone } from './queue.js';
import { guidelineById } from './guidelines.js';
import { QUEUE_ENTRY_ID } from './constants.js';

/** The current queue, without guidelines an update has removed: nobody could see or remove them. */
export function getQueue() {
  const entry = state.entries[QUEUE_ENTRY_ID];
  return entry ? parseQueue(entry.n).filter(({ id }) => guidelineById(id)) : [];
}

/** Saves a new queue on the phone and queues it for upload. */
export function saveQueue(queue) {
  saveEntry(QUEUE_ENTRY_ID, serialiseQueue(queue));
}

/** Ticks off a guideline that was just marked Complete or Review, if it is in the queue. */
export function tickOffQueuedGuideline(guidelineId) {
  const queue = getQueue();
  const updated = markQueueItemDone(queue, guidelineId);
  if (updated !== queue) saveQueue(updated);
}
