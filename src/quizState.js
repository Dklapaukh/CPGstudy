/*
 * Reading and saving quiz progress in the state (Decision E, Option 1). Each medicine's card
 * schedules are one extra entry (QUIZ_ENTRY_PREFIX + medicine id) and the daily-limit
 * settings are another (QUIZ_SETTINGS_ENTRY_ID), so they are saved, uploaded and merged by the same
 * code as the guidelines, work offline and follow the tracker to another phone.
 * The study session itself (state.quiz) is kept in memory only.
 * Depends on state.js, entryStore.js, guidelines.js, logic.js, quizCards.js, quizSchedule.js,
 * quizProgress.js, practiceLevels.js, questionEdits.js, content/practice-level-overrides.js and
 * content/card-edits.js.
 */
import { state } from './state.js';
import { recordQuizFinished } from './streakState.js';
import { saveEntry } from './entryStore.js';
import { sections, guidelines, guidelineById } from './guidelines.js';
import { noteObject } from './logic.js';
import { buildQuizCards } from './quizCards.js';
import { applyCardEdits } from './questionEdits.js';
import { cardEdits } from '../content/card-edits.js';
import {
  readPracticeLevelTable,
  medicineGrants,
  rsiLevels,
  cardsForLevel,
} from './practiceLevels.js';
import {
  practiceLevelOverrides,
  practiceLevelLineOverrides,
} from '../content/practice-level-overrides.js';
import {
  dayNumber,
  nextSchedule,
  parseSchedules,
  serialiseSchedules,
  clampSetting,
  studyPlan,
  advanceSession,
} from './quizSchedule.js';
import { medicineMastery, masteryGained, nextStudy } from './quizProgress.js';
import {
  QUIZ_ENTRY_PREFIX,
  QUIZ_SETTINGS_ENTRY_ID,
  QUIZ_SECTION_NAME,
  QUIZ_NEW_MEDICINES_PER_DAY,
  QUIZ_REVIEWS_PER_DAY,
  QUIZ_AGAIN_GAP,
  ATP_GUIDELINE_ID,
  ALL_PRACTICE_LEVELS,
  QUIZ_MASTERED_INTERVAL_DAYS,
} from './constants.js';

let cachedCards = null;

/** Every quiz card, built from the guidelines with editors' changes the first time it is needed. */
export function quizCards() {
  if (!cachedCards)
    cachedCards = applyCardEdits(buildQuizCards(sections, QUIZ_SECTION_NAME), cardEdits);
  return cachedCards;
}

let cachedAccess = null;

/**
 * What the 1.1 table lets each level give: { levels, grantsByMedicine, rsiLevels,
 * lineOverrides } (see cardForLevel in practiceLevels.js).
 */
export function practiceLevelAccess() {
  if (!cachedAccess) {
    const atpGuideline = guidelineById(ATP_GUIDELINE_ID);
    const table = atpGuideline ? readPracticeLevelTable(atpGuideline) : { levels: [], rows: [] };
    const medicines = guidelines.filter((guideline) => guideline.sec === QUIZ_SECTION_NAME);
    cachedAccess = {
      levels: table.levels,
      grantsByMedicine: medicineGrants(medicines, table, practiceLevelOverrides),
      rsiLevels: rsiLevels(table),
      lineOverrides: practiceLevelLineOverrides,
    };
  }
  return cachedAccess;
}

/** The practice levels a learner can choose, in table order, e.g. ['EMT', 'Paramedic', …]. */
export const practiceLevels = () => practiceLevelAccess().levels;

// The cards of each practice level asked for, so they are not filtered again on each draw.
const cachedLevels = new Map();

/** The cards one practice level studies, or every card for ALL_PRACTICE_LEVELS (MT-J). */
export function cardsAtLevel(level) {
  if (level === ALL_PRACTICE_LEVELS) return quizCards();
  if (!cachedLevels.has(level)) {
    cachedLevels.set(level, cardsForLevel(quizCards(), level, practiceLevelAccess()));
  }
  return cachedLevels.get(level);
}

/**
 * The cards the chosen practice level studies (all cards when none is chosen): only medicines
 * the level may give, and only dose cards with a line it may give (feature 11).
 */
export const studyCards = () => cardsAtLevel(getQuizSettings().practiceLevel);

/** The cards of the session under way: at the level it began with, whatever is chosen since (SR-J). */
const sessionCards = () =>
  cardsAtLevel(state.quiz.level === undefined ? getQuizSettings().practiceLevel : state.quiz.level);

/** Today as a local day number. */
export const today = () => dayNumber(Date.now(), new Date().getTimezoneOffset());

const medicineEntryId = (medicineId) => QUIZ_ENTRY_PREFIX + medicineId;

