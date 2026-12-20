/*
 * Editor page: verbal scenarios staff wrote and suggested for the bank (CS-D,
 * docs/custom-scenarios.md). The first screen's "Suggested by staff" section lists those waiting;
 * one opens (#cs-<id>) in the New scenario form, filled in, with the levels it suits to tick.
 * "Add to the bank" saves it as a new scenario's edit (`scenario|<id>`, under the same id, so runs
 * already saved with it count) and marks it added; "Not for the bank" marks it declined.
 * main.js calls setUpSuggested once, then the exported functions to draw and handle clicks.
 * Depends on logic.js, constants.js, guidelines.js, supabaseData.js, scenarioEdits.js,
 * scenarioDraft.js, customScenarios.js, askFirst.js, staffPage.js and views/scenarioDraftForm.js.
 */
import { escapeHtml } from '../logic.js';
import { SCENARIO_LEVELS } from '../constants.js';
import { guidelines, guidelineById } from '../guidelines.js';
import { readAllRows, callDatabaseFunction } from '../supabaseData.js';
import {
  readNewScenario,
  withScenarioValue,
  scenarioEditId,
  tidyLevels,
} from '../scenarioEdits.js';
import { draftOfScenario, changedDraft } from '../scenarioDraft.js';
import { checkedScenario } from '../customScenarios.js';
import { askFirst } from '../askFirst.js';
import { warningHtml, noteHtml, actionButtonHtml } from '../staffPage.js';
import { draftFieldsHtml, draftErrorText } from '../views/scenarioDraftForm.js';

export const SUGGESTED_HASH_PREFIX = '#cs-';
const SECTION = 'Suggested by staff';
const DECLINE_QUESTION = {
  question: 'Keep it out of the bank?',
  detail: 'Its writer can still run it. It leaves this list.',
  keepLabel: 'Not yet',
  goLabel: 'Keep it out',
};

// What the page knows: the suggestions waiting (null until read), and the open one's form.
let suggestions = null;
let readError = '';
let open = { id: '', draft: null, levels: [], error: '' };
let deps = null; // { state, request, render, takenScenarioIds } from main.js

/** Connects this part of the page to main.js's state, request, render and the ids in use. */
export function setUpSuggested(given) {
  deps = given;
}

const idOfNumber = (number) => guidelines.find((guideline) => guideline.n === number)?.id;
const numberOf = (id) => guidelineById(id)?.n || id;

/** Reads the suggestions waiting for a decision, oldest first, then redraws. */
async function readSuggestions() {
  try {
    const rows = await readAllRows(
      'custom_scenarios?select=id,scenario&suggested=is.true&status=eq.new&order=created_at',
    );
    suggestions = rows.map((row) => checkedScenario(row.scenario, row.id)).filter(Boolean);
    readError = '';
  } catch {
    suggestions = [];
    readError = 'The suggested scenarios couldn’t be read. Check your signal and reload.';
  }
  deps.render();
}

/** The first screen's section: each suggestion waiting, to open. Reads them the first time. */
export function suggestedHomeSectionHtml(isOpen) {
  if (suggestions === null) {
    suggestions = [];
    readSuggestions();
  }
  const rows = suggestions
    .map(
      (
        scenario,
      ) => `<a class="guideline-row" href="${SUGGESTED_HASH_PREFIX}${encodeURIComponent(scenario.id)}">
        <span class="row-title">${escapeHtml(scenario.title)}</span>
        <span class="row-meta">${escapeHtml(scenario.suburb)}</span></a>`,
    )
    .join('');
  const body =
    rows ||
    `<p class="empty-message">${escapeHtml(readError || 'None waiting. Staff suggest them from Write your own.')}</p>`;
  return `<details class="section-group" data-section="${SECTION}"${isOpen ? ' open' : ''}>
    <summary><span class="section-name">${SECTION}</span>
    <span class="section-count">${suggestions.length}</span></summary>${body}</details>`;
}

/** The suggestion the address names, or undefined. */
function addressedSuggestion() {
  if (!location.hash.startsWith(SUGGESTED_HASH_PREFIX)) return undefined;
  const id = decodeURIComponent(location.hash.slice(SUGGESTED_HASH_PREFIX.length));
  return (suggestions || []).find((scenario) => scenario.id === id) || { id, missing: true };
}

/** The level ticks: the levels it suits (at least one to add it). */
function levelTicksHtml() {
  const ticks = Object.entries(SCENARIO_LEVELS)
    .map(
      ([key, level]) => `<label class="scenario-check"><input type="checkbox"
        name="suggested-level" value="${key}"${open.levels.includes(key) ? ' checked' : ''}>
        <span>${escapeHtml(level.name)}</span></label>`,
    )
    .join('');
  return `<h2 class="scenario-form-label">Suits these levels</h2>${ticks}`;
}

