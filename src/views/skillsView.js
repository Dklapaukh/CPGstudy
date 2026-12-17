/*
 * The Skills tab (feature 30, docs/skills-log.md): the tracker home, needs attention first
 * (design C, SK-Q3), and the entry form, everything on one screen (design A). Drawn from the
 * state: the log entries and state.skillDraft. Depends on state.js, logic.js, skillsLog.js,
 * skillsLogState.js, tabBar.js, guidelinePickerView.js, guidelines.js, content/skills-log.js
 * and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import { guidelines, guidelineById } from '../guidelines.js';
import { skillsLogSettings } from '../../content/skills-log.js';
import { skillActivity, needsAttention, timeAgo, recentIds } from '../skillsLog.js';
import { logSettings } from '../skillsLogState.js';
import { learningCardHtml, checkFooterHtml } from './skillsExtrasView.js';
import { debriefPartnerName, debriefsNeedingPatient } from '../debriefState.js';
import { DOING_LEVELS } from '../debriefLog.js';
import { skillsHomeHtml, skillsSubpageHtml } from './skillsHomeView.js';
import {
  logEntries,
  listedSkill,
  skillName,
  drugById,
  doseOptions,
  needsChildAge,
  linkedGuidelineIds,
  guidelineFlags,
  learnGuidelineIds,
  draftHasContent,
} from '../skillsLogState.js';
import { topBarHtml, tabBarHtml } from './tabBar.js';
import { guidelinePickerHtml } from './guidelinePickerView.js';
import { skillsPageHtml, medicinePickerHtml } from './skillsPickerView.js';
import {
  TAB,
  ENTRY_TYPE,
  ENTRY_TYPE_NAMES,
  SKILL_ROLES,
  CREW_POSITIONS,
  AGE_BANDS,
  CHILD_AGE_BANDS,
  CHILD_BAND,
  SEXES,
  STATUS_CODES,
  OUTCOMES,
  MEDICINE_EFFECTS,
  SIMULATION_SETTINGS,
  RECENT_PICKS,
  ENTRIES_SHOWN,
  SKILL_LOG_HASH,
  SKILLS_HASH,
  SKILL_LEVELS,
  SUPERVISOR_LEVEL,
  LEVEL_ROLES,
  MAX_SKILL_LOG_NOTES,
} from '../constants.js';

const app = document.getElementById('app');
const TYPES = [ENTRY_TYPE.JOB, ENTRY_TYPE.SIMULATION, ENTRY_TYPE.SCENARIO];
const DAY_MONTH = { day: 'numeric', month: 'short' };

// One icon per entry type, so a count is never told apart by colour alone (SK-J, rule 16).
const ICON_START = `<svg class="skills-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`;
const TYPE_ICONS = {
  job: `${ICON_START}<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg>`,
  sim: `${ICON_START}<circle cx="12" cy="5" r="2.6"/><path d="M12 8v7M7 11h10M9 21l3-6 3 6"/></svg>`,
  scenario: `${ICON_START}<path d="M4 5h16v11H10l-6 4z"/></svg>`,
  // Supervised by the learner (SK-X): an eye, counted apart from practice but nudged like it.
  supervised: `${ICON_START}<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`,
};
const COUNT_WORDS = {
  ...Object.fromEntries(
    Object.entries(ENTRY_TYPE_NAMES).map(([type, names]) => [type, names.count]),
  ),
  supervised: 'supervised',
};

/** Text with its icon for one type's count: "✓ 3" read as "3 done". */
export const countHtml = (type, count) =>
  `<span class="skills-count skills-count--${type}">${TYPE_ICONS[type]}${count}<span
    class="visually-hidden"> ${COUNT_WORDS[type]}</span></span>`;

/** A toggle button: `label`, pressed or not, with its action and data attributes. */
export const toggleHtml = (label, pressed, action, data = '') =>
  `<button class="skills-chip" type="button" data-action="${action}" ${data}
    aria-pressed="${pressed ? 'true' : 'false'}">${escapeHtml(label)}</button>`;

/** A guideline as a link: its number and title. */
function guidelineLinkHtml(id) {
  const guideline = guidelineById(id);
  if (!guideline) return '';
  return `<a class="skills-guideline-link" href="#${escapeHtml(id)}">${escapeHtml(
    guideline.n,
  )} ${escapeHtml(guideline.t)}</a>`;
}

/* ---------- The tracker (design C) ---------- */

/** The name of a skill in the tracker by its key. */
export const nameOfKey = (key, activity) =>
  key.startsWith('free:') ? activity[key].name : (listedSkill(key) || { name: key }).name;

