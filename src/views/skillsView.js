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
import { skillActivity, needsAttention, timeAgo, recentIds, isListOpen } from '../skillsLog.js';
import { logSettings } from '../skillsLogState.js';
import { learningCardHtml, checkFooterHtml } from './skillsExtrasView.js';
import { debriefPartnerName, debriefsNeedingPatient } from '../debriefState.js';
import { skillsHomeHtml, skillsSubpageHtml } from './skillsHomeView.js';
import { waitingJobs, crewPeople } from '../sharedJobsState.js';
import { matchingPeople, isEmailAddress, sharedSummary } from '../sharedJobs.js';
import {
  logEntries,
  listedSkill,
  skillName,
  drugById,
  doseLevel,
  linkedGuidelineIds,
  guidelineFlags,
  learnGuidelineIds,
  draftHasContent,
  debriefNotesWritten,
} from '../skillsLogState.js';
import { topBarHtml, tabBarHtml } from './tabBar.js';
import { guidelinePickerHtml } from './guidelinePickerView.js';
import { skillsPageHtml, medicinePickerHtml, indicationHtml } from './skillsPickerView.js';
import {
  TAB,
  ENTRY_TYPE,
  ENTRY_TYPE_NAMES,
  CREW_POSITIONS,
  AGE_BANDS,
  CHILD_AGE_BANDS,
  CHILD_BAND,
  SEXES,
  STATUS_CODES,
  OUTCOMES,
  SIMULATION_SETTINGS,
  RECENT_PICKS,
  ENTRIES_SHOWN,
  SKILL_LOG_HASH,
  SKILLS_HASH,
  SKILL_LEVELS,
  SUPERVISOR_LEVEL,
  WITNESSED_LEVEL,
  DOING_LEVELS,
  MAX_SKILL_LOG_NOTES,
  MAX_ENTRY_DEBRIEF_NOTE,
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
  // Supervised by the learner: a person with a tick, done on a patient (owner, 21 Dec 2026).
  supervised: `${ICON_START}<circle cx="9" cy="7" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 11.5l2 2 4-4"/></svg>`,
  // Witnessed: an eye, counted as practice and marked as witnessed (owner, 21 Dec 2026).
  witnessed: `${ICON_START}<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`,
};
const COUNT_WORDS = {
  ...Object.fromEntries(
    Object.entries(ENTRY_TYPE_NAMES).map(([type, names]) => [type, names.count]),
  ),
  supervised: 'supervised',
  witnessed: 'witnessed',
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
  const shown = (state.skillsFilter ? [state.skillsFilter] : TYPES).flatMap((type) => [
    type,
    // Supervised shows beside done and witnessed beside practised, when there are any.
    ...(type === ENTRY_TYPE.JOB && record.counts.supervised ? ['supervised'] : []),
    ...(type === ENTRY_TYPE.SIMULATION && record.counts.witnessed ? ['witnessed'] : []),
  ]);
  return `<li class="skills-row"><span class="skills-row__name"><b>${title}</b>
    <span class="skills-row__counts">${shown.map((type) => countHtml(type, record.counts[type])).join('')}</span></span>
    <small class="skills-row__last">On a patient<b>${timeAgo(record.lastReal, Date.now())}</b></small></li>`;
}

/** "All skills": every logged skill, most logged first, for the chosen type. */
export function allSkillsHtml(activity) {
  const total = (record) => {
    const { counts } = record;
    if (state.skillsFilter === ENTRY_TYPE.JOB) return counts.job + counts.supervised;
    if (state.skillsFilter === ENTRY_TYPE.SIMULATION) return counts.sim + counts.witnessed;
    if (state.skillsFilter) return counts[state.skillsFilter];
    return TYPES.reduce((sum, type) => sum + counts[type], counts.supervised + counts.witnessed);
  };
  const rows = Object.entries(activity)
    .filter(([, record]) => total(record) > 0)
    .sort((a, b) => total(b[1]) - total(a[1]));
  const list = rows.length
    ? rows.map(([key, record]) => skillRowHtml(key, record)).join('')
    : '<li class="empty-message">Nothing of this type logged yet.</li>';
  return `<section aria-labelledby="skills-all-title"><h2 class="skills-label"
    id="skills-all-title">All skills and techniques</h2>${filterHtml()}<ul class="skills-list">${list}</ul></section>`;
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
  let debrief = entry.debrief
    ? `<small class="skills-check">Debrief${partner ? ` with ${escapeHtml(partner)}` : ''}</small>`
    : '';
  if (!entry.debrief && entry.partner && entry.partner.name) {
    const word = entry.debriefNotes && !entry.debriefPrivate ? 'Debrief with' : 'With';
    debrief = `<small class="skills-check">${word} ${escapeHtml(entry.partner.name)}</small>`;
  }
  const nothingDone = entry.guidelines.length ? 'Guidelines only' : 'Debrief notes only';
  return `<li><button class="skills-entry" type="button" data-action="skills-edit"
    data-entry="${escapeHtml(entry.entryId)}"><span class="skills-count--${entry.type}">${
      TYPE_ICONS[entry.type]
    }</span><span><b>${date} · ${ENTRY_TYPE_NAMES[entry.type].tab}</b><small>${escapeHtml(
      names.join(', ') || nothingDone,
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
  () => `<div class="skills-card skills-empty"><p>Log the skills and techniques you use on jobs,
    practise on a manikin or talk through in a verbal scenario. The tracker counts each kind apart and
    tells you when one could do with a refresh.</p></div>`;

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
    state.skillDraft && !openedAsDebrief(state.skillDraft)
      ? `<a class="skills-continue" href="#${SKILL_LOG_HASH}">Finish the entry you started ›</a>`
      : '';
  return message + draft + offersHtml() + debriefAsksHtml();
}

/**
 * Jobs someone logged with this person (owner, 21 Dec 2026: "Kim accepts first"): nothing is in
 * their log until they add it, which opens it in the form to check and add the patient details.
 */
function offersHtml() {
  return waitingJobs()
    .map(({ id, fromName, record }) => {
      const date = new Date(record.at).toLocaleDateString('en-NZ', DAY_MONTH);
      const name = escapeHtml(fromName || (record.partner && record.partner.name) || 'Someone');
      const summary = sharedSummary(record, skillName);
      const data = `data-offer="${escapeHtml(id)}"`;
      return `<div class="skills-card skills-debrief-ask" role="status"><p><b>${name} logged a job
        with you (${date}).</b>${summary ? ` ${escapeHtml(summary)}.` : ''} Add it to your log?</p><div
        class="skills-chips"><button class="skills-small-button" type="button"
        data-action="skills-offer-open" ${data}>Check and add ›</button><button
        class="skills-small-button" type="button" data-action="skills-offer-decline" ${data}>Not
        mine</button></div></div>`;
    })
    .join('');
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
    <div class="skills-heading"><h1>Skills and techniques</h1>${repeat}<button class="skills-log-button" type="button"
      data-action="skills-log-new">+ Log</button></div>
    ${noticesHtml()}${entries.length ? skillsHomeHtml(entries, activity) : `${emptyHtml()}${learningCardHtml()}`}</main>${tabBarHtml(TAB.SKILLS)}`;
  state.skillsMessage = '';
  state.skillsLearningOffer = null;
}

