/*
 * The Skills home (feature 30, SK-AI, docs/skills-log.md), in the Focus layout the owner chose
 * (like Duolingo): the skill most worth practising next, the newest entries, then a short menu
 * of rows that each open a page. Drawn from the state and the log entries.
 * Depends on state.js, logic.js, skillsLog.js, skillsLogState.js, learningLog.js,
 * learningLogState.js, skillsView.js, skillsExtrasView.js, content/skills-log.js and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml } from '../logic.js';
import { needsAttention } from '../skillsLog.js';
import { logSettings } from '../skillsLogState.js';
import { apcYearOf, entriesInYear, yearTotals, hoursText } from '../learningLog.js';
import { learningEntries } from '../learningLogState.js';
import { skillsLogSettings } from '../../content/skills-log.js';
import {
  nudgesHtml,
  nudgeRowHtml,
  allSkillsHtml,
  filterHtml,
  entriesHtml,
  entryRowHtml,
} from './skillsView.js';
import { targetsHtml, statsHtml, gapsHtml, gapCount } from './skillsExtrasView.js';
import { FOCUS_RECENT, LEARNING_HASH } from '../constants.js';

/* ---------- The sections as pages ---------- */

/** What each page is called, and draws. */
const PAGES = {
  refresh: { title: 'Worth a refresh', body: (entries, activity) => nudgesHtml(activity) },
  skills: {
    title: 'All skills and techniques',
    body: (entries, activity) => allSkillsHtml(activity),
  },
  entries: {
    title: 'Your entries',
    body: (entries) => `${filterHtml()}${entriesHtml(entries)}`,
  },
  stats: { title: 'Your numbers', body: (entries) => statsHtml(entries) },
  gaps: { title: 'Not met yet', body: (entries) => gapsHtml(entries) },
  targets: { title: 'Practice targets', body: (entries, activity) => targetsHtml(activity) },
};

/**
 * A section as a page of its own, with the way back to the Skills home; `notices` (a saved
 * line, "Added to Learn next") show under its title.
 */
export function skillsSubpageHtml(entries, activity, notices = '') {
  const page = PAGES[state.skillsPage];
  if (!page) return '';
  return `<button class="back-link back-link--button" type="button" data-action="skills-page"
    data-page="">‹ Skills</button><main class="page-padding skills-screen skills-subpage">
    <h1 class="skills-form__title">${page.title}</h1>${notices}${page.body(entries, activity)}</main>`;
}

/** "1 entry", "3 entries". */
const entriesText = (count) => `${count} ${count === 1 ? 'entry' : 'entries'}`;

/** The summary line the menu shows for each page. */
function summaries(entries, activity) {
  const nudges = needsAttention(activity, Date.now(), skillsLogSettings, logSettings().targets);
  const targets = Object.keys(logSettings().targets).length;
  const year = yearTotals(entriesInYear(learningEntries(), apcYearOf(Date.now())));
  return {
    refresh: nudges.length ? `${nudges.length} due` : 'All caught up',
    skills: `${Object.keys(activity).length} logged`,
    entries: entriesText(entries.length),
    stats: 'Success and entries per month',
    gaps: `${gapCount(entries)} guidelines`,
    targets: targets ? `${targets} set` : 'Optional',
    learning: year.count ? `${hoursText(year.minutes)} this APC year` : 'Optional',
  };
}

/** The one skill most worth practising next, or a note that nothing is due. */
function nextUpHtml(activity) {
  const nudges = needsAttention(activity, Date.now(), skillsLogSettings, logSettings().targets);
  const more =
    nudges.length > 1
      ? `<button class="skills-small-button" type="button" data-action="skills-page"
          data-page="refresh">${nudges.length - 1} more due ›</button>`
      : '';
  const body = nudges.length
    ? `<ul class="skills-nudges">${nudgeRowHtml(nudges[0], activity)}</ul>${more}`
    : '<p class="skills-note">All caught up: nothing is due for a refresh.</p>';
  return `<section class="skills-card skills-next" aria-labelledby="skills-next-title"><h2
    class="skills-label" id="skills-next-title">Next up</h2>${body}</section>`;
}

/** The newest few entries. */
const recentHtml = (entries) => `<section aria-labelledby="skills-recent-title"><h2
    class="skills-label" id="skills-recent-title">Recent</h2><ul class="skills-list">${entries
      .slice(0, FOCUS_RECENT)
      .map(entryRowHtml)
      .join('')}</ul></section>`;

/** The short menu: a row per section, with its summary. */
function menuHtml(entries, activity) {
  const lines = summaries(entries, activity);
  const rows = [
    ['skills', 'All skills and techniques'],
    ['entries', 'All entries'],
    ['stats', 'Your numbers'],
    ['gaps', 'Not met yet'],
    ['targets', 'Practice targets'],
    ['learning', 'Learning log'],
  ]
    .map(([page, title]) => {
      const inner = `<span><b>${title}</b><small>${escapeHtml(lines[page])}</small></span><span
        aria-hidden="true">›</span>`;
      return page === 'learning'
        ? `<li><a class="skills-menu-row" href="#${LEARNING_HASH}">${inner}</a></li>`
        : `<li><button class="skills-menu-row" type="button" data-action="skills-page"
            data-page="${page}">${inner}</button></li>`;
    })
    .join('');
  return `<ul class="skills-menu">${rows}</ul>`;
}

/** The Skills home below the heading (SK-AI): next up, recent entries, then the menu. */
export const skillsHomeHtml = (entries, activity) =>
  `${nextUpHtml(activity)}${recentHtml(entries)}${menuHtml(entries, activity)}`;