/** Saves one extra entry (status always Incomplete) on the phone and queues it for upload. */
function saveNoteEntry(entryId, note) {
  saveEntry(entryId, note);
}

/** Schedules of one medicine's cards, by card key. */
function medicineSchedules(medicineId) {
  const entry = state.entries[medicineEntryId(medicineId)];
  return entry ? parseSchedules(entry.n) : {};
}

/** Schedules of every card in `cards` (default: all) that has been answered, by card id. */
export function allSchedules(cards = quizCards()) {
  const byMedicine = {};
  const schedules = {};
  for (const card of cards) {
    if (!byMedicine[card.medicineId])
      byMedicine[card.medicineId] = medicineSchedules(card.medicineId);
    const schedule = byMedicine[card.medicineId][card.key];
    if (schedule) schedules[card.id] = schedule;
  }
  return schedules;
}

// Each daily-limit setting: its name in the stored note and its allowed range.
export const QUIZ_SETTINGS = {
  newMedicinesPerDay: QUIZ_NEW_MEDICINES_PER_DAY,
  reviewsPerDay: QUIZ_REVIEWS_PER_DAY,
};

/** The stored settings note as an object; {} when there is none or it is damaged. */
const storedSettings = () => noteObject(state.entries[QUIZ_SETTINGS_ENTRY_ID]);

/** A stored practice level if it is one of the 1.1 table's levels, otherwise all levels. */
const validPracticeLevel = (value) =>
  practiceLevels().includes(value) ? value : ALL_PRACTICE_LEVELS;

/**
 * The quiz settings: { newMedicinesPerDay, reviewsPerDay, practiceLevel, practiceLevelChosen },
 * the limits each within its range and practiceLevel one of practiceLevels() or
 * ALL_PRACTICE_LEVELS. practiceLevelChosen is true once the learner has picked a level anywhere
 * (a saved level other than "All levels" counts, from before the flag was kept, PL-B).
 */
export function getQuizSettings() {
  const stored = storedSettings();
  const practiceLevel = validPracticeLevel(stored.practiceLevel);
  const settings = {
    practiceLevel,
    practiceLevelChosen:
      stored.practiceLevelChosen === true || practiceLevel !== ALL_PRACTICE_LEVELS,
  };
  for (const [name, limits] of Object.entries(QUIZ_SETTINGS)) {
    settings[name] = clampSetting(stored[name], limits);
  }
  return settings;
}

/** Saves one quiz setting by name (a daily limit or 'practiceLevel'); unknown names are ignored. */
export function saveQuizSetting(name, value) {
  let checked;
  if (name === 'practiceLevel') checked = validPracticeLevel(value);
  else if (QUIZ_SETTINGS[name]) checked = clampSetting(value, QUIZ_SETTINGS[name]);
  else return;
  const settings = { ...getQuizSettings(), [name]: checked };
  if (name === 'practiceLevel') settings.practiceLevelChosen = true;
  saveNoteEntry(QUIZ_SETTINGS_ENTRY_ID, JSON.stringify(settings));
}

/** What can be studied today at the chosen practice level (see studyPlan in quizSchedule.js). */
export const currentStudyPlan = () =>
  studyPlan(studyCards(), allSchedules(), today(), getQuizSettings());

/** Mastery per medicine of `cards`, by default the chosen practice level's (quizProgress.js). */
export const currentMastery = (cards = studyCards()) =>
  medicineMastery(cards, allSchedules(), QUIZ_MASTERED_INTERVAL_DAYS);

/**
 * Starts a study session: due cards first, then today's new medicines' cards.
 * level: the practice level it keeps to its end; size: the session's cards, for the progress bar
 * (done = size minus cards left); ratings: the answers by rating and masteryAtStart: mastery per medicine, both for the finish screen.
 */
export function startSession() {
  const plan = currentStudyPlan();
  const queue = [...plan.dueIds, ...plan.newIds];
  state.quiz = {
    level: getQuizSettings().practiceLevel,
    queue,
    size: queue.length,
    revealed: false,
    sureness: 0,
    answered: 0,
    ratings: {},
    masteryAtStart: currentMastery(),
  };
}

/** The next card starts unanswered: its answer hidden, and how sure you are not said yet. */
function turnFaceDown() {
  state.quiz.revealed = false;
  state.quiz.sureness = 0;
}

/**
 * Shows the current card's answer, after how sure you said you were (a level of pushAnswer.js).
 * `isByMoving` is kept for the card: a new "Answer by" does not change one already answered (SR-J).
 */
export function revealAnswer(sureness, isByMoving) {
  if (!state.quiz || state.quiz.revealed) return;
  state.quiz.revealed = true;
  state.quiz.isByMoving = isByMoving;
  state.quiz.sureness = sureness;
}

