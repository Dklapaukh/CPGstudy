/*
 * Half-written forms kept on this phone until they are saved (F11): a Skill tracker entry, a verbal
 * scenario's Finish form and Write your own. Kept by account, so they are there again after the
 * phone reloads the app or a sign-out, and never shown to another person on the same phone.
 * They can hold patient details, so like those they stay on the phone and are never sent. An NHI number
 * typed in one is cut out of what is kept (NH-A); the open form still shows it.
 * Depends on state.js, nhiCheck.js, phoneStorage.js, skillsLogState.js and constants.js.
 */
import { state } from './state.js';
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { withoutNhiIn } from './nhiCheck.js';
import { draftHasContent, hasOtherText } from './skillsLogState.js';
import { DRAFTS_KEY, KEEP_DRAFTS_AFTER_MS } from './constants.js';

/** The open account's half-written forms, only those with something in them. */
function openDrafts() {
  const { skillDraft, lateDraft, scenarioDraft, customDraft, customMadeUp, customSuggest } = state;
  const isWorthKeeping =
    skillDraft &&
    (draftHasContent(skillDraft) || hasOtherText(skillDraft) || skillDraft.isPeopleChanged);
  return {
    ...(isWorthKeeping ? { skill: skillDraft } : {}),
    ...(lateDraft ? { late: lateDraft } : {}),
    ...(scenarioDraft ? { scenario: scenarioDraft } : {}),
    ...(customDraft ? { custom: { customDraft, customMadeUp, customSuggest } } : {}),
  };
}

// What this window last kept or took back: another window's drafts are never overwritten by a
// window whose own have not changed.
let lastKept = '{}';
let timer = 0;

/** Keeps the half-written forms as they are now, or forgets those saved or cancelled since. */
export function keepDrafts() {
  clearTimeout(timer);
  if (!state.isAccount) return; // the demo keeps nothing
  const drafts = withoutNhiIn(openDrafts());
  const text = JSON.stringify(drafts);
  if (text === lastKept) return;
  const all = keptObject(DRAFTS_KEY);
  if (text === '{}') delete all[state.trackerKey];
  else all[state.trackerKey] = drafts;
  const isEmpty = Object.keys(all).length === 0;
  if (keepOnPhone(DRAFTS_KEY, isEmpty ? null : JSON.stringify(all))) lastKept = text;
}

/** Keeps them shortly after the last tap or letter. */
export function keepDraftsSoon() {
  clearTimeout(timer);
  timer = setTimeout(keepDrafts, KEEP_DRAFTS_AFTER_MS);
}

/** Puts the open account's half-written forms back, when its tracker opens. */
export function restoreDrafts() {
  lastKept = '{}';
  if (!state.isAccount) return;
  const drafts = keptObject(DRAFTS_KEY)[state.trackerKey];
  if (!drafts) return;
  lastKept = JSON.stringify(drafts);
  // Its form opens at the form itself: a picker, or a wait for an answer, ended with the page.
  if (drafts.skill) state.skillDraft = { ...drafts.skill, picker: '', debriefBusy: false };
  if (drafts.late) state.lateDraft = drafts.late;
  if (drafts.scenario) {
    state.scenarioDraft = drafts.scenario;
    state.scenarioDebriefId = drafts.scenario.scenarioId;
  }
  if (drafts.custom) Object.assign(state, drafts.custom);
}
