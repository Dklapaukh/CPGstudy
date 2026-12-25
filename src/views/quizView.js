/*
 * The Medicines quiz screen (address #quiz) and its button on the list screen.
 * Drawn from the state: the overview when no session is running, the current card while one is,
 * and the finish screen once it has run to its last card.
 * Depends on state.js, logic.js, quizState.js, quizSchedule.js, quizProgress.js, quizMarkup.js,
 * ratDrawings.js, countUp.js, tabBar.js, roundBar.js, progressBar.js, pushPad.js, pushAnswer.js, answerBy.js and
 * motion.js.
 */
import { studyOnlyHtml } from './templates.js';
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
  currentMastery,
  sessionFinished,
  finishedSession,
  QUIZ_SETTINGS,
} from '../quizState.js';
import { intervalText } from '../quizSchedule.js';
import { nearestMilestones, totalMastered } from '../quizProgress.js';
import { ratSvg } from './ratDrawings.js';
import { startCountUps } from './countUp.js';
import { cardPromptHtml, turnedCardHtml } from './quizMarkup.js';
import { landPadHtml, pushedLandHtml, surenessButtonsHtml, saidHtml } from './pushPad.js';
import { surenessOf } from '../pushAnswer.js';
import { answersByMoving, getAnswerBy, ANSWER_BY_CHOICES } from '../answerBy.js';
import { ACTIVITY } from '../activitySettings.js';
import {
  RATING,
  ALL_PRACTICE_LEVELS,
  QUIZ_MASTERED_INTERVAL_DAYS,
  QUIZ_MILESTONE_STEP,
  ACTIVITY_FAMILY,
} from '../constants.js';
import { activitiesBackLinkHtml, activityTabBarHtml, activityTopBarHtml } from './tabBar.js';
import { roundBarHtml, endHtml } from './roundBar.js';
import { progressBarHtml } from './progressBar.js';
import { justChangedClass, markJustChanged } from '../motion.js';

const app = document.getElementById('app');
const BAR_QUESTION_ID = 'round-question';

// The rating buttons, in the order shown. `hint` is read out to screen readers.
const RATING_BUTTONS = [
  { rating: RATING.AGAIN, label: 'Again', hint: 'I forgot it' },
  { rating: RATING.HARD, label: 'Hard', hint: 'I remembered it with difficulty' },
  { rating: RATING.GOOD, label: 'Good', hint: 'I remembered it' },
  { rating: RATING.EASY, label: 'Easy', hint: 'I remembered it easily' },
];

// The daily-limit dropdowns, in Settings › Study (UR-B): setting name, element id and label.
const DAILY_AMOUNTS = [
  { name: 'newMedicinesPerDay', id: 'settings-new-medicines', label: 'New medicines per day' },
  { name: 'reviewsPerDay', id: 'settings-reviews', label: 'Review cards per day' },
];

/**
 * One daily-limit dropdown as a Settings row, with the saved value selected. `attribute` names the
 * setting for whoever saves it: settingsView.js, or on the quiz screen events.js.
 */
function dailyAmountRowHtml({ name, id, label }, settings, attribute) {
  const limits = QUIZ_SETTINGS[name];
  let options = '';
  for (let value = limits.MIN; value <= limits.MAX; value += limits.STEP) {
    const selected = value === settings[name] ? ' selected' : '';
    options += `<option value="${value}"${selected}>${value}</option>`;
  }
  return `<label class="settings-row"><span>${label}</span>
    <select class="settings-select settings-select--plain" id="${id}"
      ${attribute}="${name}">${options}</select></label>`;
}

/** The Medicines quiz's daily amounts as Settings rows (UR-B); `idPrefix` tells a second copy apart. */
export const dailyAmountRowsHtml = (settings, attribute = 'data-quiz-setting', idPrefix = '') =>
  DAILY_AMOUNTS.map((amount) =>
    dailyAmountRowHtml({ ...amount, id: idPrefix + amount.id }, settings, attribute),
  ).join('');

/**
 * "Answer by: Moving or Tapping" (DD-K) as a Settings row; `action` is its buttons' data-action and
 * `idPrefix` tells a second copy on the page apart.
 */