/** One nudge row: the skill, how long, and "Log practice" (SK-J, SK-N). */
export function nudgeRowHtml(nudge, activity) {
  const months = plural(nudge.months, 'month');
  let line = `Nothing logged for ${months}`;
  if (nudge.kind === 'real') {
    line = nudge.never ? 'Logged, but not yet on a patient' : `Not on a patient for ${months}`;
  }
  if (nudge.kind === 'target') {
    const every = `Your target: every ${plural(nudge.target, 'month')}`;
    line = nudge.never ? `${every} · not practised yet` : `${every} · last ${months} ago`;
  }
  const skillData = nudge.key.startsWith('free:') ? '' : `data-skill="${escapeHtml(nudge.key)}"`;
  return `<li class="skills-nudge"><span><b>${escapeHtml(nameOfKey(nudge.key, activity))}</b>
    <small>${line}</small></span><button class="skills-small-button" type="button"
    data-action="skills-log-new" data-type="${ENTRY_TYPE.SIMULATION}" ${skillData}>Log practice</button></li>`;
}

/** "Worth a refresh": the nudges, longest first, or nothing when there are none. */
export function nudgesHtml(activity) {
  const nudges = needsAttention(activity, Date.now(), skillsLogSettings, logSettings().targets);
  if (!nudges.length) return '';
  return `<section aria-labelledby="skills-refresh-title"><h2 class="skills-label"
    id="skills-refresh-title">Worth a refresh</h2><ul class="skills-nudges">${nudges
      .map((nudge) => nudgeRowHtml(nudge, activity))
      .join('')}</ul></section>`;
}

/** The filter chips: every type, or one at a time (SK-J). */
export function filterHtml() {
  const chip = (type, label) =>
    toggleHtml(label, state.skillsFilter === type, 'skills-filter', `data-type="${type}"`);
  return `<div class="skills-chips" role="group" aria-label="Show">${chip('', 'All')}${TYPES.map(
    (type) => chip(type, ENTRY_TYPE_NAMES[type].filter),
  ).join('')}</div>`;
}

/** One skill's row: name (a link to its guideline), the split by type and the last real use. */
function skillRowHtml(key, record) {
  const skill = listedSkill(key);
  const name = escapeHtml(nameOfKey(key, { [key]: record }));
  const title = skill && skill.guideline ? `<a href="#${skill.guideline}">${name}</a>` : name;
  const shown = state.skillsFilter ? [state.skillsFilter] : TYPES;
  // Skills supervised by the learner show with practice (SK-X), when there are any.
  const withSupervised =
    record.counts.supervised &&
    (!state.skillsFilter || state.skillsFilter === ENTRY_TYPE.SIMULATION)
      ? [...shown, 'supervised']
      : shown;
  return `<li class="skills-row"><span class="skills-row__name"><b>${title}</b>
    <span class="skills-row__counts">${withSupervised.map((type) => countHtml(type, record.counts[type])).join('')}</span></span>
    <small class="skills-row__last">On a patient<b>${timeAgo(record.lastReal, Date.now())}</b></small></li>`;
}

/** "All skills": every logged skill, most logged first, for the chosen type. */
export function allSkillsHtml(activity) {
  const total = (record) => {
    const supervised = record.counts.supervised;
    if (state.skillsFilter === ENTRY_TYPE.SIMULATION) return record.counts.sim + supervised;
    if (state.skillsFilter) return record.counts[state.skillsFilter];
    return TYPES.reduce((sum, type) => sum + record.counts[type], supervised);
  };
  const rows = Object.entries(activity)
    .filter(([, record]) => total(record) > 0)
    .sort((a, b) => total(b[1]) - total(a[1]));
  const list = rows.length
    ? rows.map(([key, record]) => skillRowHtml(key, record)).join('')
    : '<li class="empty-message">Nothing of this type logged yet.</li>';
  return `<section aria-labelledby="skills-all-title"><h2 class="skills-label"
    id="skills-all-title">All skills</h2>${filterHtml()}<ul class="skills-list">${list}</ul></section>`;
}

/** One saved entry in the list: date, type and what was logged; tapping opens it. */
export function entryRowHtml(entry) {
  const date = new Date(entry.at).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' });
  const names = entry.skills.map(skillName).concat(entry.meds.map((medicine) => medicine.medicine));
  const confirmed =
    (state.skillChecks && state.skillChecks[entry.entryId]) ||
    Boolean(entry.debrief && entry.debrief.confirmed);
  let check = '';
  if (confirmed) check = '<small class="skills-check">Confirmed by your mentor ✓</small>';
  else if (entry.checkSent) check = '<small class="skills-check">Sent to your mentor</small>';
  const partner = debriefPartnerName(entry);
  const debrief = entry.debrief
    ? `<small class="skills-check">Debrief${partner ? ` with ${escapeHtml(partner)}` : ''}</small>`
    : '';
  return `<li><button class="skills-entry" type="button" data-action="skills-edit"
    data-entry="${escapeHtml(entry.entryId)}"><span class="skills-count--${entry.type}">${
      TYPE_ICONS[entry.type]
    }</span><span><b>${date} · ${ENTRY_TYPE_NAMES[entry.type].tab}</b><small>${escapeHtml(
      names.join(', ') || 'Guidelines only',
    )}</small>${debrief}${check}</span><span aria-hidden="true">›</span></button></li>`;
}

