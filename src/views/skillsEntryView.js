/*
 * One saved entry to read (feature 51, SK-CQ, docs/skills-log.md), laid out as "Entry saved" is: where a locked
 * entry opens. Its lock and what can still be done stand over everything it holds: the patient details on
 * this phone, skills, medicines, guidelines and notes; Delete is under it.
 * Depends on state.js, logic.js, skillsLogState.js, entryLock.js, skillPeople.js, guidelines.js,
 * debriefState.js, the other skills views and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml } from '../logic.js';
import { guidelineById } from '../guidelines.js';
import { patientOf, unsavedChanges } from '../skillsLogState.js';
import { lockStage, ownPartLocksAt, lockTimeInWords, LOCK_STAGE } from '../entryLock.js';
import { peopleForForm } from '../skillPeople.js';
import { namesInWords } from '../sharedJobs.js';
import { quoteInWords } from '../skillsLog.js';
import { debriefPartnerName } from '../debriefState.js';
import { checkFooterHtml } from './skillsExtrasView.js';
import {
  groupHtml,
  skillRows,
  medicineRows,
  changePromptHtml,
  ownPartWords,
} from './skillsSavedView.js';
import { lockNoteHtml } from './skillsView.js';
import {
  AGE_BANDS,
  CHILD_AGE_BANDS,
  CHILD_BAND,
  CREW_POSITIONS,
  ENTRY_TYPE,
  ENTRY_TYPE_NAMES,
  OUTCOMES,
  SEXES,
  SIMULATION_SETTINGS,
} from '../constants.js';

const app = document.getElementById('app');

/** The name of the choice `id` in a list of { id, name }, or ''. */
const nameIn = (list, id) => (list.find((item) => item.id === id) || { name: '' }).name;

/** The names of the others on an entry; a debrief's other person by the name they go by now. */
const namesOn = (entry) =>
  [
    ...(entry.debrief ? [debriefPartnerName(entry) || entry.people[0]?.name] : []),
    ...(entry.debrief ? [] : entry.people.map((person) => person.name)),
  ].filter(Boolean);

/** "Job, 26 Dec", with the year once it is another one. */
function titleText(entry) {
  const date = new Date(entry.at);
  const isThisYear = date.getFullYear() === new Date().getFullYear();
  const day = { day: 'numeric', month: 'short', ...(isThisYear ? {} : { year: 'numeric' }) };
  return `${ENTRY_TYPE_NAMES[entry.type].tab}, ${date.toLocaleDateString('en-NZ', day)}`;
}

