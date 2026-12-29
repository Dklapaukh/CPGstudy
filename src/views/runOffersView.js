/*
 * Scenario runs sent as a request (feature 58, CS-I, docs/custom-scenarios.md), on the Verbal scenarios screen: a card for each
 * run someone sent this person, the runs they sent that wait for an answer, and the search for who a run is
 * for, in "Save this run to". Markup only; runOfferEvents.js handles the taps.
 * Depends on state.js, logic.js, runOffers.js, sharedJobsState.js, sharedJobs.js, crewShift.js, daysOffState.js,
 * skillsPeopleView.js, scenarioMarkup.js and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml, formatUpdatedDate } from '../logic.js';
import { waitingRuns, sentRuns, RUN_WAITS_DAYS } from '../runOffers.js';
import { crewPeople, hasCrewFailed } from '../sharedJobsState.js';
import { matchingPeople, isEmailAddress } from '../sharedJobs.js';
import { crewGroups } from '../crewShift.js';
import { savedDaysOff } from '../daysOffState.js';
import { cardsHtml } from './skillsPeopleView.js';
import { foldHtml, scenarioHref } from './scenarioMarkup.js';

/** The search's name in state.pickerSearch. */
export const RUN_SEARCH = 'run-person';
const PICK = 'run-person-pick';
// Up to this many people are listed at once; more are folded by shift colour, as when logging a job.
const LISTED_AT_ONCE = 8;

/** A button about one run, `about` being which and whose, read out after its label. */
const buttonHtml = (action, id, label, about) =>
  `<button class="skills-small-button" type="button" data-action="${action}" data-offer="${escapeHtml(id)}"
    aria-label="${escapeHtml(`${label}: ${about}`)}">${label}</button>`;

const noteHtml = (text) => `<p class="scenario-intro" role="status">${text}</p>`;

/* ---------- Runs others sent, and those sent ---------- */

/** One run to answer: who ran it, which scenario, when and the score. `titleOf` is the app's own title for a scenario. */
function waitingRunHtml({ id, name, scenarioId, title, run }, titleOf) {
  const score = run.score === null ? 'Not rated' : `Score ${run.score}%`;
  const shownTitle = titleOf(scenarioId) || title;
  const about = `${shownTitle}, from ${name}`;
  return `<section class="scenario-card run-offer run-offer-card"><p><b>${escapeHtml(name)} ran a verbal scenario with
    you.</b></p><p>${escapeHtml(shownTitle)}<small>${escapeHtml(formatUpdatedDate(run.at))} · ${score}</small></p>
    <div class="skills-chips">${buttonHtml('run-offer-add', id, 'Add to my record', about)}${buttonHtml('run-offer-decline', id, 'No thanks', about)}</div></section>`;
}

/** What the last answer came to (state.runOfferMessage), with its scenario to open; or nothing. */
export function answerMessageHtml(titleOf) {
  const { text, scenarioId } = state.runOfferMessage || {};
  if (!text) return '';
  const title = titleOf(scenarioId);
  const link = title
    ? ` <a class="run-offer__link" href="${scenarioHref({ id: scenarioId })}"
      aria-label="${escapeHtml(`Open it: ${title}`)}">Open it ›</a>`
    : '';
  return escapeHtml(text) + link;
}

/** The cards of the runs others sent this person, each to add or turn down. */
export const waitingCardsHtml = (titleOf) =>
  waitingRuns()
    .map((offer) => waitingRunHtml(offer, titleOf))
    .join('');

// The messages stay on the page while the cards beside them are drawn again, so what they say is read out, and
// the focus can go to them when the button used has gone.
const messageHtml = (id, classes, content) =>
  `<p class="run-message ${classes}" id="${id}" role="status" tabindex="-1">${content}</p>`;

/** The top of the screen: how the last answer went, then the runs to answer. */
export const waitingRunsHtml = (titleOf) =>
  `<div id="run-offers">${messageHtml(
    'run-offer-message',
    'scenario-card run-offer',
    answerMessageHtml(titleOf),
  )}<div id="run-offer-cards">${waitingCardsHtml(titleOf)}</div></div>`;