/** "Your entries": the newest first, ENTRIES_SHOWN of them until "Show all". */
export function entriesHtml(entries) {
  const ofType = entries.filter(
    (entry) => !state.skillsFilter || entry.type === state.skillsFilter,
  );
  if (!ofType.length) return '';
  const shown = state.skillsShowAll ? ofType : ofType.slice(0, ENTRIES_SHOWN);
  const more =
    shown.length < ofType.length
      ? `<button class="skills-small-button" type="button" data-action="skills-entries-all">Show all ${ofType.length}</button>`
      : '';
  return `<section aria-labelledby="skills-entries-title"><h2 class="skills-label"
    id="skills-entries-title">Your entries</h2><ul class="skills-list">${shown
      .map(entryRowHtml)
      .join('')}</ul>${more}</section>`;
}

/** The first visit: what the tab is for, and the button to start. */
export const emptyHtml =
  () => `<div class="skills-card skills-empty"><p>Log the skills you do on jobs,
    practise on a manikin or talk through in a verbal scenario. The tracker counts each kind apart and
    tells you when a skill could do with a refresh.</p></div>`;

/** The line at the top after a save, and an unfinished entry to go back to. */
export function noticesHtml() {
  // After a Simulation or Scenario entry: it can go in the learning log, if wanted (SK-AB).
  const offer = state.skillsLearningOffer
    ? ` <button class="skills-small-button" type="button" data-action="learning-from-skills"
        data-entry="${escapeHtml(state.skillsLearningOffer.entryId)}">Add to learning log</button>`
    : '';
  const message = state.skillsMessage
    ? `<p class="skills-message" role="status">${escapeHtml(state.skillsMessage)}${offer}</p>`
    : '';
  const draft =
    state.skillDraft && !state.skillDraft.debrief
      ? `<a class="skills-continue" href="#${SKILL_LOG_HASH}">Finish the entry you started ›</a>`
      : '';
  return message + draft + debriefAsksHtml();
}

/**
 * The ask for patient details (SK-AK): a debrief the other person wrote is in this person's log,
 * but its patient details stay on each phone, so they add their own (or say not needed).
 */
function debriefAsksHtml() {
  return debriefsNeedingPatient()
    .map((entry) => {
      const date = new Date(entry.at).toLocaleDateString('en-NZ', DAY_MONTH);
      const name = escapeHtml(debriefPartnerName(entry) || 'Your mentoring partner');
      const data = `data-entry="${escapeHtml(entry.entryId)}"`;
      return `<div class="skills-card skills-debrief-ask" role="status"><p><b>${name} logged a debrief
        with you (${date}).</b> It’s in your skills log. The patient details stay on each phone: add
        yours?</p><div class="skills-chips"><button class="skills-small-button" type="button"
        data-action="skills-edit" ${data}>Add patient details ›</button><button
        class="skills-small-button" type="button" data-action="skills-debrief-skip" ${data}>Not needed</button></div></div>`;
    })
    .join('');
}

/** Shown while a debrief opened from the mentoring page is read (SK-AK). */
export function renderDebriefOpening() {
  app.innerHTML = `<main class="page-padding skills-screen"><p class="skills-note" role="status">Opening
    the debrief…</p></main>`;
}

/** Draws the Skills tab home (SK-AI, skillsHomeView.js). */
export function renderSkills() {
  const entries = logEntries();
  const activity = skillActivity(entries);
  // "Repeat last entry" (SK-AD) once there is one to repeat.
  const repeat = entries.length
    ? `<button class="skills-small-button" type="button" data-action="skills-repeat">Repeat last</button>`
    : '';
  const page = state.skillsPage ? skillsSubpageHtml(entries, activity, noticesHtml()) : '';
  app.innerHTML = page
    ? `${page}${tabBarHtml(TAB.SKILLS)}`
    : `<header class="home-header">${topBarHtml()}</header>
    <main class="page-padding skills-screen skills-home">
    <div class="skills-heading"><h1>Skills</h1>${repeat}<button class="skills-log-button" type="button"
      data-action="skills-log-new">+ Log</button></div>
    ${noticesHtml()}${entries.length ? skillsHomeHtml(entries, activity) : `${emptyHtml()}${learningCardHtml()}`}</main>${tabBarHtml(TAB.SKILLS)}`;
  state.skillsMessage = '';
  state.skillsLearningOffer = null;
}

/* ---------- The entry form (design A) ---------- */

/** Job, Simulation or Scenario, as a three-way switch. */
function typeSwitchHtml(draft) {
  const button = (type) => `<button class="skills-type" type="button" data-action="skills-type"
    data-type="${type}" aria-pressed="${draft.type === type}">${ENTRY_TYPE_NAMES[type].tab}</button>`;
  return `<div class="skills-types" role="group" aria-label="Entry type">${TYPES.map(button).join('')}</div>`;
}

/** The date and time (filled in, editable, SK-C) as a local datetime value. */
function localDateTime(time) {
  const date = new Date(time);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(time - offset).toISOString().slice(0, 16);
}

