/*
 * Taps and typing on the Skills tab and its entry form (feature 30, docs/skills-log.md). Each
 * action changes the state (skillsLogState.js), then the screen is drawn again from it; typing
 * only records the text, so the box being typed in keeps its focus.
 * Depends on state.js, logic.js, skillsLogState.js, debriefState.js, debriefLog.js, askFirst.js,
 * views/skillsView.js, views/skillsPickerView.js, views/scenarioView.js, scenarioRunState.js,
 * content/skills-log.js and constants.js.
 */
import { state } from './state.js';
import { plural } from './logic.js';
import {
  startDraft,
  editEntry,
  addSkill,
  stepAttempts,
  addMedicine,
  drugById,
  doseLevel,
  addOtherMedicine,
  typeMedicineNote,
  guidelineFlags,
  toggleLearn,
  draftHasContent,
  saveDraft,
  deleteEntry,
  repeatLastEntry,
  setTarget,
  markCheckSent,
  logEntries,
  skillName,
  draftMentoring,
  lastSavedEntry,
} from './skillsLogState.js';
import {
  loadCrewPeopleOnce,
  findByEmail,
  offerSavedJob,
  withdrawJob,
  openOffer,
  answerOffer,
} from './sharedJobsState.js';
import { identifierReason, levelName, isListOpen } from './skillsLog.js';
import {
  openDebrief,
  saveDebrief,
  deleteDebrief,
  startDebriefing,
  stopDebriefing,
  debriefFailure,
  skipDebriefPatient,
  resyncDebriefsSoon,
} from './debriefState.js';
import { debriefAddress } from './debriefLog.js';
import {
  loadMentorsOnce,
  mentorLinks,
  sendSkillCheck,
  readSkillChecks,
  skillCheckFailure,
} from './mentorEvents.js';
import { addToQueue } from './queue.js';
import { getQueue, saveQueue } from './queueState.js';
import { askFirst } from './askFirst.js';
import { renderSkills, renderSkillForm, renderDebriefOpening } from './views/skillsView.js';
import { drugName } from './views/skillsPickerView.js';
import { scenarioById } from './views/scenarioView.js';
import { getScenarioRuns } from './scenarioRunState.js';
import { scenarioHref } from './views/scenarioMarkup.js';
import { skillsList } from '../content/skills-log.js';
import {
  ENTRY_TYPE,
  SKILLS_HASH,
  SKILL_LOG_HASH,
  SKILLS_DELETE_QUESTION,
  CHILD_BAND,
  IDENTIFIER_QUESTION,
  SUPERVISOR_LEVEL,
  WITNESSED_LEVEL,
  ENTRY_TYPE_NAMES,
  DEBRIEF_DELETE_QUESTION,
} from './constants.js';

// Where a debrief's form leads once saved or left: the mentoring page's Debriefs (SK-AK).
const MENTORING_DEBRIEFS = 'mentoring.html#debriefs';

/** Goes to an address, or draws its screen when the address is already showing. */
function goTo(hash, render) {
  if (location.hash === `#${hash}`) render();
  else location.hash = hash;
}

// The pickers that are pages of their own (SK-T; medicines and guidelines since 21 Dec 2026).
const PAGE_PICKERS = ['skill', 'medicine', 'guideline', 'learn', 'person'];

/** A switch's identity across a redraw: its action and data attributes. */
const switchKey = (element) => JSON.stringify({ ...element.dataset });

/** Where every switch and bar on the form is now: { switches: Map, bars: Map } by their keys. */
function controlPositions() {
  const all = (selector) => [...document.querySelectorAll(selector)];
  return {
    switches: new Map(
      all('.skills-log-form [role="switch"]').map((element) => [
        switchKey(element),
        element.getAttribute('aria-checked'),
      ]),
    ),
    bars: new Map(
      all('.skills-log-form [data-bar]').map((bar) => [
        bar.dataset.bar,
        { chosen: bar.style.getPropertyValue('--chosen'), empty: bar.dataset.empty },
      ]),
    ),
  };
}

/**
 * After a redraw, slides every switch and bar whose choice changed from where it was to where it
 * is now: the form is drawn afresh, so without this they would jump (owner, 21 Dec 2026). Each
 * is first drawn as it was, with no transition, then set as it is.
 */
