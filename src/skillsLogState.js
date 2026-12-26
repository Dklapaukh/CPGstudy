/*
 * The skills log in the app (feature 30, docs/skills-log.md): its entries in the state, the entry
 * form's draft, saving and deleting, and the patient details kept on this phone only (SK-K).
 * An entry is one extra entry (SKILL_LOG_ENTRY_PREFIX + id, note = JSON), saved and synced by the
 * same code as the guidelines. Depends on state.js, entryStore.js, skillsLog.js, quizState.js,
 * queue.js, queueState.js, guidelines.js, guidelineQuizState.js, markedState.js, practiceTable.js,
 * debriefLog.js, mentoring/items.js, content/skills-log.js and constants.js.
 */
import { state } from './state.js';
import { saveEntry } from './entryStore.js';
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { cardsAtLevel, getQuizSettings } from './quizState.js';
import { addToQueue } from './queue.js';
import { getQueue, saveQueue } from './queueState.js';
import { guidelineById } from './guidelines.js';
import { skillsList, skillsLogSettings, reviewIntervals } from '../content/skills-log.js';
import { lastScore } from './guidelineQuizState.js';
import { doneTime } from './markedState.js';
import { reviewsDue } from './practiceTable.js';
import {
  logEntriesFrom,
  parseRecord,
  newEntryId,
  syncedRecord,
  cardGuidelineId,
  cardIndicationLabel,
  medicineIndications,
  indicationChoices,
  shortText,
  cleanQuotes,
  parseLogSettings,
  logSettingsNote,
  needsAttention,
} from './skillsLog.js';
import { ME, PART, newDoer, setPart, yourView, peopleForForm } from './skillPeople.js';
import {
  ENTRY_TYPE,
  SKILL_PATIENTS_KEY,
  MAX_SKILL_ATTEMPTS,
  MAX_ENTRY_NOTE_LENGTH,
  SKILL_LOG_SETTINGS_ID,
  ALL_PRACTICE_LEVELS,
} from './constants.js';
import { noteBoxes, ownPartOf, withOwnPart } from './debriefLog.js';
import { serverNow } from './clock.js';
import { lockStage, isLocked, LOCK_STAGE } from './entryLock.js';
import { differences, differencesInWords } from './linkedJobs.js';
import { DEBRIEF_TEMPLATE } from './mentoring/items.js';

// How many of the longest texts are named when an entry is too long.
const LONGEST_PARTS_NAMED = 3;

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
const storedPatients = () => keptObject(SKILL_PATIENTS_KEY);

/** The open tracker's patient details by entry id. */
function trackerPatients() {
  if (!state.isAccount) return demoPatients;
  return storedPatients()[state.trackerKey] || {};
}

/** Saves (or with null, forgets) one entry's patient details on this phone. Returns whether they were kept. */
export function savePatient(entryId, patient) {
  if (!state.isAccount) {
    if (patient) demoPatients[entryId] = patient;
    else delete demoPatients[entryId];
    return true;
  }
  const all = storedPatients();
  const mine = { ...(all[state.trackerKey] || {}) };
  if (patient) mine[entryId] = patient;
  else delete mine[entryId];
  all[state.trackerKey] = mine;
  return keepOnPhone(SKILL_PATIENTS_KEY, JSON.stringify(all));
}

/**
 * Forgets the patient details of entries deleted on another phone (F10): those that are here and
 * emptied, never those that are missing, which may only be waiting to be sent or read.
 */
export function forgetEmptiedPatients() {
  Object.keys(trackerPatients())
    .filter((entryId) => state.entries[entryId]?.n === '')
    .forEach((entryId) => savePatient(entryId, null));
}

/** How many entries have patient details on this phone. */
export const patientCount = () => Object.keys(trackerPatients()).length;

