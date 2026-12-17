/*
 * The skills log in the app (feature 30, docs/skills-log.md): its entries in the state, the entry
 * form's draft, saving and deleting, and the patient details kept on this phone only (SK-K).
 * An entry is one extra entry (SKILL_LOG_ENTRY_PREFIX + id, note = JSON), saved and synced by the
 * same code as the guidelines. Depends on state.js, sync.js, logic.js, skillsLog.js, quizState.js,
 * queue.js, queueState.js, guidelines.js, content/skills-log.js and constants.js.
 */
import { state, saveSession } from './state.js';
import { scheduleSync } from './sync.js';
import { nextTimestamp } from './logic.js';
import { cardsAtLevel } from './quizState.js';
import { addToQueue } from './queue.js';
import { getQueue, saveQueue } from './queueState.js';
import { guidelineById } from './guidelines.js';
import { skillsList } from '../content/skills-log.js';
import {
  logEntriesFrom,
  lastRole,
  levelForRole,
  newEntryId,
  syncedRecord,
  cardGuidelineId,
  cardIndicationLabel,
  adultDoseLines,
  paediatricDoseTables,
  childDoseLines,
  takesChildDoses,
  shortText,
} from './skillsLog.js';
import {
  ENTRY_TYPE,
  STATUS,
  SKILL_PATIENTS_KEY,
  PAEDIATRIC_DOSES_GUIDELINE,
  CHILD_BAND,
  MAX_SKILL_ATTEMPTS,
  SKILL_LOG_SETTINGS_ID,
  SUPERVISOR_LEVEL,
} from './constants.js';
import { parseLogSettings, logSettingsNote } from './learningLog.js';

/** Every skills-log entry of the open tracker, newest first. */
export const logEntries = () => logEntriesFrom(state.entries);

/** A listed skill by id, or undefined. */
export const listedSkill = (id) => skillsList.find((skill) => skill.id === id);

/** The name a logged skill shows: the list's name, or the one typed. */
export const skillName = (item) =>
  item.id ? (listedSkill(item.id) || {}).name || item.id : item.name;

/* ---------- Patient details on this phone only (SK-K) ---------- */

// The demo keeps nothing anywhere (feature 26), so its patient details live in memory only.
const demoPatients = {};

/** This phone's patient details for every account: { trackerKey: { entryId: patient } }. */
function storedPatients() {
  try {
    return JSON.parse(localStorage.getItem(SKILL_PATIENTS_KEY) || '{}') || {};
  } catch {
    return {}; // unreadable storage: no patient details, which only means none are shown
  }
}

/** The open tracker's patient details by entry id. */
function trackerPatients() {
  if (!state.isAccount) return demoPatients;
  return storedPatients()[state.trackerKey] || {};
}

/** Saves (or with null, forgets) one entry's patient details on this phone. */
function savePatient(entryId, patient) {
  if (!state.isAccount) {
    if (patient) demoPatients[entryId] = patient;
    else delete demoPatients[entryId];
    return;
  }
  const all = storedPatients();
  const mine = { ...(all[state.trackerKey] || {}) };
  if (patient) mine[entryId] = patient;
  else delete mine[entryId];
  all[state.trackerKey] = mine;
  try {
    localStorage.setItem(SKILL_PATIENTS_KEY, JSON.stringify(all));
  } catch {
    state.storageBlocked = true; // the patient details then last until the page is closed
  }
}

/** An entry's patient details on this phone, or null. */
export const patientOf = (entryId) => trackerPatients()[entryId] || null;

/* ---------- The draft ---------- */

/** A Job's patient details before anything is chosen. */
const emptyPatient = () => ({
  ageBand: '',
  childBand: '',
  sex: '',
  complaint: '',
  statusScene: '',
  outcome: '',
  statusHospital: '',
  deskCalled: false,
});

/**
 * Starts a new entry in the form: `type`, any skills ({ id }) and guidelines (ids) already
 * chosen, and the scenario it came from (SK-B).
 */