/** When, the role (remembered, SK-D) and, for a Job, the crew position (SK-E). */
function basicsHtml(draft) {
  const roles = SKILL_ROLES.map(
    (role) =>
      `<option value="${role.id}"${role.id === draft.role ? ' selected' : ''}>${role.name}</option>`,
  ).join('');
  const crew = draft.debrief
    ? debriefCrewHtml(draft)
    : draft.type === ENTRY_TYPE.JOB
      ? `<div class="skills-chips">${CREW_POSITIONS.map((position) =>
          toggleHtml(
            position.name,
            draft.crew === position.id,
            'skills-crew',
            `data-crew="${position.id}"`,
          ),
        ).join('')}</div>`
      : '';
  return `<div class="skills-basics"><label class="skills-field">When<input class="text-input"
    id="skills-date" type="datetime-local" value="${localDateTime(draft.at)}"></label>
    <label class="skills-field">Role<select class="text-input" id="skills-role">${roles}</select></label>
    </div>${crew}`;
}

/** A debrief's "Who was on care?" (SK-AK): this person or the other, as a one-row switch. */
function debriefCrewHtml(draft) {
  const other = escapeHtml(draft.debrief.otherName);
  const choice = (crew, label) =>
    toggleHtml(label, draft.crew === crew, 'skills-crew', `data-crew="${crew}"`);
  return `<div class="skills-chips" role="group" aria-label="Who was on care?"><span
    class="skills-chip-label">On care:</span>${choice('oncare', 'Me')}${choice('offsider', other)}</div>`;
}

/**
 * A debrief's skill (SK-AK): who did it, then, for whoever did it, how (the doing steps for a
 * Graduate or Supervised Paramedic writer, or for the mentee). The other person's log counts it
 * as supervised (a mentor) or observed (a mentee) by itself.
 */
function debriefSkillHtml(item, index, draft) {
  const other = escapeHtml(draft.debrief.otherName);
  const by = (who, label) =>
    toggleHtml(label, item.by === who, 'skills-done-by', `data-index="${index}" data-by="${who}"`);
  const doerIsMentee = (item.by === 'me') === (draft.debrief.side === 'mentee');
  // A level already chosen always shows, so it can be seen and changed.
  const showLevels =
    Boolean(item.level) || (item.by === 'me' ? LEVEL_ROLES.includes(draft.role) : doerIsMentee);
  const levels = showLevels
    ? SKILL_LEVELS.filter((level) => DOING_LEVELS.includes(level.id))
        .map((level) =>
          toggleHtml(
            level.name,
            item.level === level.id,
            'skills-level',
            `data-index="${index}" data-level="${level.id}"`,
          ),
        )
        .join('')
    : '';
  return `<div class="skills-chips" role="group" aria-label="Done by"><span
    class="skills-chip-label">Done by:</span>${by('me', 'Me')}${by('other', other)}</div>${
      levels
        ? `<div class="skills-chips skills-levels" role="group" aria-label="How">${levels}</div>`
        : ''
    }`;
}

/**
 * How a Job's skill was done (SK-W, SK-X): every step for a Graduate or a Supervised Paramedic,
 * and "I supervised it" for every role. Optional; tapping the chosen one again clears it.
 */
function levelsHtml(item, index, draft) {
  if (draft.type !== ENTRY_TYPE.JOB) return '';
  const levels = LEVEL_ROLES.includes(draft.role)
    ? SKILL_LEVELS
    : SKILL_LEVELS.filter((level) => level.id === SUPERVISOR_LEVEL);
  const chips = levels
    .map((level) =>
      toggleHtml(
        level.name,
        item.level === level.id,
        'skills-level',
        `data-index="${index}" data-level="${level.id}"`,
      ),
    )
    .join('');
  return `<div class="skills-chips skills-levels" role="group" aria-label="How">${chips}</div>`;
}

/** One skill in the draft: attempts and success, or "talked through"; a complication; remove. */
function skillItemHtml(item, index, draft) {
  const name = escapeHtml(skillName(item));
  const remove = `<button class="skills-remove" type="button" data-action="skills-remove-skill"
    data-index="${index}" aria-label="Remove ${name}">×</button>`;
  if (draft.type === ENTRY_TYPE.SCENARIO) {
    return `<li class="skills-item"><div class="skills-item__top"><b>${name}</b><small>Talked
      through</small>${remove}</div></li>`;
  }
  return `<li class="skills-item"><div class="skills-item__top"><b>${name}</b>${remove}</div>
    ${draft.debrief ? debriefSkillHtml(item, index, draft) : levelsHtml(item, index, draft)}<div class="skills-item__controls"><span class="skills-stepper"><button type="button"
      data-action="skills-attempts" data-index="${index}" data-step="-1"
      aria-label="One fewer attempt">−</button><span>${plural(item.attempts, 'attempt')}</span><button
      type="button" data-action="skills-attempts" data-index="${index}" data-step="1"
      aria-label="One more attempt">+</button></span>${toggleHtml(
        'Successful',
        item.success,
        'skills-success',
        `data-index="${index}"`,
      )}</div>
    <input class="text-input skills-small-input" type="text" maxlength="200" data-skills-text="complication"
      data-index="${index}" value="${escapeHtml(item.complication || '')}" aria-label="Complications for ${name}"
      placeholder="Complications (optional)"></li>`;
}