/** Forgets every patient detail this account has on this phone (Settings, F10). */
export const clearPatients = () =>
  Object.keys(trackerPatients()).forEach((entryId) => savePatient(entryId, null));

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
  state.skillDraft = {
    entryId: '',
    // Its id once saved, from the start: one entry even if two windows save the same draft (T11).
    newId: newEntryId(Date.now(), Math.random),
    type,
    at: Date.now(),
    people: [], // the others on a Job or Simulation, [{ id, name }] (SK-AW, SK-BI)
    savedPeople: [], // those the entry had when opened, to take back offers of any taken off
    crew: 'oncare',
    setting: '',
    skills: skillIds.map((id) => newSkillItem({ id })),
    meds: [],
    extraGuidelines: [...guidelineIds],
    removedGuidelines: [], // those its skills and medicines link that were taken off (SK-BO)
    flags: {},
    learnGuidelines: [], // Guidelines to learn (SK-AL): any guideline, used or not
    savedLearn: [], // those the entry had when opened: only new ones go to Learn next on saving
    patient: emptyPatient(),
    scenarioId,
    notes: '', // Additional notes, synced with the entry (SK-AJ)
    privateNotes: '', // kept to yourself, never shared (SK-CO)
    lesson: '', // "Lesson for the team?", synced with the entry (owner, 21 Dec 2026)
    quotes: [], // Memorable quotes, [{ text }], synced with the entry (SK-BW)
    quotesOpen: false, // a button until opened, as are the other notes (SK-CB)
    picker: '', // the open picker: 'skill' (its own page), 'medicine' or 'guideline'
    pickedDrug: '', // the medicine picker's drug, once chosen (SK-U)
    folded: {}, // the sections folded away, by name: all start open (SK-CJ, which replaced SK-V)
    outcomeOpen: false, // Outcome's list starts folded (SK-CA)
    notesOpen: false,
    lessonOpen: false,
    privateNotesOpen: false,
    debriefOpen: false,
    debriefing: false, // the debrief is shared with the others on the Job (SK-AS)
    debriefNotes: noteBoxes([], DEBRIEF_TEMPLATE), // its note boxes, [{ heading, text }]
    formScroll: 0, // where the form was when the skills page opened
    offerId: '', // the shared job it was added from (SK-BX)
    checkSent: 0, // when the learner asked their mentor to confirm it (SK-AE)
    savedAt: 0, // when it was first saved, and when someone else's reached this log (feature 51)
    addedAt: 0,
    isOwnPart: false, // the form shows only this person's own part: the rest is locked (feature 51)
    message: '',
  };
}

/** A skill as first added: done by you, one attempt, a success. */
const newSkillItem = (skill) => ({
  ...skill,
  complication: '',
  doers: [newDoer(ME)],
  witnesses: [],
});

/**
 * Fills `draft` from a Job, Simulation or Scenario record (a saved entry, or a job someone logged
 * with this person): everything but its id, patient and the guidelines it already had.
 */
export function editableFromRecord(draft, record) {
  const flags = Object.fromEntries(
    record.guidelines.map(({ id, deviated, why }) => [id, { deviated, why }]),
  );
  const debriefNotes = record.debriefNotes || [];
  const { people, skills } = peopleForForm(record);
  Object.assign(draft, {
    type: record.type,
    at: record.at,
    savedAt: record.savedAt || 0,
    addedAt: record.addedAt || 0,
    crew: record.crew || 'oncare',
    setting: record.setting || '',
    assessor: record.assessor, // no longer asked: an older entry keeps its answer, unshown (SK-CD)
    people,
    skills,
    meds: record.meds.map((medicine) => medicineForForm(doseLevel(), medicine)),
    extraGuidelines: record.guidelines.map(({ id }) => id),
    flags,
    learnGuidelines: [...record.learn],
    notes: record.notes || '',
    lesson: record.lesson || '',
    privateNotes: record.privateNotes || '',
    quotes: cleanQuotes(record.quotes),
    quotesOpen: cleanQuotes(record.quotes).length > 0,
    debriefOpen: debriefNotes.length > 0,
    debriefing: debriefNotes.length > 0 && people.length > 0 && !record.debriefPrivate,
    debriefNotes: noteBoxes(debriefNotes, DEBRIEF_TEMPLATE),
  });
  noteRemovedGuidelines(draft);
}

/**
 * For a saved entry just put in `draft`: the guidelines its skills and medicines link that it was
 * saved without were taken off by hand, so they stay off (SK-BO).
 */
export function noteRemovedGuidelines(draft) {
  draft.removedGuidelines = itemGuidelineIds(draft).filter(
    (id) => !draft.extraGuidelines.includes(id),
  );
}

/** Takes a guideline off Guidelines used, wherever it came from (SK-BO). */
export function removeUsedGuideline(draft, id) {
  draft.extraGuidelines = draft.extraGuidelines.filter((other) => other !== id);
  if (itemGuidelineIds(draft).includes(id)) {
    draft.removedGuidelines = [...draft.removedGuidelines, id];
  }
}

