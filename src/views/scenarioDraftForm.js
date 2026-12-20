/*
 * The verbal scenario form's boxes (title to patients), shared by the editor page's New
 * scenario form (#new-scenario) and the study app's Write your own (CS-A, docs/custom-scenarios.md).
 * `draft` holds each box's text (scenarioEdits.js emptyScenarioDraft); boxes carry
 * data-draft="<path>" and buttons data-action="draft-…", which each page handles
 * (scenarioDraft.js changes the draft). Text is escaped.
 * Depends on logic.js, constants.js and scenarioEdits.js.
 */
import { escapeHtml } from '../logic.js';
import { SCENARIO_COMPLEXITY, SCENARIO_LOADS, SCENARIO_VITALS } from '../constants.js';
import {
  scenarioValue,
  MAX_PATIENTS,
  MAX_LATER_VITALS,
  PATIENT_TEXT_FIELDS,
} from '../scenarioEdits.js';

/** A grey note under a box (as the editor page's notes). `text` is already escaped. */
const formNoteHtml = (text) => `<p class="scenario-form-note">${text}</p>`;

/** A button that changes the draft; `data` is extra attribute markup. */
const formButtonHtml = (action, label, data = '') =>
  `<button class="switch-button" type="button" data-action="${action}"${data}>${label}</button>`;

export const FIELD_NAMES = {
  title: 'Title',
  suburb: 'Suburb',
  story: 'Story',
  intention: 'Scenario intention',
  complexity: 'Presentation',
  load: 'Scene load',
  levels: 'Suits these levels',
  outcomes: 'What this scenario emphasises',
  giveIfAsked: 'Give if asked',
  variations: 'Ways to vary it',
  guidelines: 'Guidelines',
  label: 'Patient label',
  history: 'Medical history',
  medications: 'Medications',
  allergies: 'Allergies',
  social: 'Social history',
  vitalsNote: 'Note on the first vitals',
  assessment: 'Assessment',
  treatment: 'Treatment and response',
  followUp: 'Follow up',
  note: 'Note',
};
const VITAL_NAMES = Object.fromEntries(SCENARIO_VITALS);
export const HINTS = {
  complexity:
    '1 Common presentation, 2 Undifferentiated presentation (X or Y), 3 Complex or atypical (X and Y).',
  load: 'single or multiple (multiple only when there is more than one patient).',
  outcomes:
    'One per line, short and observable. The debrief lists them above the competency ratings.',
  variations:
    'One card per line: lever (levels): what changes. Levers: Uncertainty, Complexity (add a rung: unrelated, complementary, overlapping or contradictory), Severity, Deterioration, Escalation, Scene load. For example: Complexity, overlapping (Paramedic, ICP): She also has heart failure.',
  giveIfAsked:
    'One fact per line that the learner finds out by asking, such as what would give the answer away. Empty for none.',
  levels: 'Any of student, grad, supervised, paramedic, icp, separated by commas. Empty for none.',
  guidelines: 'CPG numbers in the order shown, separated by commas, for example 1.17, 4.11.',
  label: 'Shown above the patient. Needed when there are several patients.',
};
export const LONG_FIELDS = [
  'story',
  'assessment',
  'intention',
  'outcomes',
  'giveIfAsked',
  'variations',
  'social',
  'history',
  'medications',
];

/** What a path is called on the page: "Story", "Patient 2: HR". */
export function pathName(scenario, path) {
  const [top, index, field, vital] = path.split('.');
  if (top !== 'patients') return FIELD_NAMES[top];
  let name = field === 'vitals' ? VITAL_NAMES[vital] : FIELD_NAMES[field];
  if (field === 'laterVitals') {
    const [, , , , part, key] = path.split('.');
    name = `Vitals ${Number(vital) + 2}: ${part === 'vitals' ? VITAL_NAMES[key] : 'note'}`;
  }
  return scenario?.patients.length > 1 ? `Patient ${Number(index) + 1}: ${name}` : name;
}

const SHORT_FIELDS = ['title', 'suburb', 'label', 'vitalsNote', 'note'];
const DRAFT_HINTS = {
  ...HINTS,
  suburb: 'Wellington, Porirua, Kāpiti or Hutt Valley.',
  intention: 'What the scenario practises and what to watch for.',
  label: 'Needed when there are several patients, for example "Driver".',
  vitalsNote: 'Optional, for example "On arrival".',
  note: 'Optional, for example "5 min after GTN".',
  assessment: 'Optional: findings and working diagnosis.',
  treatment: 'Optional: what was done and how they responded. Shown folded, for the mentor.',
  followUp: 'Optional: what happened to the patient later.',
};

