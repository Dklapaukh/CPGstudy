/*
 * The Skills home's three layouts to try (feature 30, SK-AI, docs/skills-log.md), each after a
 * kind of app: Tabs (like Strava: Overview, History, Learning), Tiles (like Apple Health: a
 * summary, then tiles that open a page each) and Focus (like Duolingo: what to do next, this
 * month, recent entries, then a short menu). The preview shows a switch between them; the
 * choice is kept on this phone. Drawn from the state and the log entries.
 * Depends on state.js, logic.js, skillsLog.js, skillsLogState.js, learningLog.js,
 * learningLogState.js, skillsView.js, skillsExtrasView.js, content/skills-log.js and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import { typeTotals, needsAttention } from '../skillsLog.js';
import { logSettings } from '../skillsLogState.js';
import { apcYearOf, entriesInYear, yearTotals, hoursText } from '../learningLog.js';
import { learningEntries } from '../learningLogState.js';
import { skillsLogSettings } from '../../content/skills-log.js';
import {
  tilesHtml,
  nudgesHtml,
  nudgeRowHtml,
  allSkillsHtml,
  filterHtml,
  entriesHtml,
  entryRowHtml,
} from './skillsView.js';
import {
  targetsHtml,
  statsHtml,
  gapsHtml,
  gapCount,
  learningCardHtml,
} from './skillsExtrasView.js';
import {
  IS_PREVIEW,
  SKILLS_LAYOUTS,
  SKILLS_LAYOUT_KEY,
  SKILLS_TABS,
  FOCUS_RECENT,
  LEARNING_HASH,
} from '../constants.js';

/** The layout chosen on this phone, or the first. */
export function skillsLayout() {
  let saved = '';
  try {
    saved = localStorage.getItem(SKILLS_LAYOUT_KEY) || '';
  } catch {
    saved = ''; // storage blocked (private mode): the first layout
  }
  return SKILLS_LAYOUTS.some((layout) => layout.id === saved) ? saved : SKILLS_LAYOUTS[0].id;
}

/** Keeps the layout chosen on this phone. */
export function chooseSkillsLayout(id) {
  if (!SKILLS_LAYOUTS.some((layout) => layout.id === id)) return;
  try {
    localStorage.setItem(SKILLS_LAYOUT_KEY, id);
  } catch {
    // Storage blocked: the choice lasts until the page is closed, which is fine for a trial.
  }
  state.skillsPage = '';
}

/** The preview's switch between the layouts, with what each is like. */
export function layoutSwitchHtml() {
  if (!IS_PREVIEW) return '';
  const current = skillsLayout();
  const buttons = SKILLS_LAYOUTS.map(
    (layout) => `<button class="skills-type" type="button" data-action="skills-layout"
      data-layout="${layout.id}" aria-pressed="${layout.id === current}">${layout.name}</button>`,
  ).join('');
  const like = SKILLS_LAYOUTS.find((layout) => layout.id === current).like;
  return `<section class="skills-layouts" aria-label="Layout to try (preview only)"><p
    class="skills-note">Layout to try (preview only): ${escapeHtml(like)}</p><div
    class="skills-types" role="group" aria-label="Layout">${buttons}</div></section>`;
}

/* ---------- The sections as pages (Tiles and Focus) ---------- */

/** What each page is called, and draws. */
const PAGES = {
  refresh: { title: 'Worth a refresh', body: (entries, activity) => nudgesHtml(activity) },
  skills: { title: 'All skills', body: (entries, activity) => allSkillsHtml(activity) },
  entries: {
    title: 'Your entries',
    body: (entries) => `${filterHtml()}${entriesHtml(entries)}`,
  },
  stats: { title: 'Your numbers', body: (entries) => statsHtml(entries) },
  gaps: { title: 'Not met yet', body: (entries) => gapsHtml(entries) },
  targets: { title: 'Practice targets', body: (entries, activity) => targetsHtml(activity) },
};

/** A section as a page of its own, with the way back to the Skills home. */
export function skillsSubpageHtml(entries, activity) {
  const page = PAGES[state.skillsPage];
  if (!page) return '';
  return `<button class="back-link back-link--button" type="button" data-action="skills-page"
    data-page="">‹ Skills</button><main class="page-padding skills-screen skills-subpage">
    <h1 class="skills-form__title">${page.title}</h1>${page.body(entries, activity)}</main>`;
}