/** Adds a guideline by hand to Guidelines used, also one taken off before. */
export function addUsedGuideline(draft, id) {
  draft.removedGuidelines = draft.removedGuidelines.filter((other) => other !== id);
  if (!draft.extraGuidelines.includes(id)) draft.extraGuidelines.push(id);
}

/** What a draft would save, to tell whether anything in it has changed. */
const draftText = (draft) => JSON.stringify([draftRecord(draft), draft.patient]);

/** True when something is typed that is not enough to log by itself: notes, quotes, the patient. */
export const hasOtherText = (draft) =>
  [draft.notes, draft.lesson, draft.privateNotes, ...Object.values(draft.patient)].some(Boolean) ||
  cleanQuotes(draft.quotes).length > 0;

/** True when the open draft holds work that opening another entry would lose (T11). */
export function hasUnfinishedDraft() {
  const draft = state.skillDraft;
  if (!draft) return false;
  if (draft.openedText) return draftText(draft) !== draft.openedText;
  return draftHasContent(draft) || hasOtherText(draft);
}

/**
 * True when leaving the form asks what to do with its entry (SK-CJ). A new one asks once anything
 * is in it, filled in by the app or not, but not for its type, time or today's crew alone. A saved
 * one, or a job someone else logged, asks only once it is changed: until then nothing would be lost.
 */
export function isAskedOnLeaving(draft) {
  const isTheirs = draft.entryId || draft.offerId || (draft.debrief && draft.debrief.item);
  if (isTheirs) return draftText(draft) !== (draft.shownText || draft.openedText);
  return draftHasContent(draft) || hasOtherText(draft) || Boolean(draft.isPeopleChanged);
}

/** Notes how an entry with someone's change filled in was first shown: Close then only puts it off. */
export const noteDraftShown = (draft) => (draft.shownText = draftText(draft));

/** Notes how the draft is as opened, so leaving it unchanged asks nothing. */
export const noteDraftOpened = (draft) => (draft.openedText = draftText(draft));

/** Opens a saved entry in the form. */
export function editEntry(entryId) {
  const entry = logEntries().find((candidate) => candidate.entryId === entryId);
  if (!entry) return false;
  startDraft({ type: entry.type });
  editableFromRecord(state.skillDraft, entry);
  Object.assign(state.skillDraft, {
    entryId,
    savedLearn: [...entry.learn],
    savedPeople: entry.people,
    patient: { ...emptyPatient(), ...(patientOf(entryId) || {}) },
    scenarioId: entry.scenarioId || '',
    checkSent: entry.checkSent || 0,
    offerId: entry.offerId || '',
    openedNote: state.entries[entryId].n, // to tell whether it changed while open (F33)
  });
  noteDraftOpened(state.skillDraft);
  return true;
}

/* ---------- Locked entries (feature 51, entryLock.js) ---------- */

/** True for a draft of a saved entry or debrief that has locked since: its changes can't be saved. */
export const isDraftLocked = (draft) => {
  const isSaved = draft.entryId || (draft.debrief && draft.debrief.item);
  if (!isSaved) return false;
  return draft.isOwnPart ? lockStage(draft) === LOCK_STAGE.LOCKED : isLocked(draft);
};

/** Opens a locked entry's own part in the form: its patient details and private notes. False when too late. */
export function editOwnPart(entryId) {
  const entry = logEntries().find((candidate) => candidate.entryId === entryId);
  if (!entry || lockStage(entry) !== LOCK_STAGE.OWN || !editEntry(entryId)) return false;
  Object.assign(state.skillDraft, { isOwnPart: true, privateNotesOpen: true });
  return true;
}

/** Every text in a value: an entry, its patient, or a part of either. */
const textsIn = (value) => {
  if (typeof value === 'string') return [value.trim()];
  return value && typeof value === 'object' ? Object.values(value).flatMap(textsIn) : [];
};

/**
 * What a draft holds that `entry`, saved before it locked, does not: { words ("Changed: the notes."),
 * texts ([name, text] of what was typed, to copy) }.
 */
export function unsavedChanges(draft, entry) {
  const patient = { ...emptyPatient(), ...(patientOf(entry.entryId) || {}) };
  const saved = new Set([...textsIn(entry), ...textsIn(patient)]);
  const typed = [...typedParts(draft), ['Working impression', draft.patient.complaint]];
  const changes = differences(entry, draftRecord(draft), skillName, true);
  if (JSON.stringify(patient) !== JSON.stringify(draft.patient)) {
    changes.changed.push('the patient details');
  }
  return {
    words: differencesInWords(changes),
    texts: typed.filter(([, text]) => text && text.trim() && !saved.has(text.trim())),
  };
}