/* ---------- The entry form (design A, layout SK-AO) ---------- */
/*
 * Every choice is a full-width segmented bar, an equal grid or a stacked list, never a wrapping
 * row of chips (SK-AO). Sections are a small heading over a panel of rows; on/off choices are
 * switch rows; Save is pinned to the foot of the screen.
 */

/** One segment of a bar: `text` shown, pressed or not, with its action and data attributes. */
const segmentHtml = (text, pressed, action, data, spoken = '') =>
  `<button class="skills-segment" type="button" data-action="${action}" ${data}
    aria-pressed="${pressed ? 'true' : 'false'}"${spoken}>${text}</button>`;

/**
 * What a bar needs to raise its chosen part and slide it (skillsEvents.js, slideControls): its
 * key across redraws, how many parts, and which is `chosen` (its index, -1 for none).
 */
const barHtml = (key, count, chosen) =>
  `data-bar="${escapeHtml(key)}" data-empty="${chosen < 0}" style="--segments: ${count}; --chosen: ${Math.max(0, chosen)}"`;

/** Segments as one bar of equal parts, named `label` for screen readers. */
const segmentBarHtml = (label, segments, count, chosen, key = label) =>
  `<div class="skills-segments" ${barHtml(key, count, chosen)} role="group"
    aria-label="${label}">${segments}</div>`;

/** A row with its label above a bar (or other control). */
const stackRowHtml = (label, control) =>
  `<div class="skills-line skills-line--stack"><span class="skills-line__label">${label}</span>${control}</div>`;

/** An on/off choice as a whole-row switch: tapping anywhere on the row flips it. */
const switchRowHtml = (label, on, action, data = '', extraClass = '') =>
  `<button class="skills-line skills-switch-row${extraClass}" type="button" role="switch"
    data-action="${action}" ${data} aria-checked="${on ? 'true' : 'false'}"><span
    class="skills-line__label">${escapeHtml(label)}</span><span class="skills-switch"
    aria-hidden="true"></span></button>`;

/** A row that opens something: its label, a value on the right and a chevron. */
const openRowHtml = (label, value, attributes) =>
  `<button class="skills-line skills-line--button" type="button" ${attributes}><span
    class="skills-line__label">${label}</span>${value ? `<span class="skills-line__value">${value}</span>` : ''}<span
    class="skills-chevron" aria-hidden="true">›</span></button>`;

/**
 * A one-line free-text box (owner, 21 Dec 2026): every typed note on the form looks the same,
 * outlined, so it is never mistaken for a row that opens a list. `field` is its data-skills-text.
 */
const fieldHtml = (field, text, spoken, data = '', placeholder = 'Add note') =>
  `<input class="text-input skills-field" type="text" maxlength="200" data-skills-text="${field}"
    ${data} value="${escapeHtml(text || '')}" aria-label="${spoken}" placeholder="${placeholder}">`;

/** A section: its heading (with an optional note on the right) over a panel of rows. */
const sectionHtml = (id, label, note, body, extraClass = '') =>
  `<section class="skills-section${extraClass}" aria-labelledby="${id}"><h2 class="skills-label"
    id="${id}"><span>${label}</span>${note ? `<small>${note}</small>` : ''}</h2><div
    class="skills-panel">${body}</div></section>`;

