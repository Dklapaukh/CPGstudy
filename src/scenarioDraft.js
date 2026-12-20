/*
 * Changes to the verbal scenario form's draft from its buttons (Add a patient, Remove this
 * patient, Add later vitals, Remove these vitals), shared by the editor page's New scenario form
 * and the study app's Write your own (CS-A). Pure: takes a draft, returns a new one.
 * Depends on scenarioEdits.js.
 */
import { emptyPatient, emptyLaterVitals, MAX_PATIENTS, MAX_LATER_VITALS } from './scenarioEdits.js';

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