/** Saves the form's own part, leaving the rest of the entry just as it is. */
export function saveOwnPart() {
  const draft = state.skillDraft;
  const { n } = state.entries[draft.entryId];
  const note = withOwnPart(n, { ...ownPartOf(n), privateNotes: draft.privateNotes.trim() });
  if (note !== n) writeEntry(draft.entryId, note);
  if (draft.type === ENTRY_TYPE.JOB) savePatient(draft.entryId, { ...draft.patient });
  state.skillDraft = null;
}

/**
 * When a draft being saved was first saved, { savedAt, addedAt }: now for a new entry. A job someone
 * else logged keeps the time they first saved it, and notes when it reached this log.
 */
function saveTimes({ entryId, newId, offeredEntryId, savedAt, addedAt }) {
  if (entryId) return { savedAt, addedAt };
  const kept = parseRecord((state.entries[offeredEntryId || newId] || {}).n); // saved in another window
  if (kept) return { savedAt: kept.savedAt, addedAt: kept.addedAt };
  return offeredEntryId ? { savedAt, addedAt: serverNow() } : { savedAt: serverNow() };
}

/** The guideline ids the draft's skills and medicines link. */
function itemGuidelineIds(draft) {
  const fromSkills = draft.skills.map((item) => (listedSkill(item.id) || {}).guideline);
  const fromMeds = draft.meds.map((medicine) => medicine.guideline);
  return [...new Set([...fromSkills, ...fromMeds].filter(Boolean))];
}

/** The ids the draft links: from its skills and medicines but for those taken off, then by hand. */
function allLinkedIds(draft) {
  const linked = itemGuidelineIds(draft).filter((id) => !draft.removedGuidelines.includes(id));
  return [...new Set([...linked, ...draft.extraGuidelines])];
}

/** The guidelines the draft links that still exist, to show. */
export const linkedGuidelineIds = (draft) => allLinkedIds(draft).filter((id) => guidelineById(id));

/** A used guideline's flags in the draft: { deviated, why }. */
export const guidelineFlags = (draft, id) => draft.flags[id] || { deviated: false, why: '' };

/**
 * What saving keeps: every guideline with its flags, those an update has removed included, so
 * changing an old entry never takes them out of its record (T11).
 */
export const savedGuidelines = (draft) =>
  allLinkedIds(draft).map((id) => ({ id, ...guidelineFlags(draft, id) }));

/** Every guideline to learn, as saving keeps them. */
export const savedLearnIds = (draft) => [...new Set(draft.learnGuidelines)];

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
  const item = newSkillItem(skill);
  if (draft.debrief) setDebriefPeople(draft, item);
  else copyPeople(draft.skills.at(-1), item);
  draft.skills.push(item);
}

/** A new skill starts with the last one's people, as the same crew often did both (SK-AW). */
function copyPeople(last, item) {
  if (!last) return;
  item.doers = last.doers.map(({ who, by }) => newDoer(who, by));
  item.witnesses = [...last.witnesses];
}

/**
 * A pair's debrief (SK-AK): a skill is done by whoever was on care, the mentee supervised by the
 * mentor, the mentor watched by the mentee.
 */
export function setDebriefPeople(draft, item) {
  const other = draft.people[0].id;
  const [doer, watcher] = draft.crew === 'offsider' ? [other, ME] : [ME, other];
  const doerIsMentee = (doer === ME) === (draft.debrief.side === 'mentee');
  Object.assign(item, { doers: [], witnesses: [] });
  setPart(item, doer, doerIsMentee ? `${PART.DID}:${watcher}` : PART.DID);
  if (!doerIsMentee) setPart(item, watcher, PART.WITNESSED);
}

/** Changes one person's attempts at a skill by `step`, between 1 and the most allowed. */
export function stepAttempts(doer, step) {
  doer.attempts = Math.min(MAX_SKILL_ATTEMPTS, Math.max(1, doer.attempts + step));
}

/* ---------- Medicines (SK-G) ---------- */

/** The dose cards a level may give (RSI cards are logged as skills, not by dose). */
const doseCards = (level) => cardsAtLevel(level).filter((card) => card.isDose && !card.isRsi);

const drugsByLevel = {};