export function startDraft({
  type = ENTRY_TYPE.JOB,
  skillIds = [],
  guidelineIds = [],
  scenarioId = '',
} = {}) {
  const talkedThrough = type === ENTRY_TYPE.SCENARIO;
  state.skillDraft = {
    entryId: '',
    type,
    at: Date.now(),
    role: lastRole(logEntries()),
    crew: 'oncare',
    setting: '',
    assessor: false,
    skills: skillIds.map((id) => newSkillItem({ id }, talkedThrough)),
    meds: [],
    extraGuidelines: [...guidelineIds],
    flags: {},
    patient: emptyPatient(),
    scenarioId,
    picker: '', // the open picker: 'skill' (its own page), 'medicine' or 'guideline'
    pickedDrug: '', // the medicine picker's drug, once chosen (SK-U)
    guidelinesOpen: false, // the Guidelines section starts folded (SK-V)
    formScroll: 0, // where the form was when the skills page opened
    checkSent: 0, // when the learner asked their mentor to confirm it (SK-AE)
    message: '',
  };
}

/**
 * A skill as first added: one attempt, a success; as the offsider on a Job, "I supervised it"
 * (SK-X).
 */
const newSkillItem = (skill, talkedThrough, crew = '') => ({
  ...skill,
  attempts: talkedThrough ? 0 : 1,
  success: !talkedThrough,
  complication: '',
  level: !talkedThrough && crew === 'offsider' ? SUPERVISOR_LEVEL : '',
});

/**
 * "Repeat last entry" (SK-AD): a new entry like the newest one, its type, role, crew, skills
 * (one successful attempt each), medicines (doses filled in again) and guidelines added by
 * hand, dated now; never its patient. False when there is none.
 */
export function repeatLastEntry() {
  const last = logEntries()[0];
  if (!last) return false;
  startDraft({ type: last.type, guidelineIds: [] });
  const draft = state.skillDraft;
  draft.role = last.role;
  draft.crew = last.crew || 'oncare';
  draft.setting = last.setting || '';
  draft.skills = last.skills.map((item) =>
    newSkillItem(
      item.id ? { id: item.id } : { name: item.name },
      last.type === ENTRY_TYPE.SCENARIO,
      draft.crew,
    ),
  );
  last.meds.forEach((medicine) => {
    if (medicine.card) addMedicine(medicine.card);
    else addOtherMedicine(medicine.medicine);
  });
  const fromItems = linkedGuidelineIds({ ...draft, extraGuidelines: [] });
  draft.extraGuidelines = last.guidelines
    .map(({ id }) => id)
    .filter((id) => !fromItems.includes(id));
  return true;
}

/** Opens a saved entry in the form. */
export function editEntry(entryId) {
  const entry = logEntries().find((candidate) => candidate.entryId === entryId);
  if (!entry) return false;
  startDraft({ type: entry.type });
  const flags = Object.fromEntries(
    entry.guidelines.map(({ id, deviated, why }) => [id, { deviated, why, learn: false }]),
  );
  Object.assign(state.skillDraft, {
    entryId,
    at: entry.at,
    role: entry.role,
    crew: entry.crew || 'oncare',
    setting: entry.setting || '',
    assessor: Boolean(entry.assessor),
    skills: entry.skills.map((skill) => ({ ...skill })),
    meds: entry.meds.map((medicine) => ({ ...medicine, typed: medicine.deviation })),
    extraGuidelines: entry.guidelines.map(({ id }) => id),
    flags,
    patient: { ...emptyPatient(), ...(patientOf(entryId) || {}) },
    scenarioId: entry.scenarioId || '',
    checkSent: entry.checkSent || 0,
  });
  return true;
}

/** The guidelines the draft links: from its skills and medicines, then those added by hand. */
export function linkedGuidelineIds(draft) {
  const fromSkills = draft.skills.map((item) => (listedSkill(item.id) || {}).guideline);
  const fromMeds = draft.meds.map((medicine) => medicine.guideline);
  const ids = [...fromSkills, ...fromMeds, ...draft.extraGuidelines].filter(
    (id) => id && guidelineById(id),
  );
  return [...new Set(ids)];
}