/** Job, Simulation or Scenario, as a three-way switch. */
function typeSwitchHtml(draft) {
  const button = (type) => `<button class="skills-type" type="button" data-action="skills-type"
    data-type="${type}" aria-pressed="${draft.type === type}">${ENTRY_TYPE_NAMES[type].tab}</button>`;
  return `<div class="skills-types" ${barHtml('type', TYPES.length, TYPES.indexOf(draft.type))} role="group" aria-label="Entry type">${TYPES.map(button).join('')}</div>`;
}

/** The date and time (filled in, editable, SK-C) as a local datetime value. */
function localDateTime(time) {
  const date = new Date(time);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(time - offset).toISOString().slice(0, 16);
}

/**
 * The job: when and, for a Job, the crew position (SK-E), then the switch that position opens
 * (owner, 21 Dec 2026): on care, "Supervised" (AC-J), which shows the doing steps of the skills
 * you did; the offsider, "Mentoring", which makes the skills the other person did "I supervised
 * it". Each is remembered from the last Job. A debrief with a mentor or mentee has no such switch,
 * as who mentors whom is known: the mentee's skills always have the steps.
 */
function basicsHtml(draft) {
  const when = `<label class="skills-line"><span class="skills-line__label">When</span><input
    class="skills-line__input" id="skills-date" type="datetime-local" value="${localDateTime(draft.at)}"></label>`;
  let crew = '';
  if (draft.type === ENTRY_TYPE.JOB) {
    const segments = CREW_POSITIONS.map((position) =>
      segmentHtml(
        escapeHtml(position.name),
        draft.crew === position.id,
        'skills-crew',
        `data-crew="${position.id}"`,
      ),
    ).join('');
    const position = CREW_POSITIONS.findIndex((candidate) => candidate.id === draft.crew);
    let opened = '';
    if (!draft.debrief) {
      opened =
        draft.crew === 'offsider'
          ? switchRowHtml('Mentoring', draft.mentoring, 'skills-mentoring')
          : switchRowHtml('Supervised', draft.supervised, 'skills-supervised');
    }
    crew = `${stackRowHtml(
      'Your role',
      segmentBarHtml('Your role', segments, CREW_POSITIONS.length, position),
    )}${opened}${partnerRowHtml(draft)}`;
  }
  const heading = draft.type === ENTRY_TYPE.JOB ? 'The job' : 'When';
  return sectionHtml('skills-form-job', heading, '', `${when}${crew}`, ' skills-basics-section');
}

/**
 * The second person on a Job (owner, 21 Dec 2026), for an account: a row opening the search, or
 * their name with ×. A job they logged and offered shows them without ×.
 */
function partnerRowHtml(draft) {
  if (!state.isAccount) return '';
  const partner = draft.partner;
  if (!partner) {
    return openRowHtml(
      'Add the second person',
      'Optional',
      'data-action="skills-picker" data-picker="person" data-accent',
    );
  }
  const isSavedDebrief = Boolean(draft.debrief && draft.debrief.item);
  const remove =
    partner.from || isSavedDebrief
      ? ''
      : `<button class="skills-remove" type="button" data-action="skills-remove-person"
        aria-label="Take ${escapeHtml(partner.name)} off this job">×</button>`;
  let note =
    'When you save, they’re asked to add it to their log, with their skills as you mark them.';
  if (partner.from) note = 'They logged this job with you.';
  if (draft.debrief) {
    note =
      'Saved for both of you: it goes into both skills logs and Mentoring › Debriefs. Each of you adds the patient details on your own phone.';
  }
  return `<div class="skills-line skills-line--stack"><div class="skills-item__top"><span
    class="skills-line__label">Second person</span><b class="skills-partner">${escapeHtml(
      partner.name || 'Someone',
    )}</b>${remove}</div><small class="skills-note">${note}</small></div>`;
}

/**
 * The second-person search (owner, 21 Dec 2026): your mentors, mentees and team as you type
 * their name; anyone else by their whole email; and a sign-up link for someone without the app.
 */
function personPickerHtml(draft) {
  const search = (state.pickerSearch['skills-person'] || '').trim();
  const list = crewPeople();
  const rows =
    list === null
      ? '<li class="skills-note">Finding your mentors, mentees and team…</li>'
      : matchingPeople(list, search, state.trackerKey)
          .map(
            (person) => `<li><button class="picker-row picker-row--plain" type="button"
              data-action="skills-pick-person" data-person="${escapeHtml(person.person)}"
              data-name="${escapeHtml(person.name || '')}"><span class="picker-row__title">${escapeHtml(
                person.name || 'No name yet',
              )}</span></button></li>`,
          )
          .join('');
  // The last email looked up, while it is still the text in the search box.
  const found =
    draft.personFound && draft.personFound.text === search ? draft.personFound.value : null;
  let lookup = '';
  if (found && found.person) {
    lookup = `<li><button class="picker-row picker-row--plain" type="button"
      data-action="skills-pick-person" data-person="${escapeHtml(found.person)}"
      data-name="${escapeHtml(found.name || '')}"><span class="picker-row__title">${escapeHtml(
        found.name || search,
      )}</span></button></li>`;
  } else if (typeof found === 'string') {
    lookup = `<li class="skills-note" role="status">${escapeHtml(found)}</li>`;
  } else if (isEmailAddress(search)) {
    lookup = `<li><button class="picker-row picker-row--plain" type="button"
      data-action="skills-find-email"><span class="picker-row__title">Find
      ${escapeHtml(search)}</span></button></li>`;
  }
  const empty =
    list && !rows && !lookup
      ? '<li class="skills-note">No one linked matches. Type their whole email to find anyone else.</li>'
      : '';
  return `<input class="text-input picker-search" id="skills-person-search" type="search"
    autocomplete="off" data-picker="skills-person" value="${escapeHtml(search)}"
    aria-label="Name or email" placeholder="Name, or their whole email">
    <ul class="picker-groups">${lookup}${rows}${empty}</ul>
    <div class="skills-card skills-invite"><p><b>Not on the app?</b> Send them the link to make an
    account, then add them here.</p><button class="skills-small-button" type="button"
    data-action="skills-invite">Share the sign-up link</button>${
      draft.personMessage
        ? `<p class="skills-note" role="status">${escapeHtml(draft.personMessage)}</p>`
        : ''
    }</div>`;
}

