/*
 * The Skills home (feature 30, SK-AI, docs/skills-log.md), in the Focus layout the owner chose
 * (like Duolingo): the skill most worth practising next, the last three jobs, the table of what
 * was used (SK-BF, practiceTableView.js), then a short menu of rows that each open a page. Drawn from the state and the log entries.
 * Depends on state.js, logic.js, skillsLogState.js, skillsView.js, skillsExtrasView.js,
 * skillsQuotesView.js, practiceTableView.js and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import { dueNow, patientCount } from '../skillsLogState.js';
import {
  nudgesHtml,
  nudgeRowHtml,
  filterHtml,
  entriesHtml,
  entrySearchHtml,
  entryRowHtml,
} from './skillsView.js';
import { quotesPageHtml, quotesSummary } from './skillsQuotesView.js';
import { statsHtml, targetsPageHtml, targetsSetText } from './skillsExtrasView.js';
import { practiceTableHtml, itemOf, itemPageHtml } from './practiceTableView.js';
import { RECENT_JOBS, ENTRY_TYPE, SKILLS_HASH } from '../constants.js';

/* ---------- The sections as pages ---------- */

/** What each page is called, and draws; its address is #skills/<its key>. */
const PAGES = {
  refresh: { title: 'Worth a refresh', body: (entries, activity) => nudgesHtml(activity) },
  entries: {
    title: 'All entries',
    body: (entries) => `${entrySearchHtml()}${filterHtml()}${entriesHtml(entries)}`,
  },
  quotes: { title: 'Memorable quotes', body: (entries) => quotesPageHtml(entries) },
  targets: { title: 'Skills to keep up', body: () => targetsPageHtml() },
  stats: { title: 'Your numbers', body: (entries) => statsHtml(entries) },
};

/** The page an address names (#skills/entries, #skills/skill/io), or '' for the Skills home. */
export const skillsPageOf = (address) => {
  const page = address.slice(SKILLS_HASH.length + 1);
  return PAGES[page] || itemOf(page) ? page : '';
};

/** True while the Skills tab itself (its home or one of its pages) is showing, not the form. */
export const isSkillsShowing = () => /^#skills(\/|$)/.test(location.hash);

/**
 * A section as a page of its own, with the way back to the Skills home; `notices` (a saved
 * line) show under its title.
 */
export function skillsSubpageHtml(entries, activity, notices = '') {
  const item = itemOf(state.skillsPage);
  const page = item
    ? { title: item.name, body: () => itemPageHtml(item, entries) }
    : PAGES[state.skillsPage];
  if (!page) return '';
  return `<a class="back-link" href="#${SKILLS_HASH}">‹ Skills</a><main class="page-padding
    skills-screen skills-subpage"><h1 class="skills-form__title">${escapeHtml(page.title)}</h1>${notices}${page.body(
      entries,
      activity,
    )}</main>`;
}

/** "1 entry", "3 entries". */
const entriesText = (count) => `${count} ${count === 1 ? 'entry' : 'entries'}`;

/** The one skill most worth practising next, or a note that nothing is due. */
function nextUpHtml(activity) {
  const nudges = dueNow(activity);
  const more =
    nudges.length > 1
      ? `<a class="skills-small-button" href="#${SKILLS_HASH}/refresh">${nudges.length - 1} more due ›</a>`
      : '';
  const body = nudges.length
    ? `<ul class="skills-nudges">${nudgeRowHtml(nudges[0], activity)}</ul>${more}`
    : '<p class="skills-note">All caught up: nothing is due for a refresh.</p>';
  return `<section class="skills-block skills-next" aria-labelledby="skills-next-title"><h2
    class="skills-label" id="skills-next-title">Next up</h2>${body}</section>`;
}

/** The last three jobs (SK-AW); practice and scenarios are under All entries. */
function recentHtml(entries) {
  const jobs = entries.filter((entry) => entry.type === ENTRY_TYPE.JOB).slice(0, RECENT_JOBS);
  const body = jobs.length
    ? `<ul class="skills-list">${jobs.map(entryRowHtml).join('')}</ul>`
    : '<p class="skills-note">No jobs logged yet.</p>';
  return `<section class="skills-block" aria-labelledby="skills-recent-title"><h2 class="skills-label"
    id="skills-recent-title">Recent activity</h2>${body}</section>`;
}

/**
 * The short menu: a row per page, with its summary. With nothing logged yet, only the skills to keep
 * up, which can be chosen first.
 */
function menuHtml(entries) {
  const targets = ['targets', 'Skills to keep up', targetsSetText()];
  const pages = [
    ['entries', 'All entries', entriesText(entries.length)],
    ['quotes', 'Memorable quotes', quotesSummary(entries)],
    targets,
    ['stats', 'Your numbers', 'Success and entries per month'],
  ];
  const rows = (entries.length ? pages : [targets])
    .map(
      ([page, title, summary]) =>
        `<li><a class="skills-menu-row" href="#${SKILLS_HASH}/${page}"><span><b>${title}</b><small>${escapeHtml(
          summary,
        )}</small></span><span aria-hidden="true">›</span></a></li>`,
    )
    .join('');
  return `<section class="skills-block" aria-labelledby="skills-more-title"><h2 class="skills-label"
    id="skills-more-title">More</h2><ul class="skills-menu">${rows}</ul></section>`;
}

/**
 * How many jobs have patient details on this phone and the button to clear them (F10), only while
 * there are some.
 */
function patientsHtml() {
  const count = state.isAccount ? patientCount() : 0;
  if (!count) return '';
  return `<section class="skills-block skills-patients"><p class="skills-note">This phone holds the patient
    details of ${plural(count, 'job')}. They are never sent anywhere, and they stay here after you sign
    out.</p><button class="skills-patients__clear" type="button" data-action="patients-clear">Clear patient
    details from this phone</button></section>`;
}

/** The foot of the Skills home, with or without entries: the menu, then the patient details. */
export const skillsFootHtml = (entries) => menuHtml(entries) + patientsHtml();

/** The Skills home below its header (SK-AI): next up, recent jobs and the table. */
export const skillsHomeHtml = (entries, activity) =>
  `${nextUpHtml(activity)}${recentHtml(entries)}${practiceTableHtml(entries)}`;