function slideControls(before) {
  const moved = [];
  document.querySelectorAll('.skills-log-form [role="switch"]').forEach((element) => {
    const was = before.switches.get(switchKey(element));
    if (!was || was === element.getAttribute('aria-checked')) return;
    element.classList.add('skills-switch-row--was');
    moved.push(() => element.classList.remove('skills-switch-row--was'));
  });
  document.querySelectorAll('.skills-log-form [data-bar]').forEach((bar) => {
    const was = before.bars.get(bar.dataset.bar);
    const chosen = bar.style.getPropertyValue('--chosen');
    const empty = bar.dataset.empty;
    if (!was || (was.chosen === chosen && was.empty === empty)) return;
    // With nothing chosen before or now, the raised part fades in or out where it is.
    const place = empty === 'true' ? was.chosen : chosen;
    bar.classList.add('skills-bar--was');
    bar.style.setProperty('--chosen', was.empty === 'true' ? chosen : was.chosen);
    bar.dataset.empty = was.empty;
    moved.push(() => {
      bar.classList.remove('skills-bar--was');
      bar.style.setProperty('--chosen', place);
      bar.dataset.empty = empty;
    });
  });
  if (!moved.length) return;
  void document.body.offsetWidth; // the old positions are drawn first, so the changes animate
  moved.forEach((settle) => settle());
}

/**
 * Runs a change to the draft, then draws the form again where it was. Closing a picker page
 * (by picking from it) goes back to where the form was.
 */
const changeDraft = (change) => (element) => {
  const draft = state.skillDraft;
  if (!draft) return;
  const onPage = PAGE_PICKERS.includes(draft.picker);
  let scrollY = window.scrollY;
  const before = controlPositions();
  change(draft, element);
  if (onPage && !draft.picker) scrollY = draft.formScroll;
  renderSkillForm();
  window.scrollTo(0, scrollY);
  slideControls(before);
};

/** Runs a change to the tracker's view, then draws it again. */
const changeTracker = (change) => (element) => {
  change(element);
  renderSkills();
};

/**
 * "+ Log" or "Log practice": a new entry of the button's type (a Job by default), with its skill
 * already chosen. An unfinished entry is kept instead when the plain "+ Log" is tapped.
 */
function openNewEntry(button) {
  const { type, skill } = button.dataset;
  if (type || skill || !state.skillDraft || state.skillDraft.entryId) {
    startDraft({ type: type || ENTRY_TYPE.JOB, skillIds: skill ? [skill] : [] });
  }
  goTo(SKILL_LOG_HASH, renderSkillForm);
}

/**
 * "Log it in Skills" after a scenario run (SK-B): a Scenario entry with the scenario's guidelines
 * linked and the listed skills of those guidelines marked talked through (SK-Q, the scenarios
 * list no skills of their own), but for situational ones (SK-AU); the learner removes any not covered. The run's struggled
 * guidelines are its guidelines to learn (SK-AL).
 */
function logScenario(button) {
  const scenario = scenarioById(button.dataset.id);
  if (!scenario) return;
  const skillIds = skillsList
    .filter((skill) => !skill.situational && scenario.guidelines.includes(skill.guideline))
    .map((skill) => skill.id);
  startDraft({
    type: ENTRY_TYPE.SCENARIO,
    skillIds,
    guidelineIds: scenario.guidelines,
    scenarioId: scenario.id,
  });
  // The guidelines the learner struggled with in this run are their guidelines to learn (SK-AL);
  // Finish already put them in Learn next, so saving does not add them again.
  const [run] = getScenarioRuns(scenario.id).runs;
  const struggled = run ? run.struggled : [];
  Object.assign(state.skillDraft, { learnGuidelines: [...struggled], savedLearn: [...struggled] });
  goTo(SKILL_LOG_HASH, renderSkillForm);
  window.scrollTo(0, 0);
}

