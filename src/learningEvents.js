/*
 * Taps, typing and addresses of the learning log (feature 30, SK-AB, docs/skills-log.md). Each
 * action changes the state (learningLogState.js) and the screen is drawn again; typing only
 * records the text. Depends on state.js, logic.js, learningLog.js, learningLogState.js,
 * skillsLog.js, askFirst.js, views/learningLogView.js, views/scenarioView.js and constants.js.
 */
import { state } from './state.js';
import { plural } from './logic.js';
import { learningCsv, entriesInYear, roundedMinutes } from './learningLog.js';
import { identifierReason } from './skillsLog.js';
import {
  learningEntries,
  startLearningDraft,
  learningFromSkills,
  learningFromScenario,
  learningFromDebrief,
  editLearning,
  saveLearning,
  deleteLearning,
  setLearningTarget,
} from './learningLogState.js';
import { askFirst } from './askFirst.js';
import { renderLearningLog, renderLearningForm, shownYear } from './views/learningLogView.js';
import { scenarioById } from './views/scenarioView.js';
import {
  LEARNING_HASH,
  LEARNING_FORM_HASH,
  LEARNING_DEBRIEF_HASH,
  LEARNING_DELETE_QUESTION,
  IDENTIFIER_QUESTION,
} from './constants.js';

/** Goes to an address, or draws its screen when the address is already showing. */
function goTo(hash, render) {
  if (location.hash === `#${hash}`) render();
  else location.hash = hash;
  window.scrollTo(0, 0);
}

/** Opens the form for the draft just started. */
const openForm = () => goTo(LEARNING_FORM_HASH, renderLearningForm);

/** Draws a learning log address: the list, the form, or a new entry from a mentoring debrief. */
export function routeLearning(id) {
  if (id === LEARNING_DEBRIEF_HASH) {
    learningFromDebrief();
    location.replace(`#${LEARNING_FORM_HASH}`);
    return;
  }
  if (id === LEARNING_FORM_HASH) {
    if (!state.learningDraft) startLearningDraft(); // opened by its address alone
    renderLearningForm();
    return;
  }
  renderLearningLog();
}

/** Runs a change to the draft, then draws the form again where it was. */
const changeDraft = (change) => (element) => {
  const draft = state.learningDraft;
  if (!draft) return;
  const scrollY = window.scrollY;
  change(draft, element);
  renderLearningForm();
  window.scrollTo(0, scrollY);
};

/** Saves the draft (asking first about text that may identify someone) and goes back to the list. */
async function save() {
  const draft = state.learningDraft;
  if (!draft) return;
  const texts = [
    draft.title,
    draft.provider,
    draft.description,
    ...Object.values(draft.reflection),
  ];
  const reason = texts.map(identifierReason).find(Boolean);
  if (reason && !(await askFirst(IDENTIFIER_QUESTION(reason)))) return;
  const result = saveLearning();
  if (result.problem) {
    draft.message = result.problem;
    renderLearningForm();
    return;
  }
  state.skillsMessage = result.missed
    ? `Saved. Learn next is full, so ${plural(result.missed, 'guideline')} wasn’t added.`
    : 'Saved to your learning log.';
  state.learningYearOffset = 0;
  goTo(LEARNING_HASH, renderLearningLog);
}

/** Deletes the open entry once the learner says so. */
async function remove() {
  const draft = state.learningDraft;
  if (!draft || !draft.entryId) return;
  if (!(await askFirst(LEARNING_DELETE_QUESTION))) return;
  deleteLearning(draft.entryId);
  state.skillsMessage = 'Entry deleted.';
  goTo(LEARNING_HASH, renderLearningLog);
}

/** Downloads the year shown as a CSV file in the template's columns. */
function downloadCsv() {
  const year = shownYear();
  const csv = learningCsv(entriesInYear(learningEntries(), year));
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = `Learning log ${year.label}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

/** Saves the learner's own target from its two boxes. */
function saveTarget() {
  const value = (id) => (document.getElementById(id) || { value: '' }).value;
  setLearningTarget(value('learning-target-hours'), value('learning-target-culture'));
  state.skillsMessage = 'Target saved.';
  renderLearningLog();
}

export const learningClickActions = {
  'learning-new': () => {
    startLearningDraft();
    openForm();
  },
  'learning-from-skills': (button) => {
    if (learningFromSkills(button.dataset.entry)) openForm();
  },
  'learning-from-scenario': (button) => {
    const scenario = scenarioById(button.dataset.id);
    if (!scenario) return;
    learningFromScenario(scenario);
    openForm();
  },
  'learning-edit': (button) => {
    if (editLearning(button.dataset.entry)) openForm();
  },
  'learning-year': (button) => {
    state.learningYearOffset = Math.min(0, state.learningYearOffset + Number(button.dataset.step));
    renderLearningLog();
  },
  'learning-csv': downloadCsv,
  'learning-print': () => window.print(),
  'learning-target-save': saveTarget,
  'learning-domain': changeDraft((draft, button) => {
    // One or more domains (SK-AH): a tap adds or takes out.
    const id = button.dataset.domain;
    const domains = draft.domains || [];
    draft.domains = domains.includes(id) ? domains.filter((each) => each !== id) : [...domains, id];
  }),
  'learning-flag': changeDraft((draft, button) => {
    draft[button.dataset.field] = !draft[button.dataset.field];
  }),
  'learning-picker': changeDraft((draft) => {
    draft.pickerOpen = !draft.pickerOpen;
  }),
  'learning-add-guideline': changeDraft((draft, button) => {
    if (!draft.guidelines.includes(button.dataset.guideline)) {
      draft.guidelines.push(button.dataset.guideline);
    }
    draft.pickerOpen = false;
    state.pickerSearch['learning-guideline'] = '';
  }),
  'learning-remove-guideline': changeDraft((draft, button) => {
    const id = button.dataset.guideline;
    draft.guidelines = draft.guidelines.filter((guideline) => guideline !== id);
    draft.learn = draft.learn.filter((guideline) => guideline !== id);
  }),
  'learning-learn': changeDraft((draft, button) => {
    const id = button.dataset.guideline;
    draft.learn = draft.learn.includes(id)
      ? draft.learn.filter((guideline) => guideline !== id)
      : [...draft.learn, id];
  }),
  'learning-save': save,
  'learning-delete': remove,
};

/** Records typing in the form's text boxes, without drawing it again. */
export function learningInput(target) {
  const draft = state.learningDraft;
  const field = target.dataset.learningText;
  if (!draft || !field) return false;
  if (field.startsWith('reflection.')) draft.reflection[field.split('.')[1]] = target.value;
  else draft[field] = target.value;
  return true;
}

/** A finished change in the form: the date or the time it took. */
export function learningChange(target) {
  const draft = state.learningDraft;
  if (!draft) return false;
  if (target.id === 'learning-date') {
    const [year, month, day] = target.value.split('-').map(Number);
    const time = new Date(year, month - 1, day, 12).getTime();
    if (!Number.isNaN(time)) draft.at = time;
    return true;
  }
  if (target.id === 'learning-hours' || target.id === 'learning-minutes') {
    const hours = Number((document.getElementById('learning-hours') || {}).value) || 0;
    const minutes = Number((document.getElementById('learning-minutes') || {}).value) || 0;
    draft.minutes = roundedMinutes(hours * 60 + minutes);
    return true;
  }
  return false;
}
