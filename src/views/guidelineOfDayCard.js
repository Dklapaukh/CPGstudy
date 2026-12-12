/*
 * The Guideline of the day card on Activities (feature 33, docs/guideline-of-the-day.md): it
 * takes the place of Today's study, the same size and look, until today's guideline is done
 * (GD-35); then Today's study comes back. The Guidelines tab shows it too, in place of the
 * completion ring and Random guideline (GD-38). Tapping it opens the guideline. Someone who reviewed
 * today's guideline in the last 14 days is asked first: "Do it anyway" or "Give me another".
 * Depends on guidelineOfDayState.js, guidelineOfDay.js, logic.js and constants.js.
 */
import { todayGuidelineCard } from '../guidelineOfDayState.js';
import { GUIDELINE_OF_DAY_STATE } from '../guidelineOfDay.js';
import { escapeHtml } from '../logic.js';
import { ACTIVITY_FAMILY, QUIZ_SECTION_NAME } from '../constants.js';

/** A time (milliseconds) as a short date, such as "Mon 7 Dec". */
const reviewedDate = (milliseconds) =>
  new Date(milliseconds).toLocaleDateString('en-NZ', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

/** The question for someone who reviewed today's guideline lately (GD-7). */
const offerHtml = (
  card,
  name,
) => `<div class="today-study guideline-of-day family--${ACTIVITY_FAMILY.GUIDELINES}">
    <span class="today-study__label">Guideline of the day</span>
    <b class="today-study__name">${name}</b>
    <small>You reviewed it on ${reviewedDate(card.reviewedAt)}.</small>
    <span class="guideline-of-day__choices">
    <button class="guideline-of-day__choice" type="button" data-action="guideline-of-day-anyway">Do it anyway</button>
    <button class="guideline-of-day__choice" type="button" data-action="guideline-of-day-another">Give me another</button>
    </span></div>`;

/**
 * The card in place of Today's study, or '' when today's guideline is done (or there is no
 * list), so Today's study shows instead.
 */
export function guidelineOfDayHtml() {
  const card = todayGuidelineCard();
  if (!card || card.state === GUIDELINE_OF_DAY_STATE.DONE) return '';
  const name = escapeHtml(`${card.guideline.n} ${card.guideline.t}`);
  if (card.state === GUIDELINE_OF_DAY_STATE.OFFER) return offerHtml(card, name);
  // Medicines are done with their Medicine test rather than a guideline quiz (GD-37).
  const test = card.guideline.sec === QUIZ_SECTION_NAME ? 'its Medicine test' : 'its quiz';
  const detail = card.isOther
    ? 'In place of the guideline of the day'
    : `Read it, then mark it or do ${test}`;
  return `<a class="today-study guideline-of-day family--${ACTIVITY_FAMILY.GUIDELINES}"
    href="#${escapeHtml(card.id)}"><span class="today-study__label">Guideline of the day</span>
    <b class="today-study__name">${name}</b>
    <small>${detail}</small>
    <span class="today-study__go" aria-hidden="true">Read ›</span></a>`;
}
