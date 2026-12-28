/*
 * The study app's handling of custom verbal scenarios (CS-A, docs/custom-scenarios.md): the Write
 * your own form (its boxes, buttons and two ticks), saving a scenario and opening it to run,
 * deleting one, and reading them again when the Scenarios screen opens.
 * Depends on state.js, scenarioEdits.js, scenarioDraft.js, customScenarios.js, supabaseData.js,
 * guidelines.js, askFirst.js, screenTrail.js, constants.js and the scenario views.
 */
import { state } from './state.js';
import { emptyScenarioDraft, readNewScenario, withScenarioValue } from './scenarioEdits.js';
import { changedDraft } from './scenarioDraft.js';
import {
  customScenarioId,
  randomIdSuffix,
  saveCustomScenario,
  deleteCustomScenario,
  refreshCustomScenarios,
} from './customScenarios.js';
import { SignedOutError, DatabaseRefusedError } from './supabaseData.js';
import { guidelines } from './guidelines.js';
import { askFirst } from './askFirst.js';
import { stoppedForNhi } from './nhiBlock.js';
import { goBackTo, replaceScreen } from './screenTrail.js';
import {
  MESSAGES,
  SCENARIOS_HASH,
  SCENARIO_HASH_PREFIX,
  WRITE_SCENARIO_HASH,
} from './constants.js';
import { renderWriteScenario } from './views/customScenarioView.js';
import { renderScenarioList, bankScenarioIds } from './views/scenarioView.js';

const byId = (id) => document.getElementById(id);
const DRAFT_BUTTONS = [
  'draft-add-patient',
  'draft-remove-patient',
  'draft-add-vitals',
  'draft-remove-vitals',
];
const NOT_MADE_UP =
  'Tick “It’s made up” first. A real patient, job or person can’t be in a scenario, even with names changed.';
const DELETE_QUESTION = {
  question: 'Delete this scenario?',
  detail: 'It goes for good, from the editors’ list too. Runs saved with it stay.',
  keepLabel: 'Keep it',
  goLabel: 'Delete it',
};

const guidelineIdOfNumber = (number) => guidelines.find((guideline) => guideline.n === number)?.id;

/** Opens Write your own (an account only; the demo keeps nothing, so it shows the list). */
export function openWriteScenario() {
  if (!state.isAccount) {
    replaceScreen(`#${SCENARIOS_HASH}`);
    return;
  }
  if (!state.customDraft) state.customDraft = emptyScenarioDraft();
  renderWriteScenario();
}

/** Reads the custom scenarios again (`justAdded`: refreshCustomScenarios), then redraws the Scenarios screen if they changed. */
export async function refreshCustomScenariosOnList(justAdded = []) {
  try {
    const changed = await refreshCustomScenarios(bankScenarioIds(), justAdded);
    if (changed && location.hash === `#${SCENARIOS_HASH}`) renderScenarioList();
  } catch {
    // Offline or signed out: the ones kept on this phone are shown, and read again next time.
  }
}

/** Shows why the form couldn't be saved, focusing `focusSelector` when given. */
function showFormError(error, focusSelector) {
  state.customDraftError = error;
  renderWriteScenario();
  if (focusSelector) document.querySelector(focusSelector)?.focus();
}

/** Why saving failed, in words. */
function saveFailure(error) {
  if (error instanceof SignedOutError) return MESSAGES.SIGN_IN_AGAIN;
  return error instanceof DatabaseRefusedError ? MESSAGES.GENERIC_ERROR : MESSAGES.NO_SIGNAL;
}

// The scenario last sent and the id it was sent under: sent again unchanged after a lost reply, it is
// the same one, already saved (T11).
let lastSent = { text: '', id: '' };

/**
 * Saves the scenario under a new id (a second id if the first is taken, however unlikely) and
 * resolves to it. Rejects with the last failure.
 */
async function saveUnderNewId(scenario, suggested) {
  const text = JSON.stringify([scenario, suggested]);
  const isSentBefore = lastSent.text === text;
  for (let attempt = 1; ; attempt += 1) {
    const isAgain = isSentBefore && attempt === 1;
    const id = isAgain ? lastSent.id : customScenarioId(scenario.title, randomIdSuffix());
    lastSent = { text, id };
    try {
      await saveCustomScenario({ ...scenario, id }, suggested, isAgain);
      return id;
    } catch (error) {
      if (attempt === 2 || !(error instanceof DatabaseRefusedError)) throw error;
    }
  }
}

/** Save and run it: checks the ticks and every box, saves, and opens the scenario to run. */
async function saveWrittenScenario(button) {
  if (!state.customMadeUp) {
    showFormError({ error: NOT_MADE_UP }, '#custom-made-up');
    return;
  }
  if (stoppedForNhi(state.customDraft)) return;
  const read = readNewScenario(state.customDraft, bankScenarioIds(), guidelineIdOfNumber);
  if (read.error) {
    showFormError(read, `[data-draft="${read.path}"]`);
    return;
  }
  button.disabled = true;
  byId('custom-scenario-message').textContent = 'Saving…';
  let id;
  try {
    id = await saveUnderNewId(read.value, state.customSuggest);
  } catch (error) {
    showFormError({ error: `${saveFailure(error)} The scenario is not saved yet.` });
    return;
  }
  state.customDraft = null;
  state.customDraftError = null;
  state.customMadeUp = false;
  state.customSuggest = true;
  replaceScreen(`#${SCENARIO_HASH_PREFIX}${id}`); // Back leads to the list, not an empty form
}

/** Deletes one of this account's scenarios for good, after asking, then shows the list. */
async function deleteWrittenScenario(button) {
  if (!(await askFirst(DELETE_QUESTION))) return;
  button.disabled = true;
  try {
    await deleteCustomScenario(button.dataset.id);
  } catch (error) {
    button.disabled = false;
    byId('custom-scenario-message').textContent = saveFailure(error);
    return;
  }
  goBackTo(`#${SCENARIOS_HASH}`);
}

/** A form button (Add a patient, Remove these vitals…): changes the draft and redraws. */
function changeWrittenDraft(button) {
  const changed = changedDraft(
    state.customDraft,
    button.dataset.action,
    Number(button.dataset.index),
    Number(button.dataset.set),
  );
  if (!changed) return;
  state.customDraft = changed;
  state.customDraftError = null;
  renderWriteScenario();
}

export const customScenarioClickActions = {
  'custom-scenario-save': saveWrittenScenario,
  'custom-scenario-delete': deleteWrittenScenario,
  ...Object.fromEntries(DRAFT_BUTTONS.map((action) => [action, changeWrittenDraft])),
};

/** A box of Write your own typed in: kept in the draft without a redraw. True when it was one. */
export function customScenarioInput(target) {
  const path = target.dataset.draft;
  if (!path || location.hash !== `#${WRITE_SCENARIO_HASH}`) return false;
  state.customDraft = withScenarioValue(state.customDraft, path, target.value);
  return true;
}

/** A tick or dropdown of Write your own changed. True when it was one. */
export function customScenarioChange(target) {
  if (target.id === 'custom-made-up') state.customMadeUp = target.checked;
  else if (target.id === 'custom-suggest') state.customSuggest = target.checked;
  else return customScenarioInput(target); // the presentation and scene load dropdowns
  return true;
}
