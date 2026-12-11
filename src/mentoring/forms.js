/*
 * The mentoring space's forms (feature 31, docs/mentoring.md): adding and changing each kind of
 * item, a goal's check-in, a to-discuss item's answer, and the pair's debrief structure. A form
 * is <form data-form="kind" data-id="item id or ''">; main.js reads its named fields.
 * Depends on items.js, markup.js and logic.js.
 */
import {
  KIND,
  GOAL_TYPE,
  SMART_PARTS,
  MAX_HEADINGS,
  MAX_DEBRIEF_GUIDELINES,
  MAX_STEPS,
  NEW_STRUCTURE_ROWS,
  MAX_TITLE_LENGTH,
  debriefHeadings,
  structureSteps,
  guidelineLabel,
  textOf,
  todayDate,
} from './items.js';
import { button, problemHtml, field, textArea, textBox, submitHtml } from './markup.js';
import { escapeHtml } from '../logic.js';

export const GUIDELINE_OPTIONS_ID = 'ms-guideline-options';
const PRIVACY_NOTE =
  'Leave out anything that could identify a patient: names, addresses, dates of birth, NHIs, ' +
  'exact times and places.';

/** A goal's fields: broad or SMART (MS-N). Both sets are drawn; CSS shows the chosen one. */
function goalFields(body) {
  const isSmart = body.type === GOAL_TYPE.SMART;
  const choice = (value, label, checked) =>
    `<label class="ms-choice"><input type="radio" name="type" value="${value}"
      ${checked ? 'checked' : ''}> ${label}</label>`;
  const smartParts = SMART_PARTS.map((part) =>
    field(part.label, textArea(part.name, textOf(body[part.name]), 2)),
  ).join('');
  return `<fieldset class="ms-goal-type"><legend>Kind of goal</legend>
      ${choice(GOAL_TYPE.BROAD, 'Broad', !isSmart)}${choice(GOAL_TYPE.SMART, 'SMART', isSmart)}
    </fieldset>
    ${field('Goal', textBox('title', textOf(body.title)))}
    <div class="ms-goal-broad">${field('What it means', textArea('detail', textOf(body.detail)))}</div>
    <div class="ms-goal-smart">${smartParts}</div>
    ${field('Target date <span class="ms-goal-broad">(optional)</span><span class="ms-goal-smart">(time-bound)</span>', textBox('due', textOf(body.due), 'date'))}`;
}

/** The guideline boxes of a debrief: each searches the guidelines as you type (MS-P). */
function guidelineBoxes(body, guidelines) {
  const saved = (Array.isArray(body.guidelines) ? body.guidelines : [])
    .map((id) => guidelines.find((guideline) => guideline.id === id))
    .filter(Boolean)
    .map(guidelineLabel);
  const list = ` list="${GUIDELINE_OPTIONS_ID}" autocomplete="off"`;
  const boxes = Array.from({ length: MAX_DEBRIEF_GUIDELINES }, (_, index) =>
    textBox(`guideline-${index}`, saved[index] || '', 'search', list),
  ).join('');
  return `<div class="ms-field"><span>Guidelines to review</span>
    <p class="ms-muted">Type a number or a name and pick it from the list.</p>${boxes}</div>`;
}

/** A debrief's fields: the date, a box per heading (the saved debrief's, then the pair's) and
 * the guidelines to review. */
function debriefFields(body, view) {
  const saved = Array.isArray(body.notes) ? body.notes : [];
  const headings = debriefHeadings(view.items);
  const allHeadings = [...new Set([...saved.map((note) => note.heading), ...headings])];
  const boxes = allHeadings
    .map((heading, index) => {
      const note = saved.find((item) => item.heading === heading);
      return `<input type="hidden" name="heading-${index}" value="${escapeHtml(heading)}">
        ${field(escapeHtml(heading), textArea(`note-${index}`, note ? textOf(note.text) : '', 2))}`;
    })
    .join('');
  return `<p class="ms-privacy">${PRIVACY_NOTE}</p>
    ${field('Date of the job', textBox('date', textOf(body.date) || todayDate(), 'date'))}
    ${boxes}${guidelineBoxes(body, view.guidelines)}`;
}

/**
 * One row of a structure's form (MS-T): a box for the step, and a tick that makes it a
 * sub-step under the row above (drawn indented). main.js adds rows with "+ Add a row".
 */
export const stepRowHtml = (index, step) => `<div class="ms-step-row">
    <input class="ms-input" name="step-${index}" value="${escapeHtml(step.text)}"
      maxlength="${MAX_TITLE_LENGTH * 2}" aria-label="Row ${index + 1}">
    <label class="ms-step-sub" title="A sub-step of the row above"><input type="checkbox"
      name="sub-${index}"${step.sub ? ' checked' : ''}${index === 0 ? ' disabled' : ''}>
      Sub-step</label></div>`;