/** One run sent: who to, which and when, and how it stands. Never its score (MV-T). */
function sentRunHtml({ id, name, title, sentAt, isUnsent, refusal }) {
  let standing = `Sent ${escapeHtml(formatUpdatedDate(sentAt))}`;
  if (isUnsent) standing = refusal || 'On this phone: it goes once there is signal';
  const about = `${title}, to ${name}`;
  const buttons = refusal
    ? `${buttonHtml('run-offer-again', id, 'Try again', about)}${buttonHtml('run-offer-withdraw', id, 'Delete', about)}`
    : buttonHtml('run-offer-withdraw', id, 'Withdraw', about);
  return `<li class="run-sent"><p><b>${escapeHtml(name)}</b> · ${escapeHtml(title)}<small>${standing}</small></p>
    <div class="skills-chips">${buttons}</div></li>`;
}

/** The runs this person sent that wait for an answer, folded; open when one could not go. */
export function sentFoldHtml() {
  const runs = sentRuns();
  return runs.length
    ? foldHtml(
        `Sent, waiting for an answer (${runs.length})`,
        `<ul class="run-sent-list">${runs.map(sentRunHtml).join('')}</ul>${noteHtml(
          `One leaves this list once it is answered, or after ${RUN_WAITS_DAYS} days. Only they can see how it went.`,
        )}`,
        runs.some(({ refusal }) => refusal),
      )
    : '';
}

/** The runs sent, under what the last one taken back or tried again came to. */
export const sentRunsHtml = () =>
  `<div id="run-sent">${messageHtml('run-sent-message', 'scenario-card', escapeHtml(state.runSentMessage))}<div
    id="run-sent-fold">${sentFoldHtml()}</div></div>`;

/* ---------- Who a run is for ---------- */

/** Who was picked, with the way to change it. */
const pickedHtml = ({
  name,
}) => `<div class="run-person"><p><b>${escapeHtml(name || 'Someone')}</b><small>They
  get a request, and it goes in their record once they add it.</small></p><button class="skills-small-button" type="button"
  data-action="run-person-clear">Change</button></div>`;

/** Everyone listed before anything is typed: all at once, or folded by shift colour when there are many. */
function everyoneHtml(people) {
  if (people.length <= LISTED_AT_ONCE) return cardsHtml(people, PICK);
  return crewGroups(people, null, savedDaysOff().roster?.shift)
    .others.map(
      (
        group,
      ) => `<details class="picker-group"><summary class="picker-group__name">${group.heading}<span
        class="picker-group__count">${group.people.length}</span></summary>${cardsHtml(group.people, PICK)}</details>`,
    )
    .join('');
}

/** What a whole email leads to: Find, who has it, or why not; '' when it isn't one. */
function lookupHtml(search) {
  const found = state.runPersonFound?.text === search ? state.runPersonFound.value : null;
  if (typeof found === 'string') return noteHtml(escapeHtml(found));
  if (found) return cardsHtml([{ ...found, name: found.name || search }], PICK);
  return isEmailAddress(search)
    ? `<p><button class="skills-small-button" type="button" data-action="run-person-find">Find
        ${escapeHtml(search)}</button></p>`
    : '';
}

/** Those the search lists for what is typed, or what to do when there are none. */
function peopleHtml(search) {
  const people = crewPeople();
  if (people === null) return noteHtml('Finding the people you work with…');
  if (search) return lookupHtml(search) + cardsHtml(matchingPeople(people, search, []), PICK);
  if (hasCrewFailed()) {
    return `${noteHtml('Your people can’t be listed without signal. What you have filled in is kept on this phone.')}
      <button class="skills-small-button" type="button" data-action="run-people-again">Try again</button>`;
  }
  return everyoneHtml(people);
}

/** The search for who a run is for: those you can find by name, anyone else by their whole email. */
export function runPersonHtml() {
  if (state.runPerson) return pickedHtml(state.runPerson);
  const search = (state.pickerSearch[RUN_SEARCH] || '').trim();
  return `<div class="run-person-search"><input class="text-input picker-search" id="run-person-search" type="search"
    autocomplete="off" data-picker="${RUN_SEARCH}" value="${escapeHtml(search)}" aria-label="Name or email of who it is for"
    placeholder="Name, or their whole email"><div class="crew-list">${peopleHtml(search)}</div>
    ${search ? '' : '<p class="scenario-intro">Type their whole email to find anyone with an account.</p>'}</div>`;
}
