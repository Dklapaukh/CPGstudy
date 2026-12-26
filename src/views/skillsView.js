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
import { isCheckConfirmed } from '../skillChecks.js';
import {
  skillActivity,
  timeAgo,
  isNoteOpen,
  canCloseNote,
  matchingEntries,
  wasOffered,
} from '../skillsLog.js';
import {
  ME,
  PART,
  partOf,
  hasAccount,
  canHavePeople,
  supervisedByYou,
  peopleForForm,
} from '../skillPeople.js';
import { checkFooterHtml } from './skillsExtrasView.js';
import { debriefPartnerName, debriefsNeedingPatient, lateDebriefs } from '../debriefState.js';
import { skillsHomeHtml, skillsFootHtml, skillsSubpageHtml } from './skillsHomeView.js';
import { quotesSectionHtml } from './skillsQuotesView.js';
import {
  waitingJobs,
  declinedJobs,
  linkedChanges,
  confirmedBySupervisors,
  crewPeople,
} from '../sharedJobsState.js';
import { matchingPeople, isEmailAddress, sharedSummary, namesInWords } from '../sharedJobs.js';
import {
  logSettings,
  dueNow,
  logEntries,
  listedSkill,
  skillName,
  linkedGuidelineIds,
  guidelineFlags,
  learnGuidelineIds,
  draftHasContent,
  hasUnfinishedDraft,
  isDraftLocked,
} from '../skillsLogState.js';
import {
  lockStage,
  locksAt,
  ownPartLocksAt,
  isLocked,
  lockTimeInWords,
  LOCK_STAGE,
} from '../entryLock.js';
import { tabBarHtml, settingsLinkHtml } from './tabBar.js';
import { studyOnlyHtml } from './templates.js';
import { demoBannerHtml } from './demoBanner.js';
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
  ENTRIES_SHOWN,
  SKILL_LOG_HASH,
  SKILLS_HASH,
  SETTINGS_HASH,
  MAX_SKILL_LOG_NOTES,
  MAX_ENTRY_DEBRIEF_NOTE,
  LATE_SAVE_MS,
  SKILL_ENTRY_HASH,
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
};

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
  if (nudge.kind === 'review') return reviewRowHtml(nudge);
  const months = plural(nudge.months, 'month');
  let line = `Nothing logged for ${months}`;
  if (nudge.kind === 'real') {
    line = nudge.never ? 'Logged, but not yet on a patient' : `Not on a patient for ${months}`;
  }
  if (nudge.kind === 'target') {
    const isOwn = Boolean(logSettings().targets[nudge.key]);
    const every = `${isOwn ? 'Your target: every' : 'Every'} ${plural(nudge.target, 'month')}`;
    line = nudge.never ? `${every} · not practised yet` : `${every} · last ${months} ago`;
  }
  const skillData = nudge.key.startsWith('free:') ? '' : `data-skill="${escapeHtml(nudge.key)}"`;
  return `<li class="skills-nudge"><span><b>${escapeHtml(nameOfKey(nudge.key, activity))}</b>
    <small>${line}</small></span><button class="skills-small-button" type="button"
    data-action="skills-log-new" data-type="${ENTRY_TYPE.SIMULATION}" ${skillData}>Log practice</button></li>`;
}

/** A guideline past its review interval (SK-BH): when it was last reviewed, and its page. */
function reviewRowHtml({ key, months, target, never }) {
  const guideline = guidelineById(key);
  const last = never ? 'Not reviewed yet' : `Last reviewed ${plural(months, 'month')} ago`;
  return `<li class="skills-nudge"><span><b>${escapeHtml(guideline.n)} ${escapeHtml(guideline.t)}</b>
    <small>${last} · every ${plural(target, 'month')}</small></span><a class="skills-small-button"
    href="#${escapeHtml(key)}">Open</a></li>`;
}

/** "Worth a refresh": the nudges, longest first, or nothing when there are none. */
export function nudgesHtml(activity) {
  const nudges = dueNow(activity);
  if (!nudges.length) return '';
  return `<section class="skills-block" aria-labelledby="skills-refresh-title"><h2 class="skills-label"
    id="skills-refresh-title">Worth a refresh</h2><ul class="skills-nudges">${nudges
      .map((nudge) => nudgeRowHtml(nudge, activity))
      .join('')}</ul></section>`;
}

/** The filter: every type, or one at a time (SK-J), as a sliding bar. */
export function filterHtml() {
  const types = ['', ...TYPES];
  const segments = types.map((type) =>
    segmentHtml(
      type ? ENTRY_TYPE_NAMES[type].filter : 'All',
      state.skillsFilter === type,
      'skills-filter',
      `data-type="${type}"`,
    ),
  );
  return segmentBarHtml('Show', segments.join(''), types.length, types.indexOf(state.skillsFilter));
}

/** When a skill or guideline was last met, as two table cells' words: the date and how long ago. */
export function whenCellHtml(time) {
  if (!time)
    return '<td class="skills-table__never">–<span class="visually-hidden">never</span></td>';
  const date = new Date(time);
  const isThisYear = date.getFullYear() === new Date().getFullYear();
  const words = date.toLocaleDateString(
    'en-NZ',
    isThisYear ? DAY_MONTH : { ...DAY_MONTH, year: '2-digit' },
  );
  return `<td>${words}<small>${timeAgo(time, Date.now())}</small></td>`;
}

/** The names of the others on an entry: its people, or a debrief's other person. */
const namesOnEntry = (entry) =>
  entry.debrief ? [debriefPartnerName(entry)] : entry.people.map((person) => person.name);

/** What an entry is found by (SK-AW): its skills, medicines and people. */
const searchedNames = (entry) => [
  ...entry.skills.map(skillName),
  ...entry.meds.map((medicine) => medicine.medicine),
  ...namesOnEntry(entry),
];

/** The search box above the entries. */
export function entrySearchHtml() {
  const search = state.pickerSearch['skills-entries'] || '';
  return `<input class="text-input picker-search" id="skills-entries-search" type="search"
    autocomplete="off" data-picker="skills-entries" value="${escapeHtml(search)}"
    aria-label="Search entries by skill or person" placeholder="Search by skill or person">`;
}

