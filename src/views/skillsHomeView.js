/*
 * The Skills home (feature 30, SK-AI, docs/skills-log.md), in the Focus layout the owner chose
 * (like Duolingo): the skill most worth practising next, the last three jobs, then a short menu
 * of rows that each open a page. Drawn from the state and the log entries.
 * Depends on state.js, logic.js, guidelines.js, skillsLog.js, skillsLogState.js, skillsView.js,
 * skillsExtrasView.js, content/skills-log.js and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml } from '../logic.js';
import { guidelines } from '../guidelines.js';
import { needsAttention, guidelineActivity } from '../skillsLog.js';
import { logSettings } from '../skillsLogState.js';
import { skillsLogSettings } from '../../content/skills-log.js';
import {
  nudgesHtml,
  nudgeRowHtml,
  allSkillsHtml,
  filterHtml,
  entriesHtml,
  entrySearchHtml,
  entryRowHtml,
} from './skillsView.js';
import { statsHtml, guidelinesMetHtml } from './skillsExtrasView.js';
import { RECENT_JOBS, ENTRY_TYPE, SKILLS_HASH } from '../constants.js';

/* ---------- The sections as pages ---------- */

/** What each page is called, and draws; its address is #skills/<its key>. */
const PAGES = {
  refresh: { title: 'Worth a refresh', body: (entries, activity) => nudgesHtml(activity) },
  skills: {
    title: 'All skills and techniques',
    body: (entries, activity) => allSkillsHtml(activity),
  },
  entries: {
    title: 'All entries',
    body: (entries) => `${entrySearchHtml()}${filterHtml()}${entriesHtml(entries)}`,
  },
  stats: { title: 'Your numbers', body: (entries) => statsHtml(entries) },
  guidelines: { title: 'Guidelines', body: (entries) => guidelinesMetHtml(entries) },
};

/** The page an address names (#skills/entries), or '' for the Skills home. */
export const skillsPageOf = (address) => {
  const page = address.slice(SKILLS_HASH.length + 1);
  return PAGES[page] ? page : '';
};

/** True while the Skills tab itself (its home or one of its pages) is showing, not the form. */
export const isSkillsShowing = () => /^#skills(\/|$)/.test(location.hash);

/**
 * A section as a page of its own, with the way back to the Skills home; `notices` (a saved
 * line) show under its title.
 */
export function skillsSubpageHtml(entries, activity, notices = '') {
  const page = PAGES[state.skillsPage];
  if (!page) return '';
  return `<a class="back-link" href="#${SKILLS_HASH}">‹ Skills</a><main class="page-padding
    skills-screen skills-subpage"><h1 class="skills-form__title">${page.title}</h1>${notices}${page.body(
      entries,
      activity,
    )}</main>`;
}

/** "1 entry", "3 entries". */
const entriesText = (count) => `${count} ${count === 1 ? 'entry' : 'entries'}`;

/** The one skill most worth practising next, or a note that nothing is due. */
function nextUpHtml(activity) {
  const nudges = needsAttention(activity, Date.now(), skillsLogSettings, logSettings().targets);
  const more =
    nudges.length > 1
      ? `<a class="skills-small-button" href="#${SKILLS_HASH}/refresh">${nudges.length - 1} more due ›</a>`
      : '';
  const body = nudges.length
    ? `<ul class="skills-nudges">${nudgeRowHtml(nudges[0], activity)}</ul>${more}`
    : '<p class="skills-note">All caught up: nothing is due for a refresh.</p>';
  return `<section class="skills-card skills-next" aria-labelledby="skills-next-title"><h2
    class="skills-label" id="skills-next-title">Next up</h2>${body}</section>`;
}

/** The last three jobs (SK-AW); practice and scenarios are under All entries. */
function recentHtml(entries) {
  const jobs = entries.filter((entry) => entry.type === ENTRY_TYPE.JOB).slice(0, RECENT_JOBS);
  const body = jobs.length
    ? `<ul class="skills-list">${jobs.map(entryRowHtml).join('')}</ul>`
    : '<p class="skills-note">No jobs logged yet.</p>';
  return `<section aria-labelledby="skills-recent-title"><h2 class="skills-label"
    id="skills-recent-title">Recent activity</h2>${body}</section>`;
}

/** The short menu: a row per page, with its summary. */
function menuHtml(entries, activity) {
  const met = guidelineActivity(entries);
  const metCount = guidelines.filter((guideline) => met.has(guideline.id)).length;
  const rows = [
    ['skills', 'All skills and techniques', `${Object.keys(activity).length} logged`],
    ['entries', 'All entries', entriesText(entries.length)],
    ['stats', 'Your numbers', 'Success and entries per month'],
    ['guidelines', 'Guidelines', `${metCount} of ${guidelines.length} used or talked through`],
  ]
    .map(
      ([page, title, summary]) =>
        `<li><a class="skills-menu-row" href="#${SKILLS_HASH}/${page}"><span><b>${title}</b><small>${escapeHtml(
          summary,
        )}</small></span><span aria-hidden="true">›</span></a></li>`,
    )
    .join('');
  return `<ul class="skills-menu">${rows}</ul>`;
}

/** The Skills home below its header (SK-AI): next up, recent jobs, then the menu. */
export const skillsHomeHtml = (entries, activity) =>
  `${nextUpHtml(activity)}${recentHtml(entries)}${menuHtml(entries, activity)}`;
