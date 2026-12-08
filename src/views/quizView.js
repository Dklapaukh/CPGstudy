/*
 * The Medicines quiz screen (address #quiz) and its button on the list screen.
 * Drawn from the state: the overview when no session is running, otherwise the current card.
 * Depends on state.js, logic.js, quizState.js, quizSchedule.js and quizMarkup.js.
 */
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import {
  allSchedules,
  currentStudyPlan,
  currentCard,
  previewRatings,
  getQuizSettings,
  quizMedicines,
  practiceLevels,
  studyCards,
  QUIZ_SETTINGS,
} from '../quizState.js';
import { intervalText, masteredCount } from '../quizSchedule.js';
import { cardPromptHtml, turnedCardHtml } from './quizMarkup.js';
import { RATING, ALL_PRACTICE_LEVELS, QUIZ_MASTERED_INTERVAL_DAYS } from '../constants.js';
import { activitiesBackLinkHtml, activityTabBarHtml } from './tabBar.js';
import { progressBarHtml } from './progressBar.js';
import { justChangedClass } from '../motion.js';

const app = document.getElementById('app');

// The rating buttons, in the order shown. `hint` is read out to screen readers.
const RATING_BUTTONS = [
  { rating: RATING.AGAIN, label: 'Again', hint: 'I forgot it' },
  { rating: RATING.HARD, label: 'Hard', hint: 'I remembered it with difficulty' },
  { rating: RATING.GOOD, label: 'Good', hint: 'I remembered it' },
  { rating: RATING.EASY, label: 'Easy', hint: 'I remembered it easily' },
];

// The daily-limit dropdowns on the overview: setting name, element id and label.
const SETTING_SELECTS = [
  { name: 'newMedicinesPerDay', id: 'quiz-new-medicines', label: 'New medicines per day' },
  { name: 'reviewsPerDay', id: 'quiz-reviews', label: 'Review cards per day' },
];

/** One daily-limit dropdown, with the saved value selected. */
function settingSelectHtml({ name, id, label }, settings) {
  const limits = QUIZ_SETTINGS[name];
  let options = '';
  for (let value = limits.MIN; value <= limits.MAX; value += limits.STEP) {
    const selected = value === settings[name] ? ' selected' : '';
    options += `<option value="${value}"${selected}>${value}</option>`;
  }
  return `<label class="quiz-setting">${label}
    <select id="${id}" data-setting="${name}">${options}</select></label>`;
}

/**
 * The "Practice level" dropdown: all medicines, or only the medicines and doses the chosen ATP
 * may give (from the table in guideline 1.1). Saved with the daily limits, so it follows the
 * tracker. Also on the Medicine test screen, which follows the same level.
 */
export function practiceLevelSelectHtml(settings) {
  const choices = [{ value: ALL_PRACTICE_LEVELS, label: 'All levels' }].concat(
    practiceLevels().map((level) => ({ value: level, label: level })),
  );
  const options = choices
    .map(({ value, label }) => {
      const selected = value === settings.practiceLevel ? ' selected' : '';
      return `<option value="${escapeHtml(value)}"${selected}>${escapeHtml(label)}</option>`;
    })
    .join('');
  return `<label class="quiz-setting">Practice level (ATP)
    <select id="quiz-practice-level" data-setting="practiceLevel">${options}</select></label>`;
}

/** The line of today's numbers, for example "12 cards due · 2 new medicines (31 cards) today". */
function countsText(plan) {
  const medicines = plural(plan.newMedicineCount, 'new medicine');
  const newCards = plan.newIds.length ? ` (${plural(plan.newIds.length, 'card')})` : '';
  return `${plural(plan.dueIds.length, 'card')} due · ${medicines}${newCards} today`;
}

/** The "Practise one medicine" picker: any medicine, at any time, without changing the schedule. */
function practicePickerHtml() {
  const options = quizMedicines()
    .map(
      (medicine) =>
        `<option value="${escapeHtml(medicine.id)}"${
          medicine.id === state.practiceChoice ? ' selected' : ''
        }>${escapeHtml(medicine.name)} (${plural(medicine.cardCount, 'card')})</option>`,
    )
    .join('');
  return `<section class="quiz-practice" aria-labelledby="quiz-practice-heading">
    <h2 id="quiz-practice-heading">Practise one medicine</h2>
    <p class="quiz-help">Go through every card of one medicine. Practice doesn’t change your daily
      study or when cards are due.</p>
    <select id="quiz-practice-medicine" aria-label="Medicine to practise">${options}</select>
    <button class="quiz-start-button" type="button" data-action="quiz-practise">Practise</button>
    </section>`;
}

/** The line shown after a session ends. */
function finishedHtml() {
  if (!state.quiz || !state.quiz.answered) return '';
  const medicine = quizMedicines(true).find((m) => m.id === state.quiz.practiceMedicineId);
  const what = medicine ? `Practice of ${escapeHtml(medicine.name)} finished` : 'Session finished';
  return `<p class="quiz-finished">${what}: ${plural(state.quiz.answered, 'answer')}.</p>`;
}

