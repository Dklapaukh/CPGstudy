/*
 * Taps and typing on the Skills tab and its entry form (feature 30, docs/skills-log.md). Each
 * action changes the state (skillsLogState.js), then the screen is drawn again from it; typing
 * only records the text, so the box being typed in keeps its focus.
 * Depends on state.js, logic.js, skillsLogState.js, askFirst.js, views/skillsView.js,
 * views/skillsPickerView.js, views/scenarioView.js, content/skills-log.js and constants.js.
 */
import { state } from './state.js';
import { plural } from './logic.js';
import {
  startDraft,
  editEntry,
  addSkill,
  stepAttempts,
  addMedicine,
  drugById,
  addOtherMedicine,
  refillDoses,
  typeDose,
  chooseDose,
  guidelineFlags,
  draftHasContent,
  saveDraft,
  deleteEntry,
  repeatLastEntry,
  setTarget,
  markCheckSent,
  logEntries,
  skillName,
} from './skillsLogState.js';
import { identifierReason, levelName } from './skillsLog.js';
import {
  loadMentorsOnce,
  mentorLinks,
  sendSkillCheck,
  readSkillChecks,
  skillCheckFailure,
} from './mentorEvents.js';
import { addToQueue } from './queue.js';
import { getQueue, saveQueue } from './queueState.js';
import { askFirst } from './askFirst.js';
import { renderSkills, renderSkillForm } from './views/skillsView.js';
import { drugName } from './views/skillsPickerView.js';
import { chooseSkillsLayout } from './views/skillsHomeView.js';
import { scenarioById } from './views/scenarioView.js';
import { scenarioHref } from './views/scenarioMarkup.js';
import { skillsList } from '../content/skills-log.js';
import {
  ENTRY_TYPE,
  SKILLS_HASH,
  SKILL_LOG_HASH,
  SKILLS_DELETE_QUESTION,
  CHILD_BAND,
  IDENTIFIER_QUESTION,
  SUPERVISOR_LEVEL,
  SKILL_ROLES,
  ENTRY_TYPE_NAMES,
} from './constants.js';

/** Goes to an address, or draws its screen when the address is already showing. */
function goTo(hash, render) {
  if (location.hash === `#${hash}`) render();
  else location.hash = hash;
}

/** Runs a change to the draft, then draws the form again where it was. */
const changeDraft = (change) => (element) => {
  if (!state.skillDraft) return;
  const scrollY = window.scrollY;
  change(state.skillDraft, element);
  renderSkillForm();
  window.scrollTo(0, scrollY);
};

/** Runs a change to the tracker's view, then draws it again. */
const changeTracker = (change) => (element) => {
  change(element);
  renderSkills();
};

/**
 * "+ Log" or "Log practice": a new entry of the button's type (a Job by default), with its skill
 * already chosen. An unfinished entry is kept instead when the plain "+ Log" is tapped.
 */
function openNewEntry(button) {
  const { type, skill } = button.dataset;
  if (type || skill || !state.skillDraft || state.skillDraft.entryId) {
    startDraft({ type: type || ENTRY_TYPE.JOB, skillIds: skill ? [skill] : [] });
  }
  goTo(SKILL_LOG_HASH, renderSkillForm);
}

/**
 * "Log it in Skills" after a scenario run (SK-B): a Scenario entry with the scenario's guidelines
 * linked and the listed skills of those guidelines marked talked through (SK-Q, the scenarios
 * list no skills of their own); the learner removes any not covered.
 */
function logScenario(button) {
  const scenario = scenarioById(button.dataset.id);
  if (!scenario) return;
  const skillIds = skillsList
    .filter((skill) => scenario.guidelines.includes(skill.guideline))
    .map((skill) => skill.id);
  startDraft({
    type: ENTRY_TYPE.SCENARIO,
    skillIds,
    guidelineIds: scenario.guidelines,
    scenarioId: scenario.id,
  });
  goTo(SKILL_LOG_HASH, renderSkillForm);
  window.scrollTo(0, 0);
}

/** Switches the entry's type; a Scenario's skills are talked through, with no attempts. */
function switchType(draft, button) {
  const type = button.dataset.type;
  if (type === draft.type) return;
  draft.type = type;
  draft.skills.forEach((item) => {
    item.attempts = type === ENTRY_TYPE.SCENARIO ? 0 : Math.max(1, item.attempts);
    item.success = type === ENTRY_TYPE.SCENARIO ? false : item.success || item.attempts > 0;
  });
  if (type === ENTRY_TYPE.SIMULATION) draft.meds = [];
}

/**
 * Opens or closes one of the pickers. The skills picker is a page of its own (SK-T): it opens
 * at the top and closes back to where the form was.
 */
