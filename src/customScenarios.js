/*
 * Custom verbal scenarios (CS-A, docs/custom-scenarios.md): scenarios staff write on the editors'
 * form and run themselves, kept in the custom_scenarios table and on this phone by account
 * (CUSTOM_SCENARIOS_KEY), so they open without signal. "Mine" are those this account wrote; "shared"
 * are those someone else wrote and ran with this person (their run was added here from a request
 * or saved by a mentor). A suggested one goes to the editors, who may add it to the bank.
 * Depends on state.js, supabaseData.js, scenarioEdits.js, guidelines.js and constants.js.
 */
import { state } from './state.js';
import {
  readAllRows,
  changeRows,
  callDatabaseFunction,
  ALREADY_THERE_STATUS,
} from './supabaseData.js';
import { cleanAddedScenario, newScenarioId } from './scenarioEdits.js';
import { guidelineById } from './guidelines.js';
import { CUSTOM_SCENARIOS_KEY, SCENARIO_RUN_ENTRY_PREFIX } from './constants.js';

// An id is the title's (cut to leave room) and 4 random letters or digits, so two people's
// scenarios with the same title never share an id, and the id stays 27 characters at most.
const ID_BASE_LENGTH = 22;
const ID_SUFFIX_LETTERS = 'abcdefghijkmnpqrstuvwxyz23456789';
const ID_SUFFIX_LENGTH = 4;
const MAX_ASKED = 100; // custom_scenarios_by_id answers at most 100 ids at a time

/** Four random letters or digits for a new id. */
export function randomIdSuffix() {
  const numbers = crypto.getRandomValues(new Uint8Array(ID_SUFFIX_LENGTH));
  return [...numbers]
    .map((number) => ID_SUFFIX_LETTERS[number % ID_SUFFIX_LETTERS.length])
    .join('');
}

/** A custom scenario's id from its title and a random suffix: "fall-at-the-marae-k3x9". */
export function customScenarioId(title, suffix) {
  const base = newScenarioId(title, []).slice(0, ID_BASE_LENGTH).replace(/-+$/, '');
  return `${base || 'scenario'}-${suffix}`;
}

/** The scenario ids of runs saved on this tracker (from its entry ids) that are not in `known`. */
export function unknownRunIds(entryIds, known) {
  const knownIds = new Set(known);
  return entryIds
    .filter((id) => id.startsWith(SCENARIO_RUN_ENTRY_PREFIX))
    .map((id) => id.slice(SCENARIO_RUN_ENTRY_PREFIX.length))
    .filter((id) => !knownIds.has(id));
}

/** A scenario from the database made safe to show, or null when it isn't whole. */
export const checkedScenario = (scenario, id) =>
  cleanAddedScenario(scenario, id, (guidelineId) => Boolean(guidelineById(guidelineId)));

const EMPTY = { mine: [], shared: [] };

/** Every account's custom scenarios kept on this phone. */
function storedAll() {
  try {
    return JSON.parse(localStorage.getItem(CUSTOM_SCENARIOS_KEY)) || {};
  } catch {
    return {}; // nothing kept yet, or storage blocked: they are read again when online
  }
}

/** This account's custom scenarios on this phone: { mine: [{ scenario, suggested, status }], shared: [scenario] }. */
export function customScenarios() {
  if (!state.isAccount) return EMPTY;
  return { ...EMPTY, ...storedAll()[state.trackerKey] };
}

/** Keeps this account's custom scenarios on this phone. */
function keep(record) {
  const all = storedAll();
  all[state.trackerKey] = record;
  try {
    localStorage.setItem(CUSTOM_SCENARIOS_KEY, JSON.stringify(all));
  } catch {
    // A full phone: they are read again from the database when they are next wanted.
  }
}

/** The custom scenario with this id (written here or run with this person), or undefined. */
export function customScenarioById(id) {
  const { mine, shared } = customScenarios();
  return (
    mine.find((each) => each.scenario.id === id)?.scenario || shared.find((each) => each.id === id)
  );
}

/** This account's own scenario with this id ({ scenario, suggested, status }), or undefined. */
export const myCustomScenario = (id) =>
  customScenarios().mine.find((each) => each.scenario.id === id);

/** This account's own scenarios from the database, newest first. */
async function readMine() {
  const rows = await readAllRows(
    `custom_scenarios?select=id,scenario,suggested,status&author_id=eq.${encodeURIComponent(state.trackerKey)}&order=created_at.desc`,
    state.trackerKey,
  );
  return rows
    .map((row) => ({ ...row, scenario: checkedScenario(row.scenario, row.id) }))
    .filter((row) => row.scenario)
    .map(({ scenario, suggested, status }) => ({ scenario, suggested, status }));
}

/** Scenarios others wrote that have runs on this tracker, by id. */
async function readShared(ids) {
  if (!ids.length) return [];
  const rows = await callDatabaseFunction(
    'custom_scenarios_by_id',
    { wanted: ids.slice(0, MAX_ASKED) },
    state.trackerKey,
  );
  return (rows || []).map((row) => checkedScenario(row.scenario, row.id)).filter(Boolean);
}

/**
 * Reads this account's custom scenarios again: its own, and the others' that have runs here and
 * are not in `bankIds`. `justAdded` are scenarios with a run added here (CS-I) that has not synced to this phone
 * yet. Resolves to true when what is kept changed. Rejects when offline.
 */
export async function refreshCustomScenarios(bankIds, justAdded = []) {
  if (!state.isAccount) return false;
  const mine = await readMine();
  const known = [...bankIds, ...mine.map((each) => each.scenario.id)];
  const runs = [
    ...justAdded.map((id) => SCENARIO_RUN_ENTRY_PREFIX + id),
    ...Object.keys(state.entries),
  ];
  const shared = await readShared([...new Set(unknownRunIds(runs, known))]);
  const record = { mine, shared };
  const changed = JSON.stringify(record) !== JSON.stringify(customScenarios());
  if (changed) keep(record);
  return changed;
}

/** Saves a new scenario of this account (`suggested` for the bank) and keeps it here. */
export async function saveCustomScenario(scenario, suggested, isSentBefore = false) {
  try {
    const row = { id: scenario.id, scenario, suggested };
    await changeRows('custom_scenarios', 'POST', row, false, state.trackerKey);
  } catch (error) {
    // Sent before and there already: only the reply was lost.
    if (!isSentBefore || error.status !== ALREADY_THERE_STATUS) throw error;
  }
  const record = customScenarios();
  keep({ ...record, mine: [{ scenario, suggested, status: 'new' }, ...record.mine] });
}

/** Deletes one of this account's scenarios for good (runs saved with it stay). */
export async function deleteCustomScenario(id) {
  await changeRows(
    `custom_scenarios?id=eq.${encodeURIComponent(id)}`,
    'DELETE',
    undefined,
    false,
    state.trackerKey,
  );
  const record = customScenarios();
  keep({ ...record, mine: record.mine.filter((each) => each.scenario.id !== id) });
}
