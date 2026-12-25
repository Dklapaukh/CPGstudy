/*
 * The study app's handling of run codes (CS-B, docs/custom-scenarios.md): Show my code on the
 * Scenarios screen, and on the Finish form "Save this run to › Someone else", the
 * code box with whose code it is, and saving the run to that person. The same choice is at the top
 * of the Scenarios screen (CS-H).
 * Depends on state.js, runCodes.js, scenarioLogic.js, constants.js and views/scenarioView.js.
 */
import { state } from './state.js';
import {
  RUN_FOR_CODE,
  tidyRunCode,
  makeRunCode,
  runCodeName,
  saveRunByCode,
  runCodeFailure,
} from './runCodes.js';
import { scoreOf, runForSaving } from './scenarioLogic.js';
import { SCENARIOS_HASH, SCENARIO_HASH_PREFIX } from './constants.js';
import { renderScenarioList, runForHtml, scenarioById } from './views/scenarioView.js';

const byId = (id) => document.getElementById(id);

/** What to say when nobody has the code typed. */
export const NO_SUCH_CODE = 'No one has that code, or it has run out. Ask them for a new one.';

/** Makes this account's run code and shows it on the Scenarios screen. */
async function showMyRunCode(button) {
  button.disabled = true;
  try {
    state.myRunCode = await makeRunCode();
  } catch (error) {
    button.disabled = false;
    byId('run-code-message').textContent = runCodeFailure(error);
    return;
  }
  renderScenarioList();
}

export const runCodeClickActions = { 'run-code-show': showMyRunCode };

/** The scenario whose Finish form is open, or null on the Scenarios screen (CS-H). */
const scenarioBeingFinished = () =>
  location.hash === `#${SCENARIOS_HASH}` ? null : scenarioById(state.scenarioDebriefId) || null;

/** Redraws "Save this run to", in a Finish form or on the Scenarios screen. */
function redrawRunFor() {
  const field = byId('scenario-run-for-field');
  if (field) field.outerHTML = runForHtml(scenarioBeingFinished());
}

/**
 * "Save this run to" changed: keep who it is, and show or hide the code box. Chosen on the
 * Scenarios screen it is for whichever scenario is run next. True when it was that choice.
 */
export function runCodeChange(target) {
  if (target.id !== 'scenario-run-for') return false;
  const isCode = target.value === RUN_FOR_CODE;
  const scenario = scenarioBeingFinished();
  const scenarioHash = scenario ? `${SCENARIO_HASH_PREFIX}${scenario.id}` : SCENARIOS_HASH;
  state.runFor = target.value && !isCode ? { scenarioHash, mentee: target.value } : null;
  if (isCode !== state.runForCode) {
    state.runForCode = isCode;
    redrawRunFor();
    if (isCode) byId('scenario-run-code').focus();
  }
  return true;
}

/** Says whose a whole typed code is, so the runner sees who the run goes to. */
async function showCodeName(code) {
  let text;
  try {
    const name = await runCodeName(code);
    text = name ? `Saving to ${name}.` : NO_SUCH_CODE;
  } catch (error) {
    text = runCodeFailure(error);
  }
  if (state.runCodeTyped !== code) return; // typed on since: that code's answer is old
  state.runCodeName = text;
  const line = byId('scenario-run-code-name');
  if (line) line.textContent = text;
}

/** A letter typed in the code box: once a whole code is in, look up whose it is. */
export function runCodeInput(target) {
  if (target.id !== 'scenario-run-code') return false;
  const code = tidyRunCode(target.value);
  state.runCodeTyped = code || target.value;
  state.runCodeName = '';
  byId('scenario-run-code-name').textContent = '';
  if (code) showCodeName(code);
  return true;
}

/** True when Finish saves to someone else by their code. */
export const isSavingByCode = () => byId('scenario-run-for')?.value === RUN_FOR_CODE;

/** The form can't save yet: says why, keeps it and lets the button be pressed again. */
function notSaved(button, text) {
  button.disabled = false;
  byId('scenario-queue-message').textContent = `${text} The run is not saved yet.`;
}

/**
 * Saves a run to the person whose code is typed (CS-B). Nothing changes on this phone (no streak
 * day, Learn next or level), as for a mentee. `showRunSaved(id, message)` shows What next.
 */
export async function saveRunByCodeFrom(button, scenario, run, showRunSaved) {
  const code = tidyRunCode(byId('scenario-run-code')?.value);
  if (!code) {
    notSaved(button, 'Type the 6-letter code from their phone.');
    byId('scenario-run-code')?.focus();
    return;
  }
  button.disabled = true;
  byId('scenario-queue-message').textContent = 'Saving…';
  let name;
  try {
    name = await saveRunByCode(code, scenario.id, runForSaving(run));
  } catch (error) {
    notSaved(button, runCodeFailure(error));
    return;
  }
  if (!name) {
    notSaved(button, NO_SUCH_CODE);
    return;
  }
  state.scenarioSavedForSelf = false; // the run is theirs, so not logged in these Skills
  const score = scoreOf(run.ratings);
  showRunSaved(
    scenario.id,
    `Run saved to ${name}.` +
      (score === null ? '' : ` Score ${score}%.`) +
      ' It shows on their phone at its next sync; ticked guidelines are not added to their Learn next.',
  );
}
