/*
 * The learning log's screens (feature 30, SK-AB, docs/skills-log.md): the APC year's list with
 * its totals, the learner's own target and the exports (CSV, and a printable page that can be
 * saved as a PDF); and the entry form, laid out like Te Kaunihera's CPD template with a short
 * reflection. Optional, and never says what counts. Drawn from the state.
 * Depends on state.js, logic.js, learningLog.js, learningLogState.js, skillsLogState.js,
 * guidelines.js, guidelinePickerView.js, skillsView.js and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml } from '../logic.js';
import { guidelines, guidelineById } from '../guidelines.js';
import {
  apcYearShifted,
  entriesInYear,
  yearTotals,
  hoursText,
  domainNames,
} from '../learningLog.js';
import { learningEntries } from '../learningLogState.js';
import { logSettings } from '../skillsLogState.js';
import { guidelinePickerHtml } from './guidelinePickerView.js';
import { toggleHtml } from './skillsView.js';
import {
  SKILLS_HASH,
  LEARNING_HASH,
  LEARNING_NOTE,
  LEARNING_DOMAINS,
  LEARNING_STEP_MINUTES,
  REFLECTION_PROMPTS,
  MAX_LEARNING_TEXT,
} from '../constants.js';

const app = document.getElementById('app');
const MINUTE_CHOICES = [0, 15, 30, 45];
const DATE_FORMAT = { day: 'numeric', month: 'short', year: 'numeric' };

/** The APC year being shown. */
export const shownYear = () => apcYearShifted(Date.now(), state.learningYearOffset);

/** "Learning log" totals for the year, with the learner's own target if they set one. */
function totalsHtml(totals) {
  const { learningTarget } = logSettings();
  const of = (minutes, target) =>
    target ? `${hoursText(minutes)} of ${target} h` : hoursText(minutes);
  return `<div class="skills-tiles skills-tiles--two"><div class="skills-tile"><b>${of(
    totals.minutes,
    learningTarget.hours,
  )}</b><span>Logged</span></div><div class="skills-tile"><b>${of(
    totals.culture,
    learningTarget.culture,
  )}</b><span>Relating to culture</span></div></div>`;
}

/** The learner's own target, optional: whole hours, typed, then Save. */
function targetHtml() {
  const { learningTarget } = logSettings();
  const box = (id, label, value) => `<label class="skills-field">${label}<input class="text-input"
    id="${id}" type="number" inputmode="numeric" min="0" max="200" step="1" value="${value || ''}"
    placeholder="None"></label>`;
  return `<details class="skills-card learning-target"><summary>Your own target (optional)</summary>
    <p class="skills-note">Set it yourself if you want one: the app doesn’t say what Te Kaunihera
    requires. Check their current requirements.</p><div class="skills-basics">${box(
      'learning-target-hours',
      'Hours a year',
      learningTarget.hours,
    )}${box('learning-target-culture', 'Of them, culture', learningTarget.culture)}</div>
    <button class="skills-small-button" type="button" data-action="learning-target-save">Save target</button></details>`;
}

/** One entry in the list; tapping opens it. */
const entryRowHtml = (entry) => `<li><button class="skills-entry" type="button"
    data-action="learning-edit" data-entry="${escapeHtml(entry.entryId)}"><span><b>${escapeHtml(
      entry.title,
    )}</b><small>${new Date(entry.at).toLocaleDateString('en-NZ', DATE_FORMAT)} · ${hoursText(
      entry.minutes,
    )} · ${escapeHtml(domainNames(entry.domains, ' · '))}${entry.culture ? ' · Culture' : ''}</small></span><span
    aria-hidden="true">›</span></button></li>`;