/**
 * The ATP whose medicines the Skills log offers (AC-J): the one the learner is studying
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

/**
 * A drug to log: as the level gives it, else as any level does, since someone may give a medicine
 * above their level under supervision (SK-BP).
 */
export const loggableDrug = (medicineId) =>
  drugById(doseLevel(), medicineId) || drugById(ALL_PRACTICE_LEVELS, medicineId);

/** The drugs only other levels give, listed under the level's own (SK-BP). */
export const otherLevelDrugs = () =>
  drugChoices(ALL_PRACTICE_LEVELS).filter((drug) => !drugById(doseLevel(), drug.medicineId));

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
  const drug =
    drugById(level, medicine.medicineId) ||
    drugOfCard(level, medicine.card) ||
    loggableDrug(medicine.medicineId);
  if (!drug) return null;
  const choice =
    drug.indications.find((item) => item.indication === medicine.indication) ||
    drug.indications.find((item) => item.cards.includes(medicine.card));
  return choice ? { drug, choice } : null;
}

/** A saved medicine, ready for the form: its drug id found again, and its note. */
export function medicineForForm(level, medicine) {
  const found = medicine.card ? savedChoice(level, medicine) : null;
  return {
    ...medicine,
    medicineId: found ? found.drug.medicineId : medicine.medicineId || '',
    note: medicine.note || '',
  };
}

/** Adds a drug for one of its indications (SK-AG): the medicine and indication, no dose. */
export function addMedicine(medicineId, indication) {
  const draft = state.skillDraft;
  const drug = loggableDrug(medicineId);
  const choice = drug && drug.indications.find((item) => item.indication === indication);
  if (!choice) return;
  const same = (medicine) =>
    medicine.medicineId === medicineId && medicine.indication === indication;
  if (draft.meds.some(same)) return;
  const card = choice.cards[0];
  draft.meds.push({
    card,
    medicineId,
    medicine: drug.medicine,
    indication,
    guideline: cardGuidelineId(
      doseCards(ALL_PRACTICE_LEVELS).find((candidate) => candidate.id === card),
    ),
    note: '',
  });
}

/** Adds a medicine typed by hand: an indication outside the guidelines (SK-G). */
export function addOtherMedicine(name) {
  if (!name.trim()) return;
  state.skillDraft.meds.push({
    card: '',
    medicine: shortText(name.trim()),
    indication: '',
    guideline: '',
    note: '',
  });
}

/** A medicine's optional note, typed by the learner. */
export function typeMedicineNote(index, text) {
  state.skillDraft.meds[index].note = shortText(text);
}

/* ---------- Saving ---------- */

/** How many of a Job's debrief boxes have something written in them. */
export const debriefNotesWritten = (draft) =>
  draft.type === ENTRY_TYPE.JOB ? draft.debriefNotes.filter((note) => note.text.trim()).length : 0;

/** True when the draft holds something to log; a debrief may be notes alone (SK-AK). */
export const draftHasContent = (draft) =>
  draft.skills.length > 0 ||
  draft.meds.length > 0 ||
  linkedGuidelineIds(draft).length > 0 ||
  learnGuidelineIds(draft).length > 0 ||
  debriefNotesWritten(draft) > 0;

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
  saveEntry(entryId, note);
}

/**
 * The draft's skills as they count for you (yourView): what the tracker reads. A verbal scenario's
 * skills are talked through, with no attempts and nobody else.
 */
export function countedSkills(draft) {
  const isTalkedThrough = draft.type === ENTRY_TYPE.SCENARIO;
  const talkedThrough = { attempts: 0, success: false };
  return draft.skills.map((item) => ({
    ...item,
    ...(isTalkedThrough ? talkedThrough : yourView(item)),
  }));
}

/** The draft as its entry keeps it (syncedRecord). */
function draftRecord(draft) {
  return syncedRecord({
    ...draft,
    guidelines: savedGuidelines(draft),
    skills: countedSkills(draft),
    learnGuidelines: savedLearnIds(draft),
  });
}

/** The same as it is saved now, with when it was first saved. */
const recordToSave = (draft) => draftRecord({ ...draft, ...saveTimes(draft) });

/** What the open entry holds now when it changed since the form was opened, else null (F33). */
export function changedSinceOpened(draft) {
  if (!draft.entryId || draft.openedNote === undefined) return null;
  const { n } = state.entries[draft.entryId] || { n: '' };
  return n === draft.openedNote ? null : { wasDeleted: n === '' };
}

