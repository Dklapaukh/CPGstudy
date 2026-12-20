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
import { cardsAtLevel, getQuizSettings } from './quizState.js';
import { addToQueue } from './queue.js';
import { getQueue, saveQueue } from './queueState.js';
import { guidelineById } from './guidelines.js';
import { skillsList } from '../content/skills-log.js';
import {
  logEntriesFrom,
  lastSupervised,
  isSupervised,
  newEntryId,
  syncedRecord,
  cardGuidelineId,
  cardIndicationLabel,
  medicineIndications,
  indicationChoices,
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
  ALL_PRACTICE_LEVELS,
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
export function savePatient(entryId, patient) {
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
export const emptyPatient = () => ({
  ageBand: '',
  childBand: '',
  sex: '',
  complaint: '',
  statusScene: '',
  outcome: '',
  statusHospital: '',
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
    supervised: lastSupervised(logEntries()), // "Working under supervision" (AC-J)
    crew: 'oncare',
    setting: '',
    assessor: false,
    skills: skillIds.map((id) => newSkillItem({ id }, talkedThrough)),
    meds: [],
    extraGuidelines: [...guidelineIds],
    flags: {},
    learnGuidelines: [], // Guidelines to learn (SK-AL): any guideline, used or not
    savedLearn: [], // those the entry had when opened: only new ones go to Learn next on saving
    patient: emptyPatient(),
    scenarioId,
    notes: '', // Additional notes, synced with the entry (SK-AJ)
    picker: '', // the open picker: 'skill' (its own page), 'medicine' or 'guideline'
    pickedDrug: '', // the medicine picker's drug, once chosen (SK-U)
    guidelinesOpen: false, // Guidelines used starts folded (SK-V)
    learnOpen: false, // and so does Guidelines to learn (SK-AL)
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
 * "Repeat last entry" (SK-AD): a new entry like the newest one, its type, supervision, crew, skills
 * (one successful attempt each), medicines (doses filled in again) and guidelines added by
 * hand, dated now; never its patient. False when there is none.
 */
export function repeatLastEntry() {
  const last = logEntries()[0];
  if (!last) return false;
  startDraft({ type: last.type, guidelineIds: [] });
  const draft = state.skillDraft;
  draft.supervised = isSupervised(last);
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
    if (medicine.card) addSavedMedicine(medicine);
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
    entry.guidelines.map(({ id, deviated, why }) => [id, { deviated, why }]),
  );
  Object.assign(state.skillDraft, {
    entryId,
    at: entry.at,
    supervised: isSupervised(entry),
    crew: entry.crew || 'oncare',
    setting: entry.setting || '',
    assessor: Boolean(entry.assessor),
    skills: entry.skills.map((skill) => ({ ...skill })),
    meds: entry.meds.map((medicine) => ({
      ...medicineForForm(doseLevel(), medicine),
      typed: medicine.deviation,
    })),
    extraGuidelines: entry.guidelines.map(({ id }) => id),
    flags,
    learnGuidelines: [...entry.learn],
    savedLearn: [...entry.learn],
    patient: { ...emptyPatient(), ...(patientOf(entryId) || {}) },
    scenarioId: entry.scenarioId || '',
    checkSent: entry.checkSent || 0,
    notes: entry.notes || '',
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

/** A used guideline's flags in the draft: { deviated, why }. */
export const guidelineFlags = (draft, id) => draft.flags[id] || { deviated: false, why: '' };

/** The draft's guidelines to learn that still exist (SK-AL), in the order added. */
export const learnGuidelineIds = (draft) =>
  draft.learnGuidelines.filter((id, index, ids) => guidelineById(id) && ids.indexOf(id) === index);

/** Puts a guideline under Guidelines to learn, or takes it off (SK-AL). */
export function toggleLearn(draft, id) {
  draft.learnGuidelines = draft.learnGuidelines.includes(id)
    ? draft.learnGuidelines.filter((other) => other !== id)
    : [...draft.learnGuidelines, id];
}

/* ---------- Skills ---------- */

/** Adds a listed skill (or one typed by name) to the draft, once. */
export function addSkill({ id = '', name = '' }) {
  const draft = state.skillDraft;
  const exists = draft.skills.some((item) =>
    id ? item.id === id : !item.id && item.name.toLowerCase() === name.toLowerCase(),
  );
  if (exists || (!id && !name.trim())) return;
  const skill = id ? { id } : { name: shortText(name.trim()) };
  if (draft.debrief) {
    // A debrief (SK-AK): done by whoever was on care; the other's level is set by itself.
    const by = draft.crew === 'offsider' ? 'other' : 'me';
    draft.skills.push({ ...newSkillItem(skill, false), by });
    return;
  }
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

/** The dose cards a level may give (RSI cards are logged as skills, not by dose). */
const doseCards = (level) => cardsAtLevel(level).filter((card) => card.isDose && !card.isRsi);

const drugsByLevel = {};

/**
 * The ATP whose medicines and doses the Skills log offers (AC-J): the one the learner is studying
 * to (Settings), every level's for "All".
 */
export const doseLevel = () => getQuizSettings().practiceLevel || ALL_PRACTICE_LEVELS;

/**
 * The drugs a level may give, in the CPG order, each with its indications from the drug's own
 * guideline and the dose cards each offers (SK-AG):
 * [{ medicineId, medicine, indications: [{ indication, cards: [card ids] }] }].
 * A drug whose guideline lists no indications offers its dose cards by their own names.
 */
export function drugChoices(level) {
  if (drugsByLevel[level]) return drugsByLevel[level];
  const roleCards = doseCards(level);
  const allCards = doseCards(ALL_PRACTICE_LEVELS);
  const ids = [...new Set(roleCards.map((card) => card.medicineId))];
  drugsByLevel[level] = ids.map((medicineId) => {
    const guideline = guidelineById(medicineId) || {};
    const own = (cards) => cards.filter((card) => card.medicineId === medicineId);
    const matched = indicationChoices(
      medicineIndications(guideline),
      own(roleCards),
      own(allCards),
    );
    const choices = matched.length
      ? matched
      : own(roleCards).map((card) => ({ indication: cardIndicationLabel(card), cards: [card] }));
    return {
      medicineId,
      medicine: guideline.t || medicineId,
      indications: choices.map(({ indication, cards }) => ({
        indication,
        cards: cards.map((card) => card.id),
      })),
    };
  });
  return drugsByLevel[level];
}

/** A drug the level may give, by its guideline id, or undefined. */
export const drugById = (level, medicineId) =>
  drugChoices(level).find((drug) => drug.medicineId === medicineId);

/** The drug a dose card belongs to, at the level, or undefined (an entry saved before SK-AG). */
const drugOfCard = (level, cardId) =>
  drugChoices(level).find((drug) =>
    drug.indications.some((choice) => choice.cards.includes(cardId)),
  );

/**
 * A saved medicine's choice again: its drug and the dose cards its indication offers (an
 * indication saved before SK-AG takes the first that offers its card).
 */
function savedChoice(level, medicine) {
  const drug = drugById(level, medicine.medicineId) || drugOfCard(level, medicine.card);
  if (!drug) return null;
  const choice =
    drug.indications.find((item) => item.indication === medicine.indication) ||
    drug.indications.find((item) => item.cards.includes(medicine.card));
  return choice ? { drug, choice } : null;
}

/** A saved medicine, ready for the form: its drug id and the dose cards it may take. */
export function medicineForForm(level, medicine) {
  const found = medicine.card ? savedChoice(level, medicine) : null;
  return {
    ...medicine,
    medicineId: found ? found.drug.medicineId : medicine.medicineId || '',
    cards: found ? found.choice.cards : medicine.card ? [medicine.card] : [],
  };
}

/** The CPG dose lines for a medicine in the draft, each with its card: by the ATP and age. */
function doseLines(medicine, draft) {
  if (!medicine.card) return [];
  if (takesChildDoses(draft.patient)) {
    return childDoseLines(childTables(), draft.patient.childBand, medicine.medicine).map(
      (text) => ({ text, card: medicine.card }),
    );
  }
  const roleCards = doseCards(doseLevel());
  const lines = [];
  (medicine.cards && medicine.cards.length ? medicine.cards : [medicine.card]).forEach((id) => {
    const card = roleCards.find((candidate) => candidate.id === id);
    if (!card) return;
    adultDoseLines(card).forEach((text) => {
      if (!lines.some((line) => line.text === text)) lines.push({ text, card: id });
    });
  });
  return lines;
}

/** The CPG doses offered for a medicine in the draft (each says its route): to tap. */
export const doseOptions = (medicine, draft) => doseLines(medicine, draft).map((line) => line.text);

/** True when the child's age is still needed before a child dose can be filled in. */
export const needsChildAge = (draft) =>
  draft.type === ENTRY_TYPE.JOB && draft.patient.ageBand === CHILD_BAND && !draft.patient.childBand;

/** Adds a drug for one of its indications (SK-AG), with the first CPG dose filled in. */
export function addMedicine(medicineId, indication) {
  const draft = state.skillDraft;
  const drug = drugById(doseLevel(), medicineId);
  const choice = drug && drug.indications.find((item) => item.indication === indication);
  if (!choice) return;
  const same = (medicine) =>
    medicine.medicineId === medicineId && medicine.indication === indication;
  if (draft.meds.some(same)) return;
  const card = choice.cards[0];
  const medicine = {
    card,
    cards: choice.cards,
    medicineId,
    medicine: drug.medicine,
    indication,
    guideline: cardGuidelineId(doseCards(doseLevel()).find((candidate) => candidate.id === card)),
    dose: '',
    deviation: false,
    typed: false,
  };
  Object.assign(medicine, { repeated: false, authorised: false, effect: '' });
  medicine.dose = doseOptions(medicine, draft)[0] || '';
  draft.meds.push(medicine);
}

/** Adds a saved medicine again (Repeat last): by its indication, or its card if renamed since. */
export function addSavedMedicine(medicine) {
  const found = savedChoice(doseLevel(), medicine);
  if (found) addMedicine(found.drug.medicineId, found.choice.indication);
  else addOtherMedicine(medicine.medicine);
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

/** One of the CPG doses chosen: never a deviation; its card is the one the dose comes from. */
export function chooseDose(index, optionIndex) {
  const medicine = state.skillDraft.meds[index];
  const line = doseLines(medicine, state.skillDraft)[optionIndex];
  if (line && line.card !== medicine.card) {
    const card = doseCards(doseLevel()).find((c) => c.id === line.card);
    Object.assign(medicine, { card: line.card, guideline: cardGuidelineId(card) });
  }
  if (line) medicine.dose = line.text;
  medicine.typed = false;
  medicine.deviation = false;
}

/* ---------- Saving ---------- */

/** True when the draft holds something to log; a debrief may be notes alone (SK-AK). */
export const draftHasContent = (draft) =>
  draft.skills.length > 0 ||
  draft.meds.length > 0 ||
  linkedGuidelineIds(draft).length > 0 ||
  learnGuidelineIds(draft).length > 0 ||
  Boolean(draft.debrief && draft.debrief.notes.some((note) => note.text.trim()));

/** The draft's guidelines to learn that the entry did not have when opened (SK-AL). */
export const newLearnIds = (draft) =>
  learnGuidelineIds(draft).filter((id) => !draft.savedLearn.includes(id));

/**
 * Puts the draft's guidelines to learn in Learn next (SK-I, SK-AL), only those new since the
 * entry was opened (so editing never brings back one already ticked off), and returns how many
 * did not fit.
 */
export function addNewToLearn(draft) {
  const toLearn = newLearnIds(draft);
  const queue = getQueue();
  const newQueue = addToQueue(queue, toLearn);
  if (newQueue.length !== queue.length) saveQueue(newQueue);
  return toLearn.filter((id) => !newQueue.some((item) => item.id === id)).length;
}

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
 * phone, and the new guidelines to learn to Learn next (SK-I, SK-AL). Returns the number of
 * guidelines that did not fit in Learn next.
 */
export function saveDraft() {
  const draft = state.skillDraft;
  const guidelineIds = linkedGuidelineIds(draft);
  draft.guidelines = guidelineIds.map((id) => ({ id, ...guidelineFlags(draft, id) }));
  const entryId = draft.entryId || newEntryId(Date.now(), Math.random);
  writeEntry(
    entryId,
    JSON.stringify(syncedRecord({ ...draft, learnGuidelines: learnGuidelineIds(draft) })),
  );
  savePatient(entryId, draft.type === ENTRY_TYPE.JOB ? { ...draft.patient } : null);
  const missed = addNewToLearn(draft);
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
