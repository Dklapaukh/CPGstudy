/*
 * Taps and typing on the Skills tab and its entry form (feature 30, docs/skills-log.md). Each
 * action changes the state (skillsLogState.js), then the screen is drawn again from it; typing
 * only records the text, so the box being typed in keeps its focus.
 * Depends on state.js, logic.js, skillsLogState.js, debriefState.js, debriefLog.js, askFirst.js,
 * views/skillsView.js, views/skillsPickerView.js, views/scenarioView.js, scenarioRunState.js,
 * content/skills-log.js and constants.js.
 */
import { typeIn } from './aboveKeyboard.js';
import { state } from './state.js';
import { isPhoneFull } from './phoneStorage.js';
import {
  startDraft,
  editEntry,
  addSkill,
  stepAttempts,
  addMedicine,
  loggableDrug,
  addUsedGuideline,
  removeUsedGuideline,
  addOtherMedicine,
  typeMedicineNote,
  guidelineFlags,
  toggleLearn,
  draftHasContent,
  saveDraft,
  tooLongText,
  changedSinceOpened,
  deleteEntry,
  setTarget,
  markCheckSent,
  logEntries,
  skillName,
  setDebriefPeople,
  lastSavedEntry,
  hasUnfinishedDraft,
  noteDraftOpened,
  noteDraftShown,
  isDraftLocked,
  editOwnPart,
  saveOwnPart,
  unsavedChanges,
} from './skillsLogState.js';
import {
  loadCrewPeopleOnce,
  findByEmail,
  shareSavedJob,
  withdrawJob,
  openOffer,
  addOffer,
  addedInWords,
  declineOffer,
  openLinkedChange,
  leaveLinkedChange,
  toldOfChange,
  isOnlyInYours,
  keepDeclined,
} from './sharedJobsState.js';
import { offerAccount } from './getTheApp.js';
import { fillInCrew, keepCrew } from './crewToday.js';
import { checkBody } from './skillChecks.js';
import { identifierReason, canCloseNote, entryDateProblem } from './skillsLog.js';
import {
  ME,
  PART,
  newDoer,
  setPart,
  dropPerson,
  namedPerson,
  canHavePeople,
  hasAccount,
} from './skillPeople.js';
import {
  openDebrief,
  saveDebrief,
  deleteDebrief,
  startDebriefing,
  stopDebriefing,
  debriefFailure,
  debriefTooLong,
  skipDebriefPatient,
  forgetLateDebrief,
  debriefPartnerName,
  resyncDebriefsSoon,
} from './debriefState.js';
import { debriefAddress, debriefEntryId, parseDebriefAddress } from './debriefLog.js';
import { isLocked, isTooLateToSave, locksAt, ownPartLocksAt } from './entryLock.js';
import {
  loadMentorsOnce,
  mentorLinks,
  sendSkillCheck,
  readSkillChecks,
  skillCheckFailure,
} from './mentorEvents.js';
import { askFirst } from './askFirst.js';
import { stoppedForNhi } from './nhiBlock.js';
import {
  renderSkills,
  renderSkillForm,
  renderDebriefOpening,
  saveStatusText,
} from './views/skillsView.js';
import { crewColour } from './views/skillsPeopleView.js';
import { renderEntrySaved, savedEntryShown } from './views/skillsSavedView.js';
import { renderEntry } from './views/skillsEntryView.js';
import { drugName } from './views/skillsPickerView.js';
import { isSkillsShowing } from './views/skillsHomeView.js';
import { goBackTo, replaceScreen, matchLayer } from './screenTrail.js';
import { scenarioById } from './views/scenarioView.js';
import { getScenarioRuns } from './scenarioRunState.js';
import { scenarioHref } from './views/scenarioMarkup.js';
import { skillsList } from '../content/skills-log.js';
import {
  UNFINISHED_ENTRY_QUESTION,
  ENTRY_TYPE,
  APP_NAME,
  SKILLS_HASH,
  SKILL_LOG_HASH,
  SKILL_SAVED_HASH,
  SKILL_ENTRY_HASH,
  SKILLS_DELETE_QUESTION,
  CHILD_BAND,
  IDENTIFIER_QUESTION,
  ENTRY_CHANGED_QUESTION,
  DEBRIEF_DELETE_QUESTION,
  MESSAGES,
  MAX_ENTRY_QUOTES,
} from './constants.js';

// Where a debrief's form leads once saved or left: Mentoring's Debriefs (SK-AK).
const MENTORING_DEBRIEFS = '#mentoring/debriefs';

/** Goes to an address, or draws its screen when the address is already showing. */
function goTo(hash, render) {
  if (location.hash === `#${hash}`) render();
  else location.hash = hash;
}

/** True while this draft's form is on the screen: only then may a slow answer redraw or leave it. */
const isFormOpen = (draft) => state.skillDraft === draft && location.hash === `#${SKILL_LOG_HASH}`;

/**
 * Opens another entry with `open`, asking first when that would lose an unfinished one (T11);
 * "Finish that one first" goes to it.
 */
async function openInPlaceOfDraft(open) {
  if (hasUnfinishedDraft() && !(await askFirst(UNFINISHED_ENTRY_QUESTION))) {
    goTo(SKILL_LOG_HASH, renderSkillForm);
    return;
  }
  open();
}

/* ---------- Locked entries (feature 51) ---------- */

/** A saved entry's page, to read. */
const entryAddress = (entryId) => `#${SKILL_ENTRY_HASH}/${entryId}`;
const entryById = (entryId) => logEntries().find((entry) => entry.entryId === entryId);

/** Draws the page of the entry an address names; the Skills home when it has gone. */
export function openEntryScreen(address) {
  const entry = entryById(address.slice(SKILL_ENTRY_HASH.length + 1));
  if (entry) renderEntry(entry);
  else replaceScreen(`#${SKILLS_HASH}`);
}

/** Draws the open entry's page again where it was. */
function redrawEntry() {
  const { scrollY } = window;
  openEntryScreen(location.hash.slice(1));
  window.scrollTo(0, scrollY);
}

/**
 * Takes a draft whose entry locked before it was saved to the entry's page, which shows what was not
 * saved, to copy. False when there is no such entry any more.
 */
function showTooLate(draft) {
  const entryId = draft.entryId || debriefEntryId(draft.debrief.item.id);
  if (!entryById(entryId)) return false;
  if (hasUnfinishedDraft()) state.lateDraft = { ...draft, lateEntryId: entryId, message: '' };
  state.skillDraft = null;
  replaceScreen(entryAddress(entryId));
  return true;
}