/** The Skills section: "Choose skills" (the card page, recent ones first, SK-AF) and those chosen. */
function skillsSectionHtml(draft) {
  const items = draft.skills.map((item, index) => skillItemHtml(item, index, draft)).join('');
  return `<section class="skills-section" aria-labelledby="skills-form-skills"><h2 class="skills-label"
    id="skills-form-skills">Skills</h2><div class="skills-chips"><button class="skills-chip
    skills-chip--open" type="button" data-action="skills-picker" data-picker="skill">Choose
    skills ›</button></div><ul class="skills-items">${items}</ul></section>`;
}

/** Where a medicine's filled-in dose came from: the CPG for the role and age. */
function doseSourceText(draft) {
  const role = SKILL_ROLES.find((candidate) => candidate.id === draft.role).name;
  const { ageBand, childBand } = draft.patient;
  if (draft.type === ENTRY_TYPE.JOB && ageBand === CHILD_BAND && childBand) {
    const band = CHILD_AGE_BANDS.find((candidate) => candidate.id === childBand);
    return band.table
      ? `the 7.2 table, ${band.table}`
      : `the CPG for ${role}: adult doses at 14–15 years`;
  }
  return `the CPG for ${role}, adult`;
}

/** The dose part of a medicine: the CPG doses to tap, and the dose given (a change is a deviation). */
function doseHtml(medicine, index, draft) {
  const options = doseOptions(medicine, draft);
  const childNote = needsChildAge(draft)
    ? '<p class="skills-note">Pick the child’s age under Patient for their dose.</p>'
    : '';
  const choices = options
    .map((option, optionIndex) =>
      toggleHtml(
        option,
        option === medicine.dose,
        'skills-dose',
        `data-index="${index}" data-option="${optionIndex}"`,
      ),
    )
    .join('');
  const source = options.length
    ? `<p class="skills-note">From ${escapeHtml(doseSourceText(draft))}</p>`
    : '';
  const deviation = medicine.deviation
    ? '<p class="skills-deviation" role="status">Differs from the CPG: marked as a deviation.</p>'
    : '';
  return `${childNote}${source}<div class="skills-doses">${choices}</div>
    <label class="skills-field">Dose and route given<input class="text-input" type="text" maxlength="200"
      data-skills-text="dose" data-index="${index}" value="${escapeHtml(medicine.dose)}"></label>${deviation}`;
}

/** One medicine in the draft: name and indication, dose, repeated, authorisation, effect, remove. */
function medicineItemHtml(medicine, index, draft) {
  const name = escapeHtml(medicine.medicine);
  const effects = MEDICINE_EFFECTS.map((effect) =>
    toggleHtml(
      effect.name,
      medicine.effect === effect.id,
      'skills-effect',
      `data-index="${index}" data-effect="${effect.id}"`,
    ),
  ).join('');
  return `<li class="skills-item skills-item--medicine"><div class="skills-item__top"><b>${name}</b>
    <small>${escapeHtml(medicine.indication || 'Outside the guidelines')}</small><button class="skills-remove"
    type="button" data-action="skills-remove-medicine" data-index="${index}"
    aria-label="Remove ${name}">×</button></div>${doseHtml(medicine, index, draft)}
    <div class="skills-chips">${toggleHtml('Repeated', medicine.repeated, 'skills-med-toggle', `data-index="${index}" data-field="repeated"`)}${toggleHtml(
      'Authorisation needed',
      medicine.authorised,
      'skills-med-toggle',
      `data-index="${index}" data-field="authorised"`,
    )}</div><div class="skills-chips" role="group" aria-label="Effect">${effects}</div></li>`;
}

// A medicine logged for an indication, as one key: the drug's guideline id and the indication.
const KEY_JOIN = '|';
const medicineKey = (medicine) =>
  medicine.medicineId ? `${medicine.medicineId}${KEY_JOIN}${medicine.indication}` : '';
// The most of an indication a chip shows.
const CHIP_INDICATION_LETTERS = 32;
const shortIndication = (text) =>
  text.length > CHIP_INDICATION_LETTERS ? `${text.slice(0, CHIP_INDICATION_LETTERS - 1)}…` : text;

/** The Medicines section (not for a Simulation): recent ones, the drug-first picker, those chosen. */
function medicinesSectionHtml(draft) {
  if (draft.type === ENTRY_TYPE.SIMULATION) return '';
  const chosen = draft.meds.map(medicineKey);
  const chips = recentIds(logEntries(), 'meds', medicineKey, RECENT_PICKS)
    .filter((key) => !chosen.includes(key))
    .map((key) => {
      const [medicineId, indication] = key.split(KEY_JOIN);
      const drug = drugById(draft.role, medicineId);
      const index = drug ? drug.indications.findIndex((c) => c.indication === indication) : -1;
      if (index < 0) return '';
      return `<button class="skills-chip" type="button" data-action="skills-add-medicine"
        data-medicine="${escapeHtml(medicineId)}" data-indication="${index}">+ ${escapeHtml(
          drug.medicine,
        )} · ${escapeHtml(shortIndication(indication))}</button>`;
    })
    .join('');
  const open = draft.picker === 'medicine';
  const items = draft.meds
    .map((medicine, index) => medicineItemHtml(medicine, index, draft))
    .join('');
  return `<section class="skills-section" aria-labelledby="skills-form-meds"><h2 class="skills-label"
    id="skills-form-meds">Medicines</h2><div class="skills-chips">${chips}${toggleHtml(
      open ? 'Close search' : 'Find a medicine',
      open,
      'skills-picker',
      'data-picker="medicine"',
    )}</div>${open ? medicinePickerHtml(draft) : ''}<ul class="skills-items">${items}</ul></section>`;
}

