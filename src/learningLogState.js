/*
 * The learning log in the app (feature 30, SK-AB, docs/skills-log.md): its entries in the state,
 * the form's draft (offered from a Simulation or Scenario entry, a scenario run or a mentoring
 * debrief, or started by hand), saving and deleting. Entries are synced like skills-log entries.
 * Depends on state.js, skillsLogState.js, learningLog.js, queue.js, queueState.js,
 * views/scenarioView.js and constants.js.
 */
import { state } from './state.js';
import { writeEntry, logEntries, skillName, changeLogSettings } from './skillsLogState.js';
import { newEntryId } from './skillsLog.js';
import { learningEntriesFrom, learningRecord, learningProblem, wholeHours } from './learningLog.js';
import { addToQueue } from './queue.js';
import { getQueue, saveQueue } from './queueState.js';
import { ENTRY_TYPE, ENTRY_TYPE_NAMES } from './constants.js';

/** Every learning entry of the open tracker, newest first. */
export const learningEntries = () => learningEntriesFrom(state.entries);

/** A new draft, with anything already known filled in. */
export function startLearningDraft(prefill = {}) {
  state.learningDraft = {
    entryId: '',
    at: Date.now(),
    title: '',
    provider: '',
    minutes: 0,
    domains: [],
    culture: false,
    certificate: false,
    description: '',
    reflection: { learned: '', change: '', further: '' },
    guidelines: [],
    learn: [], // guidelines ticked "Add to Learn next"
    from: null,
    pickerOpen: false,
    message: '',
    ...prefill,
  };
}

/**
 * A draft from a saved Simulation or Scenario skills entry: its date, a title naming what was
 * practised or talked through, its guidelines, and Paramedic clinical practice as the domain
 * (all changeable).
 */
export function learningFromSkills(entryId) {
  const entry = logEntries().find((candidate) => candidate.entryId === entryId);
  if (!entry) return false;
  const names = entry.skills.map(skillName).join(', ');
  const kind =
    entry.type === ENTRY_TYPE.SIMULATION ? 'Manikin practice' : ENTRY_TYPE_NAMES[entry.type].tab;
  startLearningDraft({
    at: entry.at,
    title: `${kind}${names ? `: ${names}` : ''}`.slice(0, 120),
    domains: ['clinical'],
    guidelines: entry.guidelines.map(({ id }) => id),
    from: { kind: 'skills', id: entryId },
  });
  return true;
}

/** A draft from a finished scenario run: its title and guidelines. */
export function learningFromScenario(scenario) {
  startLearningDraft({
    title: `Verbal scenario: ${scenario.title}`.slice(0, 120),
    domains: ['clinical'],
    guidelines: [...scenario.guidelines],
    from: { kind: 'scenario', id: scenario.id },
  });
}

/** A draft from a mentoring debrief (opened from the mentoring space). */
export function learningFromDebrief() {
  startLearningDraft({ title: 'Mentoring debrief', from: { kind: 'debrief' } });
}

/** Opens a saved learning entry in the form. */
export function editLearning(entryId) {
  const entry = learningEntries().find((candidate) => candidate.entryId === entryId);
  if (!entry) return false;
  startLearningDraft({
    ...entry,
    entryId,
    reflection: { learned: '', change: '', further: '', ...entry.reflection },
    guidelines: [...entry.guidelines],
    from: entry.from || null,
  });
  return true;
}

/**
 * Saves the draft, adding the guidelines ticked to Learn next. Returns { problem } when
 * something is missing, otherwise { missed }: how many did not fit in Learn next.
 */
export function saveLearning() {
  const draft = state.learningDraft;
  const problem = learningProblem(draft);
  if (problem) return { problem };
  const entryId = draft.entryId || newEntryId(Date.now(), Math.random);
  writeEntry(entryId, JSON.stringify(learningRecord(draft)));
  const queue = getQueue();
  const newQueue = addToQueue(queue, draft.learn);
  if (newQueue.length !== queue.length) saveQueue(newQueue);
  const missed = draft.learn.filter((id) => !newQueue.some((item) => item.id === id)).length;
  state.learningDraft = null;
  return { missed };
}

/** Deletes a learning entry everywhere. */
export function deleteLearning(entryId) {
  writeEntry(entryId, '');
  state.learningDraft = null;
}

/** Sets the learner's own yearly target, in whole hours (0 for none). */
export function setLearningTarget(hours, culture) {
  changeLogSettings((settings) => {
    settings.learningTarget = { hours: wholeHours(hours), culture: wholeHours(culture) };
  });
}
