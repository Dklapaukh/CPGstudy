/*
 * The people on a Job or in a Simulation (features 30 and 57, docs/skills-log.md): each as a card with their
 * confirmed shift colour (SK-CW), the button that adds the first of them, and the search for someone, which
 * lists the shift working at the job's own time first. Markup only; skillsEvents.js handles the taps.
 * Depends on state.js, crewShift.js, daysOffState.js, sharedJobsState.js, sharedJobs.js, skillPeople.js, logic.js and
 * constants.js.
 */
import { state } from '../state.js';
import { escapeHtml, localDateTime } from '../logic.js';
import { savedDaysOff } from '../daysOffState.js';
import { crewPeople, knownShift, loadCrewPeopleOnce } from '../sharedJobsState.js';
import { matchingPeople, isEmailAddress } from '../sharedJobs.js';
import { hasAccount } from '../skillPeople.js';
import { shiftAt, shiftTitle, shiftName, crewGroups } from '../crewShift.js';
import { ENTRY_TYPE } from '../constants.js';

const SEARCH = 'skills-person';
const PERSON_ICON = `<svg class="log-add__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="8" r="4"/><path
  d="M3 20c0-4 3-6 7-6 1.5 0 2.8.3 4 .9M18 14v6M15 17h6"/></svg>`;

/** An entry as a noun, for the lines about the others on it: "job" or "simulation". */
export const nounOf = ({ type }) => (type === ENTRY_TYPE.SIMULATION ? 'simulation' : 'job');

/** The colour working at the job's own time ("When"), or null for a job with no time. */
const shiftOf = (draft) => shiftAt(localDateTime(draft.at));

/** The id of that colour, as the people are asked for; '' for none. */
export const crewColour = (draft) => shiftOf(draft)?.id || '';

/** The button that adds the first person: solid, so it stands out from the form's pale ones (SK-CW). */
export const addFirstPersonHtml = (label) =>
  `<button class="log-add log-add--strong" type="button" data-action="skills-picker"
    data-picker="person">${PERSON_ICON}<span>${label}</span></button>`;

/** A shift colour as a dot and its name, never colour alone; '' for someone with none confirmed. */
const shiftTagHtml = (shift) =>
  shiftName(shift)
    ? `<span class="shift-tag shift-tag--${shift}"><span class="shift-tag__dot" aria-hidden="true"></span>${shiftName(shift)}</span>`
    : '';

/** Someone on the job already: their name, their colour and, unless '', the × that takes them off. */
export const personCardHtml = (person, removeHtml) =>
  `<li class="crew-card"><b class="skills-person">${escapeHtml(person.name || 'Someone')}</b>${shiftTagHtml(
    knownShift(person.id),
  )}${removeHtml}</li>`;

/** Someone a search found, picked with one tap (`action`). */
const pickCardHtml = ({ person, name, shift }, action) =>
  `<li><button class="crew-card" type="button" data-action="${action}"
    data-person="${escapeHtml(person)}" data-name="${escapeHtml(name || '')}"><b
    class="skills-person">${escapeHtml(name || 'No name yet')}</b>${shiftTagHtml(shift)}</button></li>`;

export const cardsHtml = (people, action = 'skills-pick-person') =>
  `<ul class="crew-cards">${people.map((person) => pickCardHtml(person, action)).join('')}</ul>`;

const noteHtml = (text) => `<p class="skills-note" role="status">${text}</p>`;

/**
 * Everyone listed before anything is typed: those on the shift working, then each other colour and those on
 * none, folded under their own headings. `list` still holds those on the job, `free` does not.
 */
function groupsHtml(list, free, shift) {
  const { working, others } = crewGroups(free, shift?.id, savedDaysOff().roster?.shift);
  const isNobodyOn = shift && !list.some((person) => person.shift === shift.id);
  const first = isNobodyOn
    ? noteHtml(
        `No names to show for ${shift.name} shift. They show here once your own shift colour and theirs are confirmed.`,
      )
    : cardsHtml(working);
  const folded = others.map(
    ({ heading, people }) => `<details class="picker-group"><summary
      class="picker-group__name">${heading}<span class="picker-group__count">${people.length}</span></summary>${cardsHtml(people)}</details>`,
  );
  return first + folded.join('');
}

