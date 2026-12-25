/*
 * Unfinished rounds kept on this phone (feature 42, docs/unfinished-rounds.md): one for each kind in
 * roundKinds.js, by account, from the first answer until it is finished, ended or 7 days old. A
 * round kept before the app or its guidelines changed is dropped, so an old dose is never tested.
 * The demo keeps nothing. Copied from keptDrafts.js.
 * Depends on state.js, phoneStorage.js, roundKinds.js, build.js, constants.js and content/guidelines.js.
 */
import { state } from './state.js';
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { ROUND_KINDS } from './roundKinds.js';
import { BUILD } from './build.js';
import { ROUNDS_KEY, KEEP_ROUND_FOR_MS, KEEP_DRAFTS_AFTER_MS } from './constants.js';
import { documentInfo } from '../content/guidelines.js';

const NAMES = Object.keys(ROUND_KINDS);
/** The app and guidelines a round was made from. */
export const ROUND_VERSION = `${BUILD}|${documentInfo.exportedOn}`;

// The text last kept or taken back for each kind: a window writes only the kinds it has changed, so
// it never puts back a round that another window has finished.
let lastKept = {};
let timer = 0;

/** The round of a kind now in the state, when it has an answer and is not on its way out; or null. */
function liveRound(name) {
  const { field, hasAnswers } = ROUND_KINDS[name];
  const round = state[field];
  return round && !round.isLeaving && hasAnswers(round) ? round : null;
}

// A Set (the marks of an ordering round) is kept as { [SET_MARK]: its values }: JSON has none.
const SET_MARK = '$set';
const packed = (key, value) => (value instanceof Set ? { [SET_MARK]: [...value] } : value);
const unpacked = (key, value) => (value && value[SET_MARK] ? new Set(value[SET_MARK]) : value);

/** A round as it is kept: plain data of its own, without End's question if its screen asked it. */
function toKeep(round) {
  const { endAsked, ...kept } = round; // eslint-disable-line no-unused-vars
  return JSON.parse(JSON.stringify(kept, packed));
}

/** A kept round as its screen uses it. */
const fromKept = (kept) => JSON.parse(JSON.stringify(kept), unpacked);

/** What is kept for a round now on: when it last changed, and the guideline that opened it. */
function recordOf(name, round) {
  const before = state.keptRounds[name];
  const copy = toKeep(round);
  const isSame = before && before.round && JSON.stringify(before.round) === JSON.stringify(copy);
  return {
    round: copy,
    place: state[ROUND_KINDS[name].returnField] || null,
    at: isSame ? before.at : Date.now(),
    version: ROUND_VERSION,
    isOpen: true,
  };
}

/** Writes the kinds that have changed to the phone. */
function writeRounds() {
  const texts = Object.fromEntries(
    NAMES.map((name) => [name, JSON.stringify(state.keptRounds[name])]),
  );
  const changed = NAMES.filter((name) => texts[name] !== lastKept[name]);
  if (changed.length === 0) return;
  const all = keptObject(ROUNDS_KEY);
  const own = { ...all[state.trackerKey] };
  changed.forEach((name) => {
    if (state.keptRounds[name]) own[name] = state.keptRounds[name];
    else delete own[name];
  });
  if (Object.keys(own).length) all[state.trackerKey] = own;
  else delete all[state.trackerKey];
  const isEmpty = Object.keys(all).length === 0;
  if (keepOnPhone(ROUNDS_KEY, isEmpty ? null : JSON.stringify(all))) lastKept = texts;
}

/** Keeps the rounds as they are now, and forgets those finished or ended since. */
export function keepRounds() {
  clearTimeout(timer);
  if (!state.isAccount) return; // the demo keeps nothing
  NAMES.forEach((name) => {
    const round = liveRound(name);
    if (round) state.keptRounds[name] = recordOf(name, round);
    else if (state.keptRounds[name]?.isOpen) delete state.keptRounds[name];
  });
  writeRounds();
}

/** Keeps them shortly after the last tap or drag. */
export function keepRoundsSoon() {
  clearTimeout(timer);
  timer = setTimeout(keepRounds, KEEP_DRAFTS_AFTER_MS);
}

/** Forgets a kind's kept round (Start new). */
export function dropKeptRound(name) {
  delete state.keptRounds[name];
}

/** "Keep for later": the round now on waits, whatever happens to its screen next. */
export function putRoundAway(name) {
  const round = liveRound(name);
  if (!round || !state.isAccount) return;
  state.keptRounds[name] = { ...recordOf(name, round), place: null, isOpen: false };
  writeRounds();
}

/** The unfinished round of a kind, on now or waiting: { title, placeText }; or null. */
export function unfinishedRound(name) {
  const kept = state.keptRounds[name];
  const isWaiting = kept && kept.round && !kept.isOpen && Date.now() - kept.at < KEEP_ROUND_FOR_MS;
  const round = liveRound(name) || (isWaiting ? kept.round : null);
  if (!round) return null;
  const { titleOf, placeText } = ROUND_KINDS[name];
  return { title: titleOf(round), placeText: placeText(round) };
}

/** True when an update dropped this kind's round and its start screen has not said so yet. */
export const wasRoundDropped = (name) => Boolean(state.keptRounds[name]?.isDropped);

/** Returns wasRoundDropped, and forgets it: it is said once. */
export function takeDroppedNote(name) {
  const isDropped = wasRoundDropped(name);
  if (isDropped) dropKeptRound(name);
  return isDropped;
}

/** Puts a waiting round back on, as it was left; one still on stays as it is. */
export function carryOnRound(name) {
  if (liveRound(name) || !unfinishedRound(name)) return;
  const kept = state.keptRounds[name];
  state[ROUND_KINDS[name].field] = fromKept(kept.round);
  kept.isOpen = true;
}

/** A kept round as it comes back: too old, nothing; from before an update, only a note of that. */
function takenBack(record) {
  if (Date.now() - record.at >= KEEP_ROUND_FOR_MS) return null;
  if (record.isDropped) return record;
  if (record.version !== ROUND_VERSION) return { isDropped: true, at: record.at };
  return record;
}

/**
 * Takes the open account's rounds back when its tracker opens. One whose screen the app opens on
 * (the phone reloaded it part way through) is on again at once; the others wait.
 */
export function restoreRounds() {
  state.keptRounds = {};
  lastKept = {};
  if (!state.isAccount) return;
  const own = keptObject(ROUNDS_KEY)[state.trackerKey] || {};
  NAMES.filter((name) => own[name]).forEach((name) => {
    lastKept[name] = JSON.stringify(own[name]);
    const record = takenBack(own[name]);
    if (!record) return;
    const wasOpen = record.isOpen && location.hash === `#${ROUND_KINDS[name].hash}`;
    state.keptRounds[name] = record.isDropped ? record : { ...record, isOpen: false };
    if (!wasOpen || record.isDropped) return;
    carryOnRound(name);
    const { returnField } = ROUND_KINDS[name];
    if (returnField) state[returnField] = record.place;
  });
}