export function answerByRowHtml(action = '', idPrefix = '') {
  const current = getAnswerBy();
  const buttons = Object.entries(ANSWER_BY_CHOICES).map(
    ([value, text]) => `<button class="settings-choice" type="button" data-answer-by="${value}"
      ${action ? `data-action="${action}"` : ''} aria-pressed="${value === current}">${text}</button>`,
  );
  return `<div><div class="settings-row"><span id="${idPrefix}answer-by-label">Answer by</span>
    <div class="settings-choices" role="group" aria-labelledby="${idPrefix}answer-by-label"
      aria-describedby="${idPrefix}answer-by-hint">${buttons.join('')}</div></div>
    <p class="settings-hint" id="${idPrefix}answer-by-hint">For the Medicines quiz. Moving: drag the mountain up to say how
      sure you are, then Missed it or Got it. Tapping: tap how sure you are, then Again, Hard, Good or
      Easy.</p></div>`;
}

const QUIZ_SETTINGS_KEY = 'quiz-settings';

/** The quiz's settings on its own start screen, folded; the same ones as in Settings (DD-AC). */
function quizSettingsHtml(settings) {
  const open = state.openPickerGroups[QUIZ_SETTINGS_KEY] ? ' open' : '';
  return `<details class="picker-group quiz-settings" data-picker-group="${QUIZ_SETTINGS_KEY}"${open}><summary
    class="picker-group__name">Quiz settings</summary>${answerByRowHtml('quiz-answer-by')}${dailyAmountRowsHtml(
      settings,
      'data-setting',
    )}</details>`;
}

/**
 * The "Practice level" dropdown: all medicines, or only the medicines and doses the chosen ATP
 * may give (from the table in guideline 1.1). Saved with the daily limits, so it follows the
 * tracker. Also on the Medicine test screen, which follows the same level.
 */
export function practiceLevelSelectHtml(settings) {
  return `<label class="quiz-setting">ATP you’re studying to
    <select id="quiz-practice-level" data-setting="practiceLevel">${practiceLevelOptionsHtml(
      settings.practiceLevel,
    )}</select></label>`;
}