/** One saved entry in the list: date, type and what was logged; tapping opens it. */
export function entryRowHtml(entry) {
  const date = new Date(entry.at).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' });
  const logged = entry.skills
    .map(skillName)
    .concat(entry.meds.map((medicine) => medicine.medicine));
  const confirmed =
    isCheckConfirmed(state.skillChecks, entry, skillName) ||
    Boolean((entry.debrief && entry.debrief.confirmed) || entry.confirmed);
  let check = '';
  const supervisors = confirmedBySupervisors(entry).filter(({ isAll }) => isAll);
  if (confirmed) check = '<small class="skills-check">Confirmed by your mentor ✓</small>';
  else if (supervisors.length) {
    const by = namesInWords(supervisors.map(({ name }) => name));
    check = `<small class="skills-check">Confirmed by ${escapeHtml(by)} ✓</small>`;
  } else if (entry.checkSent) check = '<small class="skills-check">Sent to your mentor</small>';
  const names = namesOnEntry(entry).filter(Boolean);
  const isDebrief = entry.debrief || (entry.debriefNotes && !entry.debriefPrivate);
  let withWhom = entry.debrief ? 'Debrief' : '';
  if (names.length) withWhom = `${isDebrief ? 'Debrief with' : 'With'} ${names.join(', ')}`;
  const people = withWhom ? `<small class="skills-check">${escapeHtml(withWhom)}</small>` : '';
  const nothingDone = entry.guidelines.length ? 'Guidelines only' : 'Debrief notes only';
  return `<li><button class="skills-entry" type="button" data-action="skills-edit"
    data-entry="${escapeHtml(entry.entryId)}"><span class="skills-count--${entry.type}">${
      TYPE_ICONS[entry.type]
    }</span><span><b>${date} · ${ENTRY_TYPE_NAMES[entry.type].tab}</b><small>${escapeHtml(
      logged.join(', ') || nothingDone,
    )}</small>${people}${check}</span><span aria-hidden="true">›</span></button></li>`;
}

/** "Your entries" that match the search and type: newest first, ENTRIES_SHOWN until "Show all". */
export function entriesHtml(entries) {
  const search = state.pickerSearch['skills-entries'] || '';
  const ofType = matchingEntries(entries, search, searchedNames).filter(
    (entry) => !state.skillsFilter || entry.type === state.skillsFilter,
  );
  if (!ofType.length) return '<p class="skills-note">No entries match.</p>';
  const shown = state.skillsShowAll ? ofType : ofType.slice(0, ENTRIES_SHOWN);
  const more =
    shown.length < ofType.length
      ? `<button class="skills-small-button" type="button" data-action="skills-entries-all">Show all ${ofType.length}</button>`
      : '';
  return `<section class="skills-block" aria-labelledby="skills-entries-title"><h2 class="skills-label"
    id="skills-entries-title">Your entries</h2><ul class="skills-list">${shown
      .map(entryRowHtml)
      .join('')}</ul>${more}</section>`;
}

/** The first visit: what the tab is for, and the button to start. */
export const emptyHtml =
  () => `<div class="skills-card skills-empty"><p>Log the skills and techniques you use on jobs,
    practise on a manikin or talk through in a verbal scenario. The tracker shows when you last used
    or simulated each one, and tells you when one could do with a refresh.</p></div>`;

/** The way back to an entry half written, and to changes an entry locked before they were saved (feature 51). */
function unfinishedHtml() {
  const { skillDraft, lateDraft } = state;
  const isLate = Boolean(skillDraft && isDraftLocked(skillDraft));
  const lateAddress = isLate
    ? SKILL_LOG_HASH
    : lateDraft && `${SKILL_ENTRY_HASH}/${escapeHtml(lateDraft.lateEntryId)}`;
  const link = (address, words) => `<a class="skills-continue" href="#${address}">${words} ›</a>`;
  const noun = skillDraft && openedAsDebrief(skillDraft) ? 'debrief' : 'entry';
  return [
    skillDraft && !isLate ? link(SKILL_LOG_HASH, `Finish the ${noun} you started`) : '',
    lateAddress ? link(lateAddress, 'See the changes that weren’t saved in time') : '',
  ].join('');
}

/** The line at the top after a save, and an unfinished entry to go back to. */
export function noticesHtml() {
  const message = state.skillsMessage
    ? `<p class="skills-message" role="status">${escapeHtml(state.skillsMessage)}</p>`
    : '';
  return [
    message,
    unfinishedHtml(),
    offersHtml(),
    linkedChangesHtml(),
    declinedHtml(),
    debriefAsksHtml(),
    lateDebriefsHtml(),
  ].join('');
}

/**
 * What the reader of a job someone else logged is said to have supervised, in a line, so it is
 * checked before it goes into their log (SK-BT); '' for nothing. `skills` have their doers.
 */
function supervisedLine(skills) {
  const names = supervisedByYou(skills).map(skillName).join(', ');
  return names
    ? `You’re down as supervising: ${escapeHtml(names)}. Check that’s right: adding it confirms it.`
    : '';
}

/** Jobs you share that the other person has changed since (SK-BX): take their change, or not. */
function linkedChangesHtml() {
  return linkedChanges()
    .map(({ id, name, entry, words }) => {
      const date = new Date(entry.at).toLocaleDateString('en-NZ', DAY_MONTH);
      const data = `data-job="${escapeHtml(id)}"`;
      return `<div class="skills-card skills-debrief-ask" role="status"><p><b>${escapeHtml(name)}
        changed the ${nounOf(entry)} on ${date}.</b> ${escapeHtml(words)} Update yours?</p><div
        class="skills-chips"><button class="skills-small-button" type="button"
        data-action="skills-linked-open" ${data}>Check and update ›</button><button
        class="skills-small-button" type="button" data-action="skills-linked-leave" ${data}>Leave mine
        as it is</button></div></div>`;
    })
    .join('');
}

/** Jobs of yours that someone on them said were not theirs (SK-BR): check who was there. */
function declinedHtml() {
  return declinedJobs()
    .map(({ offer, entry, person }) => {
      const date = new Date(entry.at).toLocaleDateString('en-NZ', DAY_MONTH);
      const name = escapeHtml(person.name || 'Someone');
      const summary = escapeHtml(sharedSummary(entry, skillName));
      // Once it is locked nobody can be taken off, so it is only news (feature 51).
      const isPast = isLocked(entry);
      const advice = isPast
        ? 'It has locked, so they can’t be taken off it now.'
        : 'If you picked the wrong person, open it and take them off with ×.';
      return `<div class="skills-card skills-debrief-ask" role="status"><p><b>${name} said they
        weren’t on your ${nounOf(entry)} on ${date}.</b>${summary ? ` ${summary}.` : ''} ${advice}</p><div
        class="skills-chips"><button class="skills-small-button" type="button"
        data-action="skills-edit" data-entry="${escapeHtml(entry.entryId)}">Open the ${nounOf(entry)}
        ›</button><button class="skills-small-button" type="button" data-action="skills-declined-keep"
        data-offer="${escapeHtml(offer)}">${isPast ? 'OK' : 'Leave as it is'}</button></div></div>`;
    })
    .join('');
}

/**
 * Jobs someone logged with this person (owner, 21 Dec 2026: "Kim accepts first"): nothing is in
 * their log until they add it, which opens it in the form to check and add the patient details.
 */