/**
 * Draws the form at its address. One already on the screen when its entry locks can still be saved
 * once; one opened, or come back to, after that can't.
 */
export function openSkillForm() {
  const draft = state.skillDraft;
  if (isDraftLocked(draft) && showTooLate(draft)) return;
  renderSkillForm();
}

/** Opens this person's own part of a locked entry, from its page or "Entry saved". */
function openOwnPart(entryId) {
  openInPlaceOfDraft(() => {
    if (editOwnPart(entryId)) location.hash = SKILL_LOG_HASH;
    else replaceScreen(entryAddress(entryId)); // it has locked since
  });
}

/** Copies the text of the changes that were not saved in time. */
async function copyLateChanges() {
  const draft = state.lateDraft;
  const entry = draft && entryById(draft.lateEntryId);
  if (!entry) return;
  const { texts } = unsavedChanges(draft, entry);
  try {
    await navigator.clipboard.writeText(
      texts.map(([name, text]) => `${name}\n${text}`).join('\n\n'),
    );
    Object.assign(draft, { isCopied: true, message: '' });
  } catch {
    draft.message = 'Your phone didn’t allow copying. Press and hold the text to copy it.';
  }
  if (location.hash === entryAddress(entry.entryId)) redrawEntry();
}

/** Leaves the form for the Skills screen it was opened from (its home or one of its pages). */
const leaveForm = () => goBackTo(`#${SKILLS_HASH}`);

// The pickers that are pages of their own (SK-T; medicines and guidelines since 21 Dec 2026).
const PICKER_LAYER = 'skills-picker';
const PAGE_PICKERS = ['skill', 'medicine', 'guideline', 'learn', 'person'];

// The parts of the form that open and fold, while they are open.
const OPENED_PARTS =
  '.skills-panel:not([hidden]), .skills-fold-body, .skills-options:not([hidden])';

/** A switch's identity across a redraw: its action and data attributes. */
const switchKey = (element) => JSON.stringify({ ...element.dataset });

/**
 * How the form's moving parts are now: { switches: Map, bars: Map } by their keys, and `folds`, the ids of
 * the parts that are open.
 */
function controlPositions() {
  const all = (selector) => [...document.querySelectorAll(selector)];
  return {
    folds: new Set(all(OPENED_PARTS).map(({ id }) => id)),
    switches: new Map(
      all('.skills-log-form [role="switch"]').map((element) => [
        switchKey(element),
        element.getAttribute('aria-checked'),
      ]),
    ),
    bars: new Map(
      all('.skills-screen [data-bar]').map((bar) => [
        bar.dataset.bar,
        { chosen: bar.style.getPropertyValue('--chosen'), empty: bar.dataset.empty },
      ]),
    ),
  };
}

/**
 * After a redraw, slides every switch and bar whose choice changed from where it was to where it
 * is now: the form is drawn afresh, so without this they would jump (owner, 21 Dec 2026). Each
 * is first drawn as it was, with no transition, then set as it is.
 */
function slideControls(before) {
  const moved = [];
  document.querySelectorAll('.skills-log-form [role="switch"]').forEach((element) => {
    const was = before.switches.get(switchKey(element));
    if (!was || was === element.getAttribute('aria-checked')) return;
    element.classList.add('skills-switch-row--was');
    moved.push(() => element.classList.remove('skills-switch-row--was'));
  });
  document.querySelectorAll('.skills-screen [data-bar]').forEach((bar) => {
    const was = before.bars.get(bar.dataset.bar);
    const chosen = bar.style.getPropertyValue('--chosen');
    const empty = bar.dataset.empty;
    if (!was || (was.chosen === chosen && was.empty === empty)) return;
    // With nothing chosen before or now, the raised part fades in or out where it is.
    const place = empty === 'true' ? was.chosen : chosen;
    bar.classList.add('skills-bar--was');
    bar.style.setProperty('--chosen', was.empty === 'true' ? chosen : was.chosen);
    bar.dataset.empty = was.empty;
    moved.push(() => {
      bar.classList.remove('skills-bar--was');
      bar.style.setProperty('--chosen', place);
      bar.dataset.empty = empty;
    });
  });
  if (!moved.length) return;
  void document.body.offsetWidth; // the old positions are drawn first, so the changes animate
  moved.forEach((settle) => settle());
}

/** Fades in a part of the form that has just been opened, and only that one (SK-CA). */
function revealOpened(before) {
  document
    .querySelectorAll(`.skills-log-form :is(${OPENED_PARTS})`)
    .forEach((part) => part.classList.toggle('skills-just-opened', !before.folds.has(part.id)));
}

/** Keeps the phone's Back in step with the picker page: it closes the page, back to the form. */
function matchPickerLayer(draft) {
  matchLayer(PICKER_LAYER, PAGE_PICKERS.includes(draft.picker), () => {
    draft.picker = '';
    renderSkillForm();
    window.scrollTo(0, draft.formScroll);
  });
}

/**
 * Runs a change to the draft, then draws the form again where it was. Closing a picker page
 * (by picking from it) goes back to where the form was.
 */
const changeDraft = (change) => (element) => {
  const draft = state.skillDraft;
  if (!draft) return;
  const onPage = PAGE_PICKERS.includes(draft.picker);
  let scrollY = window.scrollY;
  const before = controlPositions();
  change(draft, element);
  if (onPage && !draft.picker) scrollY = draft.formScroll;
  matchPickerLayer(draft);
  renderSkillForm();
  window.scrollTo(0, scrollY);
  slideControls(before);
  if (!onPage) revealOpened(before);
};

/** Runs a change to the tracker's view, then draws it again. */
const changeTracker = (change) => (element) => {
  change(element);
  renderSkills();
};

/** Runs a change to the tracker's table, then draws it again where the screen was; its bars slide. */
const changeTable = (change) => (element) => {
  const { scrollY } = window;
  const before = controlPositions();
  change(element);
  renderSkills();
  window.scrollTo(0, scrollY);
  slideControls(before);
};

/** All entries' calendar goes back to the newest entry found, so a search or a type never leaves it on an empty month. */
export function openNewestMonth() {
  state.entriesMonth = '';
  state.entriesDay = '';
}