function togglePicker(button) {
  const draft = state.skillDraft;
  if (!draft) return;
  const name = button.dataset.picker;
  const opening = draft.picker !== name;
  if (opening && name === 'skill') draft.formScroll = window.scrollY;
  const scrollY = name === 'skill' ? (opening ? 0 : draft.formScroll) : window.scrollY;
  draft.picker = opening ? name : '';
  draft.pickedDrug = '';
  renderSkillForm();
  window.scrollTo(0, scrollY);
}

/** On the skills page: a card adds its skill, or takes it out when already chosen. */
function toggleSkill(draft, button) {
  const index = draft.skills.findIndex((item) => item.id === button.dataset.skill);
  if (index >= 0) draft.skills.splice(index, 1);
  else addSkill({ id: button.dataset.skill });
}

/** Sets a patient field from a chip; tapping the chosen one again clears it. */
function setPatientField(draft, button) {
  const { field, value } = button.dataset;
  draft.patient[field] = draft.patient[field] === value ? '' : value;
  if (field === 'ageBand' && draft.patient.ageBand !== CHILD_BAND) draft.patient.childBand = '';
  if (field === 'ageBand' || field === 'childBand') refillDoses(); // doses follow the age (SK-G)
}

/** Flips "Deviated?" or "Add to Learn next" on a linked guideline. */
function flipGuidelineFlag(draft, button) {
  const { guideline, flag } = button.dataset;
  const flags = { ...guidelineFlags(draft, guideline) };
  flags[flag] = !flags[flag];
  draft.flags[guideline] = flags;
}

/** The text typed in a draft, to check for anything that may identify someone (SK-AD). */
const typedTexts = (draft) => [
  draft.patient.complaint,
  ...draft.skills.map((item) => `${item.complication || ''} ${item.id ? '' : item.name}`),
  ...draft.meds.map((medicine) => (medicine.card ? '' : medicine.medicine)),
  ...Object.values(draft.flags).map((flags) => flags.why || ''),
];

/**
 * Saves the entry and goes back to the tracker with a line saying so; text that looks like it
 * may identify someone is asked about first (SK-AD).
 */
async function saveEntry() {
  const draft = state.skillDraft;
  if (!draft) return;
  if (!draftHasContent(draft)) {
    draft.message = 'Add a skill, a medicine or a guideline first.';
    renderSkillForm();
    return;
  }
  const reason = typedTexts(draft).map(identifierReason).find(Boolean);
  if (reason && !(await askFirst(IDENTIFIER_QUESTION(reason)))) return;
  const fromScenario = !draft.entryId && draft.scenarioId;
  const missed = saveDraft();
  state.skillsMessage = missed
    ? `Saved. Learn next is full, so ${plural(missed, 'guideline')} wasn’t added.`
    : 'Saved.';
  if (fromScenario) {
    // Logged from a scenario's What next: back there, marked logged (SK-AF).
    state.scenarioLoggedId = fromScenario;
    state.skillsMessage = '';
    location.hash = scenarioHref(scenarioById(fromScenario)).slice(1);
    return;
  }
  goTo(SKILLS_HASH, renderSkills);
  window.scrollTo(0, 0);
}

/** Deletes the open entry once the learner says so. */
async function removeEntry() {
  const draft = state.skillDraft;
  if (!draft || !draft.entryId) return;
  if (!(await askFirst(SKILLS_DELETE_QUESTION))) return;
  deleteEntry(draft.entryId);
  state.skillsMessage = 'Entry deleted.';
  goTo(SKILLS_HASH, renderSkills);
}

/** Takes the text typed in a picker's search as a new skill or medicine, then closes it. */
const takeTyped = (pickerName, add) => (draft) => {
  add((state.pickerSearch[pickerName] || '').trim());
  state.pickerSearch[pickerName] = '';
  draft.picker = '';
};

/** A Job's crew position; as the offsider, skills with no level become "I supervised it" (SK-X). */
function setCrew(draft, button) {
  const crew = button.dataset.crew;
  if (crew === draft.crew) return;
  draft.crew = crew;
  draft.skills.forEach((item) => {
    if (crew === 'offsider' && !item.level) item.level = SUPERVISOR_LEVEL;
    if (crew !== 'offsider' && item.level === SUPERVISOR_LEVEL) item.level = '';
  });
}

/* ---------- Ask your mentor to confirm (SK-AE) ---------- */

/** What a skill check shares: the date, type, role and each skill; never the patient. */
function checkBody(entry) {
  const role = SKILL_ROLES.find((candidate) => candidate.id === entry.role) || { name: '' };
  const date = new Date(entry.at);
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
  return {
    entryId: entry.entryId,
    date: day,
    type: ENTRY_TYPE_NAMES[entry.type].tab,
    role: role.name,
    skills: entry.skills.map((item) => ({
      name: skillName(item),
      level: levelName(item.level),
      attempts: item.attempts,
      success: Boolean(item.success),
    })),
  };
}