function offersHtml() {
  return waitingJobs()
    .map(({ id, fromName, record }) => {
      const date = new Date(record.at).toLocaleDateString('en-NZ', DAY_MONTH);
      const writer = record.people.find((person) => person.from);
      const name = escapeHtml(fromName || (writer && writer.name) || 'Someone');
      const summary = sharedSummary(record, skillName);
      const data = `data-offer="${escapeHtml(id)}"`;
      return `<div class="skills-card skills-debrief-ask" role="status"><p><b>${name} logged a
        ${nounOf(record)} with you (${date}).</b>${summary ? ` ${escapeHtml(summary)}.` : ''} ${supervisedLine(peopleForForm(record).skills)}
        Add it to your log?</p><div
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
      // Their mentor confirms and adds patient details in one go, here or in Mentoring (SK-BQ).
      const isMentor = entry.debrief.mentor === state.trackerKey && !entry.debrief.confirmed;
      const isPast = isLocked(entry); // only their own part is left to them, and confirming is in Mentoring
      if (isPast) return lockedDebriefAskHtml(name, date, data, isMentor);
      const ask = isMentor
        ? 'It’s in your skills log. Saving it confirms the skills, and you can add your own patient details.'
        : 'It’s in your skills log. The patient details stay on each phone: add yours?';
      const open = isMentor ? 'Check and confirm ›' : 'Add patient details ›';
      return `<div class="skills-card skills-debrief-ask" role="status"><p><b>${name} logged a debrief
        with you (${date}).</b> ${ask}</p><div class="skills-chips"><button class="skills-small-button" type="button"
        data-action="skills-edit" ${data}>${open}</button><button
        class="skills-small-button" type="button" data-action="skills-debrief-skip" ${data}>${isMentor ? 'Later, in Mentoring' : 'Not needed'}</button></div></div>`;
    })
    .join('');
}

/** The same once the debrief has locked (feature 51): their own part can still be added, for a day. */
function lockedDebriefAskHtml(name, date, data, isMentor) {
  const confirm = isMentor ? ' Confirm the skills in Mentoring › Debriefs.' : '';
  return `<div class="skills-card skills-debrief-ask" role="status"><p><b>${name} logged a debrief
    with you (${date}).</b> It’s in your skills log, and locked.${confirm} The patient details stay on each phone: add
    yours?</p><div class="skills-chips"><button class="skills-small-button" type="button"
    data-action="skills-edit" ${data}>Add patient details ›</button><button class="skills-small-button"
    type="button" data-action="skills-debrief-skip" ${data}>Not needed</button></div></div>`;
}

/** Debriefs that arrived after their mentoring link was removed (SK-CH): only news, nothing to answer. */
function lateDebriefsHtml() {
  return lateDebriefs()
    .map(({ entryId, people }) => {
      const [writer] = people || [];
      const name = escapeHtml((writer && writer.name) || 'Your mentoring partner');
      const data = `data-entry="${escapeHtml(entryId)}"`;
      return `<div class="skills-card skills-debrief-ask" role="status"><p><b>${name} logged a debrief
        with you before your mentoring link was removed.</b> It’s in your entries.</p><div
        class="skills-chips"><button class="skills-small-button" type="button"
        data-action="skills-edit" ${data}>Open</button><button class="skills-small-button"
        type="button" data-action="skills-late-ok" ${data}>OK</button></div></div>`;
    })
    .join('');
}

/** Shown while a debrief opened from Mentoring is read (SK-AK). */
export function renderDebriefOpening() {
  app.innerHTML = `<main class="page-padding skills-screen"><p class="skills-note" role="status">Opening
    the debrief…</p></main>`;
}

let shownMessage = ''; // the line after a save, once it has been on screen

/** Forgets the line after a save when another screen opens; a redraw in place keeps it. */
export function dropShownMessage() {
  if (state.skillsMessage === shownMessage) state.skillsMessage = '';
  shownMessage = '';
}

/** Draws the Skills tab home (SK-AI, skillsHomeView.js). */
export function renderSkills() {
  const entries = logEntries();
  const activity = skillActivity(entries);
  const page = state.skillsPage ? skillsSubpageHtml(entries, activity, noticesHtml()) : '';
  app.innerHTML = page
    ? `${page}${tabBarHtml(TAB.SKILLS)}`
    : `${demoBannerHtml()}<header class="skills-header"><h1>Skill tracker</h1><button class="skills-log-button" type="button"
      data-action="skills-log-new">+ Log</button>${settingsLinkHtml(`#${SETTINGS_HASH}`)}</header>
    <main class="page-padding skills-screen skills-home">
    ${noticesHtml()}${entries.length ? skillsHomeHtml(entries, activity) : emptyHtml()}${skillsFootHtml(entries)}${studyOnlyHtml()}</main>${tabBarHtml(TAB.SKILLS)}`;
  shownMessage = state.skillsMessage;
}

/* ---------- The entry form (design A, layout SK-AO) ---------- */
/*
 * Every choice is a full-width segmented bar, an equal grid or a stacked list, never a wrapping
 * row of chips (SK-AO). It is one white sheet (SK-CB): sections are a large heading with space
 * above, with no box round them, over rows parted by hairlines (SK-CE); on/off choices are switch
 * rows; what can be added is a soft filled button; Save is pinned to the foot of the screen.
 */

/** One segment of a bar: `text` shown, pressed or not, with its action and data attributes. */
export const segmentHtml = (text, pressed, action, data, spoken = '') =>
  `<button class="skills-segment" type="button" data-action="${action}" ${data}
    aria-pressed="${pressed ? 'true' : 'false'}"${spoken}>${text}</button>`;

/**
 * What a bar needs to raise its chosen part and slide it (skillsEvents.js, slideControls): its
 * key across redraws, how many parts, and which is `chosen` (its index, -1 for none).
 */
const barHtml = (key, count, chosen) =>
  `data-bar="${escapeHtml(key)}" data-empty="${chosen < 0}" style="--segments: ${count}; --chosen: ${Math.max(0, chosen)}"`;

/** Segments as one bar of equal parts, named `label` for screen readers. */
export const segmentBarHtml = (label, segments, count, chosen, key = label) =>
  `<div class="skills-segments" ${barHtml(key, count, chosen)} role="group"
    aria-label="${label}">${segments}</div>`;

/** A row with its label above a bar (or other control). */
const stackRowHtml = (label, control, extraClass = '') =>
  `<div class="skills-line skills-line--stack${extraClass}"><span class="skills-line__label">${label}</span>${control}</div>`;

/** The same for a short bar, which sits beside its label where there is room (SK-CA). */
const barRowHtml = (label, control) => stackRowHtml(label, control, ' skills-line--bar');

/** An on/off choice as a whole-row switch: tapping anywhere on the row flips it. */
const switchRowHtml = (label, on, action, data = '', extraClass = '') =>
  `<button class="skills-line skills-switch-row${extraClass}" type="button" role="switch"
    data-action="${action}" ${data} aria-checked="${on ? 'true' : 'false'}"><span
    class="skills-line__label">${escapeHtml(label)}</span><span class="skills-switch"
    aria-hidden="true"></span></button>`;

const CHEVRON = '<span class="skills-chevron" aria-hidden="true">›</span>';

/** A button that adds something (SK-CB): a plus and `label`; `spoken` when read out, if not the same.
 * `icon` goes before the plus. */
export const addButtonHtml = (label, attributes, spoken = label, icon = '') =>
  `<button class="log-add" type="button" ${attributes} aria-label="${spoken}"><span
    aria-hidden="true">${icon}+ ${label}</span></button>`;

/** Those buttons, two across; nothing when there are none left. */
const addGridHtml = (buttons) =>
  buttons.length ? `<div class="log-add-grid">${buttons.join('')}</div>` : '';

// What can be added, by its search page: its plus as read out.
const ADD_SPOKEN = {
  skill: 'Add a skill',
  medicine: 'Add a medicine',
  guideline: 'Add a guideline',
  learn: 'Add to Learn next',
};

/** The plus on a section's heading row, which opens the search page `picker`. */
const plusHtml = (picker) =>
  `<button class="log-plus" type="button" data-action="skills-picker" data-picker="${picker}"
    aria-label="${ADD_SPOKEN[picker]}"><span aria-hidden="true">+</span></button>`;

/**
 * One kind of thing done (SK-CJ): a section of its own, with a plus, and what has been added of it
 * (`count` of them, drawn as `added`). With nothing added yet the whole row adds.
 */
const kindHtml = (draft, picker, heading, count, added) =>
  sectionHtml(draft, picker, heading, added, {
    count,
    end: plusHtml(picker),
    extraClass: ' log-kind',
  });

/** A list of what has been added; '' until there is some. */
const itemsHtml = (items) =>
  items.length ? `<ul class="skills-items">${items.join('')}</ul>` : '';

// The notes, in order: the draft's field, and the words on its button.
const NOTE_BUTTONS = [
  ['debrief', 'Debrief'],
  ['quotes', 'Memorable quote'],
  ['notes', 'Note'],
  ['lesson', 'Team lesson'],
  ['privateNotes', 'Private note'],
];

// The padlock of the private notes, on their box and their button (SK-CP).
const LOCK_ICON = `<svg class="log-note__lock" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect
  x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>`;

/**
 * One of the notes once its button is tapped (SK-CB): its name and `body`. An empty one has an × that
 * brings the button back (quotes have their own ×); it hides once something is typed. The private notes
 * have a colour of their own and a padlock.
 */
export function noteHtml(draft, field, label, body) {
  if (!isNoteOpen(draft, field)) return '';
  const close =
    field !== 'quotes' && canCloseNote(draft, field)
      ? `<button class="skills-remove log-note__close" type="button" data-action="skills-note-close"
          data-field="${field}" aria-label="Put ${label.replace('?', '').toLowerCase()} away">×</button>`
      : '';
  const isPrivate = field === 'privateNotes';
  return `<div class="log-note${isPrivate ? ' log-note--private' : ''}"><div class="log-note__top"><h3 class="log-subheading"
    id="skills-form-${field}">${isPrivate ? LOCK_ICON : ''}${label}</h3>${close}</div><div class="skills-fold-body"
    id="skills-${field}-body">${body}</div></div>`;
}

/**
 * A one-line free-text box (owner, 21 Dec 2026): every typed note on the form looks the same,
 * with grey hint text and no outline (SK-CE). `field` is its data-skills-text.
 */
const fieldHtml = (field, text, spoken, data = '', placeholder = 'Add note') =>
  `<input class="text-input skills-field" type="text" maxlength="200" data-skills-text="${field}"
    ${data} value="${escapeHtml(text || '')}" aria-label="${spoken}" placeholder="${placeholder}">`;

/**
 * A section (SK-CJ): its heading, then its rows. The heading's name folds them away and opens them
 * again, by `part` in the draft's `folded`; with no `body` there is nothing to fold. `count` is how many
 * things it holds, `end` what is at the right of the heading (a note, or a plus).
 */
function sectionHtml(draft, part, label, body, { count = 0, end = '', extraClass = '' } = {}) {
  const id = `skills-form-${part}`;
  const isOpen = !(draft.folded || {})[part];
  const name = `<span>${label}</span>${count ? `<small class="log-fold__count">${count}</small>` : ''}`;
  if (!body) {
    return `<section class="skills-section${extraClass}" aria-labelledby="${id}"><div
      class="log-heading"><h2 class="skills-label" id="${id}">${name}</h2>${end}</div></section>`;
  }
  return `<section class="skills-section${extraClass}" aria-labelledby="${id}"><div class="log-heading"><h2
    class="skills-label" id="${id}"><button class="log-fold" type="button" data-action="skills-fold"
    data-part="${part}" aria-expanded="${isOpen}" aria-controls="${id}-body">${name}${CHEVRON}</button></h2>${end}</div><div
    class="skills-panel" id="${id}-body"${isOpen ? '' : ' hidden'}>${isOpen ? body : ''}</div></section>`;
}

/** A few quiet words at the right of a section's heading. */
const headingNoteHtml = (text) => `<small class="log-heading__note">${text}</small>`;

/** Job, Simulation or Scenario, as a three-way switch. */
function typeSwitchHtml(draft) {
  const button = (type) => `<button class="skills-type" type="button" data-action="skills-type"
    data-type="${type}" aria-pressed="${draft.type === type}">${ENTRY_TYPE_NAMES[type].tab}</button>`;
  return `<div class="skills-types" ${barHtml('type', TYPES.length, TYPES.indexOf(draft.type))} role="group" aria-label="Entry type">${TYPES.map(button).join('')}</div>`;
}

/** The date and time (filled in, editable, SK-C) as a local datetime value. */
function localDateTime(time) {
  if (!Number.isFinite(time)) return ''; // emptied: Save asks for it (F39)
  const date = new Date(time);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(time - offset).toISOString().slice(0, 16);
}

const BASICS_HEADINGS = {
  [ENTRY_TYPE.JOB]: 'The job',
  [ENTRY_TYPE.SIMULATION]: 'The simulation',
  [ENTRY_TYPE.SCENARIO]: 'When',
};
/** An entry as a noun, for the lines about the others on it: "job" or "simulation". */
const nounOf = ({ type }) => (type === ENTRY_TYPE.SIMULATION ? 'simulation' : 'job');

/**
 * When: the date and the time as two pills to look at, under the phone's own box for both (its
 * picker unchanged), which is see-through and takes the tap (SK-CE, styles/app.css).
 */
function whenHtml(time) {
  const date = new Date(time);
  const isSet = Number.isFinite(time); // emptied: Save asks for it (F39)
  const day = isSet ? date.toLocaleDateString('en-NZ', { ...DAY_MONTH, year: 'numeric' }) : 'Date';
  const clock = isSet
    ? date.toLocaleTimeString('en-NZ', { hour: 'numeric', minute: '2-digit' })
    : 'Time';
  const pills = [day, clock].map((text) => `<span class="log-when__pill">${text}</span>`).join('');
  return `<div class="skills-line skills-line--stack skills-line--bar"><label class="skills-line__label"
    for="skills-date">When</label><span class="log-when"><span class="log-when__pills" aria-hidden="true">${pills}</span><input
    class="log-when__input" id="skills-date" type="datetime-local" value="${localDateTime(time)}"></span></div>`;
}

/** The job: when, for a Job your crew position (SK-E), and the others there (SK-AW, SK-BI). */
function basicsHtml(draft) {
  const when = whenHtml(draft.at);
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
    crew = `${barRowHtml(
      'Your role',
      segmentBarHtml('Your role', segments, CREW_POSITIONS.length, position),
    )}`;
  }
  const people = canHavePeople(draft.type) ? peopleHtml(draft) : '';
  const heading = BASICS_HEADINGS[draft.type];
  return sectionHtml(draft, 'job', heading, `${when}${crew}${people}`, {
    extraClass: ' skills-basics-section',
  });
}

/** What saving does for the others on a Job, in a line, or '' when nobody has an account. */
function peopleNote(draft) {
  if (draft.debrief) {
    return 'Saved for both of you: it goes into both skills logs and Mentoring › Debriefs. Each of you adds the patient details on your own phone.';
  }
  const writer = draft.people.find((person) => person.from);
  if (writer)
    return `${escapeHtml(writer.name || 'Someone')} logged this ${nounOf(draft)} with you.${
      draft.sharedJobId ? ` ${supervisedLine(draft.skills)}` : ''
    }`;
  const filledIn = draft.isCrewFilledIn
    ? 'Filled in from your last job this shift: take anyone off who wasn’t there. '
    : '';
  if (!draft.people.some(hasAccount)) return filledIn;
  return `${filledIn}When you save, those with an account are asked to add it to their own log.`;
}

// A Simulation names what the others are for: a skill there is often watched and signed off.
const ADD_PEOPLE = {
  [ENTRY_TYPE.JOB]: 'Add people on this job',
  [ENTRY_TYPE.SIMULATION]: 'Add who supervised or took part',
};

/**
 * The others on a Job or in a Simulation (SK-AW, SK-BI): each name with ×, then a button to add another. The person who logged
 * a job and offered it has no ×; a debrief of a pair stays with the pair.
 */
function peopleHtml(draft) {
  const names = draft.people
    .map((person) => {
      const name = escapeHtml(person.name || 'Someone');
      const remove =
        person.from || openedAsDebrief(draft)
          ? ''
          : `<button class="skills-remove" type="button" data-action="skills-remove-person"
              data-person="${escapeHtml(person.id)}" aria-label="Take ${name} off this ${nounOf(draft)}">×</button>`;
      return `<li class="skills-item__top"><b class="skills-person">${name}</b>${remove}</li>`;
    })
    .join('');
  const note = peopleNote(draft);
  const list = names
    ? `<div class="skills-line skills-line--stack"><span class="skills-line__label">Also
        ${draft.type === ENTRY_TYPE.SIMULATION ? 'in this simulation' : 'on this job'}</span><ul class="skills-people">${names}</ul>${note ? `<small class="skills-note">${note}</small>` : ''}</div>`
    : '';
  const add = openedAsDebrief(draft)
    ? ''
    : addButtonHtml(
        draft.people.length ? 'Add another person' : ADD_PEOPLE[draft.type],
        'data-action="skills-picker" data-picker="person"',
      );
  return `${list}${crewOfThreeHtml(draft)}${add}`;
}

/** "Three of us today" (SK-BS), on a new entry with two others: both are filled in next time. */
const crewOfThreeHtml = (draft) =>
  state.isAccount &&
  draft.people.length === 2 &&
  !draft.entryId &&
  !draft.sharedJobId &&
  !draft.debrief
    ? switchRowHtml('Three of us today', draft.isCrewOfThree, 'skills-crew-three')
    : '';

/**
 * The search for someone on the job (owner, 21 Dec 2026): your mentors, mentees and team as you
 * type their name; anyone else by their whole email, or by name only (SK-AW); and a sign-up link
 * for someone without the app. The demo has no account to look people up with: names only.
 */
function personPickerHtml(draft) {
  const search = (state.pickerSearch['skills-person'] || '').trim();
  const list = state.isAccount ? crewPeople() : [];
  const taken = [state.trackerKey, ...draft.people.map((person) => person.id)];
  const rows =
    list === null
      ? '<li class="skills-note">Finding your mentors, mentees and team…</li>'
      : matchingPeople(list, search, taken)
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
  if (found && taken.includes(found.person)) {
    lookup = `<li class="skills-note" role="status">They’re already on this ${nounOf(draft)}.</li>`;
  } else if (found && found.person) {
    lookup = `<li><button class="picker-row picker-row--plain" type="button"
      data-action="skills-pick-person" data-person="${escapeHtml(found.person)}"
      data-name="${escapeHtml(found.name || '')}"><span class="picker-row__title">${escapeHtml(
        found.name || search,
      )}</span></button></li>`;
  } else if (typeof found === 'string') {
    lookup = `<li class="skills-note" role="status">${escapeHtml(found)}</li>`;
  } else if (isEmailAddress(search) && state.isAccount) {
    lookup = `<li><button class="picker-row picker-row--plain" type="button"
      data-action="skills-find-email"><span class="picker-row__title">Find
      ${escapeHtml(search)}</span></button></li>`;
  }
  const byName =
    search && !search.includes('@')
      ? `<li><button class="picker-row picker-row--plain" type="button"
          data-action="skills-name-person"><span class="picker-row__title">Add “${escapeHtml(search)}” by
          name only</span></button></li>`
      : '';
  const hint = state.isAccount
    ? 'Type a name, or their whole email to find anyone with an account. No account? Type any name and add it by name only.'
    : 'Type their name to add them.';
  return `<input class="text-input picker-search" id="skills-person-search" type="search"
    autocomplete="off" data-picker="skills-person" value="${escapeHtml(search)}"
    aria-label="Name or email" placeholder="Name, or their whole email">
    ${search ? '' : `<p class="skills-note">${hint}</p>`}
    <ul class="picker-groups">${lookup}${rows}${byName}</ul>
    <div class="skills-card skills-invite"><p><b>Not on the app?</b> Send them the link to make an
    account, then add them here.</p><button class="skills-small-button" type="button"
    data-action="skills-invite">Share the sign-up link</button>${
      draft.personMessage
        ? `<p class="skills-note" role="status">${escapeHtml(draft.personMessage)}</p>`
        : ''
    }</div>`;
}

/** The name of a person on the Job as the form shows them: "You", or their name. */
function nameOnJob(who, draft, you = 'You') {
  if (who === ME) return you;
  const person = draft.people.find((candidate) => candidate.id === who);
  return (person && person.name) || 'Someone';
}

/**
 * One person's part in a skill as a row (SK-AW): did it, did it supervised by one of the others,
 * or witnessed it. Someone with no part of their own shows as supervising when they are, and is
 * not offered as supervised by the person they supervise (SK-CG).
 */
function partRowHtml(item, index, who, draft) {
  const everyone = [ME, ...draft.people.map((person) => person.id)];
  const isSupervising = item.doers.some((doer) => doer.by === who);
  const part = partOf(item, who);
  // An older entry may hold both ways round: what is chosen there still shows.
  const canSupervise = (other) =>
    other !== who &&
    (partOf(item, other) !== `${PART.DID}:${who}` || part === `${PART.DID}:${other}`);
  const options = [
    [PART.NONE, isSupervising ? 'Supervising' : 'Not involved'],
    [PART.DID, 'Did it'],
    ...everyone
      .filter(canSupervise)
      .map((other) => [
        `${PART.DID}:${other}`,
        `Did it, supervised by ${nameOnJob(other, draft, 'you')}`,
      ]),
    [PART.WITNESSED, 'Witnessed it'],
  ]
    .map(
      ([value, label]) =>
        `<option value="${escapeHtml(value)}"${value === part ? ' selected' : ''}>${escapeHtml(label)}</option>`,
    )
    .join('');
  return `<label class="skills-part"><span>${escapeHtml(nameOnJob(who, draft))}</span><select
    class="skills-part__select" data-skills-part="${escapeHtml(who)}" data-index="${index}">${options}</select></label>`;
}

/** One person's attempts at a skill and whether it worked. */
function attemptsHtml(doer, index, draft) {
  const data = `data-index="${index}" data-who="${escapeHtml(doer.who)}"`;
  const whose = draft.people.length ? ` for ${escapeHtml(nameOnJob(doer.who, draft, 'you'))}` : '';
  return `<div class="skills-item__controls"><span class="skills-stepper"><button type="button"
      data-action="skills-attempts" ${data} data-step="-1" aria-label="One fewer attempt${whose}">−</button><span>${plural(
        doer.attempts,
        'attempt',
      )}</span><button type="button" data-action="skills-attempts" ${data} data-step="1"
      aria-label="One more attempt${whose}">+</button></span>${switchRowHtml(
        'Successful',
        doer.success,
        'skills-success',
        data,
        ' skills-switch-row--compact',
      )}</div>`;
}

/**
 * Who did a skill and how it went (SK-AW): on your own, your attempts alone; with others
 * there, a row per person, with attempts under each who did it.
 */
function whoHtml(item, index, draft) {
  const doerOf = (who) => item.doers.find((doer) => doer.who === who);
  if (!canHavePeople(draft.type) || !draft.people.length) {
    return attemptsHtml(doerOf(ME) || item.doers[0], index, draft);
  }
  return [ME, ...draft.people.map((person) => person.id)]
    .map((who) => {
      const doer = doerOf(who);
      return `${partRowHtml(item, index, who, draft)}${doer ? attemptsHtml(doer, index, draft) : ''}`;
    })
    .join('');
}

/** One skill in the draft: who did it and how it went, or "talked through"; a note; remove. */
function skillItemHtml(item, index, draft) {
  const name = escapeHtml(skillName(item));
  const remove = `<button class="skills-remove" type="button" data-action="skills-remove-skill"
    data-index="${index}" aria-label="Remove ${name}">×</button>`;
  if (draft.type === ENTRY_TYPE.SCENARIO) {
    return `<li class="skills-item"><div class="skills-item__top"><b>${name}</b><small>Talked
      through</small>${remove}</div></li>`;
  }
  return `<li class="skills-item"><div class="skills-item__top"><b>${name}</b>${remove}</div>
    ${whoHtml(item, index, draft)}${fieldHtml(
      'complication',
      item.complication,
      `Note for ${name}`,
      `data-index="${index}"`,
    )}</li>`;
}

/** The skills and techniques chosen (SK-T). */
const skillsAddedHtml = (draft) =>
  kindHtml(
    draft,
    'skill',
    'Skills and techniques',
    draft.skills.length,
    itemsHtml(draft.skills.map((item, index) => skillItemHtml(item, index, draft))),
  );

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

/** The medicines chosen (none in a Simulation). */
const medicinesAddedHtml = (draft) =>
  draft.type === ENTRY_TYPE.SIMULATION
    ? ''
    : kindHtml(
        draft,
        'medicine',
        'Medicines',
        draft.meds.length,
        itemsHtml(draft.meds.map(medicineItemHtml)),
      );

/**
 * One guideline used: its link, "Add to learn" (SK-I, SK-AL) and a note (in place of "Deviated?",
 * kept as the guideline's `why`).
 */
function guidelineItemHtml(id, draft) {
  const flags = guidelineFlags(draft, id);
  const data = `data-guideline="${escapeHtml(id)}"`;
  const guideline = guidelineById(id);
  const remove = `<button class="skills-remove" type="button" data-action="skills-remove-guideline"
    ${data} aria-label="Remove this guideline">×</button>`;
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
    aria-label="Take it off this Learn next list">×</button></div></li>`;
}

// The pages a picker opens (as Choose skills, SK-T): their titles and, for guidelines, the action
// a row takes and the search's name.
const PICKER_PAGES = {
  medicine: { title: 'Find a medicine' },
  guideline: { title: 'Add a guideline used', action: 'skills-add-guideline' },
  learn: { title: 'Add to Learn next', action: 'skills-add-learn' },
  person: { title: 'Add someone' },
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

/** Guidelines used: linked from the skills and medicines, and any added by hand. */
function guidelinesAddedHtml(draft) {
  const ids = linkedGuidelineIds(draft);
  const items = itemsHtml(ids.map((id) => guidelineItemHtml(id, draft)));
  return kindHtml(draft, 'guideline', 'Guidelines used', ids.length, items);
}

/** Guidelines to learn (SK-AL): any guideline, used or not; on saving, the new ones go into Learn next. */
function learnAddedHtml(draft) {
  const usedIds = linkedGuidelineIds(draft);
  const ids = learnGuidelineIds(draft);
  const added = ids.length
    ? `<p class="skills-note">They go into Learn next when you save.</p>${itemsHtml(
        ids.map((id) => learnItemHtml(id, usedIds)),
      )}`
    : '';
  return kindHtml(draft, 'learn', 'Learn next', ids.length, added);
}

/** What was done: a section for each kind (SK-CJ). */
const doneHtml = (draft) =>
  [skillsAddedHtml, medicinesAddedHtml, guidelinesAddedHtml, learnAddedHtml]
    .map((kind) => kind(draft))
    .join('');

/** A Simulation's optional setting (SK-A), its bar straight under the heading (SK-CD). */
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
    draft,
    'where',
    'Where',
    segmentBarHtml(
      'Setting',
      settings,
      SIMULATION_SETTINGS.length,
      SIMULATION_SETTINGS.findIndex((setting) => setting.id === draft.setting),
    ),
    { end: headingNoteHtml('Optional') },
  );
}

/**
 * One patient field as a full-width bar under its label (SK-AF, SK-AO). An item's `short` is shown
 * when the full name would not fit; the full name is still read out.
 */
function patientBarHtml(label, items, field, value, rowHtml = barRowHtml) {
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
  return rowHtml(label, segmentBarHtml(label, segments, items.length, chosen));
}

/** The status codes 0 to 4 (SK-F). */
const statusItems = STATUS_CODES.map((code) => ({ id: code, name: code }));

/**
 * The outcome (SK-M) as an in-line list (SK-AS), folded to its box until tapped (SK-CA); then status at hospital after a transport (SK-F).
 */
function outcomeHtml(draft) {
  const patient = draft.patient;
  const outcome = OUTCOMES.find((candidate) => candidate.id === patient.outcome);
  const open = Boolean(draft.outcomeOpen);
  const options = OUTCOMES.map(
    (item) => `<button class="skills-option" type="button" data-action="skills-outcome"
      data-value="${item.id}" aria-pressed="${item.id === patient.outcome}"><span
      class="skills-option__tick" aria-hidden="true"></span>${escapeHtml(item.name)}</button>`,
  ).join('');
  const atHospital =
    outcome && outcome.toHospital
      ? patientBarHtml('Status at hospital', statusItems, 'statusHospital', patient.statusHospital)
      : '';
  return `<div class="skills-line skills-line--stack skills-line--bar"><span class="skills-line__label"
    id="skills-outcome-label">Outcome</span><button class="log-select" id="skills-outcome-value" type="button"
    data-action="skills-outcome-open" aria-expanded="${open}" aria-controls="skills-outcomes"
    aria-labelledby="skills-outcome-label skills-outcome-value"><span>${
      outcome ? escapeHtml(outcome.name) : 'Choose'
    }</span>${CHEVRON}</button></div><div class="skills-options" id="skills-outcomes" role="group" aria-label="Outcome"${
      open ? '' : ' hidden'
    }>${open ? options : ''}</div>${atHospital}`;
}

/** A Job's patient: age band, sex, complaint, status, outcome; on this phone only (SK-K). */
function patientHtml(draft) {
  if (draft.type !== ENTRY_TYPE.JOB) return '';
  const patient = draft.patient;
  const childBands =
    patient.ageBand === CHILD_BAND
      ? patientBarHtml('Years', CHILD_AGE_BANDS, 'childBand', patient.childBand, stackRowHtml)
      : '';
  return sectionHtml(
    draft,
    'patient',
    'Patient',
    `${patientBarHtml('Age', AGE_BANDS, 'ageBand', patient.ageBand)}${childBands}
    ${patientBarHtml('Sex', SEXES, 'sex', patient.sex)}
    <div class="skills-line">${fieldHtml(
      'complaint',
      patient.complaint,
      'Chief complaint or working impression',
      '',
      'Working impression',
    )}</div>
    ${patientBarHtml('Status on scene', statusItems, 'statusScene', patient.statusScene)}
    ${outcomeHtml(draft)}
    <p class="skills-panel__note">Kept nowhere else: gone if the phone is lost or the app’s data is cleared.</p>`,
    { end: headingNoteHtml('Optional, stays on this phone'), extraClass: ' skills-patient' },
  );
}

/** Above the form when it holds someone's change to a job you share (SK-BX): what, and what to do. */
const updateNoteHtml = ({ updatedTo }) =>
  updatedTo
    ? `<p class="skills-from-scenario">${escapeHtml(updatedTo.name)}’s change is filled in. ${escapeHtml(
        updatedTo.words,
      )} What you added is still here. ${
        updatedTo.isCut
          ? 'Not everything they wrote fits: shorten yours to make room, or ask them. '
          : ''
      }Save to update yours, or Close to decide later.</p>`
    : '';

/** A line about the lock, with a padlock (feature 51). */
export const lockNoteHtml = (words) => `<p class="log-lock">${LOCK_ICON}<span>${words}</span></p>`;

/** Above the form: until when the entry can be changed, or what can still be done once it has locked. */
function formLockHtml(draft) {
  const isSaved = draft.entryId || (draft.debrief && draft.debrief.item);
  if (!isSaved) {
    return draft.offeredEntryId && lockStage(draft) !== LOCK_STAGE.OPEN
      ? lockNoteHtml(`This job has locked. You can correct it once, as you add it, and only in your
          copy. After that you have 24 hours to change your own patient details and private notes.`)
      : '';
  }
  const time = draft.isOwnPart ? ownPartLocksAt(draft) : locksAt(draft);
  return lockNoteHtml(
    isDraftLocked(draft)
      ? `This has just locked. You can save your changes once, until ${lockTimeInWords(time + LATE_SAVE_MS)}.`
      : `You can change this until ${lockTimeInWords(time)}.`,
  );
}

/** The scenario this entry was made from (SK-B), above the form. */
function scenarioNoteHtml(draft) {
  if (draft.type !== ENTRY_TYPE.SCENARIO || !draft.scenarioId || draft.entryId) return '';
  return `<p class="skills-from-scenario">From the verbal scenario you just finished: its guidelines are
    linked and the skills it covers are marked talked through. Remove any you didn’t cover.</p>`;
}

/** A free-text box filling its row, for a whole section's notes. */
const boxHtml = (field, text, labelId, placeholder, rows = 2) =>
  `<div class="skills-line skills-line--field"><textarea class="skills-field skills-notes" rows="${rows}"
    maxlength="${MAX_SKILL_LOG_NOTES}" data-skills-text="${field}" aria-labelledby="${labelId}"
    placeholder="${placeholder}">${escapeHtml(text || '')}</textarea></div>`;

/** Additional notes, free text, synced with the entry (SK-AJ). */
const notesHtml = (draft) =>
  noteHtml(
    draft,
    'notes',
    'Additional notes',
    boxHtml('notes', draft.notes, 'skills-form-notes', 'Anything else worth remembering'),
  );

/**
 * "Lesson for the team?" (owner, 21 Dec 2026): free text kept with the entry. The box itself says
 * that lessons are worth sharing and that the learner does it: the app sends it nowhere (SK-AS).
 */
const lessonHtml = (draft) =>
  noteHtml(
    draft,
    'lesson',
    'Lesson for the team?',
    boxHtml(
      'lesson',
      draft.lesson,
      'skills-form-lesson',
      'Lessons are worth sharing with your clinical leaders. You need to share this yourself: the app doesn’t send it to them.',
      3, // the lines its hint takes
    ),
  );

/** Private notes (SK-CO): the one part of a job with others that they never see. */
const privateNotesHtml = (draft) =>
  noteHtml(
    draft,
    'privateNotes',
    'Private notes',
    `${boxHtml('privateNotes', draft.privateNotes, 'skills-form-privateNotes', 'Just for you')}
    <p class="skills-note skills-panel__note">Only you see these in the app. They’re never shared.</p>`,
  );

/** Whether the notes are shared, at the right of their heading: with whom, or that they are optional. */
function notesHeadingText(draft) {
  const others = canHavePeople(draft.type) ? draft.people.filter(hasAccount) : [];
  return others.length ? `Shared with ${escapeHtml(othersNamed({ people: others }))}` : 'Optional';
}

/** What to write down, all optional (SK-CB): the notes opened, then a button for each of the rest. */
function writtenHtml(draft) {
  const buttons = NOTE_BUTTONS.filter(
    ([field]) =>
      !isNoteOpen(draft, field) && (field !== 'debrief' || draft.type === ENTRY_TYPE.JOB),
  ).map(([field, label]) =>
    addButtonHtml(
      label,
      `data-action="skills-note-open" data-field="${field}"`,
      `Add a ${label.toLowerCase()}`,
      field === 'privateNotes' ? LOCK_ICON : '',
    ),
  );
  return sectionHtml(
    draft,
    'written',
    'Notes',
    `${debriefNotesHtml(draft)}${quotesSectionHtml(draft)}${notesHtml(draft)}${lessonHtml(draft)}${privateNotesHtml(draft)}${addGridHtml(buttons)}`,
    { end: headingNoteHtml(notesHeadingText(draft)) },
  );
}

/** The others on a Job by name, as "Kim" or "Kim and Sam". */
const othersNamed = (draft) =>
  draft.people.map((person) => person.name || 'someone').join(' and ') || 'nobody';

/**
 * "Share with Kim" (SK-AT), for a Job with someone who has an account: off, the debrief stays in
 * this log. A saved debrief of a pair is always shared, and a job offered to you is never offered on.
 */
function debriefShareHtml(draft) {
  const { people, debrief } = draft;
  if (!people.some(hasAccount) || wasOffered(people) || (debrief && debrief.item)) return '';
  const note = draft.debriefing
    ? ''
    : '<p class="skills-note skills-panel__note">Kept in your log only.</p>';
  const problem = draft.debriefMessage
    ? `<p class="skills-message skills-message--error skills-panel__note" role="alert">${escapeHtml(draft.debriefMessage)}</p>`
    : '';
  const label = `Share with ${othersNamed({ people: people.filter(hasAccount) })}`;
  return `${switchRowHtml(label, draft.debriefing, 'skills-debriefing')}${note}${problem}`;
}

/**
 * A Job's optional debrief (SK-AS, SK-AT), once + Debrief is tapped: a box under each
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
        data-skills-text="debrief-note" data-index="${index}" placeholder=" ">${escapeHtml(note.text)}</textarea></label>`,
    )
    .join('');
  return noteHtml(
    draft,
    'debrief',
    'Debrief notes',
    `${debriefShareHtml(draft)}${boxes}${structure}`,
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

/** What the entry holds, for the line above Save: "2 skills, 1 medicine", or its lesser parts. */
function heldText(draft) {
  const count = (list, one) => (list.length ? plural(list.length, one) : '');
  const main = [count(draft.skills, 'skill'), count(draft.meds, 'medicine')].filter(Boolean);
  if (main.length) return main.join(', ');
  const used = count(linkedGuidelineIds(draft), 'guideline');
  if (used) return used;
  return learnGuidelineIds(draft).length ? 'guidelines to learn' : 'debrief notes';
}

/** The line above Save (SK-BV): whether anything is still to be saved, and what. */
export function saveStatusText(draft) {
  const isSaved = draft.entryId || (draft.debrief && draft.debrief.item);
  if (isSaved) return hasUnfinishedDraft() ? 'Your changes are not saved yet' : 'No changes yet';
  if (draftHasContent(draft)) return `Not saved yet: ${heldText(draft)}`;
  const isJob = draft.type === ENTRY_TYPE.JOB;
  return `To save, add a skill, ${isJob ? 'medicine, guideline or debrief' : 'medicine or guideline'}.`;
}

/** Save, pinned to the foot of the screen while the form scrolls (SK-AO), beside what is not saved. */
const saveBarHtml = (draft, label) =>
  `<div class="skills-save-bar"><p class="skills-save-status">${escapeHtml(saveStatusText(draft))}</p><button class="skills-save" type="button" data-action="skills-save"
    ${draftHasContent(draft) ? '' : 'aria-disabled="true"'}>${label}</button></div>`;

/** An error from saving, read out at once. */
const formMessageHtml = (draft) =>
  draft.message
    ? `<p class="skills-message skills-message--error" role="alert">${escapeHtml(draft.message)}</p>`
    : '';

// Said before anything is typed on the demo, where saving asks for an account (GA-L).
const DEMO_NOTE = '<p class="skills-note">Have a look round: saving an entry needs an account.</p>';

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

/** The form's title: whose debrief, this person's own part of a locked entry, or an entry and its type. */
function formTitleHtml(draft) {
  if (openedAsDebrief(draft)) return `Debrief with ${escapeHtml(draft.debrief.otherName)}`;
  if (draft.isOwnPart) return 'Your own part';
  return `${draft.entryId ? 'Edit entry' : 'New entry'}<span class="log-header__type"> · ${
    ENTRY_TYPE_NAMES[draft.type].tab
  }</span>`;
}

/** Where Close leads: the screen the form is opened from. */
function closeAddress(draft) {
  if (draft.isOwnPart) return `#${SKILL_ENTRY_HASH}/${escapeHtml(draft.entryId)}`;
  const isFromMentoring = openedAsDebrief(draft) && draft.debrief.from === 'mentoring';
  return isFromMentoring ? '#mentoring/debriefs' : `#${SKILLS_HASH}`;
}

/**
 * The form's own header (SK-BV, SK-CB): Close, then its title, which stay at the top, over the type
 * switch, which scrolls away; the title then says the type instead (styles/app.css).
 */
function formHeaderHtml(draft) {
  const isDebrief = openedAsDebrief(draft);
  const closesTo = closeAddress(draft);
  const types =
    isDebrief || draft.isOwnPart
      ? ''
      : `<div class="skills-screen log-header__types">${typeSwitchHtml(draft)}</div>`;
  return `<header class="log-header"><button class="log-header__close" type="button"
    data-action="skills-close" data-to="${closesTo}">Close</button><h1 class="skills-form__title">${formTitleHtml(draft)}</h1></header>${types}`;
}

/** The form for a locked entry's own part (feature 51): the patient details and private notes only. */
function renderOwnPart(draft) {
  const open = 'data-action="skills-note-open" data-field="privateNotes"';
  const privateNotes =
    privateNotesHtml(draft) ||
    addGridHtml([addButtonHtml('Private note', open, 'Add a private note', LOCK_ICON)]);
  app.innerHTML = `${formHeaderHtml(draft)}
    <main class="page-padding skills-screen skills-form skills-log-form">${formLockHtml(draft)}${patientHtml(draft)}
    ${sectionHtml(draft, 'written', 'Notes', privateNotes)}
    <div class="skills-footer">${NOTICE}${formMessageHtml(draft)}</div>${saveBarHtml(draft, 'Save')}</main>`;
}

/**
 * Draws the entry form for state.skillDraft. There is one form: a mentoring debrief is this Job
 * form with its debrief section open and shared, so a change here shows in both (SK-AS).
 */
export function renderSkillForm() {
  const draft = state.skillDraft;
  if (draft.isOwnPart) {
    renderOwnPart(draft);
    return;
  }
  if (draft.picker === 'skill') {
    app.innerHTML = skillsPageHtml(draft);
    return;
  }
  if (PICKER_PAGES[draft.picker]) {
    app.innerHTML = pickerPageHtml(draft);
    return;
  }
  app.innerHTML = `${formHeaderHtml(draft)}
    <main class="page-padding skills-screen skills-form skills-log-form">
    ${state.isAccount ? '' : DEMO_NOTE}${formLockHtml(draft)}${updateNoteHtml(draft)}${scenarioNoteHtml(draft)}${basicsHtml(draft)}${patientHtml(draft)}
    ${doneHtml(draft)}${simulationHtml(draft)}${writtenHtml(draft)}${footerHtml(draft)}</main>`;
}