/**
 * "+ Log" or "Log practice": a new entry of the button's type (a Job by default), with its skill
 * already chosen. An unfinished entry is kept instead when the plain "+ Log" is tapped.
 */
function openNewEntry(button) {
  const { type, skill } = button.dataset;
  if (!type && !skill && state.skillDraft && !state.skillDraft.entryId) {
    goTo(SKILL_LOG_HASH, renderSkillForm);
    return;
  }
  openInPlaceOfDraft(() => {
    startDraft({ type: type || ENTRY_TYPE.JOB, skillIds: skill ? [skill] : [] });
    fillInCrew(state.skillDraft);
    noteDraftOpened(state.skillDraft);
    goTo(SKILL_LOG_HASH, renderSkillForm);
  });
}

/** A new Job, as "+ Log" opens it: for the shortcut on the app's icon (feature 54). */
export const openNewJob = () => openNewEntry({ dataset: {} });

/**
 * "Log it in Skills" after a scenario run (SK-B): a Scenario entry with the scenario's guidelines
 * linked and the listed skills of those guidelines marked talked through (SK-Q, the scenarios
 * list no skills of their own), but for situational ones (SK-AU); the learner removes any not covered. The run's struggled
 * guidelines are its guidelines to learn (SK-AL).
 */
function logScenario(button) {
  const scenario = scenarioById(button.dataset.id);
  if (scenario) openInPlaceOfDraft(() => startFromScenario(scenario));
}

/** Starts and opens the Scenario entry for logScenario. */
function startFromScenario(scenario) {
  const skillIds = skillsList
    .filter((skill) => !skill.situational && scenario.guidelines.includes(skill.guideline))
    .map((skill) => skill.id);
  startDraft({
    type: ENTRY_TYPE.SCENARIO,
    skillIds,
    guidelineIds: scenario.guidelines,
    scenarioId: scenario.id,
  });
  // The guidelines the learner struggled with in this run are their guidelines to learn (SK-AL);
  // Finish already put them in Learn next, so saving does not add them again.
  const [run] = getScenarioRuns(scenario.id).runs;
  const struggled = run ? run.struggled : [];
  Object.assign(state.skillDraft, { learnGuidelines: [...struggled], savedLearn: [...struggled] });
  noteDraftOpened(state.skillDraft);
  goTo(SKILL_LOG_HASH, renderSkillForm);
  window.scrollTo(0, 0);
}

/** Makes sure you are among those who did a skill, as a verbal scenario has nobody else. */
function includeMe(item) {
  if (!item.doers.some((doer) => doer.who === ME)) item.doers.push(newDoer(ME));
}

/** Switches the entry's type; a Scenario's skills are talked through, with no attempts. */
function switchType(draft, button) {
  const type = button.dataset.type;
  if (type === draft.type) return;
  if (draft.debriefing) stopDebriefing(draft); // only a Job has others to share with
  draft.type = type;
  if (!canHavePeople(type)) draft.skills.forEach(includeMe);
  if (type === ENTRY_TYPE.SIMULATION) draft.meds = [];
}

/**
 * Opens or closes one of the pickers, each a page of its own (SK-T; medicines and guidelines as
 * well since 21 Dec 2026): it opens at the top and closes back to where the form was.
 */
function togglePicker(button) {
  const draft = state.skillDraft;
  if (!draft) return;
  const name = button.dataset.picker;
  const opening = draft.picker !== name;
  if (opening) draft.folded = { ...draft.folded, [name]: false }; // what is added will show
  if (opening && PAGE_PICKERS.includes(name)) draft.formScroll = window.scrollY;
  const scrollY = PAGE_PICKERS.includes(name) ? (opening ? 0 : draft.formScroll) : window.scrollY;
  draft.picker = opening ? name : '';
  draft.pickedDrug = '';
  // What was searched for on another entry is not wanted here.
  if (opening) state.pickerSearch[`skills-${name}`] = '';
  matchPickerLayer(draft);
  if (name === 'person') {
    Object.assign(draft, { personFound: null, personMessage: '' });
    // The people arrive a moment later: drawn again if the search is still open.
    loadCrewPeopleOnce(crewColour(draft), () => {
      if (state.skillDraft === draft && draft.picker === 'person') renderSkillForm();
    });
  }
  renderSkillForm();
  window.scrollTo(0, scrollY);
}

/** Looks up the whole email typed in the search for someone on the job (owner, 21 Dec 2026). */
async function findEmail() {
  const draft = state.skillDraft;
  if (!draft) return;
  const text = (state.pickerSearch['skills-person'] || '').trim();
  const found = await findByEmail(text, crewColour(draft));
  if (state.skillDraft !== draft || draft.picker !== 'person') return;
  const value =
    found === null ? 'No account has that email. Send them the sign-up link below.' : found;
  draft.personFound = { text, value };
  renderSkillForm();
}

/**
 * Shares the link to make an account with someone not on the app yet: the phone's share sheet,
 * else copied. The link opens Make an account (?signup, main.js).
 */