/** Sends the open entry to `mentor`, then says so on the form. */
async function sendCheck(mentor) {
  const draft = state.skillDraft;
  const entry = logEntries().find((candidate) => candidate.entryId === draft.entryId);
  if (!entry) return;
  draft.message = '';
  try {
    await sendSkillCheck(mentor, checkBody(entry));
  } catch (error) {
    draft.message = skillCheckFailure(error);
    renderSkillForm();
    return;
  }
  const time = Date.now();
  markCheckSent(entry.entryId, time);
  Object.assign(draft, { checkSent: time, choosingMentor: false });
  renderSkillForm();
}

/** "Ask your mentor to confirm": sends it to the one mentor, or lets the learner pick one. */
function askMentor() {
  const draft = state.skillDraft;
  if (!draft || !draft.entryId) return;
  const mentors = mentorLinks();
  if (mentors === null) {
    draft.message = 'Finding your mentor…';
    loadMentorsOnce(() => {
      if (state.skillDraft === draft && mentorLinks() !== null) askMentor();
    });
    renderSkillForm();
    return;
  }
  if (!mentors.length) {
    draft.message = 'Add a mentor first: Settings › Mentors.';
    renderSkillForm();
    return;
  }
  if (mentors.length === 1) {
    sendCheck(mentors[0].person);
    return;
  }
  Object.assign(draft, { choosingMentor: true, message: '' });
  renderSkillForm();
}

let checksLoading = false;

/** Reads which entries the learner's mentors confirmed, once per account, then redraws. */
export function loadSkillChecksOnce() {
  if (!state.isAccount || state.skillChecks !== null || checksLoading) return;
  checksLoading = true;
  readSkillChecks().then((checks) => {
    checksLoading = false;
    state.skillChecks = checks;
    if (location.hash === `#${SKILLS_HASH}`) renderSkills();
  });
}

/** Adds a guideline never met to Learn next (SK-AC), with a line saying whether it fitted. */
function learnGap(button) {
  const queue = getQueue();
  const newQueue = addToQueue(queue, [button.dataset.guideline]);
  if (newQueue.length !== queue.length) saveQueue(newQueue);
  const added = newQueue.some((item) => item.id === button.dataset.guideline);
  state.skillsMessage = added
    ? 'Added to Learn next.'
    : 'Learn next is full (or it’s already there).';
  window.scrollTo(0, 0);
}