/** A structure's fields: its name, then a row per step, as the debrief structure (MS-T). */
function structureFields(body) {
  const saved = structureSteps(body);
  const rows = [...saved];
  while (rows.length < Math.max(NEW_STRUCTURE_ROWS, saved.length + 1)) {
    rows.push({ text: '', sub: false });
  }
  const shown = rows.slice(0, MAX_STEPS);
  return `${field('Name, for example “Primary survey”', textBox('title', textOf(body.title)))}
    <div class="ms-field"><span>Steps</span>
      <p class="ms-muted">One step per row; tick Sub-step to put a row under the one above.
        Leave a row empty to drop it.</p>
      <div class="ms-steps-edit">${shown.map((step, index) => stepRowHtml(index, step)).join('')}</div>
      ${shown.length < MAX_STEPS ? button('add-step', '+ Add a row', '', 'ms-link-button') : ''}
    </div>`;
}

/** The fields of an item's form, filled from `body` (empty for a new item). */
function formFields(kind, body, view) {
  switch (kind) {
    case KIND.SESSION:
      return (
        field('Date', textBox('date', textOf(body.date) || todayDate(), 'date')) +
        field('What we did, in a line or two', textArea('text', textOf(body.text), 2))
      );
    case KIND.GOAL:
      return goalFields(body);
    case KIND.DEBRIEF:
      return debriefFields(body, view);
    case KIND.RESOURCE:
      return (
        field('Title', textBox('title', textOf(body.title))) +
        field('Web address (optional)', textBox('url', textOf(body.url), 'url')) +
        field('Note (optional)', textArea('text', textOf(body.text), 2))
      );
    case KIND.STRUCTURE:
      return structureFields(body);
    default:
      return field('Note', textArea('text', textOf(body.text)));
  }
}

/** An add or change form. `item` is null for a new one. */
export function itemFormHtml(kind, item, view) {
  const problem = view.problems[item ? item.id : kind] || '';
  const cancel = item ? button('cancel-edit', 'Cancel', '', 'ms-link-button') : '';
  return `<form class="ms-form" data-form="${kind}" data-id="${item ? escapeHtml(item.id) : ''}"
    novalidate>${formFields(kind, item ? item.body : {}, view)}${problemHtml(problem)}
    ${submitHtml(item ? 'Save' : 'Add', view.isSaving, cancel)}</form>`;
}

/** The search list behind every guideline box, drawn once per page. */
export const guidelineOptionsHtml = (guidelines) =>
  `<datalist id="${GUIDELINE_OPTIONS_ID}">${guidelines
    .map((guideline) => `<option value="${escapeHtml(guidelineLabel(guideline))}"></option>`)
    .join('')}</datalist>`;

/** A goal's check-in form. */
export const checkinFormHtml = (item, view) => `<details class="ms-more">
    <summary>Add a check-in</summary>
    <form class="ms-form" data-form="checkin" data-id="${escapeHtml(item.id)}" novalidate>
      ${field('Date', textBox('date', todayDate(), 'date'))}
      ${field('How it’s going', textArea('text', '', 2))}
      ${problemHtml(view.problems[`checkin-${item.id}`])}${submitHtml('Add check-in', view.isSaving)}
    </form></details>`;

/** The answer form of a to-discuss item (MS-L): what was decided; saving it ticks it off. */
export const answerFormHtml = (item, view) => `<form class="ms-form" data-form="answer"
    data-id="${escapeHtml(item.id)}" novalidate>
    ${field('What we decided or found out', textArea('text', textOf(item.body.answer), 3))}
    ${problemHtml(view.problems[`answer-${item.id}`])}
    ${submitHtml('Save the answer', view.isSaving, button('cancel-answer', 'Cancel', '', 'ms-link-button'))}
  </form>`;

/** The pair's debrief structure (MS-E, renamed MS-L): their own headings, edited together. */
export function headingsFormHtml(view) {
  const saved = view.items.find((item) => item.kind === KIND.DEBRIEF_HEADINGS);
  const headings = debriefHeadings(view.items);
  const boxes = Array.from({ length: MAX_HEADINGS }, (_, index) =>
    textBox(`heading-${index}`, headings[index] || ''),
  ).join('');
  return `<details class="ms-more"><summary>Our debrief structure</summary>
    <form class="ms-form" data-form="${KIND.DEBRIEF_HEADINGS}"
      data-id="${saved ? escapeHtml(saved.id) : ''}" novalidate>
      <p class="ms-muted">The headings you debrief under. Agree them together; leave a box empty
        to drop one. Guidelines to review are always asked for.</p>
      ${boxes}${problemHtml(view.problems[KIND.DEBRIEF_HEADINGS])}
      ${submitHtml('Save the structure', view.isSaving)}</form></details>`;
}