/**
 * How a skill was done, as a row over a stacked list of the steps (SK-AO): it starts open
 * (SK-AS); picking one folds the list and shows it on the row; tapping it again clears it.
 */
function howHtml(item, index, draft, levels) {
  if (!levels.length) return '';
  const open = isListOpen(item.howOpen, item.level);
  const chosen = SKILL_LEVELS.find((level) => level.id === item.level);
  const listId = `skills-how-${index}`;
  const options = levels
    .map(
      (level) => `<button class="skills-option" type="button" data-action="skills-level"
        data-index="${index}" data-level="${level.id}" aria-pressed="${item.level === level.id}"><span
        class="skills-option__tick" aria-hidden="true"></span>${escapeHtml(level.name)}</button>`,
    )
    .join('');
  return `${openRowHtml(
    'How',
    chosen ? escapeHtml(chosen.name) : 'Optional',
    `data-action="skills-how" data-index="${index}" aria-expanded="${open}" aria-controls="${listId}"`,
  )}<div class="skills-options" id="${listId}" role="group" aria-label="How"${open ? '' : ' hidden'}>${
    open ? options : ''
  }</div>`;
}

/** The name of the other person on a Job: the debrief's, the second person's, or "Crewmate". */
const otherNameOf = (draft) => {
  if (draft.debrief) return draft.debrief.otherName;
  return draft.partner ? draft.partner.name : 'Crewmate';
};

/**
 * Who did a Job's skill (owner, 21 Dec 2026; a debrief's since SK-AK): Me or the other person.
 * A skill the other did counts for you as supervised or witnessed.
 */
function doneByHtml(item, index, draft) {
  const other = escapeHtml(otherNameOf(draft));
  const by = (who, label) =>
    segmentHtml(label, item.by === who, 'skills-done-by', `data-index="${index}" data-by="${who}"`);
  return stackRowHtml(
    'Done by',
    segmentBarHtml(
      'Done by',
      `${by('me', 'Me')}${by('other', other)}`,
      2,
      item.by === 'other' ? 1 : 0,
      `done-by:${item.id || item.name}`,
    ),
  );
}

// The steps of a skill someone else did, as How offers them.
const WATCHING_ORDER = [SUPERVISOR_LEVEL, WITNESSED_LEVEL];

/**
 * The steps a skill can show: a debrief's doing steps, or a Job's: for a skill the other person
 * did, I supervised it or Witnessed; for one you did, the doing steps when on care and
 * supervised (SK-W, AC-J). A step already chosen always shows, so it can be seen and changed.
 */
function levelsFor(item, draft) {
  const doing = SKILL_LEVELS.filter((level) => DOING_LEVELS.includes(level.id));
  if (draft.debrief) {
    const doerIsMentee = (item.by === 'me') === (draft.debrief.side === 'mentee');
    if (!item.level && !doerIsMentee) return [];
    return doing;
  }
  if (draft.type !== ENTRY_TYPE.JOB) return [];
  if (item.by === 'other') {
    return WATCHING_ORDER.map((id) => SKILL_LEVELS.find((level) => level.id === id));
  }
  if (draft.crew !== 'offsider' && draft.supervised) return doing;
  return SKILL_LEVELS.filter((level) => level.id === item.level);
}

/** One skill in the draft: attempts and success, or "talked through"; how; a note; remove. */
function skillItemHtml(item, index, draft) {
  const name = escapeHtml(skillName(item));
  const remove = `<button class="skills-remove" type="button" data-action="skills-remove-skill"
    data-index="${index}" aria-label="Remove ${name}">×</button>`;
  if (draft.type === ENTRY_TYPE.SCENARIO) {
    return `<li class="skills-item"><div class="skills-item__top"><b>${name}</b><small>Talked
      through</small>${remove}</div></li>`;
  }
  return `<li class="skills-item"><div class="skills-item__top"><b>${name}</b>${remove}</div>
    ${draft.type === ENTRY_TYPE.JOB ? doneByHtml(item, index, draft) : ''}<div class="skills-item__controls"><span
      class="skills-stepper"><button type="button" data-action="skills-attempts" data-index="${index}"
      data-step="-1" aria-label="One fewer attempt">−</button><span>${plural(item.attempts, 'attempt')}</span><button
      type="button" data-action="skills-attempts" data-index="${index}" data-step="1"
      aria-label="One more attempt">+</button></span>${switchRowHtml(
        'Successful',
        item.success,
        'skills-success',
        `data-index="${index}"`,
        ' skills-switch-row--compact',
      )}</div>
    ${howHtml(item, index, draft, levelsFor(item, draft))}${fieldHtml(
      'complication',
      item.complication,
      `Note for ${name}`,
      `data-index="${index}"`,
    )}</li>`;
}