/** A guideline's flags in the draft: { deviated, why, learn }. */
export const guidelineFlags = (draft, id) =>
  draft.flags[id] || { deviated: false, why: '', learn: false };

/* ---------- Skills ---------- */

/** Adds a listed skill (or one typed by name) to the draft, once. */
export function addSkill({ id = '', name = '' }) {
  const draft = state.skillDraft;
  const exists = draft.skills.some((item) =>
    id ? item.id === id : !item.id && item.name.toLowerCase() === name.toLowerCase(),
  );
  if (exists || (!id && !name.trim())) return;
  const skill = id ? { id } : { name: shortText(name.trim()) };
  const crew = draft.type === ENTRY_TYPE.JOB ? draft.crew : '';
  draft.skills.push(newSkillItem(skill, draft.type === ENTRY_TYPE.SCENARIO, crew));
}

/** Changes a skill's attempts by `step`, between 1 and the most allowed. */
export function stepAttempts(index, step) {
  const item = state.skillDraft.skills[index];
  item.attempts = Math.min(MAX_SKILL_ATTEMPTS, Math.max(1, item.attempts + step));
}

/* ---------- Medicines (SK-G) ---------- */

let cachedTables = null;

/** The 7.2 paediatric dose tables, read once. */
function childTables() {
  if (!cachedTables) {
    const guideline = guidelineById(PAEDIATRIC_DOSES_GUIDELINE);
    cachedTables = guideline ? paediatricDoseTables(guideline) : {};
  }
  return cachedTables;
}

/**
 * The medicines a role may give, one per indication:
 * [{ card, medicineId, medicine, indication, guideline }],
 * in the CPG order (the dose cards of the role's 1.1 column).
 */
export function medicineChoices(roleId) {
  return cardsAtLevel(levelForRole(roleId))
    .filter((card) => card.isDose && !card.isRsi)
    .map((card) => ({
      card: card.id,
      medicineId: card.medicineId,
      medicine: (guidelineById(card.medicineId) || {}).t || card.medicineId,
      indication: cardIndicationLabel(card),
      guideline: cardGuidelineId(card),
    }));
}

/** The CPG doses offered for a medicine in the draft: by the role's scope and the patient's age. */
export function doseOptions(medicine, draft) {
  if (!medicine.card) return [];
  if (takesChildDoses(draft.patient)) {
    return childDoseLines(childTables(), draft.patient.childBand, medicine.medicine);
  }
  const card = cardsAtLevel(levelForRole(draft.role)).find((c) => c.id === medicine.card);
  return card ? adultDoseLines(card) : [];
}

/** True when the child's age is still needed before a child dose can be filled in. */
export const needsChildAge = (draft) =>
  draft.type === ENTRY_TYPE.JOB && draft.patient.ageBand === CHILD_BAND && !draft.patient.childBand;

/** Adds a medicine by its dose card, with the first CPG dose filled in. */
export function addMedicine(cardId) {
  const draft = state.skillDraft;
  const choice = medicineChoices(draft.role).find((candidate) => candidate.card === cardId);
  if (!choice || draft.meds.some((medicine) => medicine.card === cardId)) return;
  const medicine = { ...choice, dose: '', deviation: false, typed: false };
  Object.assign(medicine, { repeated: false, authorised: false, effect: '' });
  medicine.dose = doseOptions(medicine, draft)[0] || '';
  draft.meds.push(medicine);
}

/** Adds a medicine typed by hand: an indication outside the guidelines (SK-G). */
export function addOtherMedicine(name) {
  if (!name.trim()) return;
  state.skillDraft.meds.push({
    card: '',
    medicine: shortText(name.trim()),
    indication: '',
    guideline: '',
    dose: '',
    deviation: false,
    typed: true,
    repeated: false,
    authorised: false,
    effect: '',
  });
}

/** Fills in the CPG dose again for each medicine whose dose was not typed (after an age change). */
export function refillDoses() {
  const draft = state.skillDraft;
  draft.meds
    .filter((medicine) => medicine.card && !medicine.typed)
    .forEach((medicine) => {
      medicine.dose = doseOptions(medicine, draft)[0] || '';
    });
}

