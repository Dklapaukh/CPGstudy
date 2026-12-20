/*
 * The verbal scenario form's draft (each box's text, scenarioEdits.js emptyScenarioDraft): changes
 * from its buttons (Add a patient, Remove this patient, Add later vitals, Remove these vitals),
 * shared by the editor page's New scenario form and the study app's Write your own (CS-A), and a
 * whole scenario put back into the form for the editors to check (CS-D). Pure.
 * Depends on constants.js and scenarioEdits.js.
 */
import { SCENARIO_VITALS } from './constants.js';
import {
  emptyPatient,
  emptyLaterVitals,
  MAX_PATIENTS,
  MAX_LATER_VITALS,
  SCENARIO_TEXT_FIELDS,
  PATIENT_TEXT_FIELDS,
} from './scenarioEdits.js';

const textOf = (value) => (value === undefined || value === null ? '' : String(value));
const vitalsTextOf = (vitals) =>
  Object.fromEntries(SCENARIO_VITALS.map(([key]) => [key, textOf(vitals?.[key])]));
const PATIENT_LONG_TEXTS = ['vitalsNote', 'assessment', 'treatment', 'followUp'];

/** One patient as the form's box texts. */
const patientDraftOf = (patient) => ({
  ...emptyPatient(),
  ...Object.fromEntries(
    [...PATIENT_TEXT_FIELDS, ...PATIENT_LONG_TEXTS].map((field) => [field, textOf(patient[field])]),
  ),
  vitals: vitalsTextOf(patient.vitals),
  laterVitals: (patient.laterVitals || []).map((set) => ({
    note: textOf(set.note),
    vitals: vitalsTextOf(set.vitals),
  })),
});

/**
 * A whole scenario as the form's box texts, so reading the form (readNewScenario) gives it back.
 * `numberOf(guidelineId)` gives a guideline's CPG number for the Guidelines box.
 */
export function draftOfScenario(scenario, numberOf) {
  return {
    ...Object.fromEntries(SCENARIO_TEXT_FIELDS.map((field) => [field, textOf(scenario[field])])),
    complexity: textOf(scenario.complexity),
    load: textOf(scenario.load),
    outcomes: (scenario.outcomes || []).join('\n'),
    guidelines: (scenario.guidelines || []).map(numberOf).join(', '),
    patients: scenario.patients.map(patientDraftOf),
  };
}

/** A patient's later vitals changed by `change(sets)`; the other boxes keep their text. */
const withLaterVitals = (draft, index, change) => ({
  ...draft,
  patients: draft.patients.map((patient, each) =>
    each === index ? { ...patient, laterVitals: change(patient.laterVitals || []) } : patient,
  ),
});

/**
 * The draft after a form button: `action` is its data-action, `index` the patient and `set` the
 * later vitals it belongs to. Null when the action is not a form button or can't be done.
 */
export function changedDraft(draft, action, index, set) {
  const { patients } = draft;
  if (action === 'draft-add-patient') {
    return patients.length < MAX_PATIENTS
      ? { ...draft, patients: [...patients, emptyPatient()] }
      : null;
  }
  if (action === 'draft-remove-patient') {
    return patients.length > 1
      ? { ...draft, patients: patients.filter((patient, each) => each !== index) }
      : null;
  }
  if (!patients[index]) return null;
  if (action === 'draft-add-vitals') {
    return (patients[index].laterVitals || []).length < MAX_LATER_VITALS
      ? withLaterVitals(draft, index, (sets) => [...sets, emptyLaterVitals()])
      : null;
  }
  if (action === 'draft-remove-vitals') {
    return withLaterVitals(draft, index, (sets) => sets.filter((each, number) => number !== set));
  }
  return null;
}