async function shareSignupLink() {
  const draft = state.skillDraft;
  const url = `${location.origin}${location.pathname}?signup`;
  let message = '';
  try {
    if (navigator.share) {
      await navigator.share({
        title: APP_NAME,
        text: 'Make an account so we can log jobs together:',
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
      message = 'Link copied. Paste it in a message to them.';
    }
  } catch {
    message = `Send them this link: ${url}`; // share closed or copying not allowed
  }
  if (draft && message) {
    draft.personMessage = message;
    renderSkillForm();
  }
}

/**
 * After saving: adds the offer it came from, and offers the Job, or the change, to the others on it
 * (or takes offers back); a line under "Saved." says when it could not reach them.
 */
function afterSaving() {
  const saved = lastSavedEntry();
  if (!saved) return;
  if (!saved.sharedJobId && saved.isNew) keepCrew(saved);
  shareSavedJob(saved).then((problem) => {
    if (!problem) return;
    if (isSavedShowing(saved.entryId)) {
      state.savedEntry.problem = problem;
      renderEntrySaved();
      return;
    }
    state.skillsMessage = `Saved. ${problem}`;
    if (isSkillsShowing()) renderSkills();
  });
}

/* ---------- "Entry saved" (SK-BV) ---------- */

/** True while the "Entry saved" screen of this entry is showing. */
const isSavedShowing = (entryId) =>
  location.hash === `#${SKILL_SAVED_HASH}` && state.savedEntry?.entryId === entryId;

/**
 * Shows "Entry saved" in the form's place. `details` add to the plain case: `backTo` (where Done
 * goes), `missed` (guidelines Learn next had no room for), `asked` (names offered the job) and
 * `debriefWith` (whose log a debrief is in too).
 */
function showSaved(entryId, details) {
  const entry = logEntries().find((candidate) => candidate.entryId === entryId);
  state.savedEntry = {
    entryId,
    backTo: `#${SKILLS_HASH}`,
    missed: 0,
    asked: [],
    toldOfChange: entry ? toldOfChange(entry) : [],
    debriefWith: '',
    problem: '',
    message: '',
    isKept: !isPhoneFull(),
    checkSent: (entry && entry.checkSent) || 0,
    ...details,
  };
  replaceScreen(`#${SKILL_SAVED_HASH}`);
  window.scrollTo(0, 0);
}

/** The names of the people a job just saved is offered to: those with an account and new to it. */
function newlyAsked({ record, before, sharedJobId }) {
  const people = record.people || [];
  if (!state.isAccount || sharedJobId || people.some((person) => person.from)) return [];
  const isNew = (person) => !before.some((other) => other.id === person.id);
  return people
    .filter((person) => hasAccount(person) && isNew(person))
    .map((person) => person.name || 'They');
}

/** Opens the "Entry saved" screen from its address; with nothing just saved, the Skills home. */
export function openEntrySaved() {
  if (savedEntryShown()) renderEntrySaved();
  else replaceScreen(`#${SKILLS_HASH}`);
}

/** "Change this entry": the form again, in this screen's place; once it is locked, this person's own part. */
function changeSavedEntry(button) {
  const entry = entryById(button.dataset.entry);
  if (!entry) return;
  if (isLocked(entry)) {
    openOwnPart(entry.entryId);
    return;
  }
  if (entry.debrief) {
    const { id, mentor, mentee } = entry.debrief;
    state.debriefFrom = state.savedEntry?.debriefFrom || 'skills';
    replaceScreen(`#${debriefAddress(id, mentor, mentee)}`);
  } else if (editEntry(entry.entryId)) replaceScreen(`#${SKILL_LOG_HASH}`);
  window.scrollTo(0, 0);
}

/**
 * "Share with Kim" in the Debrief section (SK-AS, SK-AT). Turning it on first reads whether they are a
 * linked mentor or mentee, so the switch moves once that is known.
 */
async function toggleDebriefing(button) {
  const draft = state.skillDraft;
  if (!draft || !draft.people.length || draft.debriefBusy) return;
  if (draft.debriefing) {
    changeDraft(stopDebriefing)(button);
    return;
  }
  draft.debriefBusy = true;
  const problem = await startDebriefing(draft);
  draft.debriefBusy = false;
  if (state.skillDraft !== draft || draft.picker || location.hash !== `#${SKILL_LOG_HASH}`) return;
  // Already on in the draft: the form is drawn again, and the switch slides from off.
  changeDraft(() => {
    draft.debriefMessage = problem;
  })(button);
}

/** On the skills page: a card adds its skill, or takes it out when already chosen. */
function toggleSkill(draft, button) {
  const index = draft.skills.findIndex((item) => item.id === button.dataset.skill);
  if (index >= 0) draft.skills.splice(index, 1);
  else addSkill({ id: button.dataset.skill });
}

/** A quote's empty box (SK-BW). */
const newQuote = () => ({ text: '' });

/** Sets a patient field from a chip; tapping the chosen one again clears it. */
function setPatientField(draft, button) {
  const { field, value } = button.dataset;
  draft.patient[field] = draft.patient[field] === value ? '' : value;
  if (field === 'ageBand' && draft.patient.ageBand !== CHILD_BAND) draft.patient.childBand = '';
}

/** The text typed in a draft, to check for anything that may identify someone (SK-AD). */
const typedTexts = (draft) => [
  draft.patient.complaint,
  draft.notes,
  draft.lesson,
  draft.privateNotes,
  ...(draft.quotes || []).map((quote) => quote.text),
  ...draft.skills.map((item) => `${item.complication || ''} ${item.id ? '' : item.name}`),
  ...draft.meds.map((medicine) => (medicine.card ? '' : medicine.medicine)),
  ...Object.values(draft.flags).map((flags) => flags.why || ''),
  ...(draft.type === ENTRY_TYPE.JOB ? draft.debriefNotes.map((note) => note.text) : []),
];

/** Greys the buttons matching `selector` and says what is happening, until the form is drawn again. */
function showWorking(selector, text) {
  document.querySelectorAll(selector).forEach((button) => {
    button.disabled = true;
    button.textContent = text;
  });
}

/**
 * Saves the entry and shows "Entry saved" (SK-BV); text that looks like it
 * may identify someone is asked about first (SK-AD), and an NHI number is never saved (NH-A).
 */
export async function saveEntry() {
  const draft = state.skillDraft;
  if (!draft || draft.isSaving) return; // saved once, however often it is tapped (F30)
  draft.isSaving = true;
  try {
    await checkAndSave(draft);
  } finally {
    draft.isSaving = false;
  }
}

/** The same for this person's own part of a locked entry (feature 51), then back to the entry. */
async function checkAndSaveOwnPart(draft) {
  const typed = [draft.patient.complaint, draft.privateNotes];
  if (stoppedForNhi(typed)) return;
  const reason = typed.map(identifierReason).find(Boolean);
  if (reason && !(await askFirst(IDENTIFIER_QUESTION(reason)))) return;
  draft.message = tooLongText(draft);
  if (draft.message) {
    renderSkillForm();
    return;
  }
  saveOwnPart();
  state.skillsMessage = 'Saved.';
  goBackTo(entryAddress(draft.entryId));
}

/** The checks before saving, then the save itself; stops with a message on the form when it can't. */
async function checkAndSave(draft) {
  const lockTime = draft.isOwnPart ? ownPartLocksAt(draft) : locksAt(draft);
  if (isDraftLocked(draft) && isTooLateToSave(lockTime) && showTooLate(draft)) return;
  if (draft.isOwnPart) {
    await checkAndSaveOwnPart(draft);
    return;
  }
  if (!draftHasContent(draft)) {
    draft.message =
      draft.type === ENTRY_TYPE.JOB
        ? 'Add a skill, a medicine, a guideline or a debrief first.'
        : 'Add a skill, a medicine or a guideline first.';
    renderSkillForm();
    return;
  }
  if (!state.isAccount) {
    await offerAccount(MESSAGES.LOG_NEEDS_ACCOUNT);
    return;
  }
  draft.message = entryDateProblem(draft.at);
  if (draft.message) {
    renderSkillForm();
    return;
  }
  if (stoppedForNhi(typedTexts(draft))) return;
  const reason = typedTexts(draft).map(identifierReason).find(Boolean);
  if (reason && !(await askFirst(IDENTIFIER_QUESTION(reason)))) return;
  draft.message = draft.debrief ? debriefTooLong(draft) : tooLongText(draft);
  if (draft.message) {
    renderSkillForm();
    return;
  }
  const change = changedSinceOpened(draft);
  if (change && !(await askFirst(ENTRY_CHANGED_QUESTION(change.wasDeleted)))) return;
  if (draft.debrief) {
    await saveOpenDebrief(draft);
    return;
  }
  const fromScenario = !draft.entryId && draft.scenarioId;
  const missed = saveDraft();
  const saved = lastSavedEntry();
  afterSaving();
  const details = {
    missed,
    asked: newlyAsked(saved),
    isOnlyInYours: isOnlyInYours(entryById(saved.entryId), saved.offeredRecord),
  };
  if (fromScenario) {
    // Logged from a scenario's What next: Done goes back there, marked logged (SK-AF).
    state.scenarioLoggedId = fromScenario;
    details.backTo = scenarioHref(scenarioById(fromScenario));
  }
  showSaved(saved.entryId, details);
}

/**
 * Saves the open debrief (SK-AK) for both people, then shows "Entry saved", whose Done goes where
 * it was opened from: Mentoring's Debriefs, or the Skills home. Says why on the form when it could not be saved.
 */
async function saveOpenDebrief(draft) {
  const from = draft.debrief.from;
  draft.message = '';
  showWorking('[data-action="skills-save"]', 'Saving…');
  const { hash } = location;
  const isStillHere = () => location.hash === hash && !state.skillDraft;
  let saved;
  try {
    saved = await saveDebrief();
  } catch (error) {
    draft.message = debriefFailure(error);
    if (isFormOpen(draft)) renderSkillForm();
    return;
  }
  resyncDebriefsSoon();
  if (!isStillHere()) return; // they went on to something else while it was being saved (T11)
  showSaved(saved.entryId, {
    missed: saved.missed,
    debriefWith: draft.debrief.otherName,
    debriefFrom: from,
    ...(from === 'skills' ? {} : { backTo: MENTORING_DEBRIEFS }),
  });
}

/** Deletes the open debrief for both people once asked (SK-AK), then goes back. */
async function removeDebrief(draft) {
  if (!(await askFirst(DEBRIEF_DELETE_QUESTION(draft.debrief.otherName)))) return;
  const from = draft.debrief.from;
  try {
    await deleteDebrief(draft.debrief.item.id);
  } catch (error) {
    draft.message = debriefFailure(error);
    if (isFormOpen(draft)) renderSkillForm();
    return;
  }
  if (state.skillDraft || location.hash !== `#${SKILL_LOG_HASH}`) return; // gone on already
  if (from === 'skills') {
    state.skillsMessage = 'Debrief deleted.';
    leaveForm();
  } else goBackTo(MENTORING_DEBRIEFS);
}

/**
 * Opens a debrief's form from its address (#skills-debrief/…, SK-AK): reads it, then shows the
 * form; when it can't be opened, the Skills home says why.
 */
export async function openDebriefScreen(address) {
  const from = state.debriefFrom;
  state.debriefFrom = '';
  renderDebriefOpening();
  if (showLockedDebrief(address, from)) return;
  const { hash } = location;
  // On a slow signal the person may be somewhere else by the time it is read (T11).
  const isWanted = () => location.hash === hash;
  if (hasUnfinishedDraft() && !(await askFirst(UNFINISHED_ENTRY_QUESTION))) {
    if (isWanted()) replaceScreen(`#${SKILL_LOG_HASH}`);
    return;
  }
  const problem = await openDebrief(address, isWanted);
  if (!isWanted()) return;
  if (problem) {
    state.skillsMessage = problem;
    replaceScreen(`#${SKILLS_HASH}`);
    return;
  }
  state.skillDraft.debrief.from = from || 'mentoring';
  if (isDraftLocked(state.skillDraft)) {
    state.skillDraft = null;
    if (!showLockedDebrief(address, from)) goBackTo(MENTORING_DEBRIEFS); // notes only: all on its card
    return;
  }
  noteDraftOpened(state.skillDraft);
  replaceScreen(`#${SKILL_LOG_HASH}`);
}

/** Shows a debrief that has locked on its entry's page, in this screen's place; false when it is open. */
function showLockedDebrief(address, from) {
  const { itemId = '' } = parseDebriefAddress(address) || {};
  const entry = itemId && entryById(debriefEntryId(itemId));
  if (!entry || !isLocked(entry)) return false;
  state.entryBackTo = from === 'skills' ? '' : MENTORING_DEBRIEFS;
  replaceScreen(entryAddress(entry.entryId));
  return true;
}

/** Deletes the entry whose page is open, once asked; a debrief goes for both people (feature 51). */
async function removeShownEntry(button) {
  const entry = entryById(button.dataset.entry);
  if (!entry) return;
  const name = debriefPartnerName(entry) || entry.people[0]?.name || 'the other person';
  const question = entry.debrief ? DEBRIEF_DELETE_QUESTION(name) : SKILLS_DELETE_QUESTION;
  if (!(await askFirst(question))) return;
  state.entryProblem = '';
  try {
    if (entry.debrief) await deleteDebrief(entry.debrief.id);
    else {
      withdrawJob(entry.entryId, entry.people);
      deleteEntry(entry.entryId);
    }
  } catch (error) {
    state.entryProblem = debriefFailure(error);
    if (location.hash === entryAddress(entry.entryId)) redrawEntry();
    return;
  }
  if (state.lateDraft?.lateEntryId === entry.entryId) state.lateDraft = null;
  state.skillsMessage = entry.debrief ? 'Debrief deleted.' : 'Entry deleted.';
  if (location.hash === entryAddress(entry.entryId)) leaveEntry();
}

/** Leaves an entry's page for where it was opened from. */
function leaveEntry() {
  goBackTo(state.entryBackTo || `#${SKILLS_HASH}`);
  Object.assign(state, { entryBackTo: '', entryProblem: '' });
}

/** Opens a debrief entry's debrief (from the Skills home or its ask for patient details). */
function openEntryDebrief(entry) {
  const { id, mentor, mentee } = entry.debrief;
  state.debriefFrom = 'skills';
  location.hash = debriefAddress(id, mentor, mentee);
}

/**
 * Who was on care in a debrief (SK-AK): skills done by whoever was on care before follow to
 * whoever is now; any changed by hand stay.
 */
function setDebriefCrew(draft, crew) {
  const isUntouched = (item) => {
    const usual = { ...item };
    setDebriefPeople(draft, usual);
    const people = ({ doers, witnesses }) => [doers.map(({ who, by }) => [who, by]), witnesses];
    return JSON.stringify(people(usual)) === JSON.stringify(people(item));
  };
  const following = draft.skills.filter(isUntouched);
  draft.crew = crew;
  following.forEach((item) => setDebriefPeople(draft, item));
}

/** Deletes the open entry once the learner says so. */
async function removeEntry() {
  const draft = state.skillDraft;
  if (draft && draft.debrief && draft.debrief.item) {
    await removeDebrief(draft);
    return;
  }
  if (!draft || !draft.entryId) return;
  if (!(await askFirst(SKILLS_DELETE_QUESTION))) return;
  withdrawJob(draft.entryId, draft.savedPeople);
  deleteEntry(draft.entryId);
  state.skillsMessage = 'Entry deleted.';
  leaveForm();
}

/** Takes the text typed in a picker's search as a new skill or medicine, then closes it. */
const takeTyped = (pickerName, add) => (draft) => {
  add((state.pickerSearch[pickerName] || '').trim());
  state.pickerSearch[pickerName] = '';
  draft.picker = '';
};

/** A Job's crew position (SK-E). */
function setCrew(draft, button) {
  const { crew } = button.dataset;
  if (crew === draft.crew) return;
  if (draft.debrief) setDebriefCrew(draft, crew);
  else draft.crew = crew;
}

/** Adds someone to the Job (SK-AW), then closes the search. */
function addPerson(draft, person) {
  if (draft.debriefing) stopDebriefing(draft); // shared with those on it before: turned on again
  if (!draft.people.some((other) => other.id === person.id)) {
    draft.people = [...draft.people, person];
    draft.isPeopleChanged = true;
  }
  draft.picker = '';
  state.pickerSearch['skills-person'] = '';
}

/** Takes someone off the Job, and off each skill; with nobody else left the skills are yours. */
function removePerson(draft, button) {
  const { person } = button.dataset;
  if (draft.debriefing) stopDebriefing(draft);
  draft.people = draft.people.filter((other) => other.id !== person);
  draft.skills.forEach((item) => {
    dropPerson(item, person);
    if (draft.people.length) return;
    includeMe(item);
    setPart(item, ME, PART.DID);
  });
}

/** Changes one person's attempts at a skill, from a button naming the skill and the person. */
const changeDoer = (change) =>
  changeDraft((draft, button) => {
    const item = draft.skills[Number(button.dataset.index)];
    const doer = item.doers.find((candidate) => candidate.who === button.dataset.who);
    if (doer) change(doer, button);
  });

/* ---------- Ask your mentor to confirm (SK-AE) ---------- */

/** What the ask is about: the open form's entry, or the one on "Entry saved" (SK-BV). */
const askedFrom = () =>
  location.hash === `#${SKILL_SAVED_HASH}` ? state.savedEntry : state.skillDraft;

/** Draws the form or "Entry saved" again, whichever the ask came from, if it still shows. */
function redrawAsked(asked) {
  if (asked === state.savedEntry && isSavedShowing(asked.entryId)) renderEntrySaved();
  else if (isFormOpen(asked)) renderSkillForm();
}

/** Sends the open entry to `mentor`, then says so where it was asked. */
async function sendCheck(mentor) {
  const draft = askedFrom();
  const entry = logEntries().find((candidate) => candidate.entryId === draft.entryId);
  if (!entry || draft.isSending) return; // one request, however often it is tapped (F30)
  Object.assign(draft, { message: '', isSending: true });
  showWorking('[data-action^="skills-check"]', 'Sending…');
  try {
    draft.checkId = draft.checkId || crypto.randomUUID(); // sent again, it is still one (T11)
    await sendSkillCheck(mentor, checkBody(entry, skillName), draft.checkId);
  } catch (error) {
    Object.assign(draft, { message: skillCheckFailure(error), isSending: false });
    redrawAsked(draft);
    return;
  }
  draft.isSending = false;
  const time = Date.now();
  markCheckSent(entry.entryId, time);
  const openedNote = state.entries[entry.entryId].n; // changed here, not elsewhere
  Object.assign(draft, { checkSent: time, choosingMentor: false, openedNote });
  redrawAsked(draft);
}

/** "Ask your mentor to confirm": sends it to the one mentor, or lets the learner pick one. */
function askMentor() {
  const draft = askedFrom();
  if (!draft || !draft.entryId) return;
  const mentors = mentorLinks();
  if (mentors === null) {
    draft.message = 'Finding your mentor…';
    loadMentorsOnce(() => {
      if (askedFrom() === draft && mentorLinks() !== null) askMentor();
    });
    redrawAsked(draft);
    return;
  }
  if (!mentors.length) {
    draft.message = 'Add a mentor first: Settings › People.';
    redrawAsked(draft);
    return;
  }
  if (mentors.length === 1) {
    sendCheck(mentors[0].person);
    return;
  }
  Object.assign(draft, { choosingMentor: true, message: '' });
  redrawAsked(draft);
}

// Coming back to the Skills home reads the mentors' confirmations again, at most this often.
const CHECKS_AFTER_MS = 15 * 1000;
let checksLoading = false;
let checksReadAt = 0;

/** Reads which entries the learner's mentors confirmed, then redraws when that changed. */
export function syncSkillChecks() {
  const isRecent = state.skillChecks !== null && Date.now() - checksReadAt < CHECKS_AFTER_MS;
  if (!state.isAccount || isRecent || checksLoading) return;
  checksLoading = true;
  const me = state.trackerKey;
  readSkillChecks().then((checks) => {
    checksLoading = false;
    if (state.trackerKey !== me) return;
    checksReadAt = Date.now();
    // Unreadable (no signal): what was read before still stands.
    const next = checks || state.skillChecks || {};
    const changed = JSON.stringify(next) !== JSON.stringify(state.skillChecks);
    state.skillChecks = next;
    if (changed && isSkillsShowing()) renderSkills();
  });
}

export const skillsClickActions = {
  // Outcome's row opens and folds its list; picking one folds it (SK-AS, SK-CA).
  'skills-outcome-open': changeDraft((draft) => {
    draft.outcomeOpen = !draft.outcomeOpen;
  }),
  'skills-outcome': changeDraft((draft, button) => {
    const { value } = button.dataset;
    draft.patient.outcome = draft.patient.outcome === value ? '' : value;
    draft.outcomeOpen = false;
  }),
  'skills-debriefing': toggleDebriefing,
  // A note's button (SK-CB): its boxes take the button's place, ready to type in.
  'skills-note-open': (button) => {
    const { field } = button.dataset;
    changeDraft((draft) => {
      draft[`${field}Open`] = true;
      if (field === 'quotes' && !(draft.quotes || []).length) draft.quotes = [newQuote()];
    })(button);
    const box = document.querySelector(`#skills-${field}-body textarea`);
    if (box) typeIn(box);
  },
  // × puts an empty note away and brings its button back; one with words stays.
  'skills-note-close': changeDraft((draft, button) => {
    const { field } = button.dataset;
    if (canCloseNote(draft, field)) draft[`${field}Open`] = false;
  }),
  'skills-quote-add': (button) => {
    changeDraft((draft) => {
      const quotes = draft.quotes || [];
      if (quotes.length < MAX_ENTRY_QUOTES) draft.quotes = [...quotes, newQuote()];
    })(button);
    const boxes = document.querySelectorAll('[data-skills-text="quote"]');
    if (boxes.length) typeIn(boxes[boxes.length - 1]);
  },
  'skills-quote-remove': changeDraft((draft, button) => {
    draft.quotes.splice(Number(button.dataset.index), 1);
    if (!draft.quotes.length) draft.quotesOpen = false;
  }),
  'skills-check': askMentor,
  'skills-check-send': (button) => sendCheck(button.dataset.mentor),
  'skills-stats': changeTable((button) => {
    state.statsRange = button.dataset.value;
  }),
  // The tracker's table (SK-BF): what it lists, its order, how far back, and every row.
  'skills-practice-kind': changeTable((button) => {
    Object.assign(state, { practiceKind: button.dataset.kind, practiceShowAll: false });
  }),
  'skills-practice-sort': changeTable((button) => {
    state.practiceSort = button.dataset.sort;
  }),
  'skills-practice-range': changeTable(() => {
    state.practiceAllTime = !state.practiceAllTime;
  }),
  'skills-practice-all': changeTable(() => {
    state.practiceShowAll = !state.practiceShowAll;
  }),
  'skills-log-new': openNewEntry,
  'skills-from-scenario': logScenario,
  'skills-edit': (button) => {
    const entry = logEntries().find((candidate) => candidate.entryId === button.dataset.entry);
    if (entry && isLocked(entry)) {
      forgetLateDebrief(entry.entryId);
      state.entryBackTo = '';
      location.hash = entryAddress(entry.entryId);
    } else if (entry && entry.debrief) openEntryDebrief(entry);
    else if (entry) {
      openInPlaceOfDraft(() => {
        if (!editEntry(entry.entryId)) return;
        forgetLateDebrief(entry.entryId);
        goTo(SKILL_LOG_HASH, renderSkillForm);
      });
    }
  },
  // The Skills home's ask for patient details from a debrief (SK-AK).
  'skills-debrief-skip': changeTracker((button) => {
    skipDebriefPatient(button.dataset.entry);
  }),
  // A debrief that arrived after its mentoring link was removed: OK, they know (SK-CH).
  'skills-late-ok': changeTracker((button) => {
    forgetLateDebrief(button.dataset.entry);
  }),
  'skills-filter': changeTable((button) => {
    state.skillsFilter = button.dataset.type;
    openNewestMonth();
  }),
  // All entries (SK-CS): list or calendar, and the calendar's month and day.
  'skills-entries-view': changeTable((button) => {
    state.entriesView = button.dataset.view;
  }),
  'skills-entries-month': changeTable((button) => {
    state.entriesMonth = button.dataset.month;
    state.entriesDay = '';
  }),
  'skills-entries-day': changeTable((button) => {
    state.entriesDay = button.dataset.day;
  }),
  'skills-entries-all': changeTracker(() => {
    state.skillsShowAll = true;
  }),
  'skills-type': changeDraft(switchType),
  'skills-crew': changeDraft(setCrew),
  'skills-setting': changeDraft((draft, button) => {
    draft.setting = draft.setting === button.dataset.setting ? '' : button.dataset.setting;
  }),
  'skills-picker': togglePicker,
  // The others on a Job (SK-AW).
  'skills-pick-person': changeDraft((draft, button) =>
    addPerson(draft, { id: button.dataset.person, name: button.dataset.name }),
  ),
  'skills-name-person': changeDraft((draft) =>
    addPerson(draft, namedPerson(state.pickerSearch['skills-person'] || '')),
  ),
  'skills-remove-person': changeDraft(removePerson),
  'skills-find-email': findEmail,
  'skills-invite': shareSignupLink,
  // A job someone logged with this person: check and add it, or not theirs.
  'skills-offer-open': (button) =>
    openInPlaceOfDraft(() => {
      if (!openOffer(button.dataset.offer)) return;
      noteDraftOpened(state.skillDraft);
      goTo(SKILL_LOG_HASH, renderSkillForm);
      window.scrollTo(0, 0);
    }),
  'skills-offer-add': changeTracker((button) => {
    const added = addOffer(button.dataset.offer);
    state.skillsMessage = added
      ? addedInWords([added])
      : 'That one needs a look first. Tap “Check and add”.';
  }),
  'skills-offer-decline': changeTracker((button) => {
    declineOffer(button.dataset.offer);
  }),
  // Someone changed a job you share (SK-BX): check and take their change, or leave yours.
  'skills-linked-open': (button) =>
    openInPlaceOfDraft(() => {
      if (!openLinkedChange(button.dataset.job)) {
        renderSkills(); // it has locked since, so the change is no longer offered
        return;
      }
      noteDraftShown(state.skillDraft);
      goTo(SKILL_LOG_HASH, renderSkillForm);
      window.scrollTo(0, 0);
    }),
  'skills-linked-leave': changeTracker((button) => {
    leaveLinkedChange(button.dataset.job);
  }),
  // Someone said they were not on a job of yours: leave them on it all the same (SK-BR).
  'skills-declined-keep': changeTracker((button) => {
    keepDeclined(button.dataset.offer);
  }),
  'skills-crew-three': changeDraft((draft) => {
    draft.isCrewOfThree = !draft.isCrewOfThree;
  }),
  'skills-toggle-skill': changeDraft(toggleSkill),
  // A section's name folds it away, or opens it again (SK-CJ).
  'skills-fold': changeDraft((draft, button) => {
    const { part } = button.dataset;
    draft.folded = { ...draft.folded, [part]: !(draft.folded || {})[part] };
  }),
  'skills-pick-drug': changeDraft((draft, button) => {
    draft.pickedDrug = button.dataset.medicine;
    state.pickerSearch['skills-medicine'] = '';
  }),
  'skills-add-other-indication': changeDraft((draft, button) => {
    addOtherMedicine(drugName(button.dataset.medicine));
    Object.assign(draft, { picker: '', pickedDrug: '' });
  }),
  'skills-add-skill': changeDraft((draft, button) => {
    addSkill({ id: button.dataset.skill });
    draft.picker = '';
  }),
  // On the skills page: the typed skill is added and the page stays open for more.
  'skills-add-free-skill': changeDraft(() => {
    addSkill({ name: (state.pickerSearch['skills-skill'] || '').trim() });
    state.pickerSearch['skills-skill'] = '';
  }),
  'skills-remove-skill': changeDraft((draft, button) => {
    draft.skills.splice(Number(button.dataset.index), 1);
  }),
  'skills-attempts': changeDoer((doer, button) => stepAttempts(doer, Number(button.dataset.step))),
  'skills-success': changeDoer((doer) => {
    doer.success = !doer.success;
  }),
  'skills-add-medicine': changeDraft((draft, button) => {
    const drug = loggableDrug(button.dataset.medicine);
    const choice = drug && drug.indications[Number(button.dataset.indication)];
    if (choice) addMedicine(drug.medicineId, choice.indication);
    Object.assign(draft, { picker: '', pickedDrug: '' });
    state.pickerSearch['skills-medicine'] = '';
  }),
  'skills-add-other-medicine': changeDraft(takeTyped('skills-medicine', addOtherMedicine)),
  'skills-remove-medicine': changeDraft((draft, button) => {
    draft.meds.splice(Number(button.dataset.index), 1);
  }),
  'skills-add-guideline': changeDraft((draft, button) => {
    addUsedGuideline(draft, button.dataset.guideline);
    draft.picker = '';
  }),
  'skills-remove-guideline': changeDraft((draft, button) => {
    removeUsedGuideline(draft, button.dataset.guideline);
  }),
  // Guidelines to learn (SK-AL): "Add to learn" on a used one, × on the list, and its search.
  'skills-learn-toggle': changeDraft((draft, button) =>
    toggleLearn(draft, button.dataset.guideline),
  ),
  'skills-add-learn': changeDraft((draft, button) => {
    if (!draft.learnGuidelines.includes(button.dataset.guideline)) {
      toggleLearn(draft, button.dataset.guideline);
    }
    draft.picker = '';
  }),
  'skills-patient': changeDraft(setPatientField),
  'skills-save': saveEntry,
  'skills-saved-done': () => goBackTo(state.savedEntry.backTo),
  'skills-saved-change': changeSavedEntry,
  'skills-entry-done': leaveEntry,
  'skills-entry-delete': removeShownEntry,
  'skills-late-copy': copyLateChanges,
  'skills-late-drop': () => {
    state.lateDraft = null;
    redrawEntry();
  },
  'skills-delete': removeEntry,
};

// The note each text box belongs to: once typed in, it stays open even if emptied again.
const NOTE_OF_BOX = {
  notes: 'notes',
  lesson: 'lesson',
  privateNotes: 'privateNotes',
  quote: 'quotes',
  'debrief-note': 'debrief',
};

/** Records typing in the form's text boxes, without drawing it again. */
export function skillsInput(target) {
  const draft = state.skillDraft;
  const field = target.dataset.skillsText;
  if (!draft || !field) return false;
  const index = Number(target.dataset.index);
  if (NOTE_OF_BOX[field]) draft[`${NOTE_OF_BOX[field]}Open`] = true;
  if (field === 'complaint') draft.patient.complaint = target.value;
  if (field === 'notes') draft.notes = target.value;
  if (field === 'lesson') draft.lesson = target.value;
  if (field === 'privateNotes') draft.privateNotes = target.value;
  if (field === 'quote') draft.quotes[index].text = target.value;
  if (field === 'debrief-note') draft.debriefNotes[index].text = target.value;
  if (field === 'complication') draft.skills[index].complication = target.value;
  if (field === 'medicine-note') typeMedicineNote(index, target.value);
  if (field === 'why') {
    const id = target.dataset.guideline;
    draft.flags[id] = { ...guidelineFlags(draft, id), why: target.value };
  }
  refreshSaveBar(draft);
  return true;
}

/** Brings the save bar up to date after typing, which doesn't draw the form again. */
function refreshSaveBar(draft) {
  const save = document.querySelector('.skills-save');
  const status = document.querySelector('.skills-save-status');
  if (!save || !status) return;
  status.textContent = saveStatusText(draft);
  if (draftHasContent(draft)) save.removeAttribute('aria-disabled');
  else save.setAttribute('aria-disabled', 'true');
}

/**
 * A finished change: a skill to keep up (SK-Z), a person's part in a skill (SK-AW), or
 * the form's date.
 */
export function skillsChange(target) {
  if (target.dataset.skillsTarget) {
    setTarget(target.dataset.skillsTarget, Number(target.value));
    return true;
  }
  const draft = state.skillDraft;
  if (!draft) return false;
  if (target.dataset.skillsPart) {
    changeDraft(() => {
      const item = draft.skills[Number(target.dataset.index)];
      setPart(item, target.dataset.skillsPart, target.value);
    })();
    return true;
  }
  const changes = {
    'skills-date': () => {
      const time = new Date(target.value).getTime();
      draft.at = time; // NaN when emptied: Save asks for it
    },
  };
  const change = changes[target.id];
  if (!change) return false;
  change();
  changeDraft(() => {})();
  return true;
}