/** One guideline used: its link, "Deviated?" with why, and "Learn this too" (SK-I, SK-AL). */
function guidelineItemHtml(id, draft) {
  const flags = guidelineFlags(draft, id);
  const data = `data-guideline="${escapeHtml(id)}"`;
  const why = flags.deviated
    ? `<input class="text-input skills-small-input" type="text" maxlength="200" data-skills-text="why"
        ${data} value="${escapeHtml(flags.why)}" aria-label="Why did you deviate?" placeholder="Why?">`
    : '';
  const remove = draft.extraGuidelines.includes(id)
    ? `<button class="skills-remove" type="button" data-action="skills-remove-guideline" ${data}
        aria-label="Remove this guideline">×</button>`
    : '';
  return `<li class="skills-item"><div class="skills-item__top">${guidelineLinkHtml(id)}${remove}</div>
    <div class="skills-chips">${toggleHtml('Deviated?', flags.deviated, 'skills-guideline-flag', `${data} data-flag="deviated"`)}${toggleHtml(
      'Learn this too',
      draft.learnGuidelines.includes(id),
      'skills-learn-toggle',
      data,
    )}</div>${why}</li>`;
}

/** One guideline to learn (SK-AL): its link, "Used" when it is also used, and remove. */
function learnItemHtml(id, usedIds) {
  const used = usedIds.includes(id) ? '<small class="skills-note">Used</small>' : '';
  return `<li class="skills-item"><div class="skills-item__top">${guidelineLinkHtml(id)}${used}<button
    class="skills-remove" type="button" data-action="skills-learn-toggle" data-guideline="${escapeHtml(id)}"
    aria-label="Take it off Guidelines to learn">×</button></div></li>`;
}

/** A folded section's heading button: its name and count, opening `bodyId` (SK-V). */
const foldHeadingHtml = (label, isOpen, action, bodyId) =>
  `<h2 class="skills-label skills-fold-heading"><button class="skills-fold" type="button"
    data-action="${action}" aria-expanded="${isOpen}" aria-controls="${bodyId}">${label}
    <span class="skills-fold__chevron" aria-hidden="true">›</span></button></h2>`;

/** A guideline search for one of the sections, open when `picker` is the draft's picker. */
function sectionPickerHtml(draft, picker, action, label) {
  const open = draft.picker === picker;
  const search = open
    ? guidelinePickerHtml({
        name: `skills-${picker}`,
        guidelines: guidelines.map((g) => ({ id: g.id, number: g.n, title: g.t, section: g.sec })),
        action,
        label,
      })
    : '';
  return `<div class="skills-chips">${toggleHtml(open ? 'Close search' : label, open, 'skills-picker', `data-picker="${picker}"`)}</div>${search}`;
}

/**
 * Guidelines used: linked from the skills and medicines, and any added by hand. It starts folded
 * to one line with the count, so the form stays short (SK-V); the heading opens it.
 */
function guidelinesSectionHtml(draft) {
  const ids = linkedGuidelineIds(draft);
  const heading = foldHeadingHtml(
    `Guidelines used · ${ids.length}`,
    draft.guidelinesOpen,
    'skills-guidelines-open',
    'skills-guidelines-body',
  );
  if (!draft.guidelinesOpen) {
    return `<section class="skills-section">${heading}<div id="skills-guidelines-body" hidden></div></section>`;
  }
  const items = ids.length
    ? ids.map((id) => guidelineItemHtml(id, draft)).join('')
    : '<li class="skills-note">Linked from your skills and medicines, or add one.</li>';
  return `<section class="skills-section">${heading}<div id="skills-guidelines-body"><ul
    class="skills-items">${items}</ul>${sectionPickerHtml(draft, 'guideline', 'skills-add-guideline', 'Add a guideline used')}</div></section>`;
}

/**
 * Guidelines to learn (SK-AL): any guideline, used or not ("Learn this too" on a used one puts it
 * here). Folded like Guidelines used; on saving, the new ones go into Learn next.
 */
