/*
 * The shortcuts on the app's own icon (feature 54, SK-CR, docs/skills-log.md): hold the icon on an Android
 * phone, or right-click it on a computer, for "Log a job" and "Add a debrief". The addresses are in
 * manifest.webmanifest. Each opens the screen its form belongs to, then the form, so Close and Back lead
 * where they do from the app's own buttons.
 * Depends on state.js, screenTrail.js, skillsEvents.js, mentorEvents.js, mentoring/address.js,
 * mentoring/markup.js and constants.js.
 */
import { state } from './state.js';
import { replaceScreen } from './screenTrail.js';
import { openNewJob } from './skillsEvents.js';
import { readMentorLinks } from './mentorEvents.js';
import { sectionHref, OVERVIEW_SECTION } from './mentoring/address.js';
import { debriefFormHref } from './mentoring/markup.js';
import { SKILLS_HASH, LOG_JOB_SHORTCUT, ADD_DEBRIEF_SHORTCUT } from './constants.js';

const DEBRIEFS = sectionHref('debriefs');

/** "Log a job": the form over the Skills home; an unfinished entry is carried on with, as by + Log. */
function openJobForm() {
  replaceScreen(`#${SKILLS_HASH}`);
  openNewJob();
}

/**
 * "Add a debrief": the form over Mentoring's Debriefs. With several people linked it stops at Debriefs,
 * where the person is picked first; with nobody linked, or no account, Mentoring says what to do.
 */
async function openDebriefForm() {
  if (!state.isAccount) {
    replaceScreen(sectionHref(OVERVIEW_SECTION));
    return;
  }
  replaceScreen(DEBRIEFS);
  const me = state.trackerKey;
  let links;
  try {
    links = await readMentorLinks();
  } catch {
    return; // no signal: Mentoring, now showing, says so itself
  }
  const isStillThere = state.trackerKey === me && location.hash === DEBRIEFS;
  if (links.length !== 1 || !isStillThere) return;
  const [{ person, relation }] = links;
  const isMentor = relation === 'mentee';
  const pair = { mentorId: isMentor ? me : person, menteeId: isMentor ? person : me };
  location.hash = debriefFormHref(pair);
}

const SHORTCUTS = {
  [LOG_JOB_SHORTCUT]: openJobForm,
  [ADD_DEBRIEF_SHORTCUT]: openDebriefForm,
};

/** Whether an address (without its #) is one of the icon's shortcuts. */
export const isShortcut = (address) => Object.hasOwn(SHORTCUTS, address);

/** Opens what the shortcut's address names. */
export const openShortcut = (address) => SHORTCUTS[address]();
