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
  addOtherMedicine,
  refillDoses,
  typeDose,
  chooseDose,
  guidelineFlags,
  draftHasContent,
  saveDraft,
  deleteEntry,
} from './skillsLogState.js';
import { askFirst } from './askFirst.js';
import { renderSkills, renderSkillForm } from './views/skillsView.js';
import { drugName } from './views/skillsPickerView.js';
import { scenarioById } from './views/scenarioView.js';
import { skillsList } from '../content/skills-log.js';
import {
  ENTRY_TYPE,
  SKILLS_HASH,
  SKILL_LOG_HASH,
  SKILLS_DELETE_QUESTION,
  CHILD_BAND,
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
  state.scenarioSavedForSelf = false; // logged once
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

/** Saves the entry and goes back to the tracker with a line saying so. */
function saveEntry() {
  const draft = state.skillDraft;
  if (!draft) return;
  if (!draftHasContent(draft)) {
    draft.message = 'Add a skill, a medicine or a guideline first.';
    renderSkillForm();
    return;
  }
  const missed = saveDraft();
  state.skillsMessage = missed
    ? `Saved. Learn next is full, so ${plural(missed, 'guideline')} wasn’t added.`
    : 'Saved.';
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

export const skillsClickActions = {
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
  'skills-type': changeDraft(switchType),
  'skills-crew': changeDraft((draft, button) => {
    draft.crew = button.dataset.crew;
  }),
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
    addMedicine(button.dataset.card);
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

/** A finished change: the date, role, outcome or a typed dose (shown as a deviation). */
export function skillsChange(target) {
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