/** The Skills section: those chosen, then "Choose skills" (the card page, SK-T). */
function skillsSectionHtml(draft) {
  const items = draft.skills.map((item, index) => skillItemHtml(item, index, draft)).join('');
  const count = draft.skills.length ? `${draft.skills.length} chosen` : '';
  const choose = openRowHtml(
    'Choose skills and techniques',
    '',
    'data-action="skills-picker" data-picker="skill" data-accent',
  );
  return sectionHtml(
    'skills-form-skills',
    'Skills and techniques',
    count,
    `${items ? `<ul class="skills-items">${items}</ul>` : ''}${choose}`,
  );
}

/** One medicine in the draft: its name, its indication under it, an optional note, and remove. */
function medicineItemHtml(medicine, index) {
  const name = escapeHtml(medicine.medicine);
  return `<li class="skills-item skills-item--medicine"><div class="skills-item__top"><span
    class="skills-item__name"><b>${name}</b>${indicationHtml(
      medicine.indication || 'Outside the guidelines',
      medicine.guideline,
    )}</span><button class="skills-remove" type="button" data-action="skills-remove-medicine"
    data-index="${index}" aria-label="Remove ${name}">×</button></div>
    ${fieldHtml('medicine-note', medicine.note, `Note for ${name}`, `data-index="${index}"`)}</li>`;
}

// A medicine logged for an indication, as one key: the drug's guideline id and the indication.
const KEY_JOIN = '|';
const medicineKey = (medicine) =>
  medicine.medicineId ? `${medicine.medicineId}${KEY_JOIN}${medicine.indication}` : '';

/** The Medicines section (not for a Simulation): those chosen, recent ones, Find a medicine. */
function medicinesSectionHtml(draft) {
  if (draft.type === ENTRY_TYPE.SIMULATION) return '';
  const chosen = draft.meds.map(medicineKey);
  const recent = recentIds(logEntries(), 'meds', medicineKey, RECENT_PICKS)
    .filter((key) => !chosen.includes(key))
    .map((key) => {
      const [medicineId, indication] = key.split(KEY_JOIN);
      const drug = drugById(doseLevel(), medicineId);
      const index = drug ? drug.indications.findIndex((c) => c.indication === indication) : -1;
      if (index < 0) return '';
      return `<button class="skills-option skills-option--add skills-option--medicine" type="button"
        data-action="skills-add-medicine" data-medicine="${escapeHtml(medicineId)}"
        data-indication="${index}"><span class="skills-option__plus" aria-hidden="true">+</span><span
        class="skills-item__name"><b>${escapeHtml(drug.medicine)}</b>${indicationHtml(
          indication,
          drug.medicineId,
        )}</span></button>`;
    })
    .join('');
  const items = draft.meds.map((medicine, index) => medicineItemHtml(medicine, index)).join('');
  const find = openRowHtml(
    'Find a medicine',
    '',
    'data-action="skills-picker" data-picker="medicine" data-accent',
  );
  return sectionHtml(
    'skills-form-meds',
    'Medicines',
    '',
    `${items ? `<ul class="skills-items">${items}</ul>` : ''}${
      recent
        ? `<p class="skills-subhead" id="skills-recent-meds">Recent</p><div class="skills-options"
          role="group" aria-labelledby="skills-recent-meds">${recent}</div>`
        : ''
    }${find}`,
  );
}

/**
 * One guideline used: its link, "Add to learn" (SK-I, SK-AL) and a note (in place of "Deviated?",
 * kept as the guideline's `why`).
 */
function guidelineItemHtml(id, draft) {
  const flags = guidelineFlags(draft, id);
  const data = `data-guideline="${escapeHtml(id)}"`;
  const guideline = guidelineById(id);
  const remove = draft.extraGuidelines.includes(id)
    ? `<button class="skills-remove" type="button" data-action="skills-remove-guideline" ${data}
        aria-label="Remove this guideline">×</button>`
    : '';
  return `<li class="skills-item"><div class="skills-item__top">${guidelineLinkHtml(id)}${remove}</div>
    ${switchRowHtml(
      'Add to learn',
      draft.learnGuidelines.includes(id),
      'skills-learn-toggle',
      data,
      ' skills-switch-row--compact',
    )}${fieldHtml('why', flags.why, `Note for ${escapeHtml(guideline ? guideline.n : id)}`, data)}</li>`;
}

/** One guideline to learn (SK-AL): its link, "Used" when it is also used, and remove. */
function learnItemHtml(id, usedIds) {
  const used = usedIds.includes(id) ? '<small class="skills-note">Used</small>' : '';
  return `<li class="skills-item"><div class="skills-item__top">${guidelineLinkHtml(id)}${used}<button
    class="skills-remove" type="button" data-action="skills-learn-toggle" data-guideline="${escapeHtml(id)}"
    aria-label="Take it off Guidelines to learn">×</button></div></li>`;
}

/** A folded list's row: its name and count, opening `bodyId` (SK-V). */
const foldRowHtml = (label, count, isOpen, action, bodyId) =>
  `<h3 class="skills-fold-heading">${openRowHtml(
    label,
    String(count),
    `data-action="${action}" aria-expanded="${isOpen}" aria-controls="${bodyId}"`,
  )}</h3>`;

/** A row opening the guideline search for one of the lists, a page of its own like Choose skills. */
const sectionPickerHtml = (draft, picker, action, label) =>
  openRowHtml(label, '', `data-action="skills-picker" data-picker="${picker}" data-accent`);

