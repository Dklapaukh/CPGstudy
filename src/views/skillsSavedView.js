/*
 * "Entry saved" (feature 30, SK-BV, docs/skills-log.md): the screen in the form's place after a
 * save, so nobody wonders whether it worked: what was saved, who will hear of it, and what can be
 * done next. Drawn from state.savedEntry (skillsEvents.js, showSaved) and the entry itself.
 * Depends on state.js, logic.js, skillsLogState.js, skillPeople.js, sharedJobs.js, the other
 * skills views and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import { logEntries, skillName } from '../skillsLogState.js';
import { lockStage, locksAt, ownPartLocksAt, lockTimeInWords, LOCK_STAGE } from '../entryLock.js';
import { peopleForForm, partsInWords } from '../skillPeople.js';
import { namesInWords } from '../sharedJobs.js';
import { checkFooterHtml } from './skillsExtrasView.js';
import { indicationHtml } from './skillsPickerView.js';
import { ENTRY_TYPE, ENTRY_TYPE_NAMES } from '../constants.js';

const app = document.getElementById('app');

const TICK = `<svg class="log-saved__tick" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44"
  r="44"/><path d="M26 45l12 12 25-27"/></svg>`;

/** The entry the screen is about, or undefined when it has gone. */
export const savedEntryShown = () =>
  state.savedEntry && logEntries().find((entry) => entry.entryId === state.savedEntry.entryId);

/** "Job, 25 Dec, 7:55 am." */
function whenText(entry) {
  const date = new Date(entry.at);
  const day = date.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' });
  const time = date.toLocaleTimeString('en-NZ', { hour: 'numeric', minute: '2-digit' });
  return `${ENTRY_TYPE_NAMES[entry.type].tab}, ${day}, ${time}.`;
}

/** One group of what was saved, or '' when there is none. */
export const groupHtml = (title, rows) =>
  rows.length
    ? `<div class="log-saved__group"><h2>${title}</h2><ul>${rows
        .map((row) => `<li>${row}</li>`)
        .join('')}</ul></div>`
    : '';

/** A note under its row, or ''. */
const noteLine = (text) => (text ? `<small>${escapeHtml(text)}</small>` : '');

/** Each skill saved: its name, and who did it; `withNotes` its note too. */
export function skillRows(entry, withNotes = false) {
  const { people, skills } = peopleForForm(entry);
  const nameOf = (id) => (people.find((person) => person.id === id) || {}).name || 'Someone';
  return skills.map((skill) => {
    const parts =
      entry.type === ENTRY_TYPE.SCENARIO ? 'Talked through' : partsInWords(skill, nameOf);
    return `<b>${escapeHtml(skillName(skill))}</b><small>${escapeHtml(parts)}</small>${withNotes ? noteLine(skill.complication) : ''}`;
  });
}

/** Each medicine saved: its name and indication; `withNotes` its note too. */
export const medicineRows = (entry, withNotes = false) =>
  (entry.meds || []).map(
    (medicine) =>
      `<b>${escapeHtml(medicine.medicine)}</b>${indicationHtml(
        medicine.indication || 'Outside the guidelines',
        medicine.guideline,
      )}${withNotes ? noteLine(medicine.note) : ''}`,
  );

/** "3 used, 1 for Learn next". */
function guidelineRows(entry) {
  const parts = [
    entry.guidelines.length ? `${entry.guidelines.length} used` : '',
    entry.learn.length ? `${entry.learn.length} for Learn next` : '',
  ].filter(Boolean);
  return parts.length ? [parts.join(', ')] : [];
}

/** What was written besides: "Debrief notes, additional notes". */
function noteRows(entry) {
  const parts = [
    (entry.debriefNotes || []).length ? 'debrief notes' : '',
    entry.notes ? 'additional notes' : '',
    entry.lesson ? 'a lesson for the team' : '',
    entry.privateNotes ? 'private notes' : '',
    (entry.quotes || []).length ? plural(entry.quotes.length, 'memorable quote') : '',
  ].filter(Boolean);
  const text = parts.join(', ');
  return text ? [text[0].toUpperCase() + text.slice(1)] : [];
}

/** The lines under the summary: who hears of it, and anything that did not go as planned. */
function linesHtml({ asked, toldOfChange, missed, problem, debriefWith, isOnlyInYours }) {
  const lines = [
    debriefWith ? `It’s in ${debriefWith}’s Skills and in Mentoring › Debriefs too.` : '',
    asked.length ? `${namesInWords(asked)} will be asked to add this to their log.` : '',
    toldOfChange.length ? `${namesInWords(toldOfChange)} will be offered your change.` : '',
    isOnlyInYours ? 'This job has locked, so what you changed is only in your copy.' : '',
    missed ? `Learn next is full, so ${plural(missed, 'guideline')} wasn’t added.` : '',
    problem,
  ].filter(Boolean);
  return lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('');
}

/** The button that opens an entry, or once it is locked this person's own part of it, in the form. */
const changeButtonHtml = (entryId, label) =>
  `<button class="log-saved__change" type="button" data-action="skills-saved-change"
    data-entry="${escapeHtml(entryId)}">${label}</button>`;

/** Until when an entry can be changed, and the button that does (feature 51); '' once it can't be. */
export function changePromptHtml(entry) {
  const stage = lockStage(entry);
  if (stage === LOCK_STAGE.LOCKED) return '';
  if (stage === LOCK_STAGE.OPEN) {
    return `<p>You can change this until ${lockTimeInWords(locksAt(entry))}.</p>${changeButtonHtml(
      entry.entryId,
      'Change this entry',
    )}`;
  }
  const own = ownPartWords(entry);
  return `<p>It’s locked now, but you can change your own ${own} until ${lockTimeInWords(
    ownPartLocksAt(entry),
  )}.</p>${changeButtonHtml(entry.entryId, `Change my ${own}`)}`;
}

/** A person's own part of an entry, in words: a simulation has no patient. */
export const ownPartWords = ({ type }) =>
  type === ENTRY_TYPE.JOB ? 'patient details or private notes' : 'private notes';

/** Draws the "Entry saved" screen for state.savedEntry. */
export function renderEntrySaved() {
  const entry = savedEntryShown();
  const saved = state.savedEntry;
  const { skills } = peopleForForm(entry);
  const title = saved.isKept ? 'Entry saved' : 'Not kept on this phone yet';
  const where = saved.isKept
    ? 'It’s in your Skills.'
    : 'Its storage is full: keep the app open until the entry has been sent, and free up some space. Patient details may be lost.';
  const summary = [
    groupHtml('Skills', skillRows(entry)),
    groupHtml('Medicines', medicineRows(entry)),
    groupHtml('Guidelines', guidelineRows(entry)),
    groupHtml('Notes', noteRows(entry)),
  ].join('');
  const error = saved.message
    ? `<p class="skills-message skills-message--error" role="alert">${escapeHtml(saved.message)}</p>`
    : '';
  app.innerHTML = `<main class="skills-screen log-saved"><header class="log-saved__header" role="status">${
    saved.isKept ? TICK : ''
  }<h1>${title}</h1><p>${whenText(entry)} ${where}</p></header>
    <div class="log-saved__body"><section class="log-saved__summary" aria-label="What was saved">${summary}</section>
    ${linesHtml(saved)}${error}${entry.debrief ? '' : checkFooterHtml({ ...saved, type: entry.type, skills })}
    ${changePromptHtml(entry)}</div>
    <div class="skills-save-bar"><button class="skills-save" type="button" data-action="skills-saved-done">Done</button></div></main>`;
}
