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
const groupHtml = (title, rows) =>
  rows.length
    ? `<div class="log-saved__group"><h2>${title}</h2><ul>${rows
        .map((row) => `<li>${row}</li>`)
        .join('')}</ul></div>`
    : '';

/** Each skill saved: its name, and who did it. */
function skillRows(entry) {
  const { people, skills } = peopleForForm(entry);
  const nameOf = (id) => (people.find((person) => person.id === id) || {}).name || 'Someone';
  return skills.map((skill) => {
    const parts =
      entry.type === ENTRY_TYPE.SCENARIO ? 'Talked through' : partsInWords(skill, nameOf);
    return `<b>${escapeHtml(skillName(skill))}</b><small>${escapeHtml(parts)}</small>`;
  });
}

/** Each medicine saved: its name and indication. */
const medicineRows = (entry) =>
  entry.meds.map(
    (medicine) =>
      `<b>${escapeHtml(medicine.medicine)}</b>${indicationHtml(
        medicine.indication || 'Outside the guidelines',
        medicine.guideline,
      )}`,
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
function linesHtml({ asked, toldOfChange, missed, problem, debriefWith }) {
  const lines = [
    debriefWith ? `It’s in ${debriefWith}’s Skills and in Mentoring › Debriefs too.` : '',
    asked.length ? `${namesInWords(asked)} will be asked to add this to their log.` : '',
    toldOfChange.length ? `${namesInWords(toldOfChange)} will be offered your change.` : '',
    missed ? `Learn next is full, so ${plural(missed, 'guideline')} wasn’t added.` : '',
    problem,
  ].filter(Boolean);
  return lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('');
}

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
    <button class="log-saved__change" type="button" data-action="skills-saved-change">Change this entry</button></div>
    <div class="skills-save-bar"><button class="skills-save" type="button" data-action="skills-saved-done">Done</button></div></main>`;
}