/** One box of the form: a line for short texts, a few lines for the rest. */
function draftBoxHtml(draft, path) {
  const field = path.split('.').at(-1);
  const id = `draft-${path.replaceAll('.', '-')}`;
  const value = escapeHtml(String(scenarioValue(draft, path) ?? ''));
  const attrs = `class="text-input scenario-form-box" id="${id}" data-draft="${escapeHtml(path)}"`;
  const box = SHORT_FIELDS.includes(field)
    ? `<input ${attrs} type="text" value="${value}">`
    : `<textarea ${attrs} rows="${LONG_FIELDS.includes(field) ? 3 : 2}">${value}</textarea>`;
  const hint = DRAFT_HINTS[field];
  return `<label class="scenario-form-label" for="${id}">${escapeHtml(FIELD_NAMES[field])}</label>${box}
    ${hint ? formNoteHtml(escapeHtml(hint)) : ''}`;
}

/** A dropdown of the form: complexity or scene load. */
function draftSelectHtml(draft, path, choices) {
  const options = Object.entries(choices)
    .map(([key, { name }]) => {
      const selected = String(draft[path]) === key ? ' selected' : '';
      return `<option value="${key}"${selected}>${escapeHtml(name)}</option>`;
    })
    .join('');
  return `<label class="scenario-form-label" for="draft-${path}">${FIELD_NAMES[path]}</label>
    <select class="text-input" id="draft-${path}" data-draft="${path}">${options}</select>`;
}

/** Eight vital boxes of the form under `prefix` ("patients.0.vitals"). */
function draftVitalsHtml(draft, prefix) {
  return SCENARIO_VITALS.map(([key, name]) => {
    const path = `${prefix}.${key}`;
    const id = `draft-${path.replaceAll('.', '-')}`;
    const value = escapeHtml(String(scenarioValue(draft, path) ?? ''));
    return `<label class="scenario-form-vital" for="${id}">${name}
      <input class="text-input" id="${id}" type="text" data-draft="${path}" value="${value}"></label>`;
  }).join('');
}

/** One later set of vitals: its note, the eight vitals and Remove. */
function draftLaterVitalsHtml(draft, index, setIndex) {
  const prefix = `patients.${index}.laterVitals.${setIndex}`;
  const data = ` data-index="${index}" data-set="${setIndex}"`;
  return `<p class="scenario-form-label">Vitals ${setIndex + 2}</p>
    ${draftBoxHtml(draft, `${prefix}.note`)}
    <div class="scenario-form-vitals">${draftVitalsHtml(draft, `${prefix}.vitals`)}</div>
    <div class="scenario-form-buttons">${formButtonHtml('draft-remove-vitals', 'Remove these vitals', data)}</div>`;
}

/**
 * One patient of the form: label, background, the first vitals with their note, any later
 * vitals (each with a note such as "After GTN"), then the assessment, treatment and response,
 * and follow up.
 */
function draftPatientHtml(draft, index) {
  const prefix = `patients.${index}`;
  const patient = draft.patients[index];
  const remove =
    draft.patients.length > 1
      ? formButtonHtml('draft-remove-patient', 'Remove this patient', ` data-index="${index}"`)
      : '';
  const later = (patient.laterVitals || [])
    .map((set, setIndex) => draftLaterVitalsHtml(draft, index, setIndex))
    .join('');
  const addVitals =
    (patient.laterVitals || []).length < MAX_LATER_VITALS
      ? formButtonHtml('draft-add-vitals', '+ Add later vitals', ` data-index="${index}"`)
      : '';
  return `<fieldset class="scenario-form-patient"><legend>Patient ${index + 1}</legend>
    ${PATIENT_TEXT_FIELDS.map((field) => draftBoxHtml(draft, `${prefix}.${field}`)).join('')}
    <p class="scenario-form-label">Vitals</p>${draftBoxHtml(draft, `${prefix}.vitalsNote`)}
    <div class="scenario-form-vitals">${draftVitalsHtml(draft, `${prefix}.vitals`)}</div>
    ${formNoteHtml('Write – for a vital that isn’t measured.')}${later}
    <div class="scenario-form-buttons">${addVitals}</div>
    ${['assessment', 'treatment', 'followUp'].map((field) => draftBoxHtml(draft, `${prefix}.${field}`)).join('')}
    ${remove ? `<div class="scenario-form-buttons">${remove}</div>` : ''}</fieldset>`;
}

/** Every box of the form, in order: the scenario's, then each patient's, then Add a patient. */
export function draftFieldsHtml(draft) {
  const addPatient =
    draft.patients.length < MAX_PATIENTS
      ? formButtonHtml('draft-add-patient', '+ Add a patient')
      : '';
  return `${['title', 'suburb', 'story', 'intention'].map((path) => draftBoxHtml(draft, path)).join('')}
    ${draftSelectHtml(draft, 'complexity', SCENARIO_COMPLEXITY)}
    ${draftSelectHtml(draft, 'load', SCENARIO_LOADS)}${formNoteHtml(escapeHtml(HINTS.load))}
    ${draftBoxHtml(draft, 'outcomes')}${draftBoxHtml(draft, 'guidelines')}
    ${draft.patients.map((patient, index) => draftPatientHtml(draft, index)).join('')}
    <div class="scenario-form-buttons">${addPatient}</div>`;
}

/** The line saying which box couldn't be kept and why, or '' (error is { path, error } or null). */
export const draftErrorText = (draft, error) =>
  error ? `${pathName(draft, error.path)}: ${error.error}` : '';