export const skillsClickActions = {
  'skills-repeat': () => {
    if (repeatLastEntry()) goTo(SKILL_LOG_HASH, renderSkillForm);
  },
  'skills-level': changeDraft((draft, button) => {
    const item = draft.skills[Number(button.dataset.index)];
    item.level = item.level === button.dataset.level ? '' : button.dataset.level;
  }),
  'skills-check': askMentor,
  'skills-check-send': (button) => sendCheck(button.dataset.mentor),
  'skills-fold': (button) => {
    const scrollY = window.scrollY;
    const fold = button.dataset.fold;
    state.skillsOpen = { ...state.skillsOpen, [fold]: !state.skillsOpen[fold] };
    renderSkills();
    window.scrollTo(0, scrollY);
  },
  'skills-stats': (button) => {
    const scrollY = window.scrollY;
    if (button.dataset.field === 'range') state.statsRange = button.dataset.value;
    else state.statsRole = button.dataset.value;
    renderSkills();
    window.scrollTo(0, scrollY);
  },
  'skills-gaps-more': () => {
    const scrollY = window.scrollY;
    state.gapsShown += 1;
    renderSkills();
    window.scrollTo(0, scrollY);
  },
  'skills-gap-learn': changeTracker(learnGap),
  'skills-log-new': openNewEntry,
  'skills-from-scenario': logScenario,
  'skills-edit': (button) => {
    if (editEntry(button.dataset.entry)) goTo(SKILL_LOG_HASH, renderSkillForm);
  },
  'skills-filter': changeTracker((button) => {
    state.skillsFilter = button.dataset.type;
  }),
  'skills-entries-all': changeTracker(() => {
    state.skillsShowAll = true;
  }),
  // The Skills home's layouts (SK-AI): the preview's switch, a tab, a section as a page.
  'skills-layout': changeTracker((button) => chooseSkillsLayout(button.dataset.layout)),
  'skills-tab': changeTracker((button) => {
    state.skillsTab = button.dataset.tab;
  }),
  'skills-page': (button) => {
    state.skillsPage = button.dataset.page;
    if (state.skillsPage === 'entries') state.skillsShowAll = true;
    renderSkills();
    window.scrollTo(0, 0);
  },
  'skills-type': changeDraft(switchType),
  'skills-crew': changeDraft(setCrew),
  'skills-setting': changeDraft((draft, button) => {
    draft.setting = draft.setting === button.dataset.setting ? '' : button.dataset.setting;
  }),
  'skills-assessor': changeDraft((draft) => {
    draft.assessor = !draft.assessor;
  }),
  'skills-picker': togglePicker,
  'skills-toggle-skill': changeDraft(toggleSkill),
  'skills-guidelines-open': changeDraft((draft) => {
    draft.guidelinesOpen = !draft.guidelinesOpen;
  }),
  'skills-pick-drug': changeDraft((draft, button) => {
    draft.pickedDrug = button.dataset.medicine;
    state.pickerSearch['skills-medicine'] = '';
  }),
  'skills-add-other-indication': changeDraft((draft, button) => {
    addOtherMedicine(drugName(draft.role, button.dataset.medicine));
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
  'skills-attempts': changeDraft((draft, button) => {
    stepAttempts(Number(button.dataset.index), Number(button.dataset.step));
  }),
  'skills-success': changeDraft((draft, button) => {
    const item = draft.skills[Number(button.dataset.index)];
    item.success = !item.success;
  }),
  'skills-add-medicine': changeDraft((draft, button) => {
    const drug = drugById(draft.role, button.dataset.medicine);
    const choice = drug && drug.indications[Number(button.dataset.indication)];
    if (choice) addMedicine(drug.medicineId, choice.indication);
    Object.assign(draft, { picker: '', pickedDrug: '' });
    state.pickerSearch['skills-medicine'] = '';
  }),
  'skills-add-other-medicine': changeDraft(takeTyped('skills-medicine', addOtherMedicine)),
  'skills-remove-medicine': changeDraft((draft, button) => {
    draft.meds.splice(Number(button.dataset.index), 1);
  }),
  'skills-dose': changeDraft((draft, button) => {
    chooseDose(Number(button.dataset.index), Number(button.dataset.option));
  }),
  'skills-med-toggle': changeDraft((draft, button) => {
    const medicine = draft.meds[Number(button.dataset.index)];
    medicine[button.dataset.field] = !medicine[button.dataset.field];
  }),
  'skills-effect': changeDraft((draft, button) => {
    const medicine = draft.meds[Number(button.dataset.index)];
    medicine.effect = medicine.effect === button.dataset.effect ? '' : button.dataset.effect;
  }),
  'skills-add-guideline': changeDraft((draft, button) => {
    if (!draft.extraGuidelines.includes(button.dataset.guideline)) {
      draft.extraGuidelines.push(button.dataset.guideline);
    }
    draft.picker = '';
  }),
  'skills-remove-guideline': changeDraft((draft, button) => {
    draft.extraGuidelines = draft.extraGuidelines.filter((id) => id !== button.dataset.guideline);
  }),
  'skills-guideline-flag': changeDraft(flipGuidelineFlag),
  'skills-patient': changeDraft(setPatientField),
  'skills-desk': changeDraft((draft) => {
    draft.patient.deskCalled = !draft.patient.deskCalled;
  }),
  'skills-save': saveEntry,
  'skills-delete': removeEntry,
};

/** Records typing in the form's text boxes, without drawing it again. */
export function skillsInput(target) {
  const draft = state.skillDraft;
  const field = target.dataset.skillsText;
  if (!draft || !field) return false;
  const index = Number(target.dataset.index);
  if (field === 'complaint') draft.patient.complaint = target.value;
  if (field === 'complication') draft.skills[index].complication = target.value;
  if (field === 'dose') typeDose(index, target.value);
  if (field === 'why') {
    const id = target.dataset.guideline;
    draft.flags[id] = { ...guidelineFlags(draft, id), why: target.value };
  }
  return true;
}

/**
 * A finished change: a practice target on the Skills home (SK-Z), or in the form the date,
 * role, outcome or a typed dose (shown as a deviation).
 */
export function skillsChange(target) {
  if (target.dataset.skillsTarget) {
    const scrollY = window.scrollY;
    setTarget(target.dataset.skillsTarget, Number(target.value));
    renderSkills();
    window.scrollTo(0, scrollY);
    return true;
  }
  const draft = state.skillDraft;
  if (!draft) return false;
  const changes = {
    'skills-date': () => {
      const time = new Date(target.value).getTime();
      if (!Number.isNaN(time)) draft.at = time;
    },
    'skills-role': () => {
      draft.role = target.value;
      refillDoses(); // the dose follows the role's scope (SK-G)
    },
    'skills-outcome': () => {
      draft.patient.outcome = target.value;
    },
  };
  const change = changes[target.id] || (target.dataset.skillsText === 'dose' ? () => {} : null);
  if (!change) return false;
  change();
  changeDraft(() => {})();
  return true;
}