/** "1 entry", "3 entries". */
const entriesText = (count) => `${count} ${count === 1 ? 'entry' : 'entries'}`;

/** The summary lines the tiles and the menu show for each page. */
function summaries(entries, activity) {
  const nudges = needsAttention(activity, Date.now(), skillsLogSettings, logSettings().targets);
  const targets = Object.keys(logSettings().targets).length;
  const year = yearTotals(entriesInYear(learningEntries(), apcYearOf(Date.now())));
  return {
    refresh: nudges.length ? `${nudges.length} due` : 'All caught up',
    skills: plural(Object.keys(activity).length, 'skill'),
    entries: entriesText(entries.length),
    stats: 'Success and entries per month',
    gaps: `${gapCount(entries)} guidelines`,
    targets: targets ? `${targets} set` : 'Optional',
    learning: year.count ? `${hoursText(year.minutes)} this APC year` : 'Optional',
  };
}

/* ---------- Tabs (like Strava) ---------- */

/** Overview, History or Learning, as a switch, then the chosen tab. */
function tabsHtml(entries, activity) {
  const tab = SKILLS_TABS.some((each) => each.id === state.skillsTab)
    ? state.skillsTab
    : SKILLS_TABS[0].id;
  const buttons = SKILLS_TABS.map(
    (each) => `<button class="skills-type" type="button" data-action="skills-tab"
      data-tab="${each.id}" aria-pressed="${each.id === tab}">${each.name}</button>`,
  ).join('');
  const bodies = {
    overview: () =>
      `${tilesHtml(typeTotals(entries))}${nudgesHtml(activity)}${allSkillsHtml(activity)}${targetsHtml(activity)}`,
    history: () =>
      `${filterHtml()}${entriesHtml(entries)}${statsHtml(entries)}${gapsHtml(entries)}`,
    learning: () => learningCardHtml(),
  };
  return `<div class="skills-types skills-tabs" role="group" aria-label="Show">${buttons}</div>
    ${bodies[tab]()}`;
}

/* ---------- Tiles (like Apple Health) ---------- */

/** One tile that opens a page (or the learning log): its name and summary. */
function navTileHtml(page, title, summary) {
  const inner = `<b>${title}</b><small>${escapeHtml(summary)}</small><span aria-hidden="true">›</span>`;
  return page === 'learning'
    ? `<li><a class="skills-nav-tile" href="#${LEARNING_HASH}">${inner}</a></li>`
    : `<li><button class="skills-nav-tile" type="button" data-action="skills-page"
        data-page="${page}">${inner}</button></li>`;
}

/** The totals, what is worth a refresh, then a tile for each section. */
function tilesLayoutHtml(entries, activity) {
  const lines = summaries(entries, activity);
  const tiles = [
    ['skills', 'All skills'],
    ['entries', 'Your entries'],
    ['stats', 'Your numbers'],
    ['gaps', 'Not met yet'],
    ['targets', 'Practice targets'],
    ['learning', 'Learning log'],
  ]
    .map(([page, title]) => navTileHtml(page, title, lines[page]))
    .join('');
  return `${tilesHtml(typeTotals(entries))}${nudgesHtml(activity)}<ul class="skills-nav-tiles">${tiles}</ul>`;
}

/* ---------- Focus (like Duolingo) ---------- */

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

/** This calendar month's entries, as the three tiles. */
function thisMonthHtml(entries) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const month = entries.filter((entry) => entry.at >= start);
  return `<section aria-labelledby="skills-month-title"><h2 class="skills-label"
    id="skills-month-title">This month · ${entriesText(month.length)}</h2>${tilesHtml(
      typeTotals(month),
    )}</section>`;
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
    ['skills', 'All skills'],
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

/** Next up, this month, recent entries, then the menu. */
const focusHtml = (entries, activity) =>
  `${nextUpHtml(activity)}${thisMonthHtml(entries)}${recentHtml(entries)}${menuHtml(entries, activity)}`;

/** The Skills home below the heading, in the chosen layout. */
export function skillsHomeHtml(entries, activity) {
  const layout = skillsLayout();
  if (layout === 'tiles') return tilesLayoutHtml(entries, activity);
  if (layout === 'focus') return focusHtml(entries, activity);
  return tabsHtml(entries, activity);
}
