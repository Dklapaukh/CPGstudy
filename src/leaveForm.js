/*
 * Leaving the log form (SK-CJ, docs/skills-log.md). One with nothing in it is dropped without
 * asking. Close, or the phone's Back, on one with something in it asks what to do with it; pulled
 * down with a finger, it is kept as a draft without asking. Going on to another screen from it (a
 * guideline it links, a notification) keeps it as it is.
 * Depends on state.js, skillsLogState.js, skillsEvents.js, askFirst.js, screenTrail.js,
 * and constants.js.
 */
import { state } from './state.js';
import { isAskedOnLeaving, draftHasContent, isDraftLocked } from './skillsLogState.js';
import { saveEntry } from './skillsEvents.js';
import { askChoice } from './askFirst.js';
import { goBackTo, placeInTrail, stepForward } from './screenTrail.js';
import { LEAVE_CHOICE, LEAVE_ENTRY_QUESTION, SKILLS_HASH, SKILL_LOG_HASH } from './constants.js';

let formPlace = null; // the form's own step in the history
let isAgreed = false; // the person has said what to do with the entry: the next step goes through
let isReturning = false; // the step forward to the form, after a Back, is under way

/** Notes which step in the history the form is at, each time a screen is drawn. */
export function noteFormPlace() {
  if (location.hash === `#${SKILL_LOG_HASH}`) formPlace = placeInTrail();
}

/** Where Close leads: the form's header says (Skills, or a debrief's Mentoring › Debriefs). */
const closesTo = () =>
  document.querySelector('.log-header__close')?.dataset.to || `#${SKILLS_HASH}`;

/** Leaves the form with `goOn`, keeping what is in it as a draft, or dropping it. */
function leave(goOn, isKept) {
  if (!isKept) state.skillDraft = null;
  isAgreed = isKept;
  goOn();
}

/** Asks what to do with the entry, then does it; `goOn` is the step that leaves the form. */
async function askThenLeave(goOn) {
  const draft = state.skillDraft;
  const isSaved = Boolean(draft.entryId || (draft.debrief && draft.debrief.item));
  const choice = await askChoice(
    LEAVE_ENTRY_QUESTION({
      isSaved,
      isDebrief: Boolean(draft.debrief),
      canSave: draftHasContent(draft),
      isKept: state.isAccount,
      isLocked: isDraftLocked(draft),
    }),
  );
  if (state.skillDraft !== draft) return;
  if (choice === LEAVE_CHOICE.SAVE) saveEntry();
  else if (choice === LEAVE_CHOICE.DRAFT) leave(goOn, true);
  else if (choice === LEAVE_CHOICE.DROP) leave(goOn, false);
}

/** Close, at the top of the form. */
export function closeForm() {
  const draft = state.skillDraft;
  const goOn = () => goBackTo(closesTo());
  if (!draft || draft.isSaving)
    leave(goOn, true); // a save under way finishes by itself
  else if (isAskedOnLeaving(draft)) askThenLeave(goOn);
  else leave(goOn, false);
}

/** The form was pulled down off the screen: anything in it is kept as a draft, unasked. */
export function formPulledDown() {
  const draft = state.skillDraft;
  leave(() => goBackTo(closesTo()), Boolean(draft && (draft.isSaving || isAskedOnLeaving(draft))));
}

/**
 * The phone's Back has just left a form with something in it for `steps` steps earlier: goes
 * forward to the form again, which is still on the screen, and asks.
 */
async function returnAndAsk(steps) {
  const { scrollY } = window;
  isReturning = true;
  if (!(await stepForward(steps))) {
    isReturning = false;
    isAgreed = true; // no way forward: it is kept as a draft instead
    window.dispatchEvent(new Event('hashchange'));
    return;
  }
  window.scrollTo(0, scrollY); // the browser may have put it where the other screen was
  askThenLeave(() => window.history.go(-steps));
}

/** True for the change of address that brings the form back: it is still drawn, so nothing is. */
export function isBackOnForm() {
  const was = isReturning && location.hash === `#${SKILL_LOG_HASH}`;
  if (was) isReturning = false;
  return was;
}

/**
 * Before a screen under the form is drawn: true to leave the form up, because Back was pressed on
 * one with something in it. An empty one is dropped here.
 */
export function holdsForm() {
  const draft = state.skillDraft;
  const isDecided = isAgreed;
  isAgreed = false;
  if (!draft || isDecided || draft.isSaving) return false;
  if (!isAskedOnLeaving(draft)) {
    state.skillDraft = null;
    return false;
  }
  const place = placeInTrail();
  if (formPlace === null || place === null || place >= formPlace) return false; // gone on, not back
  returnAndAsk(formPlace - place);
  return true;
}