// The pages a picker opens (as Choose skills, SK-T): their titles and, for guidelines, the action
// a row takes and the search's name.
const PICKER_PAGES = {
  medicine: { title: 'Find a medicine' },
  guideline: { title: 'Add a guideline used', action: 'skills-add-guideline' },
  learn: { title: 'Add a guideline to learn', action: 'skills-add-learn' },
  person: { title: 'The second person' },
};

/** The medicine or guideline search as a page of its own (owner, 21 Dec 2026, as Choose skills). */
function pickerPageHtml(draft) {
  const page = PICKER_PAGES[draft.picker];
  let body;
  if (draft.picker === 'medicine') body = medicinePickerHtml(draft);
  else if (draft.picker === 'person') body = personPickerHtml(draft);
  else {
    body = guidelinePickerHtml({
      name: `skills-${draft.picker}`,
      guidelines: guidelines.map((g) => ({
        id: g.id,
        number: g.n,
        title: g.t,
        section: g.sec,
      })),
      action: page.action,
      label: page.title,
    });
  }
  return `<button class="back-link back-link--button" type="button" data-action="skills-picker"
    data-picker="${draft.picker}">‹ Back to the entry</button><main class="page-padding skills-screen
    skills-skill-page skills-picker-page"><h1 class="skills-form__title">${page.title}</h1>${body}</main>`;
}

/**
 * Guidelines used (linked from the skills and medicines, and any added by hand) and Guidelines to
 * learn (SK-AL: any guideline, used or not; on saving, the new ones go into Learn next). Both start
 * folded to one row with the count, so the form stays short (SK-V); the row opens it.
 */
function guidelinesSectionHtml(draft) {
  const usedIds = linkedGuidelineIds(draft);
  const learnIds = learnGuidelineIds(draft);
  const usedRow = foldRowHtml(
    'Guidelines used',
    usedIds.length,
    draft.guidelinesOpen,
    'skills-guidelines-open',
    'skills-guidelines-body',
  );
  const usedItems = usedIds.length
    ? usedIds.map((id) => guidelineItemHtml(id, draft)).join('')
    : '<li class="skills-item skills-note">Linked from your skills and medicines, or add one.</li>';
  const usedBody = draft.guidelinesOpen
    ? `<div class="skills-fold-body" id="skills-guidelines-body"><ul class="skills-items">${usedItems}</ul>${sectionPickerHtml(
        draft,
        'guideline',
        'skills-add-guideline',
        'Add a guideline used',
      )}</div>`
    : '<div id="skills-guidelines-body" hidden></div>';
  const learnRow = foldRowHtml(
    'Guidelines to learn',
    learnIds.length,
    draft.learnOpen,
    'skills-learn-open',
    'skills-learn-body',
  );
  const learnItems = learnIds.length
    ? learnIds.map((id) => learnItemHtml(id, usedIds)).join('')
    : '<li class="skills-item skills-note">Any guideline to read up on, used or not.</li>';
  const learnBody = draft.learnOpen
    ? `<div class="skills-fold-body" id="skills-learn-body"><ul class="skills-items">${learnItems}</ul><p
        class="skills-note skills-panel__note">They go into Learn next when you save.</p>${sectionPickerHtml(
          draft,
          'learn',
          'skills-add-learn',
          'Add a guideline to learn',
        )}</div>`
    : '<div id="skills-learn-body" hidden></div>';
  return sectionHtml(
    'skills-form-guidelines',
    'Guidelines',
    '',
    `${usedRow}${usedBody}${learnRow}${learnBody}`,
  );
}

/** A Simulation's optional setting and assessor (SK-A). */
function simulationHtml(draft) {
  if (draft.type !== ENTRY_TYPE.SIMULATION) return '';
  const settings = SIMULATION_SETTINGS.map((setting) =>
    segmentHtml(
      escapeHtml(setting.name),
      draft.setting === setting.id,
      'skills-setting',
      `data-setting="${setting.id}"`,
    ),
  ).join('');
  return sectionHtml(
    'skills-form-where',
    'Where',
    'Optional',
    `${stackRowHtml(
      'Setting',
      segmentBarHtml(
        'Setting',
        settings,
        SIMULATION_SETTINGS.length,
        SIMULATION_SETTINGS.findIndex((setting) => setting.id === draft.setting),
      ),
    )}${switchRowHtml('Assessor or mentor', draft.assessor, 'skills-assessor')}`,
  );
}

/**
 * One patient field as a full-width bar under its label (SK-AF, SK-AO). An item's `short` is shown
 * when the full name would not fit; the full name is still read out.
 */
function patientBarHtml(label, items, field, value) {
  const segments = items
    .map((item) => {
      const name = escapeHtml(item.name);
      const text = item.short ? `<span aria-hidden="true">${escapeHtml(item.short)}</span>` : name;
      const spoken = item.short ? ` aria-label="${name}"` : '';
      return segmentHtml(
        text,
        value === item.id,
        'skills-patient',
        `data-field="${field}" data-value="${item.id}"`,
        spoken,
      );
    })
    .join('');
  const chosen = items.findIndex((item) => item.id === value);
  return stackRowHtml(label, segmentBarHtml(label, segments, items.length, chosen));
}

/** The status codes 0 to 4 (SK-F). */
const statusItems = STATUS_CODES.map((code) => ({ id: code, name: code }));