function learnSectionHtml(draft) {
  const ids = learnGuidelineIds(draft);
  const heading = foldHeadingHtml(
    `Guidelines to learn · ${ids.length}`,
    draft.learnOpen,
    'skills-learn-open',
    'skills-learn-body',
  );
  if (!draft.learnOpen) {
    return `<section class="skills-section">${heading}<div id="skills-learn-body" hidden></div></section>`;
  }
  const usedIds = linkedGuidelineIds(draft);
  const items = ids.length
    ? ids.map((id) => learnItemHtml(id, usedIds)).join('')
    : '<li class="skills-note">Any guideline to read up on, used or not.</li>';
  return `<section class="skills-section">${heading}<div id="skills-learn-body"><ul
    class="skills-items">${items}</ul><p class="skills-note">They go into Learn next when you save.</p>${sectionPickerHtml(draft, 'learn', 'skills-add-learn', 'Add a guideline to learn')}</div></section>`;
}

/** A Simulation's optional setting and assessor (SK-A). */
function simulationHtml(draft) {
  if (draft.type !== ENTRY_TYPE.SIMULATION) return '';
  const settings = SIMULATION_SETTINGS.map((setting) =>
    toggleHtml(
      setting.name,
      draft.setting === setting.id,
      'skills-setting',
      `data-setting="${setting.id}"`,
    ),
  ).join('');
  return `<section class="skills-section"><h2 class="skills-label">Where (optional)</h2>
    <div class="skills-chips">${settings}${toggleHtml('Assessor or mentor', draft.assessor, 'skills-assessor')}</div></section>`;
}

/**
 * One patient field as a one-row switch, the label beside it (SK-AF). An item's `short` is shown
 * when the full name would not fit; the full name is still read out.
 */
function patientChipsHtml(label, items, field, value) {
  const segments = items
    .map((item) => {
      const name = escapeHtml(item.name);
      const text = item.short ? `<span aria-hidden="true">${escapeHtml(item.short)}</span>` : name;
      const spoken = item.short ? ` aria-label="${name}"` : '';
      return `<button class="skills-segment" type="button" data-action="skills-patient"
        data-field="${field}" data-value="${item.id}" aria-pressed="${value === item.id}"${spoken}>${text}</button>`;
    })
    .join('');
  return `<div class="skills-patient-row"><span class="skills-patient-label">${label}</span><div
    class="skills-segments" style="--segments: ${items.length}" role="group"
    aria-label="${label}">${segments}</div></div>`;
}

/** The status codes 0 to 4 as chips (SK-F). */
const statusItems = STATUS_CODES.map((code) => ({ id: code, name: code }));

/** The outcome (SK-M) as a list, then status at hospital after a transport by ambulance (SK-F). */
function outcomeHtml(patient) {
  const outcome = OUTCOMES.find((candidate) => candidate.id === patient.outcome);
  const options = [{ id: '', name: 'Outcome…' }, ...OUTCOMES]
    .map((item) => {
      const selected = item.id === patient.outcome ? ' selected' : '';
      return `<option value="${item.id}"${selected}>${escapeHtml(item.name)}</option>`;
    })
    .join('');
  const atHospital =
    outcome && outcome.toHospital
      ? patientChipsHtml(
          'Status at hospital',
          statusItems,
          'statusHospital',
          patient.statusHospital,
        )
      : '';
  return `<label class="skills-field">Outcome<select class="text-input"
    id="skills-outcome">${options}</select></label>${atHospital}`;
}

/** A Job's patient: age band, sex, complaint, status, outcome; on this phone only (SK-K). */
function patientHtml(draft) {
  if (draft.type !== ENTRY_TYPE.JOB) return '';
  const patient = draft.patient;
  const childBands =
    patient.ageBand === CHILD_BAND
      ? patientChipsHtml('Years', CHILD_AGE_BANDS, 'childBand', patient.childBand)
      : '';
  return `<section class="skills-section skills-patient" aria-labelledby="skills-form-patient">
    <h2 class="skills-label" id="skills-form-patient">Patient · stays on this phone
    <small>optional</small></h2>
    ${patientChipsHtml('Age', AGE_BANDS, 'ageBand', patient.ageBand)}${childBands}
    ${patientChipsHtml('Sex', SEXES, 'sex', patient.sex)}
    <label class="skills-field">Chief complaint or working impression<input class="text-input"
      type="text" maxlength="200" data-skills-text="complaint" value="${escapeHtml(patient.complaint)}"></label>
    ${patientChipsHtml('Status', statusItems, 'statusScene', patient.statusScene)}
    ${outcomeHtml(patient)}</section>`;
}

/** The scenario this entry was made from (SK-B), above the form. */
function scenarioNoteHtml(draft) {
  if (draft.type !== ENTRY_TYPE.SCENARIO || !draft.scenarioId || draft.entryId) return '';
  return `<p class="skills-from-scenario">From the verbal scenario you just finished: its guidelines are
    linked and the skills it covers are marked talked through. Remove any you didn’t cover.</p>`;
}

/** Additional notes, free text, synced with the entry (SK-AJ). */
const notesHtml = (draft) => `<section class="skills-section" aria-labelledby="skills-form-notes">
    <h2 class="skills-label" id="skills-form-notes">Additional notes <small>optional</small></h2>
    <textarea class="text-input skills-notes" rows="3" maxlength="${MAX_SKILL_LOG_NOTES}"
      data-skills-text="notes" aria-labelledby="skills-form-notes">${escapeHtml(draft.notes)}</textarea>
    </section>`;