/** Counts one answer of the running session under its rating, for the finish screen. */
function tallyRating(rating) {
  state.quiz.ratings[rating] = (state.quiz.ratings[rating] || 0) + 1;
  state.quiz.answered++;
}

/** True when a session or practice ran to its last card and its finish screen is showing. */
export const sessionFinished = () =>
  Boolean(state.quiz && state.quiz.queue.length === 0 && state.quiz.answered > 0);

/**
 * What the finish screen of a study session shows: { cards, ratings, newlyMastered,
 * completedIds, next } (masteryGained, at the session's level). `next`, from nextStudy, is about the
 * sessions to come, so it follows the settings as they are now.
 */
export function finishedSession() {
  const gained = masteryGained(state.quiz.masteryAtStart || [], currentMastery(sessionCards()));
  const next = nextStudy(studyCards(), allSchedules(), today(), getQuizSettings());
  return { cards: state.quiz.size, ratings: state.quiz.ratings, ...gained, next };
}

/**
 * The medicines that have quiz cards, in guideline order: [{ id, name, cardCount }]. Only those
 * of the chosen practice level, unless `everyLevel` is true.
 */
export function quizMedicines(everyLevel = false) {
  const medicines = [];
  const byId = {};
  for (const card of everyLevel ? quizCards() : studyCards()) {
    if (!byId[card.medicineId]) {
      const guideline = guidelineById(card.medicineId);
      byId[card.medicineId] = {
        id: card.medicineId,
        name: guideline ? guideline.t : card.medicineId,
        cardCount: 0,
      };
      medicines.push(byId[card.medicineId]);
    }
    byId[card.medicineId].cardCount++;
  }
  return medicines;
}

/**
 * Starts practising one medicine: all of its cards at the chosen practice level, in card order.
 * Practice is separate from the daily study: answers are not saved and do not change when any
 * card is due.
 */
export function startPractice(medicineId) {
  const queue = studyCards()
    .filter((card) => card.medicineId === medicineId)
    .map((card) => card.id);
  if (queue.length === 0) return;
  state.quiz = {
    level: getQuizSettings().practiceLevel,
    queue,
    size: queue.length,
    revealed: false,
    sureness: 0,
    answered: 0,
    ratings: {},
    practiceMedicineId: medicineId,
  };
}

/** Moves a practice session on: Again puts the card back a few places on; Got it removes it. */
export function answerPracticeCard(rating) {
  if (!state.quiz || !state.quiz.practiceMedicineId || state.quiz.queue.length === 0) return;
  state.quiz.queue = advanceSession(state.quiz.queue, rating, QUIZ_AGAIN_GAP);
  turnFaceDown();
  tallyRating(rating);
  if (state.quiz.queue.length === 0) recordQuizFinished();
}

/** Ends the session, or leaves its finish screen (the schedules already saved are kept). */
export function endSession() {
  state.quiz = null;
}

/**
 * "End session" or "End practice" (UR-C): with cards answered, the session stops on a plain
 * summary (the finish screen without the cheer) and remembers how many cards were left; with
 * none answered, or already on its finish screen (the phone's Back), it simply ends.
 */
export function endSessionEarly() {
  if (!state.quiz || state.quiz.answered === 0 || state.quiz.queue.length === 0) {
    endSession();
    return;
  }
  state.quiz.cardsLeft = state.quiz.queue.length;
  state.quiz.queue = [];
  turnFaceDown();
}

/**
 * The card at the front of the session as the level it began with sees it, or null when the
 * session is over.
 */
export function currentCard() {
  if (!state.quiz || state.quiz.queue.length === 0) return null;
  const isCurrent = (card) => card.id === state.quiz.queue[0];
  return sessionCards().find(isCurrent) || quizCards().find(isCurrent) || null;
}

/** The schedule the current card would get with each rating, by rating. */
export function previewRatings(card, ratings) {
  const previous = medicineSchedules(card.medicineId)[card.key] || null;
  const day = today();
  return Object.fromEntries(ratings.map((rating) => [rating, nextSchedule(previous, rating, day)]));
}

/** Records the rating of the current card, saves its schedule and moves the session on. */
export function rateCurrentCard(rating) {
  const card = currentCard();
  if (!card || state.quiz.practiceMedicineId) return;
  const schedules = medicineSchedules(card.medicineId);
  schedules[card.key] = nextSchedule(schedules[card.key] || null, rating, today());
  saveNoteEntry(medicineEntryId(card.medicineId), serialiseSchedules(schedules));
  state.quiz.queue = advanceSession(state.quiz.queue, rating, QUIZ_AGAIN_GAP);
  turnFaceDown();
  tallyRating(rating);
  if (state.quiz.queue.length === 0) recordQuizFinished();
}