/** Draws a suggestion's screen if the address names one; true when drawn. */
export function renderSuggested(app, viewer, signedInButtons) {
  const scenario = addressedSuggestion();
  if (!scenario) return false;
  const top = `<div class="editor-back-bar"><a class="back-link" href="#">‹ Back</a>
    ${signedInButtons}</div><main class="page-padding">${warningHtml(viewer.message)}`;
  if (scenario.missing) {
    app.innerHTML = `${top}<h1>Suggested scenario</h1>
      ${noteHtml('This suggestion isn’t waiting any more: it was decided on, or deleted by its writer.')}</main>`;
    return true;
  }
  if (open.id !== scenario.id) {
    open = { id: scenario.id, draft: draftOfScenario(scenario, numberOf), levels: [], error: '' };
  }
  const errorText = open.error?.path ? draftErrorText(open.draft, open.error) : open.error?.error;
  app.innerHTML = `${top}<h1>Suggested scenario</h1>
    ${noteHtml('Written by staff in the study app. Fix anything that needs it, tick the levels it suits, then add it to the bank. It reaches the app the next morning, like any new scenario.')}
    ${draftFieldsHtml(open.draft)}${levelTicksHtml()}${warningHtml(errorText)}
    <div class="editor-buttons">${actionButtonHtml('suggested-add', 'Add to the bank', '', 'button')}
      ${actionButtonHtml('suggested-decline', 'Not for the bank')}</div></main>`;
  return true;
}

/** Shows why it can't be added yet, focusing the box at fault. */
function showError(error) {
  open.error = error;
  deps.render();
  if (error.path) document.querySelector(`[data-draft="${error.path}"]`)?.focus();
}

/** Marks a suggestion decided in the database and takes it off the list; false if that failed. */
async function decide(id, status) {
  try {
    await callDatabaseFunction('set_custom_scenario_status', {
      scenario_id: id,
      new_status: status,
    });
  } catch {
    return false;
  }
  suggestions = suggestions.filter((scenario) => scenario.id !== id);
  open = { id: '', draft: null, levels: [], error: '' };
  return true;
}

/**
 * Add to the bank: reads the form, needs a level, saves the new scenario's edit under the same id
 * (a new one only if the bank already uses it), marks the suggestion added and opens the scenario.
 */
async function addToBank() {
  const read = readNewScenario(open.draft, [], idOfNumber);
  if (read.error) return showError(read);
  if (!open.levels.length) return showError({ error: 'Tick at least one level it suits.' });
  const taken = deps.takenScenarioIds();
  const id = taken.includes(open.id)
    ? readNewScenario(open.draft, taken, idOfNumber).value.id
    : open.id;
  const scenario = { ...read.value, id, levels: tidyLevels(open.levels) };
  const saved = await deps.request({
    action: 'edit-save',
    id: scenarioEditId(id),
    edit: { kind: 'scenario', added: scenario },
  });
  if (!saved) return undefined;
  if (!(await decide(open.id, 'added'))) {
    deps.state.message =
      'Added to the bank, but the suggestion couldn’t be marked added. Reload and add it again only if it is still listed.';
  }
  location.hash = `#s-${encodeURIComponent(id)}`;
  return undefined;
}

/** Not for the bank: after asking, marks it declined and goes back to the first screen. */
async function declineSuggestion() {
  if (!(await askFirst(DECLINE_QUESTION))) return;
  if (!(await decide(open.id, 'declined'))) {
    showError({ error: 'That couldn’t be saved. Check your signal and try again.' });
    return;
  }
  location.hash = '';
}

/** Keeps the levels ticked on the page, so a redraw or Add to the bank has them. */
function rememberLevels() {
  open.levels = [...document.querySelectorAll('input[name="suggested-level"]:checked')].map(
    (box) => box.value,
  );
}

/** A tap on the suggestion's screen; true when it was one of its buttons. */
export function suggestedClick(action, button) {
  if (!location.hash.startsWith(SUGGESTED_HASH_PREFIX) || !open.draft) return false;
  rememberLevels(); // a tick may not have sent an input event (older browsers)
  if (action === 'suggested-add') addToBank();
  else if (action === 'suggested-decline') declineSuggestion();
  else if (action?.startsWith('draft-')) {
    const changed = changedDraft(
      open.draft,
      action,
      Number(button.dataset.index),
      Number(button.dataset.set),
    );
    if (changed) {
      open.draft = changed;
      open.error = '';
      deps.render();
    }
  } else return false;
  return true;
}

/** Typing in the suggestion's form or ticking a level: kept without a redraw. True when it was. */
export function suggestedInput(target) {
  if (!location.hash.startsWith(SUGGESTED_HASH_PREFIX) || !open.draft) return false;
  if (target.name === 'suggested-level') {
    rememberLevels();
    return true;
  }
  if (!target.dataset.draft) return false;
  open.draft = withScenarioValue(open.draft, target.dataset.draft, target.value);
  return true;
}