/** The printable record: the template's columns, oldest first, shown only when printing. */
function printHtml(entries, year, totals) {
  const rows = [...entries]
    .sort((a, b) => a.at - b.at)
    .map(
      (entry) => `<tr><td>${escapeHtml(entry.title)}</td><td>${escapeHtml(entry.provider)}</td>
      <td>${new Date(entry.at).toLocaleDateString('en-NZ', DATE_FORMAT)}</td><td>${escapeHtml(
        domainNames(entry.domains, '; '),
      )}</td><td>${entry.culture ? 'Yes' : 'No'}</td><td>${entry.certificate ? 'Yes' : 'No'}</td>
      <td>${hoursText(entry.minutes)}</td><td>${escapeHtml(entry.description)}${REFLECTION_PROMPTS.map(
        ({ id, label }) =>
          entry.reflection[id]
            ? `<p><b>${escapeHtml(label)}</b> ${escapeHtml(entry.reflection[id])}</p>`
            : '',
      ).join('')}</td></tr>`,
    )
    .join('');
  return `<section class="learning-print" aria-hidden="true"><h1>Learning log, APC year ${year.label}</h1>
    <p>${hoursText(totals.minutes)} in all, ${hoursText(totals.culture)} relating to culture.</p>
    <table><thead><tr><th>Title</th><th>Provider</th><th>Date</th><th>Domain</th><th>Culture</th>
    <th>Certificate</th><th>Time</th><th>Description and reflection</th></tr></thead><tbody>${rows}</tbody></table></section>`;
}

/** Draws the learning log: the year, its totals, own target, entries and exports. */
export function renderLearningLog() {
  const year = shownYear();
  const entries = entriesInYear(learningEntries(), year);
  const totals = yearTotals(entries);
  const message = state.skillsMessage
    ? `<p class="skills-message" role="status">${escapeHtml(state.skillsMessage)}</p>`
    : '';
  state.skillsMessage = '';
  const next =
    state.learningYearOffset < 0
      ? `<button class="skills-small-button" type="button" data-action="learning-year" data-step="1"
        aria-label="Next APC year">›</button>`
      : '';
  const list = entries.length
    ? `<ul class="skills-list">${entries.map(entryRowHtml).join('')}</ul>`
    : '<p class="skills-note">Nothing logged in this APC year.</p>';
  const exports = entries.length
    ? `<div class="skills-chips"><button class="skills-small-button" type="button"
        data-action="learning-csv">Download CSV</button><button class="skills-small-button"
        type="button" data-action="learning-print">Print or save as PDF</button></div>`
    : '';
  app.innerHTML = `<a class="back-link" href="#${SKILLS_HASH}">‹ Skills</a>
    <main class="page-padding skills-screen learning-screen">
    <div class="skills-heading"><h1>Learning log</h1><button class="skills-log-button" type="button"
      data-action="learning-new">+ Add</button></div>
    <p class="skills-note">${LEARNING_NOTE}</p>${message}
    <div class="learning-year"><button class="skills-small-button" type="button" data-action="learning-year"
      data-step="-1" aria-label="Previous APC year">‹</button><b>APC year ${year.label}</b>
      <small>1 April to 31 March</small>${next}</div>
    ${totalsHtml(totals)}${list}${exports}${targetHtml()}</main>${printHtml(entries, year, totals)}`;
}

/* ---------- The form ---------- */