/** The draft's typed texts with the name of each box, longest first. */
const typedParts = (draft) =>
  [
    ['Additional notes', draft.notes],
    ['Lesson for the team', draft.lesson],
    ['Private notes', draft.privateNotes],
    ...cleanQuotes(draft.quotes).map(({ text }) => ['Memorable quotes', text]),
    ...draft.debriefNotes.map(({ heading, text }) => [heading || 'the debrief', text]),
    ...draft.skills.map((item) => [`the note on ${skillName(item)}`, item.complication]),
    ...draft.meds.map(({ medicine, note }) => [`the note on ${medicine}`, note]),
    ...Object.values(draft.flags).map(({ why }) => ['why a guideline was left', why]),
  ]
    .filter(([, text]) => text)
    .sort(([, one], [, other]) => other.length - one.length);

/**
 * Why an entry of `length` characters can't be saved, naming what to shorten, or '' when it fits
 * (F32): the database takes MAX_ENTRY_NOTE_LENGTH, and would never take a longer one.
 */
export function tooLongText(draft, length = JSON.stringify(recordToSave(draft)).length) {
  const over = length - MAX_ENTRY_NOTE_LENGTH;
  if (over <= 0) return '';
  const names = typedParts(draft)
    .slice(0, LONGEST_PARTS_NAMED)
    .map(([name]) => name);
  const advice = names.length
    ? `Shorten the longest parts: ${names.join('; ')}.`
    : 'Take some skills or medicines out and log them as a second entry.';
  return `This is about ${over} characters too long to save. ${advice}`;
}

/**
 * Saves the draft as an entry: the synced part to the database, a Job's patient details to this
 * phone, and the new guidelines to learn to Learn next (SK-I, SK-AL). Returns the number of
 * guidelines that did not fit in Learn next.
 */
export function saveDraft() {
  const draft = state.skillDraft;
  const entryId = draft.entryId || draft.offeredEntryId || draft.newId;
  const record = recordToSave(draft);
  writeEntry(entryId, JSON.stringify(record));
  savePatient(entryId, draft.type === ENTRY_TYPE.JOB ? { ...draft.patient } : null);
  const missed = addNewToLearn(draft);
  state.skillDraft = null;
  lastSaved = {
    entryId,
    record,
    before: draft.savedPeople,
    sharedJobId: draft.sharedJobId,
    isNew: !draft.entryId,
    isCrewOfThree: Boolean(draft.isCrewOfThree),
    updatedTo: draft.updatedTo,
    offeredRecord: draft.offeredRecord,
  };
  return missed;
}

let lastSaved = null;

/**
 * The entry saveDraft saved last: { entryId, record, before (its people when opened),
 * sharedJobId (when it was a job someone else logged with this person), isNew, isCrewOfThree,
 * updatedTo (the other person's version it was brought in line with, SK-BX), offeredRecord (as it was offered) },
 * or null.
 */
export const lastSavedEntry = () => lastSaved;

/** Marks a saved entry as sent to the mentor to confirm (SK-AE). */
export function markCheckSent(entryId, time) {
  const entry = logEntries().find((candidate) => candidate.entryId === entryId);
  if (!entry) return;
  const record = { ...entry, checkSent: time };
  delete record.entryId; // the id is the entry's key, not part of its note
  writeEntry(entryId, JSON.stringify(record));
}

/* ---------- The learner's own settings: practice targets (SK-Z) ---------- */

/** The learner's log settings: { targets }. */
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
  if (state.skillDraft && state.skillDraft.entryId === entryId) state.skillDraft = null;
}

/* ---------- What is due (SK-J, SK-Z, SK-BH) ---------- */

/** When a guideline was last reviewed: marked Done or its quiz played (SK-BD); 0 never. */
export function guidelineReviewedAt(guidelineId) {
  const quiz = lastScore(guidelineId);
  return Math.max(doneTime(guidelineId), (quiz && Number(quiz.lastAt)) || 0);
}

/**
 * What Next up and Worth a refresh show: the skills due (skillsLog.js, needsAttention), after any
 * guidelines past their review interval once those are switched on (reviewIntervals).
 */
export function dueNow(activity, now = Date.now()) {
  const { isOn, skills, guidelines } = reviewIntervals;
  const targets = { ...(isOn ? skills : {}), ...logSettings().targets };
  const reviews = isOn ? reviewsDue(guidelines, guidelineReviewedAt, now) : [];
  return [...reviews, ...needsAttention(activity, now, skillsLogSettings, targets)];
}