/** A dose typed by the learner: a deviation unless it is one of the CPG doses (SK-G). */
export function typeDose(index, text) {
  const medicine = state.skillDraft.meds[index];
  medicine.dose = shortText(text);
  medicine.typed = true;
  medicine.deviation =
    Boolean(medicine.card) && !doseOptions(medicine, state.skillDraft).includes(medicine.dose);
}

/** One of the CPG doses chosen: never a deviation. */
export function chooseDose(index, optionIndex) {
  const medicine = state.skillDraft.meds[index];
  medicine.dose = doseOptions(medicine, state.skillDraft)[optionIndex] || medicine.dose;
  medicine.typed = false;
  medicine.deviation = false;
}

/* ---------- Saving ---------- */

/** True when the draft holds something to log. */
export const draftHasContent = (draft) =>
  draft.skills.length > 0 || draft.meds.length > 0 || linkedGuidelineIds(draft).length > 0;

/** Writes one entry's note (empty for a deleted entry) and queues its upload. */
export function writeEntry(entryId, note) {
  const previous = state.entries[entryId];
  const entry = {
    s: STATUS.INCOMPLETE,
    n: note,
    t: nextTimestamp(previous ? previous.t : 0, Date.now()),
  };
  state.entries[entryId] = entry;
  state.pendingChanges[entryId] = { ...entry };
  saveSession();
  scheduleSync();
}

/**
 * Saves the draft as an entry: the synced part to the database, a Job's patient details to this
 * phone, and the guidelines ticked "Add to Learn next" to the queue (SK-I). Returns the number of
 * guidelines that did not fit in Learn next.
 */
export function saveDraft() {
  const draft = state.skillDraft;
  const guidelineIds = linkedGuidelineIds(draft);
  draft.guidelines = guidelineIds.map((id) => ({ id, ...guidelineFlags(draft, id) }));
  const entryId = draft.entryId || newEntryId(Date.now(), Math.random);
  writeEntry(entryId, JSON.stringify(syncedRecord(draft)));
  savePatient(entryId, draft.type === ENTRY_TYPE.JOB ? { ...draft.patient } : null);
  const toLearn = guidelineIds.filter((id) => guidelineFlags(draft, id).learn);
  const queue = getQueue();
  const newQueue = addToQueue(queue, toLearn);
  if (newQueue.length !== queue.length) saveQueue(newQueue);
  const missed = toLearn.filter((id) => !newQueue.some((item) => item.id === id)).length;
  // Practice and scenarios can go in the learning log, if the learner wants (SK-AB).
  state.skillsLearningOffer = draft.type === ENTRY_TYPE.JOB || draft.entryId ? null : { entryId };
  state.skillDraft = null;
  return missed;
}

/** Marks a saved entry as sent to the mentor to confirm (SK-AE). */
export function markCheckSent(entryId, time) {
  const entry = logEntries().find((candidate) => candidate.entryId === entryId);
  if (!entry) return;
  const record = { ...entry, checkSent: time };
  delete record.entryId; // the id is the entry's key, not part of its note
  writeEntry(entryId, JSON.stringify(record));
}

/* ---------- The learner's own settings: practice targets (SK-Z) and the learning target ---------- */

/** The learner's log settings: { targets, learningTarget }. */
export const logSettings = () =>
  parseLogSettings((state.entries[SKILL_LOG_SETTINGS_ID] || {}).n || '');

/** Saves a change to the log settings (synced like an entry). */
export function changeLogSettings(change) {
  const settings = logSettings();
  change(settings);
  writeEntry(SKILL_LOG_SETTINGS_ID, logSettingsNote(settings));
}

/** Sets (or with 0, takes off) a skill's practice target in months. */
export function setTarget(key, months) {
  changeLogSettings((settings) => {
    if (months) settings.targets[key] = months;
    else delete settings.targets[key];
  });
}

/** Deletes an entry everywhere: its note is emptied (so other phones drop it too), its patient forgotten. */
export function deleteEntry(entryId) {
  writeEntry(entryId, '');
  savePatient(entryId, null);
  state.skillDraft = null;
}
