/*
 * The app's top bar (title, streak rat, Settings) on the two tab homes, and the bottom tab bar
 * (Guidelines · Activities) on the screens that show it (docs/navigation.md, NV-A, NV-J).
 * Depends on constants.js and streakView.js.
 */
import { streakButtonHtml } from './streakView.js';
import { TAB, ACTIVITIES_HASH, SETTINGS_HASH } from '../constants.js';

// A standard cog for the Settings button at the right of the top bar.
const COG_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/>
  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;

const ICON_START = `<svg class="tab-bar__icon" viewBox="0 0 24 24" aria-hidden="true" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`;

// Each tab: its address, label and icon (an open book; a lightning bolt for things to do).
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
];

/** The address of a tab's home, for Back links that return to it. */
export const tabHomeHref = (tab) => TABS.find((entry) => entry.tab === tab).href;

/** The label of a tab, for Back links ("‹ Activities"). */
export const tabLabel = (tab) => TABS.find((entry) => entry.tab === tab).label;

/** The top bar of a tab home: the title on the left, the streak rat and Settings on the right. */
export function topBarHtml() {
  return `<div class="top-bar app-top-bar">
    <p class="app-title">CPG Study<small>EAS Clinical Practice Guidelines</small></p>
    <div class="top-bar__buttons">${streakButtonHtml()}
    <a class="settings-button" href="#${SETTINGS_HASH}" aria-label="Settings" title="Settings">${COG_ICON}</a>
    </div></div>`;
}

/** The bottom tab bar, with `activeTab` marked as the current page. */
export function tabBarHtml(activeTab) {
  const links = TABS.map(({ tab, href, label, icon }) => {
    const current = tab === activeTab ? ' aria-current="page"' : '';
    return `<a class="tab-bar__tab" href="${href}"${current}><span class="tab-bar__pill">${icon}</span>${label}</a>`;
  }).join('');
  return `<nav class="tab-bar" aria-label="Sections of the app">${links}</nav>`;
}

/**
 * The Back link at the top of an activity's screen: to the Activities home (NV-G), in the
 * colour of the activity's family (NV-Q), one of ACTIVITY_FAMILY.
 */
export const activitiesBackLinkHtml = (family) =>
  `<a class="back-link family--${family}" href="#${ACTIVITIES_HASH}">‹ Activities</a>`;

/**
 * The tab bar under an activity's screen, or nothing while a round, test or scenario is
 * running, so a stray tap cannot leave it; its End button is the way out (NV-J).
 */
export const activityTabBarHtml = (isRunning) => (isRunning ? '' : tabBarHtml(TAB.ACTIVITIES));
