/*
 * Guideline of the day (feature 33, docs/guideline-of-the-day.md): the open tracker's card and
 * its saved days. Saved as one extra entry (GUIDELINE_OF_DAY_ENTRY_ID, note = JSON
 * { days: { day number: { id, other, done, score } } }), uploaded and merged like the streak
 * entry, so two phones on one tracker agree. Finishing the whole guideline quiz counts for the
 * streak through the quiz's own call; "I've read it" (no quiz) marks the day done only (GD-12).
 * Depends on state.js, sync.js, logic.js, guidelines.js, quizDoses.js, guidelineOfDay.js,
 * guidelineQuizState.js, content/guideline-of-day.js and constants.js.
 */
import { state, saveSession } from './state.js';
import { scheduleSync } from './sync.js';
import { nextTimestamp, markedTime } from './logic.js';
import { guidelineById } from './guidelines.js';
import { plainText } from './quizDoses.js';
import {
  guidelineOfDayNumber,
  guidelineOfDayCard,
  guidelineForDay,
  anotherGuideline,
  parseGuidelineOfDay,
  withDayRecord,
  GUIDELINE_OF_DAY_STATE,
} from './guidelineOfDay.js';
import { lastScore, quizzedGuidelines } from './guidelineQuizState.js';
import { guidelineOfDayIds } from '../content/guideline-of-day.js';
import { STATUS, GUIDELINE_OF_DAY_ENTRY_ID, BLOCK } from './constants.js';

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

/** True when the guideline has a guideline quiz. */
const hasQuiz = (guidelineId) => quizzedGuidelines().some((quizzed) => quizzed.id === guidelineId);

/** A guideline's headings as plain text, for the card's short outline (GD-8). */
const headingsOf = (guideline) =>
  guideline.b.filter((block) => block[0] === BLOCK.HEADING).map((block) => plainText(block[1]));

/**
 * Today's card for the open tracker: guidelineOfDayCard's result with the guideline itself,
 * its headings and whether it has a quiz; null when the list is empty.
 */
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
  return { ...card, guideline, headings: headingsOf(guideline), hasQuiz: hasQuiz(card.id) };
}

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

/** "I've read it" for a guideline without a quiz: done for the day, but not a streak day. */
export function markTodayGuidelineRead() {
  const card = todayGuidelineCard();
  if (!card || card.hasQuiz || card.state === GUIDELINE_OF_DAY_STATE.DONE) return;
  saveToday({ id: card.id, other: card.isOther, done: true });
}

/**
 * Called when a whole guideline quiz is finished: when it was today's guideline and not yet
 * done, the day is marked done with the score (percent), however the quiz was started.
 */
export function recordGuidelineOfDayQuiz(guidelineId, percent) {
  const card = todayGuidelineCard();
  if (!card || card.id !== guidelineId || card.state === GUIDELINE_OF_DAY_STATE.DONE) return;
  saveToday({ id: guidelineId, other: card.isOther, done: true, score: percent });
}
