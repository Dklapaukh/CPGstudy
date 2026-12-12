/*
 * The Guideline of the day card at the top of Activities (feature 33,
 * docs/guideline-of-the-day.md): the guideline's number and title, its headings as a short
 * outline and a "Read the guideline" link, then the quiz or "I've read it"; an offer first for
 * someone who reviewed it in the last 14 days; "Done today" once done.
 * Depends on guidelineOfDayState.js, guidelineOfDay.js, logic.js and constants.js.
 */
import { todayGuidelineCard } from '../guidelineOfDayState.js';
import { GUIDELINE_OF_DAY_STATE } from '../guidelineOfDay.js';
import { escapeHtml } from '../logic.js';
import { ACTIVITY_FAMILY } from '../constants.js';

// The outline stays short on a phone: this many headings, then "and N more".
const OUTLINE_HEADINGS = 6;

/** A time (milliseconds) as a short date, such as "Mon 7 Dec". */
const reviewedDate = (milliseconds) =>
  new Date(milliseconds).toLocaleDateString('en-NZ', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

/** The guideline's headings as a list, cut to OUTLINE_HEADINGS; nothing when it has none. */
function outlineHtml(headings) {
  if (headings.length === 0) return '';
  const shown = headings.slice(0, OUTLINE_HEADINGS).map((text) => `<li>${escapeHtml(text)}</li>`);
  const more = headings.length - OUTLINE_HEADINGS;
  if (more > 0) shown.push(`<li class="guideline-of-day__more">and ${more} more</li>`);
  return `<ul class="guideline-of-day__outline">${shown.join('')}</ul>`;
}

/** The offer to someone who reviewed today's guideline lately (GD-7). */
const offerHtml = (card) => `<p class="guideline-of-day__note">This is today's guideline of the
    day. You reviewed it on ${reviewedDate(card.reviewedAt)}.</p>
    <div class="guideline-of-day__choices">
    <button class="quiz-start-button" type="button" data-action="guideline-of-day-anyway">Do it anyway</button>
    <button class="quiz-end-button" type="button" data-action="guideline-of-day-another">Give me another</button>
    </div>`;

/** The quiz button, or "I've read it" with the streak note for a guideline without a quiz. */
function finishHtml(card) {
  if (card.hasQuiz) {
    return `<button class="quiz-start-button" type="button" data-action="guideline-of-day-quiz"
      data-guideline="${escapeHtml(card.id)}">Start the quiz</button>`;
  }
  return `<p class="guideline-of-day__note">This guideline has no quiz, so reading it doesn't
    count for your streak.</p>
    <button class="quiz-start-button" type="button" data-action="guideline-of-day-read">I've read it</button>`;
}

/** "Done today ✓", with the quiz score when there was one. */
const doneHtml = (card) =>
  `<p class="guideline-of-day__done">Done today ✓${card.score === null ? '' : ` · ${card.score}%`}</p>`;

/** The card's lower part for its state. */
function bodyHtml(card) {
  if (card.state === GUIDELINE_OF_DAY_STATE.OFFER) return offerHtml(card);
  const read = `<a class="guideline-of-day__read" href="#${escapeHtml(card.id)}">Read the guideline ›</a>`;
  const other = card.isOther
    ? '<p class="guideline-of-day__note">Your guideline for today, in place of the guideline of the day.</p>'
    : '';
  const end = card.state === GUIDELINE_OF_DAY_STATE.DONE ? doneHtml(card) : finishHtml(card);
  return `${other}${outlineHtml(card.headings)}${read}${end}`;
}

/** The whole card, or nothing when the list is empty. */
export function guidelineOfDayHtml() {
  const card = todayGuidelineCard();
  if (!card) return '';
  const name = escapeHtml(`${card.guideline.n} ${card.guideline.t}`);
  return `<section class="guideline-of-day family--${ACTIVITY_FAMILY.GUIDELINES}"
    aria-labelledby="guideline-of-day-title">
    <p class="guideline-of-day__label">Guideline of the day</p>
    <h2 class="guideline-of-day__title" id="guideline-of-day-title">${name}</h2>
    ${bodyHtml(card)}</section>`;
}