/** The practice level's <option>s, "All levels" first, `current` selected (also in Settings). */
export function practiceLevelOptionsHtml(current) {
  const choices = [{ value: ALL_PRACTICE_LEVELS, label: 'All levels' }].concat(
    practiceLevels().map((level) => ({ value: level, label: level })),
  );
  return choices
    .map(({ value, label }) => {
      const selected = value === current ? ' selected' : '';
      return `<option value="${escapeHtml(value)}"${selected}>${escapeHtml(label)}</option>`;
    })
    .join('');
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

/** Each medicine's name by id, at every level (a medicine can leave the level mid-session). */
const medicineNames = () =>
  new Map(quizMedicines(true).map((medicine) => [medicine.id, medicine.name]));

/** "Next: 2 cards to master Aspirin · 5 cards to 125 mastered", or '' when nothing is near. */
function milestoneHtml(mastery) {
  const { medicine, cards } = nearestMilestones(mastery, QUIZ_MILESTONE_STEP);
  const parts = [];
  if (medicine) {
    const name = medicineNames().get(medicine.medicineId) || '';
    parts.push(`${plural(medicine.left, 'card')} to master ${escapeHtml(name)}`);
  }
  if (cards) parts.push(`${plural(cards.left, 'card')} to ${cards.target} mastered`);
  return parts.length ? `<p class="quiz-milestones">Next: ${parts.join(' · ')}</p>` : '';
}

/** One row of the "Each medicine" list: name, a thin bar and "6 of 9" (✓ once all are). */
function masteryRowHtml({ medicineId, total, mastered }, names) {
  const done = mastered === total;
  const tick = done ? '<span class="mastery-row__tick" aria-hidden="true">✓</span> ' : '';
  const label = `${mastered} of ${total}${done ? ', all mastered' : ''}`;
  return `<li class="mastery-row${done ? ' mastery-row--done' : ''}">
    <span class="mastery-row__name">${escapeHtml(names.get(medicineId) || medicineId)}</span>
    <span class="mastery-row__count" aria-label="${label}">${tick}${mastered} of ${total}</span>
    <span class="mastery-row__bar" aria-hidden="true"><span class="mastery-row__fill"
      style="--progress:${total ? mastered / total : 0}"></span></span></li>`;
}

/** The "Each medicine" fold: mastery per medicine at the chosen level (GM-C). */
function masteryListHtml(mastery) {
  const names = medicineNames();
  const rows = mastery.map((medicine) => masteryRowHtml(medicine, names)).join('');
  return `<details class="mastery-fold"><summary>Each medicine</summary>
    <ul class="mastery-list">${rows}</ul></details>`;
}

// How a card is answered, by the "Answer by" setting.
const HOW_TO_TAPPING = `Read the question, answer it in your head, then tap how sure you are. The
  answer shows; rate how hard it was. Cards you find easy come back less often.`;
const HOW_TO_MOVING = `Read the question, answer it in your head, then drag the mountain up:
  the higher, the surer you are. The answer shows; say if you got it. The surer you were, the later the card comes back.`;

/**
 * The Medicines quiz start screen: what is waiting, the start button, settings
 * and the practice picker.
 */
function overviewHtml() {
  const plan = currentStudyPlan();
  const cards = studyCards();
  const learnt = Object.keys(allSchedules(cards)).length;
  const mastery = currentMastery();
  const waiting = plan.dueIds.length + plan.newIds.length;
  const startButton = waiting
    ? '<button class="quiz-start-button" type="button" data-action="quiz-start">Start</button>'
    : '<p class="empty-message">Nothing left to study today. Come back tomorrow.</p>';
  const settings = getQuizSettings();
  return `${practiceLevelSelectHtml(settings)}
    <p class="quiz-counts">${countsText(plan)}</p>
    ${startButton}
    <p class="quiz-mastered">${totalMastered(mastery)} of ${cards.length} mastered</p>
    ${milestoneHtml(mastery)}
    <p class="quiz-totals">${learnt} of ${cards.length} cards started · a card is mastered once
      it comes back ${QUIZ_MASTERED_INTERVAL_DAYS} or more days later</p>
    ${masteryListHtml(mastery)}
    ${quizSettingsHtml(settings)}
    <p class="quiz-help">${answersByMoving() ? HOW_TO_MOVING : HOW_TO_TAPPING} Each new medicine brings all of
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

/** Missed it or Got it, after saying how sure you were: Got it is rated by that (DD-J). */
function gotItButtonsHtml(card, sureness, practising) {
  const { label, rating } = surenessOf(sureness);
  const gotRating = practising ? RATING.GOOD : rating;
  const preview = practising ? null : previewRatings(card, [RATING.AGAIN, gotRating]);
  const button = (name, given, hint) => {
    const when = preview ? intervalText(preview[given].interval) : '';
    return `<button class="rating-button rating-button--${given}" type="button"
      data-action="${practising ? 'quiz-practice-answer' : 'quiz-rate'}" data-rating="${given}"
      aria-label="${name}: ${hint}${when ? `, next ${when}` : ''}"><span>${name}</span>${
        when ? `<span class="rating-interval">${when}</span>` : ''
      }</button>`;
  };
  return (
    button('Missed it', RATING.AGAIN, 'ask again in a few cards') +
    button('Got it', gotRating, `you said ${label.toLowerCase()}`)
  );
}

// By moving, Missed it and Got it wait greyed in the bar until the land is pushed.
const WAITING_RATINGS = ['Missed it', 'Got it']
  .map((name) => `<button class="rating-button" type="button" disabled>${name}</button>`)
  .join('');

/** A row of buttons in the bar, under the question they answer (`questionId`). */
const barButtonsHtml = (cssClass, buttons) =>
  `<div class="${cssClass}" role="group" aria-labelledby="${BAR_QUESTION_ID}">${buttons}</div>`;

/**
 * What the bar asks and its buttons (NV-X). Before the answer, how sure you are: three buttons, or by
 * moving the land in the page (DD-Z). After it, how it went, in the same place: Missed it and Got it
 * by moving, the usual ratings by tapping.
 */
function barStep(card, practising, arrival) {
  const { revealed, sureness, isByMoving } = state.quiz;
  const isMoving = revealed ? isByMoving : answersByMoving(); // as this card was answered (SR-J)
  const isTwo = isMoving || practising;
  const ratingsClass = `rating-buttons${isTwo ? ' rating-buttons--practice' : ''}`;
  if (!revealed) {
    const row = isMoving
      ? barButtonsHtml(ratingsClass, WAITING_RATINGS)
      : barButtonsHtml('sure-question__buttons', surenessButtonsHtml('sure-button'));
    return { asks: 'How sure are you?', row };
  }
  const ratings = practising ? practiceButtonsHtml() : ratingButtonsHtml(card);
  const buttons = isMoving ? gotItButtonsHtml(card, sureness, practising) : ratings;
  return { asks: 'How did it go?', row: barButtonsHtml(ratingsClass + arrival, buttons) };
}

/** The bar at the foot of a session; `turned` when the answer has just shown (its class). Its End never asks: each rating is already saved (NV-M). */
function sessionBarHtml(card, turned) {
  const practising = Boolean(state.quiz.practiceMedicineId);
  const arrival = turned ? ' rating-buttons--just-shown' : '';
  const { asks, row } = barStep(card, practising, arrival);
  return roundBarHtml({
    family: ACTIVITY_FAMILY.MEDICINES,
    words: asks,
    wordsId: BAR_QUESTION_ID,
    end: endHtml({ action: 'quiz-end', label: practising ? 'End practice' : 'End session' }),
    row,
  });
}

/** One quiz card: the prompt, then the answer once turned over (`turned` as sessionBarHtml). Its buttons are in the bar. */
function cardHtml(card, turned) {
  const practising = Boolean(state.quiz.practiceMedicineId);
  const mode = practising ? 'Practice · ' : '';
  const left = state.quiz.queue.length;
  // Done = cards that have left the session; an Again card stays, so it does not count yet.
  const size = Math.max(state.quiz.size || 0, left);
  const leftLine = `${progressBarHtml('medicines-quiz', size - left, size)}
    <p class="quiz-left">${mode}${plural(left, 'card')} left</p>`;
  // Motion is kept to a minimum while learning (MO-E): the answer and the next card only fade
  // in, so you can tell something changed; nothing moves.
  const next = justChangedClass('quiz-card-next', 'quiz-card--just-arrived');
  if (!state.quiz.revealed) {
    const answering = answersByMoving() ? landPadHtml() : '';
    return `${leftLine}<div class="quiz-card${next}" tabindex="-1">${cardPromptHtml(card)}</div>${answering}`;
  }
  const { sureness, isByMoving } = state.quiz;
  return `${leftLine}<div class="quiz-card${turned}${next}" tabindex="-1">${turnedCardHtml(card)}</div>
    ${isByMoving ? pushedLandHtml(sureness) : saidHtml(sureness)}`;
}

/** A number that counts up from 0 when the finish screen first shows (countUp.js). */
const countUpHtml = (number) => `<b class="count-up" data-count-to="${number}">${number}</b>`;

/** "Again 3 · Hard 4 · Good 12 · Easy 5", leaving out ratings not used; practice says "Got it". */
function ratingsHtml(ratings, practising) {
  const names = practising ? PRACTICE_BUTTONS : RATING_BUTTONS;
  return names
    .filter(({ rating }) => ratings[rating])
    .map(
      ({ rating, label }) => `<span class="finish-rating finish-rating--${rating}">${label}
      ${countUpHtml(ratings[rating])}</span>`,
    )
    .join('<span aria-hidden="true"> · </span>');
}

/** "Newly mastered: 2 cards · Aspirin fully mastered ✓", or '' when nothing was. */
function masteredLineHtml({ newlyMastered, completedIds }) {
  if (!newlyMastered && completedIds.length === 0) return '';
  const names = medicineNames();
  const parts = newlyMastered ? [plural(newlyMastered, 'card')] : [];
  for (const medicineId of completedIds) {
    parts.push(`${escapeHtml(names.get(medicineId) || medicineId)} fully mastered ✓`);
  }
  return `<p class="quiz-finish__line"><b>Newly mastered:</b> ${parts.join(' · ')}</p>`;
}

/** "Due next: 18 cards tomorrow (2 new medicines)", "… in 4 days", or '' when nothing is. */
function dueNextHtml(next) {
  if (!next) return '';
  const when = next.inDays === 1 ? 'tomorrow' : `in ${next.inDays} days`;
  const medicines = next.newMedicines ? ` (${plural(next.newMedicines, 'new medicine')})` : '';
  return `<p class="quiz-finish__line"><b>Due next:</b> ${plural(next.cards, 'card')} ${when}${medicines}</p>`;
}

/** "Session done", or "Session ended" when it was ended early; practice names the medicine. */
function finishHeading(practising, endedEarly) {
  const ending = endedEarly ? 'ended' : 'done';
  if (!practising) return `Session ${ending}`;
  return `Practice of ${escapeHtml(medicineNames().get(state.quiz.practiceMedicineId) || '')} ${ending}`;
}

/** "Left for later: 12 cards" after a session ended early, or ''. */
function leftForLaterHtml(cardsLeft, practising) {
  if (!cardsLeft || practising) return '';
  return `<p class="quiz-finish__line"><b>Left for later:</b> ${plural(cardsLeft, 'card')}</p>`;
}

/**
 * The finish screen of a session or practice run (item 17, GM-B): the rat cheers once and the
 * numbers count up, then what was rated, what was newly mastered and what is due next. This is
 * where celebration belongs, after a period of focus (MO-E). Ended early (UR-C) it is a plain
 * summary: no rat or count-up (numbers count only in a just-shown part), the cards done so far and how many were left for later.
 */
function finishHtml() {
  const practising = Boolean(state.quiz.practiceMedicineId);
  const cardsLeft = state.quiz.cardsLeft;
  const endedEarly = cardsLeft !== undefined;
  const cheer = endedEarly ? '' : justChangedClass('quiz-finished', 'quiz-finish--just-shown');
  const summary = practising ? null : finishedSession();
  const done = state.quiz.size - (cardsLeft || 0);
  return `<section class="quiz-finish${cheer}" aria-labelledby="quiz-finish-heading">
    ${endedEarly ? '' : `<div class="quiz-finish__rat">${ratSvg(true)}</div>`}
    <h2 id="quiz-finish-heading" class="quiz-finish__heading">${finishHeading(practising, endedEarly)}</h2>
    <p class="quiz-finish__total">${countUpHtml(done)} ${done === 1 ? 'card' : 'cards'}</p>
    <p class="quiz-finish__ratings">${ratingsHtml(state.quiz.ratings || {}, practising)}</p>
    ${summary ? masteredLineHtml(summary) + leftForLaterHtml(cardsLeft, practising) + dueNextHtml(summary.next) : ''}
    <button class="quiz-start-button" type="button" data-action="quiz-finish-done">Done</button>
    </section>`;
}

/** Draws the quiz screen. */
export function renderQuizScreen() {
  const card = currentCard();
  const finished = !card && sessionFinished();
  const endedEarly = state.quiz && state.quiz.cardsLeft !== undefined;
  if (finished && state.quiz.answered && !state.quiz.finishShown && !endedEarly) {
    // The cheer and count-up play the first time the finish screen is drawn, not on redraws.
    state.quiz.finishShown = true;
    markJustChanged('quiz-finished');
  }
  const turned = card ? justChangedClass('quiz-card-turned', 'quiz-card--just-turned') : '';
  let body = overviewHtml;
  if (card) body = () => cardHtml(card, turned);
  else if (finished) body = finishHtml;
  const family = ACTIVITY_FAMILY.MEDICINES;
  const topBar = activityTopBarHtml(
    ACTIVITY.MEDICINES_QUIZ,
    family,
    activitiesBackLinkHtml(family),
    card || finished ? 'quiz-end' : '',
    finished,
  );
  app.innerHTML = `${topBar}
    <div class="page-padding quiz-screen family--${ACTIVITY_FAMILY.MEDICINES}"><h1 class="quiz-title">Medicines quiz</h1>
    <span class="sync-status"></span>${body()}${studyOnlyHtml()}</div>${
      card ? sessionBarHtml(card, turned) : ''
    }${activityTabBarHtml(Boolean(card))}`;
  window.scrollTo(0, 0);
  startCountUps(app);
}