/** Switches the entry's type; a Scenario's skills are talked through, with no attempts. */
function switchType(draft, button) {
  const type = button.dataset.type;
  if (type === draft.type) return;
  if (draft.debriefing) stopDebriefing(draft); // only a Job has a second person to share with
  draft.type = type;
  draft.skills.forEach((item) => {
    item.attempts = type === ENTRY_TYPE.SCENARIO ? 0 : Math.max(1, item.attempts);
    item.success = type === ENTRY_TYPE.SCENARIO ? false : item.success || item.attempts > 0;
  });
  if (type === ENTRY_TYPE.SIMULATION) draft.meds = [];
}

/**
 * Opens or closes one of the pickers, each a page of its own (SK-T; medicines and guidelines as
 * well since 21 Dec 2026): it opens at the top and closes back to where the form was.
 */
function togglePicker(button) {
  const draft = state.skillDraft;
  if (!draft) return;
  const name = button.dataset.picker;
  const opening = draft.picker !== name;
  if (opening && PAGE_PICKERS.includes(name)) draft.formScroll = window.scrollY;
  const scrollY = PAGE_PICKERS.includes(name) ? (opening ? 0 : draft.formScroll) : window.scrollY;
  draft.picker = opening ? name : '';
  draft.pickedDrug = '';
  if (name === 'person') {
    Object.assign(draft, { personFound: null, personMessage: '' });
    // The linked people arrive a moment later: drawn again if the search is still open.
    loadCrewPeopleOnce(() => {
      if (state.skillDraft === draft && draft.picker === 'person') renderSkillForm();
    });
  }
  renderSkillForm();
  window.scrollTo(0, scrollY);
}

/** Looks up the whole email typed in the second-person search (owner, 21 Dec 2026). */
async function findEmail() {
  const draft = state.skillDraft;
  if (!draft) return;
  const text = (state.pickerSearch['skills-person'] || '').trim();
  const found = await findByEmail(text);
  if (state.skillDraft !== draft || draft.picker !== 'person') return;
  const value =
    found === null ? 'No account has that email. Send them the sign-up link below.' : found;
  draft.personFound = { text, value };
  renderSkillForm();
}

/**
 * Shares the link to make an account with someone not on the app yet: the phone's share sheet,
 * else copied. The link opens Make an account (?signup, main.js).
 */