/**
 * The outcome (SK-M) as an in-line list like How (SK-AS): open until one is picked, then folded to
 * its row; then status at hospital after a transport (SK-F).
 */
function outcomeHtml(draft) {
  const patient = draft.patient;
  const outcome = OUTCOMES.find((candidate) => candidate.id === patient.outcome);
  const open = isListOpen(draft.outcomeOpen, patient.outcome);
  const options = OUTCOMES.map(
    (item) => `<button class="skills-option" type="button" data-action="skills-outcome"
      data-value="${item.id}" aria-pressed="${item.id === patient.outcome}"><span
      class="skills-option__tick" aria-hidden="true"></span>${escapeHtml(item.name)}</button>`,
  ).join('');
  const atHospital =
    outcome && outcome.toHospital
      ? patientBarHtml('Status at hospital', statusItems, 'statusHospital', patient.statusHospital)
      : '';
  return `${openRowHtml(
    'Outcome',
    outcome ? escapeHtml(outcome.name) : 'Optional',
    `data-action="skills-outcome-open" aria-expanded="${open}" aria-controls="skills-outcomes"`,
  )}<div class="skills-options" id="skills-outcomes" role="group" aria-label="Outcome"${
    open ? '' : ' hidden'
  }>${open ? options : ''}</div>${atHospital}`;
}

/** A Job's patient: age band, sex, complaint, status, outcome; on this phone only (SK-K). */
function patientHtml(draft) {
  if (draft.type !== ENTRY_TYPE.JOB) return '';
  const patient = draft.patient;
  const childBands =
    patient.ageBand === CHILD_BAND
      ? patientBarHtml('Years', CHILD_AGE_BANDS, 'childBand', patient.childBand)
      : '';
  return sectionHtml(
    'skills-form-patient',
    'Patient · stays on this phone',
    'Optional',
    `${patientBarHtml('Age', AGE_BANDS, 'ageBand', patient.ageBand)}${childBands}
    ${patientBarHtml('Sex', SEXES, 'sex', patient.sex)}
    <div class="skills-line skills-line--field">${fieldHtml(
      'complaint',
      patient.complaint,
      'Chief complaint or working impression',
      '',
      'Working impression',
    )}</div>
    ${patientBarHtml('Status on scene', statusItems, 'statusScene', patient.statusScene)}
    ${outcomeHtml(draft)}`,
    ' skills-patient',
  );
}

/** The scenario this entry was made from (SK-B), above the form. */
function scenarioNoteHtml(draft) {
  if (draft.type !== ENTRY_TYPE.SCENARIO || !draft.scenarioId || draft.entryId) return '';
  return `<p class="skills-from-scenario">From the verbal scenario you just finished: its guidelines are
    linked and the skills it covers are marked talked through. Remove any you didn’t cover.</p>`;
}

/** A free-text box filling its row, for a whole section's notes. */
const boxHtml = (field, text, labelId, placeholder) =>
  `<div class="skills-line skills-line--field"><textarea class="skills-field skills-notes" rows="3"
    maxlength="${MAX_SKILL_LOG_NOTES}" data-skills-text="${field}" aria-labelledby="${labelId}"
    placeholder="${placeholder}">${escapeHtml(text || '')}</textarea></div>`;

/** Additional notes, free text, synced with the entry (SK-AJ). */
const notesHtml = (draft) =>
  sectionHtml(
    'skills-form-notes',
    'Additional notes',
    'Optional',
    boxHtml('notes', draft.notes, 'skills-form-notes', 'Anything else worth remembering'),
  );

/**
 * "Lesson for the team?" (owner, 21 Dec 2026): free text kept with the entry. The box itself says
 * that lessons are worth sharing and that the learner does it: the app sends it nowhere (SK-AS).
 */
const lessonHtml = (draft) =>
  sectionHtml(
    'skills-form-lesson',
    'Lesson for the team?',
    'Optional',
    boxHtml(
      'lesson',
      draft.lesson,
      'skills-form-lesson',
      'Lessons are worth sharing with your clinical leaders. You need to share this yourself: the app doesn’t send it to them.',
    ),
  );

/**
 * "Share with Kim" (SK-AT), for a Job with a second person: off, the debrief stays in this log.
 * A saved debrief of a pair is always shared, and a job they logged is never offered back.
 */
function debriefShareHtml(draft) {
  const { partner, debrief } = draft;
  if (!partner || partner.from || (debrief && debrief.item)) return '';
  const name = partner.name || 'the second person';
  const note = draft.debriefing
    ? ''
    : '<p class="skills-note skills-panel__note">Kept in your log only.</p>';
  const problem = draft.debriefMessage
    ? `<p class="skills-message skills-message--error skills-panel__note" role="alert">${escapeHtml(draft.debriefMessage)}</p>`
    : '';
  return `${switchRowHtml(`Share with ${name}`, draft.debriefing, 'skills-debriefing')}${note}${problem}`;
}

/**
 * A Job's optional debrief (SK-AS, SK-AT), folded to one row until opened: a box under each
 * heading, the pair's own when shared with a mentor or mentee (MS-E), else the usual three.
 */