/**
 * The Medicines quiz start screen: what is waiting, the start button, settings
 * and the practice picker.
 */
function overviewHtml() {
  const plan = currentStudyPlan();
  const cards = studyCards();
  const schedules = allSchedules(cards);
  const learnt = Object.keys(schedules).length;
  const mastered = masteredCount(schedules, QUIZ_MASTERED_INTERVAL_DAYS);
  const waiting = plan.dueIds.length + plan.newIds.length;
  const finished = finishedHtml();
  const startButton = waiting
    ? '<button class="quiz-start-button" type="button" data-action="quiz-start">Start</button>'
    : '<p class="empty-message">Nothing left to study today. Come back tomorrow.</p>';
  const settings = getQuizSettings();
  return `${finished}
    ${practiceLevelSelectHtml(settings)}
    <p class="quiz-counts">${countsText(plan)}</p>
    ${startButton}
    <p class="quiz-mastered">${mastered} of ${cards.length} mastered</p>
    <p class="quiz-totals">${learnt} of ${cards.length} cards started · a card is mastered once
      it comes back ${QUIZ_MASTERED_INTERVAL_DAYS} or more days later</p>
    ${SETTING_SELECTS.map((select) => settingSelectHtml(select, settings)).join('')}
    <p class="quiz-help">Read the question, answer it in your head, then tap Show answer and rate
      how hard it was. Cards you find easy come back less often. Each new medicine brings all of
      its cards; review cards are cards you have studied before that are due again.</p>
    ${practicePickerHtml()}`;
}

// Practice answers are not saved, so there are only two buttons and no intervals.
const PRACTICE_BUTTONS = [
  { rating: RATING.AGAIN, label: 'Again', hint: 'I forgot it, ask again in a few cards' },
  { rating: RATING.GOOD, label: 'Got it', hint: 'I remembered it' },
];

/** The answer buttons of a practice session, which do not change the schedule. */
function practiceButtonsHtml() {
  return PRACTICE_BUTTONS.map(
    ({ rating, label, hint }) => `<button class="rating-button rating-button--${rating}"
      type="button" data-action="quiz-practice-answer" data-rating="${rating}"
      aria-label="${label}: ${hint}"><span>${label}</span></button>`,
  ).join('');
}

/** The rating buttons of a study session, each with when the card would come back. */
function ratingButtonsHtml(card) {
  const preview = previewRatings(
    card,
    RATING_BUTTONS.map((button) => button.rating),
  );
  return RATING_BUTTONS.map(({ rating, label, hint }) => {
    const when = intervalText(preview[rating].interval);
    return `<button class="rating-button rating-button--${rating}" type="button"
      data-action="quiz-rate" data-rating="${rating}" aria-label="${label}: ${hint}, next ${when}">
      <span>${label}</span><span class="rating-interval">${when}</span></button>`;
  }).join('');
}

/** One quiz card: the prompt, then the answer and buttons once turned over. */
function cardHtml(card) {
  const practising = Boolean(state.quiz.practiceMedicineId);
  const mode = practising ? 'Practice · ' : '';
  const left = state.quiz.queue.length;
  // Done = cards that have left the session; an Again card stays, so it does not count yet.
  const size = Math.max(state.quiz.size || 0, left);
  const leftLine = `${progressBarHtml('medicines-quiz', size - left, size)}
    <p class="quiz-left">${mode}${plural(left, 'card')} left</p>`;
  // Motion is kept to a minimum while learning (MO-E): the card turns over when its answer is
  // shown, and the next card only fades in, so you can tell it changed.
  const next = justChangedClass('quiz-card-next', 'quiz-card--just-arrived');
  if (!state.quiz.revealed) {
    return `${leftLine}<div class="quiz-card${next}">${cardPromptHtml(card)}</div>
      <button class="quiz-show-button" type="button" data-action="quiz-show-answer">Show answer</button>`;
  }
  const turned = justChangedClass('quiz-card-turned', 'quiz-card--just-turned');
  const buttonsArrive = turned ? ' rating-buttons--just-shown' : '';
  return `${leftLine}<div class="quiz-card${turned}${next}">${turnedCardHtml(card)}</div>
    <div class="rating-buttons${practising ? ' rating-buttons--practice' : ''}${buttonsArrive}">${
      practising ? practiceButtonsHtml() : ratingButtonsHtml(card)
    }</div>`;
}

/** Draws the quiz screen. */
export function renderQuizScreen() {
  const card = currentCard();
  const body = card ? cardHtml(card) : overviewHtml();
  const end = card
    ? `<button class="quiz-end-button" type="button" data-action="quiz-end">End ${
        state.quiz.practiceMedicineId ? 'practice' : 'session'
      }</button>`
    : '';
  app.innerHTML = `${activitiesBackLinkHtml()}
    <div class="page-padding quiz-screen"><h1 class="quiz-title">Medicines quiz</h1>
    <span class="sync-status"></span>${body}${end}</div>${activityTabBarHtml(Boolean(card))}`;
  window.scrollTo(0, 0);
}