async function shareSignupLink() {
  const draft = state.skillDraft;
  const url = `${location.origin}${location.pathname}?signup`;
  let message = '';
  try {
    if (navigator.share) {
      await navigator.share({
        title: 'CPG Study',
        text: 'Make an account so we can log jobs together:',
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
      message = 'Link copied. Paste it in a message to them.';
    }
  } catch {
    message = `Send them this link: ${url}`; // share closed or copying not allowed
  }
  if (draft && message) {
    draft.personMessage = message;
    renderSkillForm();
  }
}

/**
 * After saving: answers the offer it came from, and offers the Job to its second person (or takes
 * an offer back); a line under "Saved." says when it could not reach them.
 */
function afterSaving() {
  const saved = lastSavedEntry();
  if (!saved) return;
  if (saved.sharedJobId) answerOffer(saved.sharedJobId, 'added');
  offerSavedJob(saved).then((problem) => {
    if (!problem) return;
    state.skillsMessage = `Saved. ${problem}`;
    if (location.hash === `#${SKILLS_HASH}`) renderSkills();
  });
}

/**
 * "Share with Kim" in the Debrief section (SK-AS, SK-AT). Turning it on first reads whether they are a
 * linked mentor or mentee, so the switch moves once that is known.
 */
async function toggleDebriefing(button) {
  const draft = state.skillDraft;
  if (!draft || !draft.partner || draft.debriefBusy) return;
  if (draft.debriefing) {
    changeDraft(stopDebriefing)(button);
    return;
  }
  draft.debriefBusy = true;
  const problem = await startDebriefing(draft);
  draft.debriefBusy = false;
  if (state.skillDraft !== draft || draft.picker || location.hash !== `#${SKILL_LOG_HASH}`) return;
  // Already on in the draft: the form is drawn again, and the switch slides from off.
  changeDraft(() => {
    draft.debriefMessage = problem;
  })(button);
}

/** On the skills page: a card adds its skill, or takes it out when already chosen. */
function toggleSkill(draft, button) {
  const index = draft.skills.findIndex((item) => item.id === button.dataset.skill);
  if (index >= 0) draft.skills.splice(index, 1);
  else addSkill({ id: button.dataset.skill });
}

/** Sets a patient field from a chip; tapping the chosen one again clears it. */
function setPatientField(draft, button) {
  const { field, value } = button.dataset;
  draft.patient[field] = draft.patient[field] === value ? '' : value;
  if (field === 'ageBand' && draft.patient.ageBand !== CHILD_BAND) draft.patient.childBand = '';
}

/** The text typed in a draft, to check for anything that may identify someone (SK-AD). */
const typedTexts = (draft) => [
  draft.patient.complaint,
  draft.notes,
  draft.lesson,
  ...draft.skills.map((item) => `${item.complication || ''} ${item.id ? '' : item.name}`),
  ...draft.meds.map((medicine) => (medicine.card ? '' : medicine.medicine)),
  ...Object.values(draft.flags).map((flags) => flags.why || ''),
  ...(draft.type === ENTRY_TYPE.JOB ? draft.debriefNotes.map((note) => note.text) : []),
];

/**
 * Saves the entry and goes back to the tracker with a line saying so; text that looks like it
 * may identify someone is asked about first (SK-AD).
 */
async function saveEntry() {
  const draft = state.skillDraft;
  if (!draft) return;
  if (!draftHasContent(draft)) {
    draft.message =
      draft.type === ENTRY_TYPE.JOB
        ? 'Add a skill, a medicine, a guideline or a debrief first.'
        : 'Add a skill, a medicine or a guideline first.';
    renderSkillForm();
    return;
  }
  const reason = typedTexts(draft).map(identifierReason).find(Boolean);
  if (reason && !(await askFirst(IDENTIFIER_QUESTION(reason)))) return;
  if (draft.debrief) {
    await saveOpenDebrief(draft);
    return;
  }
  const fromScenario = !draft.entryId && draft.scenarioId;
  const missed = saveDraft();
  afterSaving();
  state.skillsMessage = missed
    ? `Saved. Learn next is full, so ${plural(missed, 'guideline')} wasn’t added.`
    : 'Saved.';
  if (fromScenario) {
    // Logged from a scenario's What next: back there, marked logged (SK-AF).
    state.scenarioLoggedId = fromScenario;
    state.skillsMessage = '';
    location.hash = scenarioHref(scenarioById(fromScenario)).slice(1);
    return;
  }
  goTo(SKILLS_HASH, renderSkills);
  window.scrollTo(0, 0);
}

/**
 * Saves the open debrief (SK-AK) for both people, then goes back where it was opened from: the
 * mentoring page, or the Skills home. Says why on the form when it could not be saved.
 */
async function saveOpenDebrief(draft) {
  const from = draft.debrief.from;
  draft.message = '';
  let missed;
  try {
    missed = await saveDebrief();
  } catch (error) {
    draft.message = debriefFailure(error);
    renderSkillForm();
    return;
  }
  resyncDebriefsSoon();
  if (from === 'skills') {
    state.skillsMessage = missed
      ? `Saved. Learn next is full, so ${plural(missed, 'guideline')} wasn’t added.`
      : 'Saved.';
    goTo(SKILLS_HASH, renderSkills);
    return;
  }
  location.assign(MENTORING_DEBRIEFS);
}

/** Deletes the open debrief for both people once asked (SK-AK), then goes back. */
async function removeDebrief(draft) {
  if (!(await askFirst(DEBRIEF_DELETE_QUESTION(draft.debrief.otherName)))) return;
  const from = draft.debrief.from;
  try {
    await deleteDebrief();
  } catch (error) {
    draft.message = debriefFailure(error);
    renderSkillForm();
    return;
  }
  if (from === 'skills') {
    state.skillsMessage = 'Debrief deleted.';
    goTo(SKILLS_HASH, renderSkills);
  } else location.assign(MENTORING_DEBRIEFS);
}

/**
 * Opens a debrief's form from its address (#skills-debrief/…, SK-AK): reads it, then shows the
 * form; when it can't be opened, the Skills home says why.
 */
export async function openDebriefScreen(address) {
  const from = state.debriefFrom;
  state.debriefFrom = '';
  renderDebriefOpening();
  const problem = await openDebrief(address);
  if (problem) {
    state.skillsMessage = problem;
    location.replace(`#${SKILLS_HASH}`);
    return;
  }
  state.skillDraft.debrief.from = from || 'mentoring';
  location.replace(`#${SKILL_LOG_HASH}`);
}

/** Opens a debrief entry's debrief (from the Skills home or its ask for patient details). */
function openEntryDebrief(entry) {
  const { id, mentor, mentee } = entry.debrief;
  state.debriefFrom = 'skills';
  location.hash = debriefAddress(id, mentor, mentee);
}

/**
 * Who was on care in a debrief (SK-AK): skills done by whoever was on care before follow to
 * whoever is now, keeping any changed by hand.
 */
function setDebriefCrew(draft, crew) {
  const before = draft.crew === 'offsider' ? 'other' : 'me';
  const after = crew === 'offsider' ? 'other' : 'me';
  draft.crew = crew;
  draft.skills.forEach((item) => {
    if (item.by === before && before !== after)
      Object.assign(item, { by: after, level: '', howOpen: undefined });
  });
}

/** Deletes the open entry once the learner says so. */
async function removeEntry() {
  const draft = state.skillDraft;
  if (draft && draft.debrief && draft.debrief.item) {
    await removeDebrief(draft);
    return;
  }
  if (!draft || !draft.entryId) return;
  if (!(await askFirst(SKILLS_DELETE_QUESTION))) return;
  if (draft.savedPartner && !draft.savedPartner.from) withdrawJob(draft.entryId);
  deleteEntry(draft.entryId);
  state.skillsMessage = 'Entry deleted.';
  goTo(SKILLS_HASH, renderSkills);
}

/** Takes the text typed in a picker's search as a new skill or medicine, then closes it. */
const takeTyped = (pickerName, add) => (draft) => {
  add((state.pickerSearch[pickerName] || '').trim());
  state.pickerSearch[pickerName] = '';
  draft.picker = '';
};

/**
 * Runs a change to a Job's crew or Mentoring switch, then brings the skills in line (SK-X): once
 * mentoring, skills you did with no step become done by the other person and "I supervised it";
 * once not, those go back to you.
 */
function changeMentoring(draft, change) {
  const before = draftMentoring(draft);
  change();
  const after = draftMentoring(draft);
  if (before === after) return;
  draft.skills.forEach((item) => {
    if (after && item.by !== 'other' && !item.level) {
      Object.assign(item, { by: 'other', level: SUPERVISOR_LEVEL });
    }
    if (!after && item.by === 'other' && item.level === SUPERVISOR_LEVEL) {
      Object.assign(item, { by: 'me', level: '', howOpen: undefined });
    }
  });
}

/** A Job's crew position (SK-E), which shows Supervised (on care) or Mentoring (offsider). */
function setCrew(draft, button) {
  const crew = button.dataset.crew;
  if (crew === draft.crew) return;
  if (draft.debrief) {
    setDebriefCrew(draft, crew);
    return;
  }
  changeMentoring(draft, () => {
    draft.crew = crew;
  });
}

/**
 * Who did a skill (owner, 21 Dec 2026): one the other person did counts for you as "I supervised
 * it" when mentoring, else witnessed; one you did starts with no step. A debrief's (SK-AK) has its
 * other side's level set by itself.
 */
function setDoneBy(draft, button) {
  const item = draft.skills[Number(button.dataset.index)];
  const by = button.dataset.by;
  if (item.by === by) return;
  let level = '';
  if (!draft.debrief && by === 'other') {
    level = draftMentoring(draft) ? SUPERVISOR_LEVEL : WITNESSED_LEVEL;
  }
  Object.assign(item, { by, level, howOpen: undefined });
}

/* ---------- Ask your mentor to confirm (SK-AE) ---------- */

/** What a skill check shares: the date, type and each skill; never the patient. */
function checkBody(entry) {
  const date = new Date(entry.at);
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
  return {
    entryId: entry.entryId,
    date: day,
    type: ENTRY_TYPE_NAMES[entry.type].tab,
    skills: entry.skills.map((item) => ({
      name: skillName(item),
      level: levelName(item.level),
      attempts: item.attempts,
      success: Boolean(item.success),
    })),
  };
}

/** Sends the open entry to `mentor`, then says so on the form. */
async function sendCheck(mentor) {
  const draft = state.skillDraft;
  const entry = logEntries().find((candidate) => candidate.entryId === draft.entryId);
  if (!entry) return;
  draft.message = '';
  try {
    await sendSkillCheck(mentor, checkBody(entry));
  } catch (error) {
    draft.message = skillCheckFailure(error);
    renderSkillForm();
    return;
  }
  const time = Date.now();
  markCheckSent(entry.entryId, time);
  Object.assign(draft, { checkSent: time, choosingMentor: false });
  renderSkillForm();
}

/** "Ask your mentor to confirm": sends it to the one mentor, or lets the learner pick one. */
function askMentor() {
  const draft = state.skillDraft;
  if (!draft || !draft.entryId) return;
  const mentors = mentorLinks();
  if (mentors === null) {
    draft.message = 'Finding your mentor…';
    loadMentorsOnce(() => {
      if (state.skillDraft === draft && mentorLinks() !== null) askMentor();
    });
    renderSkillForm();
    return;
  }
  if (!mentors.length) {
    draft.message = 'Add a mentor first: Settings › Mentors.';
    renderSkillForm();
    return;
  }
  if (mentors.length === 1) {
    sendCheck(mentors[0].person);
    return;
  }
  Object.assign(draft, { choosingMentor: true, message: '' });
  renderSkillForm();
}

let checksLoading = false;

/** Reads which entries the learner's mentors confirmed, once per account, then redraws. */
export function loadSkillChecksOnce() {
  if (!state.isAccount || state.skillChecks !== null || checksLoading) return;
  checksLoading = true;
  readSkillChecks().then((checks) => {
    checksLoading = false;
    state.skillChecks = checks;
    if (location.hash === `#${SKILLS_HASH}`) renderSkills();
  });
}

/** Adds a guideline never met to Learn next (SK-AC), with a line saying whether it fitted. */
function learnGap(button) {
  const queue = getQueue();
  const newQueue = addToQueue(queue, [button.dataset.guideline]);
  if (newQueue.length !== queue.length) saveQueue(newQueue);
  const added = newQueue.some((item) => item.id === button.dataset.guideline);
  state.skillsMessage = added
    ? 'Added to Learn next.'
    : 'Learn next is full (or it’s already there).';
  window.scrollTo(0, 0);
}

export const skillsClickActions = {
  'skills-repeat': () => {
    if (repeatLastEntry()) goTo(SKILL_LOG_HASH, renderSkillForm);
  },
  'skills-level': changeDraft((draft, button) => {
    const item = draft.skills[Number(button.dataset.index)];
    item.level = item.level === button.dataset.level ? '' : button.dataset.level;
    item.howOpen = false; // picking a step folds the list again (SK-AO)
  }),
  // A skill's How starts open until a step is picked (SK-AS); its row folds or opens it.
  'skills-how': changeDraft((draft, button) => {
    const item = draft.skills[Number(button.dataset.index)];
    item.howOpen = !isListOpen(item.howOpen, item.level);
  }),
  // Outcome works the same way (SK-AS).
  'skills-outcome-open': changeDraft((draft) => {
    draft.outcomeOpen = !isListOpen(draft.outcomeOpen, draft.patient.outcome);
  }),
  'skills-outcome': changeDraft((draft, button) => {
    const { value } = button.dataset;
    draft.patient.outcome = draft.patient.outcome === value ? '' : value;
    draft.outcomeOpen = false;
  }),
  'skills-debrief-open': changeDraft((draft) => {
    draft.debriefOpen = !draft.debriefOpen;
  }),
  'skills-debriefing': toggleDebriefing,
  'skills-check': askMentor,
  'skills-check-send': (button) => sendCheck(button.dataset.mentor),
  'skills-fold': (button) => {
    const scrollY = window.scrollY;
    const fold = button.dataset.fold;
    state.skillsOpen = { ...state.skillsOpen, [fold]: !state.skillsOpen[fold] };
    renderSkills();
    window.scrollTo(0, scrollY);
  },
  'skills-stats': (button) => {
    const scrollY = window.scrollY;
    state.statsRange = button.dataset.value;
    renderSkills();
    window.scrollTo(0, scrollY);
  },
  'skills-gaps-more': () => {
    const scrollY = window.scrollY;
    state.gapsShown += 1;
    renderSkills();
    window.scrollTo(0, scrollY);
  },
  'skills-gap-learn': changeTracker(learnGap),
  'skills-log-new': openNewEntry,
  'skills-from-scenario': logScenario,
  'skills-edit': (button) => {
    const entry = logEntries().find((candidate) => candidate.entryId === button.dataset.entry);
    if (entry && entry.debrief) openEntryDebrief(entry);
    else if (editEntry(button.dataset.entry)) goTo(SKILL_LOG_HASH, renderSkillForm);
  },
  'skills-done-by': changeDraft(setDoneBy),
  // The Skills home's ask for patient details from a debrief (SK-AK).
  'skills-debrief-skip': changeTracker((button) => {
    skipDebriefPatient(button.dataset.entry);
  }),
  'skills-filter': changeTracker((button) => {
    state.skillsFilter = button.dataset.type;
  }),
  'skills-entries-all': changeTracker(() => {
    state.skillsShowAll = true;
  }),
  // The Skills home's layouts (SK-AI): the preview's switch, a tab, a section as a page.
  'skills-page': (button) => {
    state.skillsPage = button.dataset.page;
    if (state.skillsPage === 'entries') state.skillsShowAll = true;
    renderSkills();
    window.scrollTo(0, 0);
  },
  'skills-type': changeDraft(switchType),
  'skills-crew': changeDraft(setCrew),
  'skills-setting': changeDraft((draft, button) => {
    draft.setting = draft.setting === button.dataset.setting ? '' : button.dataset.setting;
  }),
  'skills-assessor': changeDraft((draft) => {
    draft.assessor = !draft.assessor;
  }),
  // On care, "Supervised" (AC-J): shows the doing steps of the skills you did.
  'skills-supervised': changeDraft((draft) => {
    draft.supervised = !draft.supervised;
  }),
  // As the offsider, "Mentoring" (owner, 21 Dec 2026).
  'skills-mentoring': changeDraft((draft) =>
    changeMentoring(draft, () => {
      draft.mentoring = !draft.mentoring;
    }),
  ),
  'skills-picker': togglePicker,
  // The second person on a Job (owner, 21 Dec 2026).
  'skills-pick-person': changeDraft((draft, button) => {
    if (draft.debriefing) stopDebriefing(draft); // shared with one person: turned on again
    draft.partner = { id: button.dataset.person, name: button.dataset.name };
    draft.picker = '';
    state.pickerSearch['skills-person'] = '';
  }),
  'skills-remove-person': changeDraft((draft) => {
    if (draft.debriefing) stopDebriefing(draft);
    draft.partner = null;
  }),
  'skills-find-email': findEmail,
  'skills-invite': shareSignupLink,
  // A job someone logged with this person: check and add it, or not theirs.
  'skills-offer-open': (button) => {
    if (openOffer(button.dataset.offer)) {
      goTo(SKILL_LOG_HASH, renderSkillForm);
      window.scrollTo(0, 0);
    }
  },
  'skills-offer-decline': changeTracker((button) => {
    answerOffer(button.dataset.offer, 'declined');
  }),
  'skills-toggle-skill': changeDraft(toggleSkill),
  'skills-guidelines-open': changeDraft((draft) => {
    draft.guidelinesOpen = !draft.guidelinesOpen;
  }),
  'skills-pick-drug': changeDraft((draft, button) => {
    draft.pickedDrug = button.dataset.medicine;
    state.pickerSearch['skills-medicine'] = '';
  }),
  'skills-add-other-indication': changeDraft((draft, button) => {
    addOtherMedicine(drugName(doseLevel(), button.dataset.medicine));
    Object.assign(draft, { picker: '', pickedDrug: '' });
  }),
  'skills-add-skill': changeDraft((draft, button) => {
    addSkill({ id: button.dataset.skill });
    draft.picker = '';
  }),
  // On the skills page: the typed skill is added and the page stays open for more.
  'skills-add-free-skill': changeDraft(() => {
    addSkill({ name: (state.pickerSearch['skills-skill'] || '').trim() });
    state.pickerSearch['skills-skill'] = '';
  }),
  'skills-remove-skill': changeDraft((draft, button) => {
    draft.skills.splice(Number(button.dataset.index), 1);
  }),
  'skills-attempts': changeDraft((draft, button) => {
    stepAttempts(Number(button.dataset.index), Number(button.dataset.step));
  }),
  'skills-success': changeDraft((draft, button) => {
    const item = draft.skills[Number(button.dataset.index)];
    item.success = !item.success;
  }),
  'skills-add-medicine': changeDraft((draft, button) => {
    const drug = drugById(doseLevel(), button.dataset.medicine);
    const choice = drug && drug.indications[Number(button.dataset.indication)];
    if (choice) addMedicine(drug.medicineId, choice.indication);
    Object.assign(draft, { picker: '', pickedDrug: '' });
    state.pickerSearch['skills-medicine'] = '';
  }),
  'skills-add-other-medicine': changeDraft(takeTyped('skills-medicine', addOtherMedicine)),
  'skills-remove-medicine': changeDraft((draft, button) => {
    draft.meds.splice(Number(button.dataset.index), 1);
  }),
  'skills-add-guideline': changeDraft((draft, button) => {
    if (!draft.extraGuidelines.includes(button.dataset.guideline)) {
      draft.extraGuidelines.push(button.dataset.guideline);
    }
    draft.picker = '';
  }),
  'skills-remove-guideline': changeDraft((draft, button) => {
    draft.extraGuidelines = draft.extraGuidelines.filter((id) => id !== button.dataset.guideline);
  }),
  // Guidelines to learn (SK-AL): "Add to learn" on a used one, × on the list, and its search.
  'skills-learn-toggle': changeDraft((draft, button) =>
    toggleLearn(draft, button.dataset.guideline),
  ),
  'skills-learn-open': changeDraft((draft) => {
    draft.learnOpen = !draft.learnOpen;
  }),
  'skills-add-learn': changeDraft((draft, button) => {
    if (!draft.learnGuidelines.includes(button.dataset.guideline)) {
      toggleLearn(draft, button.dataset.guideline);
    }
    draft.picker = '';
  }),
  'skills-patient': changeDraft(setPatientField),
  'skills-save': saveEntry,
  'skills-delete': removeEntry,
};

/** Records typing in the form's text boxes, without drawing it again. */
export function skillsInput(target) {
  const draft = state.skillDraft;
  const field = target.dataset.skillsText;
  if (!draft || !field) return false;
  const index = Number(target.dataset.index);
  if (field === 'complaint') draft.patient.complaint = target.value;
  if (field === 'notes') draft.notes = target.value;
  if (field === 'lesson') draft.lesson = target.value;
  if (field === 'debrief-note') {
    draft.debriefNotes[index].text = target.value;
    // A debrief may be all there is to save, and typing doesn't draw the form again.
    const save = document.querySelector('.skills-save');
    if (draftHasContent(draft)) save.removeAttribute('aria-disabled');
    else save.setAttribute('aria-disabled', 'true');
  }
  if (field === 'complication') draft.skills[index].complication = target.value;
  if (field === 'medicine-note') typeMedicineNote(index, target.value);
  if (field === 'why') {
    const id = target.dataset.guideline;
    draft.flags[id] = { ...guidelineFlags(draft, id), why: target.value };
  }
  return true;
}

/**
 * A finished change: a practice target on the Skills home (SK-Z), or the form's date.
 */
export function skillsChange(target) {
  if (target.dataset.skillsTarget) {
    const scrollY = window.scrollY;
    setTarget(target.dataset.skillsTarget, Number(target.value));
    renderSkills();
    window.scrollTo(0, scrollY);
    return true;
  }
  const draft = state.skillDraft;
  if (!draft) return false;
  const changes = {
    'skills-date': () => {
      const time = new Date(target.value).getTime();
      if (!Number.isNaN(time)) draft.at = time;
    },
  };
  const change = changes[target.id];
  if (!change) return false;
  change();
  changeDraft(() => {})();
  return true;
}