function debriefNotesHtml(draft) {
  if (draft.type !== ENTRY_TYPE.JOB) return '';
  const limit = draft.debrief ? MAX_SKILL_LOG_NOTES : MAX_ENTRY_DEBRIEF_NOTE;
  const structure = draft.debrief
    ? `<p class="skills-note skills-panel__note">Your debrief structure: change the headings in
        Mentoring › Debriefs.</p>`
    : '';
  const boxes = draft.debriefNotes
    .map(
      (
        note,
        index,
      ) => `<label class="skills-line skills-line--stack">${escapeHtml(note.heading)}<textarea
        class="skills-field skills-notes" rows="2" maxlength="${limit}"
        data-skills-text="debrief-note" data-index="${index}">${escapeHtml(note.text)}</textarea></label>`,
    )
    .join('');
  const written = debriefNotesWritten(draft);
  const row = `<h3 class="skills-fold-heading">${openRowHtml(
    'Debrief notes',
    written ? `${written} written` : '',
    `data-action="skills-debrief-open" aria-expanded="${draft.debriefOpen}" aria-controls="skills-debrief-body"`,
  )}</h3>`;
  const body = draft.debriefOpen
    ? `<div class="skills-fold-body" id="skills-debrief-body">${debriefShareHtml(draft)}${boxes}${structure}</div>`
    : '<div id="skills-debrief-body" hidden></div>';
  const isShared = draft.debriefing && !(draft.partner && draft.partner.from);
  return sectionHtml(
    'skills-form-debrief',
    'Debrief',
    isShared ? `Shared with ${escapeHtml(otherNameOf(draft))}` : 'Optional',
    `${row}${body}`,
  );
}

/** Where a debrief stands with the mentor (SK-AK): confirmed, or what saving does. */
function debriefCheckHtml(draft) {
  if (!draft.debrief) return '';
  const { side, confirmed, otherName, item } = draft.debrief;
  if (side === 'mentor') {
    return confirmed ? '' : '<p class="skills-check">Saving confirms the skills in it.</p>';
  }
  if (confirmed) return `<p class="skills-check">Confirmed by ${escapeHtml(otherName)} ✓</p>`;
  return item
    ? `<p class="skills-check">Waiting for ${escapeHtml(otherName)} to confirm it in Mentoring.</p>`
    : '';
}

/** Save, pinned to the foot of the screen while the form scrolls (SK-AO). */
const saveBarHtml = (draft, label) =>
  `<div class="skills-save-bar"><button class="skills-save" type="button" data-action="skills-save"
    ${draftHasContent(draft) ? '' : 'aria-disabled="true"'}>${label}</button></div>`;

/** An error from saving, read out at once. */
const formMessageHtml = (draft) =>
  draft.message
    ? `<p class="skills-message skills-message--error" role="alert">${escapeHtml(draft.message)}</p>`
    : '';

const NOTICE = '<p class="skills-notice">No names, NHI, addresses or dates of birth.</p>';

/**
 * True when the form was opened as a debrief (Mentoring's "+ Add a debrief", or a saved one),
 * rather than a Job whose debrief is shared: it is titled so and leads back there.
 */
const openedAsDebrief = (draft) =>
  Boolean(draft.debrief && (draft.debrief.item || draft.debrief.from === 'mentoring'));

/** The footer: the notice (SK-K, R12 reversed here only), Save, and Delete for a saved entry. */
function footerHtml(draft) {
  const noun = openedAsDebrief(draft) ? 'debrief' : 'entry';
  const isSaved = draft.entryId || (draft.debrief && draft.debrief.item);
  const remove = isSaved
    ? `<button class="skills-delete" type="button" data-action="skills-delete">Delete ${noun}</button>`
    : '';
  const after = `${checkFooterHtml(draft)}${remove}`;
  return `<div class="skills-footer">${NOTICE}${formMessageHtml(draft)}${debriefCheckHtml(draft)}</div>${saveBarHtml(
    draft,
    `Save ${noun}`,
  )}${after ? `<div class="skills-footer skills-footer--after">${after}</div>` : ''}`;
}

/**
 * Draws the entry form for state.skillDraft. There is one form: a mentoring debrief is this Job
 * form with its debrief section open and shared, so a change here shows in both (SK-AS).
 */
export function renderSkillForm() {
  const draft = state.skillDraft;
  if (draft.picker === 'skill') {
    app.innerHTML = skillsPageHtml(draft);
    return;
  }
  if (PICKER_PAGES[draft.picker]) {
    app.innerHTML = pickerPageHtml(draft);
    return;
  }
  const isDebrief = openedAsDebrief(draft);
  let title = draft.entryId ? 'Edit entry' : 'Log an entry';
  if (isDebrief) title = `Debrief with ${escapeHtml(draft.debrief.otherName)}`;
  const back =
    isDebrief && draft.debrief.from === 'mentoring'
      ? '<a class="back-link" href="mentoring.html#debriefs">‹ Mentoring</a>'
      : `<a class="back-link" href="#${SKILLS_HASH}">‹ Skills</a>`;
  app.innerHTML = `${back}
    <main class="page-padding skills-screen skills-form skills-log-form">
    <h1 class="skills-form__title">${title}</h1>
    ${isDebrief ? '' : typeSwitchHtml(draft)}${scenarioNoteHtml(draft)}${basicsHtml(draft)}${patientHtml(draft)}
    ${skillsSectionHtml(draft)}${medicinesSectionHtml(draft)}${guidelinesSectionHtml(draft)}
    ${simulationHtml(draft)}${debriefNotesHtml(draft)}${notesHtml(draft)}${lessonHtml(draft)}${footerHtml(draft)}</main>`;
}