/** What a whole email typed in the search leads to: Find, who has it, or that nobody does; '' for no email. */
function lookupHtml(draft, search, taken) {
  // The last email looked up, while it is still the text in the search box.
  const found = draft.personFound?.text === search ? draft.personFound.value : null;
  if (typeof found === 'string') return noteHtml(escapeHtml(found));
  if (found && taken.includes(found.person)) {
    return noteHtml(`They’re already on this ${nounOf(draft)}.`);
  }
  if (found) {
    const shift = knownShift(found.person);
    return cardsHtml([{ ...found, name: found.name || search, shift }]);
  }
  return isEmailAddress(search) && state.isAccount
    ? `<button class="picker-row picker-row--plain" type="button" data-action="skills-find-email"><span
        class="picker-row__title">Find ${escapeHtml(search)}</span></button>`
    : '';
}

/** Those whose name holds what is typed, whatever their colour, and adding that name as it is. */
function matchesHtml(free, search) {
  const byName = search.includes('@')
    ? ''
    : `<button class="picker-row picker-row--plain" type="button" data-action="skills-name-person"><span
        class="picker-row__title">Add “${escapeHtml(search)}” by name only</span></button>`;
  return cardsHtml(matchingPeople(free, search, [])) + byName;
}

/** The search's title: the shift working at the job's time (SK-CW); the demo has no one to list. */
export function personPageTitle(draft) {
  const shift = state.isAccount ? shiftOf(draft) : null;
  return shift ? shiftTitle(shift) : 'Add someone';
}

/**
 * The search for someone on the job (owner, 21 and 28 Dec 2026): who is on the shift working then, the other
 * people you can find by name, anyone else by their whole email, or by name only (SK-AW); and a sign-up link
 * for someone without the app. The demo has no account to look people up with: names only.
 */
export function personPickerHtml(draft) {
  const search = (state.pickerSearch[SEARCH] || '').trim();
  const shift = state.isAccount ? shiftOf(draft) : null;
  const list = state.isAccount ? crewPeople(crewColour(draft)) : [];
  const taken = [state.trackerKey, ...draft.people.map((person) => person.id)];
  const free = matchingPeople(list || [], '', taken);
  let people = '';
  if (list === null) people = noteHtml('Finding the people you work with…');
  else if (search) people = matchesHtml(free, search);
  else if (state.isAccount) people = groupsHtml(list, free, shift);
  const hint = state.isAccount
    ? 'Type a name, or their whole email to find anyone with an account. No account? Type any name and add it by name only.'
    : 'Type their name to add them.';
  return `<input class="text-input picker-search" id="skills-person-search" type="search"
    autocomplete="off" data-picker="${SEARCH}" value="${escapeHtml(search)}"
    aria-label="Name or email" placeholder="Name, or their whole email">
    <div class="crew-list">${search ? lookupHtml(draft, search, taken) : ''}${people}</div>
    ${search ? '' : `<p class="skills-note">${hint}</p>`}
    <div class="skills-card skills-invite"><p><b>Not on the app?</b> Send them the link to make an
    account, then add them here.</p><button class="skills-small-button" type="button"
    data-action="skills-invite">Share the sign-up link</button>${draft.personMessage ? noteHtml(escapeHtml(draft.personMessage)) : ''}</div>`;
}

/** On the form, reads the colours of the people already on it, once for the job's shift; `redraw` shows them. */
export function loadShiftTags(draft, redraw) {
  if (!state.isAccount || !draft.people.some(hasAccount)) return;
  if (crewPeople(crewColour(draft)) === null) loadCrewPeopleOnce(crewColour(draft), redraw);
}