/** A debrief's notes under the pair's headings (MS-E), in place of Additional notes (SK-AK). */
function debriefNotesHtml(draft) {
  const boxes = draft.debrief.notes
    .map(
      (note, index) => `<label class="skills-field">${escapeHtml(note.heading)}<textarea
        class="text-input skills-notes" rows="2" maxlength="${MAX_SKILL_LOG_NOTES}"
        data-skills-text="debrief-note" data-index="${index}">${escapeHtml(note.text)}</textarea></label>`,
    )
    .join('');
  return `<section class="skills-section" aria-labelledby="skills-form-debrief"><h2 class="skills-label"
    id="skills-form-debrief">Debrief notes <small>shared</small></h2>${boxes}<p class="skills-note">Your
    debrief structure: change the headings in Mentoring › Debriefs.</p></section>`;
}

/** Where a debrief stands with the mentor (SK-AK): confirmed, or what saving does. */
function debriefCheckHtml(draft) {
  const { side, confirmed, otherName, item } = draft.debrief;
  if (side === 'mentor') {
    return confirmed ? '' : '<p class="skills-check">Saving confirms the skills in it.</p>';
  }
  if (confirmed) return `<p class="skills-check">Confirmed by ${escapeHtml(otherName)} ✓</p>`;
  return item
    ? `<p class="skills-check">Waiting for ${escapeHtml(otherName)} to confirm it in Mentoring.</p>`
    : '';
}

/** A debrief's footer: the notice, Save debrief, Delete debrief for a saved one (SK-AK). */
function debriefFooterHtml(draft) {
  const remove = draft.debrief.item
    ? '<button class="skills-delete" type="button" data-action="skills-delete">Delete debrief</button>'
    : '';
  const message = draft.message
    ? `<p class="skills-message skills-message--error" role="alert">${escapeHtml(draft.message)}</p>`
    : '';
  return `<div class="skills-footer"><p class="skills-notice">No names, NHI, addresses or dates of
    birth.</p>${message}${debriefCheckHtml(draft)}<button class="skills-save" type="button"
    data-action="skills-save" ${draftHasContent(draft) ? '' : 'aria-disabled="true"'}>Save
    debrief</button>${remove}</div>`;
}

/**
 * The debrief form (SK-AK): the skills-log Job form for a mentoring pair, saved for both. The
 * back link leads where it was opened from.
 */
function debriefFormHtml(draft) {
  const name = escapeHtml(draft.debrief.otherName);
  const back =
    draft.debrief.from === 'skills'
      ? `<a class="back-link" href="#${SKILLS_HASH}">‹ Skills</a>`
      : '<a class="back-link" href="mentoring.html#debriefs">‹ Mentoring</a>';
  return `${back}<main class="page-padding skills-screen skills-form skills-form--debrief">
    <h1 class="skills-form__title">Debrief with ${name}</h1>
    <p class="skills-note">Saved for both of you: it goes into your skills log and ${name}’s. Each
    of you adds the patient details on your own phone.</p>
    ${basicsHtml(draft)}${patientHtml(draft)}${skillsSectionHtml(draft)}
    ${medicinesSectionHtml(draft)}${guidelinesSectionHtml(draft)}${learnSectionHtml(draft)}${debriefNotesHtml(draft)}
    ${debriefFooterHtml(draft)}</main>`;
}

/** The footer: the notice (SK-K, R12 reversed here only), Save, and Delete for a saved entry. */
function footerHtml(draft) {
  const remove = draft.entryId
    ? '<button class="skills-delete" type="button" data-action="skills-delete">Delete entry</button>'
    : '';
  const message = draft.message
    ? `<p class="skills-message skills-message--error" role="alert">${escapeHtml(draft.message)}</p>`
    : '';
  return `<div class="skills-footer"><p class="skills-notice">No names, NHI, addresses or dates of
    birth.</p>${message}<button class="skills-save" type="button" data-action="skills-save"
    ${draftHasContent(draft) ? '' : 'aria-disabled="true"'}>Save entry</button>${checkFooterHtml(draft)}${remove}</div>`;
}

/** Draws the entry form for state.skillDraft. */
export function renderSkillForm() {
  const draft = state.skillDraft;
  if (draft.picker === 'skill') {
    app.innerHTML = skillsPageHtml(draft);
    return;
  }
  if (draft.debrief) {
    app.innerHTML = debriefFormHtml(draft);
    return;
  }
  app.innerHTML = `<a class="back-link" href="#${SKILLS_HASH}">‹ Skills</a>
    <main class="page-padding skills-screen skills-form">
    <h1 class="skills-form__title">${draft.entryId ? 'Edit entry' : 'Log an entry'}</h1>
    ${typeSwitchHtml(draft)}${scenarioNoteHtml(draft)}${basicsHtml(draft)}${patientHtml(draft)}
    ${skillsSectionHtml(draft)}${medicinesSectionHtml(draft)}${guidelinesSectionHtml(draft)}${learnSectionHtml(draft)}
    ${simulationHtml(draft)}${notesHtml(draft)}${footerHtml(draft)}</main>`;
}