/** "10:05 am · On care · With Kim". */
function detailsText(entry) {
  const names = namesOn(entry);
  const isDebrief = entry.debrief || (entry.debriefNotes && !entry.debriefPrivate && names.length);
  return [
    new Date(entry.at).toLocaleTimeString('en-NZ', { hour: 'numeric', minute: '2-digit' }),
    entry.type === ENTRY_TYPE.JOB ? nameIn(CREW_POSITIONS, entry.crew) : '',
    entry.type === ENTRY_TYPE.SIMULATION ? nameIn(SIMULATION_SETTINGS, entry.setting) : '',
    names.length ? `${isDebrief ? 'Debrief with' : 'With'} ${namesInWords(names)}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

/** The patient details this phone holds, as a few words: "65+, female. Chest pain. Status 3 on scene." */
function patientRows(entry) {
  const patient = patientOf(entry.entryId);
  if (!patient) return [];
  const { ageBand, childBand, statusScene, statusHospital } = patient;
  const years = ageBand === CHILD_BAND ? nameIn(CHILD_AGE_BANDS, childBand) : '';
  const who = [
    nameIn(AGE_BANDS, ageBand),
    years && `${years} years`.replace(/^(Under 1|1 year) years$/, '$1'),
    nameIn(SEXES, patient.sex).toLowerCase(),
  ];
  const text = [
    who.filter(Boolean).join(', '),
    patient.complaint.trim().replace(/\.$/, ''),
    statusScene && `Status ${statusScene} on scene`,
    nameIn(OUTCOMES, patient.outcome),
    statusHospital && `Status ${statusHospital} at hospital`,
  ]
    .filter(Boolean)
    .map((part) => `${part[0].toUpperCase()}${part.slice(1)}.`)
    .join(' ');
  return text ? [escapeHtml(text)] : [];
}

/** The guidelines with these ids as links to their pages, each with its note. */
const guidelineRows = (list) =>
  list
    .filter(({ id }) => guidelineById(id))
    .map(({ id, why }) => {
      const { n, t } = guidelineById(id);
      const note = why ? `<small>${escapeHtml(why)}</small>` : '';
      return `<a href="#${escapeHtml(id)}">${escapeHtml(n)} ${escapeHtml(t)}</a>${note}`;
    });

/** A longer text as one row, its lines kept. */
const textRows = (text) =>
  text ? [`<span class="log-entry__text">${escapeHtml(text)}</span>`] : [];

/** Everything the entry holds, in the form's order. */
function summaryHtml(entry) {
  const debrief = (entry.debriefNotes || []).map(
    ({ heading, text }) => `<small>${escapeHtml(heading)}</small>${textRows(text)}`,
  );
  const quotes = (entry.quotes || []).map((quote) => escapeHtml(quoteInWords(quote)));
  return [
    groupHtml('Patient, on this phone only', patientRows(entry)),
    groupHtml('Skills', skillRows(entry, true)),
    groupHtml('Medicines', medicineRows(entry, true)),
    groupHtml('Guidelines used', guidelineRows(entry.guidelines)),
    groupHtml('Learn next', guidelineRows(entry.learn.map((id) => ({ id })))),
    groupHtml('Debrief', debrief),
    groupHtml('Memorable quotes', quotes),
    groupHtml('Notes', textRows(entry.notes)),
    groupHtml('Team lesson', textRows(entry.lesson)),
    groupHtml('Private notes, only you see these', textRows(entry.privateNotes)),
  ].join('');
}

/** What is said of the lock, and what can still be done. */
function lockHtml(entry) {
  const stage = lockStage(entry);
  if (stage === LOCK_STAGE.OPEN) return changePromptHtml(entry);
  const own =
    stage === LOCK_STAGE.OWN
      ? ` You can still add your own ${ownPartWords(entry)} until ${lockTimeInWords(ownPartLocksAt(entry))}.`
      : '';
  const add = own
    ? `<button class="skills-small-button" type="button" data-action="skills-saved-change"
        data-entry="${escapeHtml(entry.entryId)}">Add my ${ownPartWords(entry)} ›</button>`
    : '';
  return `${lockNoteHtml(`Locked: entries can’t be changed after 24 hours.${own}`)}${add}`;
}

/**
 * Changes typed into this entry that were not saved before it locked: what they were, with the text to
 * copy, until the person has done with them.
 */
function lateChangesHtml(entry) {
  const draft = state.lateDraft;
  if (!draft || draft.lateEntryId !== entry.entryId) return '';
  const { words, texts } = unsavedChanges(draft, entry);
  const boxes = texts
    .map(
      ([name, text]) =>
        `<div><small>${escapeHtml(name)}</small><p class="log-entry__text">${escapeHtml(text)}</p></div>`,
    )
    .join('');
  const copy = texts.length
    ? `<button class="skills-small-button" type="button" data-action="skills-late-copy">${
        draft.isCopied ? 'Copied ✓' : 'Copy the text'
      }</button>`
    : '';
  const problem = draft.message
    ? `<p class="skills-message skills-message--error" role="alert">${escapeHtml(draft.message)}</p>`
    : '';
  return `<section class="log-late" aria-label="Changes not saved"><p role="status"><b>Your changes weren’t saved
    in time.</b> This entry has locked, so they can’t go in it. ${escapeHtml(words)}</p>${boxes}${problem}${copy}<button
    class="log-saved__change" type="button" data-action="skills-late-drop">Drop these changes</button></section>`;
}

/** Whether a mentor or a supervisor has confirmed it. */
function confirmedHtml(entry) {
  if (entry.confirmed || (entry.debrief && entry.debrief.confirmed)) {
    return '<p class="skills-check">Confirmed by your mentor ✓</p>';
  }
  if (entry.debrief) return '';
  const { skills } = peopleForForm(entry);
  return checkFooterHtml({
    entryId: entry.entryId,
    type: entry.type,
    checkSent: entry.checkSent,
    skills,
    isReading: true,
  });
}

/** Draws one saved entry to read. */
export function renderEntry(entry) {
  const message = state.skillsMessage
    ? `<p class="skills-message" role="status">${escapeHtml(state.skillsMessage)}</p>`
    : '';
  state.skillsMessage = '';
  const problem = state.entryProblem
    ? `<p class="skills-message skills-message--error" role="alert">${escapeHtml(state.entryProblem)}</p>`
    : '';
  const noun = entry.debrief ? 'debrief' : 'entry';
  app.innerHTML = `<main class="skills-screen log-saved log-entry"><header class="log-saved__header"><h1>${titleText(
    entry,
  )}</h1><p>${escapeHtml(detailsText(entry))}</p></header>
    <div class="log-saved__body">${message}${lateChangesHtml(entry)}${lockHtml(entry)}
    <section class="log-saved__summary" aria-label="What the entry holds">${summaryHtml(entry)}</section>
    ${confirmedHtml(entry)}${problem}<button class="skills-delete" type="button" data-action="skills-entry-delete"
      data-entry="${escapeHtml(entry.entryId)}">Delete ${noun}</button></div>
    <div class="skills-save-bar"><button class="skills-save" type="button" data-action="skills-entry-done">Done</button></div></main>`;
}
