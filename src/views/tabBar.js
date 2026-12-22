/*
 * The app's top bar (title, streak rat, Settings) on the tab homes, and the bottom tab bar
 * (Guidelines · Activities · Skills · Mentoring; Skills since feature 30, Mentoring for everyone
 * since MS-AF) on the screens that show it (docs/navigation.md, NV-A, NV-J).
 * Depends on constants.js, streakView.js and mentorEvents.js.
 */
import { streakButtonHtml } from './streakView.js';
import { hasMentoringNews, mentoringTabHref } from '../mentorEvents.js';
import { APP_NAME, TAB, ACTIVITIES_HASH, SKILLS_HASH, SETTINGS_HASH } from '../constants.js';

// A standard cog for the Settings button at the right of the top bar.
const COG_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/>
  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;

const ICON_START = `<svg class="tab-bar__icon" viewBox="0 0 24 24" aria-hidden="true" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`;

// Each tab: its address, label and icon (an open book; a lightning bolt for things to do; a
// rising line for the skills tracker, feature 30).
const TABS = [
  {
    tab: TAB.GUIDELINES,
    href: '#',
    label: 'Guidelines',
    icon: `${ICON_START}<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/></svg>`,
  },
  {
    tab: TAB.ACTIVITIES,
    href: `#${ACTIVITIES_HASH}`,
    label: 'Activities',
    icon: `${ICON_START}<path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>`,
  },
  {
    tab: TAB.SKILLS,
    href: `#${SKILLS_HASH}`,
    label: 'Skills',
    icon: `${ICON_START}<path d="M4 18l5-6 4 3 7-9"/></svg>`,
  },
];

// The Mentoring tab opens the mentoring space, a page of its own (docs/mentoring.md); on the demo
// it leads to a screen saying mentoring needs an account (mentoringTabHref, MS-AF).
const MENTORING_TAB = {
  tab: TAB.MENTORING,
  href: 'mentoring.html',
  label: 'Mentoring',
  icon: `${ICON_START}<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 0 1 6 5"/></svg>`,
};

const tabOf = (tab) => [...TABS, MENTORING_TAB].find((entry) => entry.tab === tab);

/** The address of a tab's home, for Back links that return to it. */
export const tabHomeHref = (tab) => tabOf(tab).href;

/** The label of a tab, for Back links ("‹ Activities", "‹ Mentoring"). */
export const tabLabel = (tab) => tabOf(tab).label;

/** The Settings button (a cog), leading to `href`: the study app's Settings from any page. */
export const settingsLinkHtml = (href) =>
  `<a class="settings-button" href="${href}" aria-label="Settings" title="Settings">${COG_ICON}</a>`;

/** The top bar of a tab home: the title on the left, the streak rat and Settings on the right. */
export function topBarHtml() {
  return `<div class="top-bar app-top-bar">
    <p class="app-title">${APP_NAME}<small>EAS Clinical Practice Guidelines</small></p>
    <div class="top-bar__buttons">${streakButtonHtml()}
    ${settingsLinkHtml(`#${SETTINGS_HASH}`)}
    </div></div>`;
}

// The dot on the Mentoring tab when the other person has changed something (MS-AC), and on the
// Skills tab when a debrief the other person wrote waits for this person's patient details (SK-AK).
// Whether the Skills tab has news; the study app sets it (setSkillsNews), so the mentoring page,
// which shares this file, never loads the skills log.
let skillsNews = () => false;

/** Sets the check for the Skills tab's dot (SK-AK): a function returning true or false. */
export function setSkillsNews(check) {
  skillsNews = check;
}

const NEWS_DOT = '<span class="tab-bar__dot" aria-hidden="true"></span>';
const NEWS_WORDS = '<span class="visually-hidden"> (new)</span>';

/**
 * The tab links, `activeTab` marked as the current page; `hrefOf` gives each tab's address;
 * the tabs in `newsTabs` carry a dot.
 */
function tabLinksHtml(tabs, activeTab, hrefOf, newsTabs = []) {
  return tabs
    .map(({ tab, href, label, icon }) => {
      const current = tab === activeTab ? ' aria-current="page"' : '';
      const hasNews = newsTabs.includes(tab);
      return `<a class="tab-bar__tab" href="${hrefOf(href)}"${current}><span class="tab-bar__pill">${icon}${
        hasNews ? NEWS_DOT : ''
      }</span>${label}${hasNews ? NEWS_WORDS : ''}</a>`;
    })
    .join('');
}

/** The bottom tab bar, with `activeTab` marked as the current page. */
export function tabBarHtml(activeTab) {
  const newsTabs = [hasMentoringNews() && TAB.MENTORING, skillsNews() && TAB.SKILLS].filter(
    (tab) => tab && tab !== activeTab,
  );
  const hrefOf = (href) => (href === MENTORING_TAB.href ? mentoringTabHref() : href);
  const links = tabLinksHtml([...TABS, MENTORING_TAB], activeTab, hrefOf, newsTabs);
  return `<nav class="tab-bar" aria-label="Sections of the app" data-tab="${activeTab}">${links}</nav>`;
}

/**
 * The same tab bar on the mentoring page (mentoring.html), Mentoring current; the other tabs
 * lead back into the study app.
 */
export function mentoringPageTabBarHtml() {
  const hrefOf = (href) => (href === MENTORING_TAB.href ? href : `./${href === '#' ? '' : href}`);
  const links = tabLinksHtml([...TABS, MENTORING_TAB], MENTORING_TAB.tab, hrefOf);
  return `<nav class="tab-bar" aria-label="Sections of the app">${links}</nav>`;
}

/** Draws the tab bar on screen again, as it was, once the mentoring news is read (its dot). */
export function refreshTabBar() {
  const bar = document.querySelector('.tab-bar');
  if (bar) bar.outerHTML = tabBarHtml(bar.dataset.tab);
}

/**
 * The Back link at the top of an activity's screen: to the Activities home (NV-G), in the
 * colour of the activity's family (NV-Q), one of ACTIVITY_FAMILY.
 */
export const activitiesBackLinkHtml = (family) =>
  `<a class="back-link family--${family}" href="#${ACTIVITIES_HASH}">‹ Activities</a>`;

/**
 * The coloured bar at the top of an activity: its back link (`linkHtml`), or while a round, test
 * or session is running the bar alone, so End is the one way out (UR-T, like NV-J's tab bar).
 */
export const activityTopBarHtml = (family, isRunning, linkHtml) =>
  isRunning
    ? `<div class="back-link back-link--running family--${family}" aria-hidden="true">&nbsp;</div>`
    : linkHtml;

/**
 * The tab bar under an activity's screen, or nothing while a round, test or scenario is
 * running, so a stray tap cannot leave it; its End button is the way out (NV-J).
 */
export const activityTabBarHtml = (isRunning) => (isRunning ? '' : tabBarHtml(TAB.ACTIVITIES));
