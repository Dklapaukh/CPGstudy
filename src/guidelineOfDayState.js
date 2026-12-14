/*
 * Guideline of the day (feature 33, docs/guideline-of-the-day.md): the open tracker's card and
 * its saved days. Saved as one extra entry (GUIDELINE_OF_DAY_ENTRY_ID, note = JSON
 * { days: { day number: { id, other, done, score } } }), uploaded and merged like the streak
 * entry, so two phones on one tracker agree. It is done once the guideline is marked Review or
 * Complete or its whole guideline quiz is finished (GD-34); only the quiz counts for the streak,
 * through the quiz's own call. Until then it takes the place of Today's study (GD-35).
 * Depends on state.js, sync.js, logic.js, guidelines.js, guidelineOfDay.js,
 * guidelineQuizState.js, content/guideline-of-day.js and constants.js.
 */
import { state, saveSession } from './state.js';
import { scheduleSync } from './sync.js';
import { nextTimestamp, markedTime } from './logic.js';
import { guidelineById } from './guidelines.js';
import {
  guidelineOfDayNumber,
  guidelineOfDayCard,
  guidelineForDay,
  anotherGuideline,
  parseGuidelineOfDay,
  withDayRecord,
  doneOnDay,
  GUIDELINE_OF_DAY_STATE,
} from './guidelineOfDay.js';
import { lastScore } from './guidelineQuizState.js';
import { guidelineOfDayIds } from '../content/guideline-of-day.js';
import { STATUS, GUIDELINE_OF_DAY_ENTRY_ID } from './constants.js';

// Only known guidelines are picked, so a stale id in the list never shows an empty card.
const pickList = () => guidelineOfDayIds.filter((id) => guidelineById(id));

/** The saved days: { day number: record }. */
const savedDays = () => {
  const entry = state.entries[GUIDELINE_OF_DAY_ENTRY_ID];
  return parseGuidelineOfDay(entry && entry.n);
};

/** When the guideline was last reviewed: marked Review or Complete, or its quiz played; 0 never. */
function reviewedAt(guidelineId) {
  const last = lastScore(guidelineId);
  const playedAt = last && Number.isFinite(last.lastAt) ? last.lastAt : 0;
  return Math.max(markedTime(state.entries, guidelineId), playedAt);
}

/** Today's card for the open tracker: guidelineOfDayCard's result with the guideline itself. */
export function todayGuidelineCard(now = Date.now()) {
  const day = guidelineOfDayNumber(now);
  const card = guidelineOfDayCard({
    ids: pickList(),
    day,
    now,
    reviewedAt,
    saved: savedDays()[day],
  });
  const guideline = card && guidelineById(card.id);
  if (!guideline) return null;
  return { ...card, guideline };
}

/** True when the guideline of guideline-of-the-day day `day` is done (for the next reminder, GD-44). */
export const guidelineOfDayDoneOn = (day) => doneOnDay(savedDays(), day);

/** Saves today's record, uploaded and merged like any other entry. */
function saveToday(record) {
  const day = guidelineOfDayNumber(Date.now());
  const previous = state.entries[GUIDELINE_OF_DAY_ENTRY_ID];
  const entry = {
    s: STATUS.INCOMPLETE,
    n: JSON.stringify({ days: withDayRecord(savedDays(), day, record) }),
    t: nextTimestamp(previous ? previous.t : 0, Date.now()),
  };
  state.entries[GUIDELINE_OF_DAY_ENTRY_ID] = entry;
  state.pendingChanges[GUIDELINE_OF_DAY_ENTRY_ID] = { ...entry };
  saveSession();
  scheduleSync();
}

/** "Do it anyway": keeps today's guideline for the day. */
export function keepTodayGuideline() {
  const card = todayGuidelineCard();
  if (card && card.state === GUIDELINE_OF_DAY_STATE.OFFER) saveToday({ id: card.id });
}

/** "Give me another": a guideline not reviewed in the last 14 days, kept for the day. */
export function chooseAnotherGuideline() {
  const now = Date.now();
  const day = guidelineOfDayNumber(now);
  const ids = pickList();
  const todayId = guidelineForDay(ids, day);
  const id = anotherGuideline({ ids, day, now, reviewedAt, todayId });
  if (id) saveToday({ id, other: true });
}

/**
 * Called when a guideline is marked Review or Complete (no `percent`) or its whole quiz is
 * finished (the score, percent): when it is today's guideline, the day is saved as done, so
 * other phones and the reminder sender know. A later quiz adds its score to a marked day.
 */
export function recordGuidelineOfDayDone(guidelineId, percent = null) {
  const day = guidelineOfDayNumber(Date.now());
  const saved = savedDays()[day];
  const id = saved ? saved.id : guidelineForDay(pickList(), day);
  if (id !== guidelineId || (saved && saved.done && percent === null)) return;
  const record = { id, other: Boolean(saved && saved.other), done: true };
  saveToday(percent === null ? record : { ...record, score: percent });
}