/** The date as a value for a date box. */
function dateValue(time) {
  const date = new Date(time);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

/** A text box or a longer one for a field of the draft. */
function textFieldHtml(field, label, value, long = false, extra = '') {
  const box = long
    ? `<textarea class="text-input" rows="3" maxlength="${MAX_LEARNING_TEXT}" data-learning-text="${field}"${extra}>${escapeHtml(value)}</textarea>`
    : `<input class="text-input" type="text" maxlength="120" data-learning-text="${field}" value="${escapeHtml(value)}"${extra}>`;
  return `<label class="skills-field">${label}${box}</label>`;
}

/** The time it took: hours and a quarter of an hour (the template rounds to 15 minutes). */
function timeHtml(draft) {
  const hours = Math.floor(draft.minutes / 60);
  const rest = draft.minutes % 60;
  const minutes = MINUTE_CHOICES.map(
    (value) => `<option value="${value}"${value === rest ? ' selected' : ''}>${value} min</option>`,
  ).join('');
  return `<fieldset class="skills-field learning-time"><legend>Time it took</legend><div class="skills-basics">
    <label class="skills-field">Hours<input class="text-input" id="learning-hours" type="number"
      inputmode="numeric" min="0" max="40" step="1" value="${hours}"></label>
    <label class="skills-field">Minutes<select class="text-input" id="learning-minutes"
      data-step="${LEARNING_STEP_MINUTES}">${minutes}</select></label></div></fieldset>`;
}

/** One guideline linked to the entry: its name, "Add to Learn next", remove. */
function guidelineRowHtml(id, draft) {
  const guideline = guidelineById(id);
  if (!guideline) return '';
  return `<li class="skills-item"><div class="skills-item__top"><a class="skills-guideline-link"
    href="#${escapeHtml(id)}">${escapeHtml(guideline.n)} ${escapeHtml(guideline.t)}</a><button
    class="skills-remove" type="button" data-action="learning-remove-guideline" data-guideline="${escapeHtml(id)}"
    aria-label="Remove this guideline">×</button></div><div class="skills-chips">${toggleHtml(
      'Add to Learn next',
      draft.learn.includes(id),
      'learning-learn',
      `data-guideline="${escapeHtml(id)}"`,
    )}</div></li>`;
}

/** Guidelines for further learning, each can go to Learn next. */
function guidelinesHtml(draft) {
  const picker = draft.pickerOpen
    ? guidelinePickerHtml({
        name: 'learning-guideline',
        guidelines: guidelines.map((g) => ({ id: g.id, number: g.n, title: g.t, section: g.sec })),
        action: 'learning-add-guideline',
        label: 'Search guidelines to add',
      })
    : '';
  return `<section class="skills-section"><h2 class="skills-label">Guidelines</h2><ul
    class="skills-items">${draft.guidelines.map((id) => guidelineRowHtml(id, draft)).join('')}</ul>
    <div class="skills-chips">${toggleHtml(draft.pickerOpen ? 'Close search' : 'Add a guideline', draft.pickerOpen, 'learning-picker')}</div>${picker}</section>`;
}

/** Draws the learning log's form for state.learningDraft. */
export function renderLearningForm() {
  const draft = state.learningDraft;
  const domains = LEARNING_DOMAINS.map((domain) =>
    toggleHtml(
      domain.name,
      (draft.domains || []).includes(domain.id),
      'learning-domain',
      `data-domain="${domain.id}"`,
    ),
  ).join('');
  const reflection = REFLECTION_PROMPTS.map((prompt) =>
    textFieldHtml(`reflection.${prompt.id}`, prompt.label, draft.reflection[prompt.id], true),
  ).join('');
  const message = draft.message
    ? `<p class="skills-message skills-message--error" role="alert">${escapeHtml(draft.message)}</p>`
    : '';
  const remove = draft.entryId
    ? '<button class="skills-delete" type="button" data-action="learning-delete">Delete entry</button>'
    : '';
  app.innerHTML = `<a class="back-link" href="#${LEARNING_HASH}">‹ Learning log</a>
    <main class="page-padding skills-screen skills-form learning-form">
    <h1 class="skills-form__title">${draft.entryId ? 'Edit learning' : 'Add learning'}</h1>
    <p class="skills-note">${LEARNING_NOTE}</p>
    ${textFieldHtml('title', 'Title', draft.title)}${textFieldHtml('provider', 'Provider (optional)', draft.provider)}
    <label class="skills-field">Date<input class="text-input" id="learning-date" type="date"
      value="${dateValue(draft.at)}"></label>${timeHtml(draft)}
    <section class="skills-section"><h2 class="skills-label">Domains <small>one or more</small></h2><div
      class="skills-chips" role="group" aria-label="Domains">${domains}</div><div class="skills-chips">${toggleHtml(
        'Relates to culture',
        draft.culture,
        'learning-flag',
        'data-field="culture"',
      )}${toggleHtml('Certificate received', draft.certificate, 'learning-flag', 'data-field="certificate"')}</div></section>
    ${textFieldHtml('description', 'What it was (optional)', draft.description, true)}
    <section class="skills-section"><h2 class="skills-label">Reflection <small>optional</small></h2>${reflection}</section>
    ${guidelinesHtml(draft)}
    <div class="skills-footer"><p class="skills-notice">No names, NHI, addresses or dates of birth.</p>
    ${message}<button class="skills-save" type="button" data-action="learning-save">Save</button>${remove}</div></main>`;
}
