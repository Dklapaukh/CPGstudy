/*
 * The Settings screen (#settings, feature 49, SR-L): what is changed often on the main screen, and a
 * row for each of the others, which open as screens of their own (#settings/people). Here too are
 * its Data tab (#stats, dataView.js) and Bring back Done guidelines: a button showing the days,
 * which opens a wheel like the iPhone's, so scrolling the page never turns it.
 * The listeners are attached here, so this file is self-contained. Depends on state.js,
 * settingsState.js, settingsRows.js, settingsGroup.js, notifyView.js, accountGroupView.js,
 * mentorEvents.js, staffLinks.js, supabaseAuth.js and constants.js.
 */
import { state } from '../state.js';
import { getReviewAfterDays, saveReviewAfterDays } from '../settingsState.js';
import { escapeHtml, initialsOf } from '../logic.js';
import { checkThisPhone } from '../reminderState.js';
import { checkNoticePhone } from '../noticeState.js';
import { aiNoticeHtml, privacyLinkHtml } from './templates.js';
import { dataHtml } from './dataView.js';
import { settingsInstallHtml } from './getTheAppView.js';
import { isAppInstalled, thisDevice } from '../installState.js';
import { notifyHtml, notifyValue, attachNotify } from './notifyView.js';
import {
  mentorsGroupHtml,
  mentorsValue,
  loadMentorsOnce,
  mentorLinks,
  menteeLinks,
} from '../mentorEvents.js';
import { hasPassword } from '../supabaseAuth.js';
import { accountHtml, downloadHtml, deleteMentoringText } from './accountGroupView.js';
import { staffLinksHtml, loadStaffRolesOnce } from '../staffLinks.js';
import {
  MESSAGES,
  REVIEW_AFTER_DAYS,
  SETTINGS_HASH,
  SETTINGS_PAGE,
  SETTINGS_PAGE_TITLES,
  STATS_HASH,
} from '../constants.js';
import { tabBarHtml, tabHomeHref, tabLabel } from './tabBar.js';
import { appearanceRowsHtml, practiceLevelRowHtml, connectSettingsRows } from './settingsRows.js';
import {
  settingsCardHtml,
  settingsLinkRowHtml,
  forgetOpenSettingsGroup,
  trackSettingsGroups,
} from './settingsGroup.js';

const app = document.getElementById('app');
trackSettingsGroups(app);
const ITEM_HEIGHT = 40; // px, the same as .wheel__item in styles/app.css
const SAVE_DELAY_MS = 150; // wait for the wheel to stop before saving
// Whether the review-days wheel is open, and its live state while it is (see attachWheel).
let wheelOpen = false;
let openDrum = null;
let shownPage = ''; // the screen behind a row now showing (SETTINGS_PAGE), '' for the main one

const dayText = (days) => (days === 0 ? 'Off' : `${days} ${days === 1 ? 'day' : 'days'}`);

/** The sentence under the wheel saying what the chosen days do. */
function summaryText(days) {
  return days === 0
    ? 'Off: guidelines you mark Done stay Done.'
    : `${dayText(days)} after you mark a guideline Done, it moves back to To revisit, so you know to read it again.`;
}

/** The scrolling wheel of day choices. */
function wheelHtml(days) {
  const items = [];
  for (let value = REVIEW_AFTER_DAYS.MIN; value <= REVIEW_AFTER_DAYS.MAX; value += 1) {
    items.push(`<li class="wheel__item" data-value="${value}">${dayText(value)}</li>`);
  }
  return `<div class="wheel">
    <div class="wheel__band" aria-hidden="true"></div>
    <ol class="wheel__list" id="review-days-wheel" tabindex="0" role="spinbutton"
      aria-labelledby="review-days-label" aria-valuemin="${REVIEW_AFTER_DAYS.MIN}"
      aria-valuemax="${REVIEW_AFTER_DAYS.MAX}" aria-valuenow="${days}"
      aria-valuetext="${dayText(days)}">${items.join('')}</ol></div>`;
}

/**
 * The foot of the main screen: the name, which opens the account's own screen, with Sign out beside
 * it. Any other tracker (the demo) has no account to open, and can be switched.
 */
function nameRowHtml() {
  const kind = state.isAccount ? 'Your account' : 'Tracker on this phone';
  const who = `<span class="settings-account__initials" aria-hidden="true">${escapeHtml(initialsOf(state.label))}</span>
    <span class="settings-account__text"><span class="settings-account__name">${escapeHtml(state.label)}</span>
    <span class="settings-account__kind">${kind}</span></span>`;
  const [action, words] = state.isAccount
    ? ['account-sign-out', 'Sign out']
    : ['switch-tracker', 'Switch tracker'];
  const name = state.isAccount
    ? `<a class="settings-account settings-nav" href="#${SETTINGS_HASH}/${SETTINGS_PAGE.ACCOUNT}">${who}</a>`
    : `<div class="settings-account">${who}</div>`;
  return settingsCardHtml(
    `${name}<button class="settings-switch-button" type="button" data-action="${action}">${words}</button>`,
    'settings-foot',
  );
}

/** The names of the account's mentors and mentees; none until they are read. */
const partnerNames = () =>
  [...(mentorLinks() || []), ...(menteeLinks() || [])].map(({ name }) => name);

/** The two tabs at the top: General (the settings) and Data (the stats). */
function tabsHtml(showData) {
  const tab = (href, name, isCurrent) =>
    `<a class="settings-tab" href="#${href}"${isCurrent ? ' aria-current="page"' : ''}>${name}</a>`;
  return `<nav class="settings-tabs" aria-label="Settings sections">
    ${tab(SETTINGS_HASH, 'General', !showData)}${tab(STATS_HASH, 'Data', showData)}</nav>`;
}

/** The days button; tapped, it opens the wheel with Done below, so scrolling never turns it. */
function reviewDaysHtml() {
  const days = getReviewAfterDays();
  const wheel = wheelOpen
    ? `${wheelHtml(days)}<button class="settings-switch-button settings-done" type="button"
        id="review-days-done">Done</button>`
    : '';
  return settingsCardHtml(`<div class="settings-body">
      <div class="settings-row"><span id="review-days-label">Move a Done guideline back to To
      revisit after</span>
      <button class="settings-switch-button" type="button" id="review-days-button"
        aria-expanded="${wheelOpen}" aria-controls="review-days-summary">${dayText(days)}</button>
      </div>${wheel}
      <p class="settings-hint" id="review-days-summary">${summaryText(days)}</p></div>`);
}

/** The main screen's rows, each with its value and the screen it opens (SR-L). */
function linkRowsHtml() {
  const { DONE, NOTIFICATIONS, PEOPLE, PRIVACY } = SETTINGS_PAGE;
  const rows = [
    { page: DONE, title: 'Bring back Done', icon: 'review', tint: 'green' },
    { page: NOTIFICATIONS, icon: 'bell', tint: 'blue' },
    { page: PEOPLE, icon: 'people', tint: 'purple', needsAccount: true },
    { page: PRIVACY, icon: 'shield', tint: 'orange' },
  ];
  return rows
    .filter(({ needsAccount }) => state.isAccount || !needsAccount)
    .map((row) =>
      settingsLinkRowHtml({
        title: SETTINGS_PAGE_TITLES[row.page],
        ...row,
        value: rowValue(row.page),
      }),
    )
    .join('');
}

/** What a row of the main screen shows in grey. */
function rowValue(page) {
  if (page === SETTINGS_PAGE.DONE) return dayText(getReviewAfterDays());
  if (page === SETTINGS_PAGE.NOTIFICATIONS) return notifyValue();
  return page === SETTINGS_PAGE.PEOPLE ? mentorsValue() : '';
}

/** Brings the rows' values up to date once what they show has been read. */
function refreshRowValues() {
  app.querySelectorAll('[data-settings-value]').forEach((value) => {
    value.textContent = rowValue(value.dataset.settingsValue);
  });
}

/**
 * The main screen, "Half and half" (SR-L): the ATP, theme and text, then a row for each other
 * screen, the name with Sign out, and the AI notice (UR-R).
 */
function mainHtml() {
  const install = isAppInstalled() ? '' : settingsInstallHtml(thisDevice());
  return `${install}${settingsCardHtml(practiceLevelRowHtml() + appearanceRowsHtml())}
    ${settingsCardHtml(linkRowsHtml())}${nameRowHtml()}${aiNoticeHtml()}`;
}

/** Who sees scores (MV-T), Download my data, for an account, and the privacy page. */
const privacyHtml = () =>
  settingsCardHtml(`<div class="settings-body"><p class="settings-hint"><b>${MESSAGES.SCORES_PRIVATE}</b>
    Mentors and managers see what you have done, such as quizzes played, never how you scored. If someone
    runs a verbal scenario with you, they rate that run, so they know how it went.</p></div>`) +
  (state.isAccount ? settingsCardHtml(downloadHtml()) : '') +
  privacyLinkHtml();

// Each screen behind a row (SETTINGS_PAGE): what is under its title.
const PAGE_BODIES = {
  [SETTINGS_PAGE.DONE]: reviewDaysHtml,
  [SETTINGS_PAGE.NOTIFICATIONS]: notifyHtml,
  [SETTINGS_PAGE.PEOPLE]: () => mentorsGroupHtml() + staffLinksHtml(),
  [SETTINGS_PAGE.PRIVACY]: privacyHtml,
  [SETTINGS_PAGE.ACCOUNT]: () =>
    accountHtml({ name: state.label, hasPassword: hasPassword(), partners: partnerNames() }),
};
const ACCOUNT_PAGES = [SETTINGS_PAGE.PEOPLE, SETTINGS_PAGE.ACCOUNT];

/** The page to draw: '' (the main screen) for one not known, or for an account when there is none. */
const pageToShow = (page) =>
  PAGE_BODIES[page] && (state.isAccount || !ACCOUNT_PAGES.includes(page)) ? page : '';

/** The main screen or its Data tab, with the way back to the tab Settings was opened from. */
const homeHtml = (showData) =>
  `<a class="back-link" href="${tabHomeHref(state.homeTab)}">‹ ${tabLabel(state.homeTab)}</a>
    <div class="page-padding settings-screen"><h1 class="quiz-title">Settings</h1>
    <span class="sync-status"></span>${tabsHtml(showData)}${showData ? dataHtml() : mainHtml()}</div>`;

/** One of the screens behind the rows, with the way back to Settings. */
const pageHtml = (page) =>
  `<a class="back-link" href="#${SETTINGS_HASH}">‹ Settings</a>
    <div class="page-padding settings-screen"><h1 class="quiz-title">${SETTINGS_PAGE_TITLES[page]}</h1>
    ${PAGE_BODIES[page]()}</div>`;

/**
 * Draws Settings: its main screen, the Data tab (STATS_HASH) or a screen behind a row
 * (SETTINGS_PAGE). A visit starts with the wheel and every group closed; `isRedraw` keeps them.
 */
export function renderSettingsScreen(page = '', isRedraw = false) {
  if (!isRedraw) {
    wheelOpen = false;
    forgetOpenSettingsGroup();
  }
  if (openDrum) saveNow(openDrum); // a turn not yet saved is kept
  openDrum = null;
  const showData = page === STATS_HASH;
  shownPage = showData ? '' : pageToShow(page);
  app.innerHTML = `${shownPage ? pageHtml(shownPage) : homeHtml(showData)}${tabBarHtml(state.homeTab)}`;
  window.scrollTo(0, 0);
  if (showData) return;
  attachListeners();
  loadMentorsOnce(redrawMentors);
  loadStaffRolesOnce(redrawStaffLinks);
}

/** Adds the Staff pages part once the account's roles are read, if People is still showing. */
function redrawStaffLinks() {
  const mentors = app.querySelector('#settings-mentors');
  if (mentors && !app.querySelector('#settings-staff')) {
    mentors.insertAdjacentHTML('afterend', staffLinksHtml());
  }
}

/** Shows a mentor change wherever Settings names the mentors, if it is still showing. */
export function redrawMentors() {
  const group = app.querySelector('#settings-mentors');
  if (group) group.outerHTML = mentorsGroupHtml();
  refreshRowValues();
  // Deleting the account must name them (F23), and they are read after Settings shows.
  const line = app.querySelector('#delete-account-mentoring');
  if (line) line.textContent = deleteMentoringText(partnerNames());
}

/** Tilts and fades the wheel's items away from the middle, like a drum turning. */
function drawDrum(wheel, items) {
  const centre = wheel.scrollTop / ITEM_HEIGHT;
  const first = Math.max(0, Math.floor(centre) - 4);
  const last = Math.min(items.length - 1, Math.ceil(centre) + 4);
  for (let index = first; index <= last; index += 1) {
    const distance = index - centre;
    const style = items[index].style;
    style.transform = `rotateX(${(-distance * 20).toFixed(1)}deg)`;
    style.opacity = String(Math.max(0.15, 1 - Math.abs(distance) * 0.28).toFixed(2));
  }
}

/** The days a key moves the wheel to from `shown`, or null for a key the wheel ignores. */
function daysForKey(key, shown) {
  const steps = { ArrowUp: -1, ArrowDown: 1, PageUp: -10, PageDown: 10 };
  if (key in steps) return shown + steps[key];
  if (key === 'Home') return REVIEW_AFTER_DAYS.MIN;
  if (key === 'End') return REVIEW_AFTER_DAYS.MAX;
  return null;
}

/**
 * Shows `days` as the wheel's choice: its spoken value, the chosen item and the summary sentence.
 * `drum` is the wheel's live state (see attachWheel).
 */
function showDays(drum, days) {
  drum.shown = days;
  drum.wheel.setAttribute('aria-valuenow', String(days));
  drum.wheel.setAttribute('aria-valuetext', dayText(days));
  drum.items.forEach((item, index) => item.classList.toggle('wheel__item--chosen', index === days));
  app.querySelector('#review-days-summary').firstChild.textContent = `${summaryText(days)} `;
}

/** Saves the shown days now, if they changed since the last save. */
function saveNow(drum) {
  clearTimeout(drum.saveTimer);
  if (drum.shown === drum.saved) return;
  drum.saved = drum.shown;
  saveReviewAfterDays(drum.shown);
}

/** Saves the shown days once the wheel has been still for SAVE_DELAY_MS, if they changed. */
function saveWhenStill(drum) {
  clearTimeout(drum.saveTimer);
  drum.saveTimer = setTimeout(() => saveNow(drum), SAVE_DELAY_MS);
}

/** Turns the wheel to `days` (kept within range), smoothly where the browser can, and saves. */
function turnWheelTo(drum, days, smooth) {
  const { wheel, items } = drum;
  const target = Math.min(REVIEW_AFTER_DAYS.MAX, Math.max(REVIEW_AFTER_DAYS.MIN, days));
  if (smooth && wheel.scrollTo) wheel.scrollTo({ top: target * ITEM_HEIGHT, behavior: 'smooth' });
  else wheel.scrollTop = target * ITEM_HEIGHT;
  showDays(drum, target);
  drawDrum(wheel, items);
  saveWhenStill(drum);
}

/** Connects the wheel: scrolling, tapping a day or the arrow keys; it saves once it stops. */
function attachWheel(startDays) {
  const wheel = app.querySelector('#review-days-wheel');
  const items = [...wheel.children];
  const drum = { wheel, items, shown: startDays, saved: startDays, saveTimer: 0 };

  wheel.addEventListener('scroll', () => {
    drawDrum(wheel, items);
    const days = Math.round(wheel.scrollTop / ITEM_HEIGHT);
    if (days !== drum.shown) showDays(drum, days);
    saveWhenStill(drum);
  });
  wheel.addEventListener('click', (event) => {
    const item = event.target.closest('.wheel__item');
    if (item) turnWheelTo(drum, Number(item.dataset.value), true);
  });
  wheel.addEventListener('keydown', (event) => {
    const days = daysForKey(event.key, drum.shown);
    if (days === null) return;
    event.preventDefault();
    turnWheelTo(drum, days, false);
  });

  showDays(drum, startDays);
  wheel.scrollTop = startDays * ITEM_HEIGHT;
  drawDrum(wheel, items);
  return drum;
}

/** Opens or closes the wheel (the days button, or Done), saving what it shows before closing. */
function toggleWheel() {
  if (openDrum) saveNow(openDrum);
  wheelOpen = !wheelOpen;
  redrawKeepingPlace();
  if (wheelOpen) app.querySelector('#review-days-wheel').focus({ preventScroll: true });
  else app.querySelector('#review-days-button').focus({ preventScroll: true });
}

/** Connects what the screen showing holds. */
function attachListeners() {
  if (shownPage === SETTINGS_PAGE.DONE) {
    app.querySelector('#review-days-button').addEventListener('click', toggleWheel);
    if (!wheelOpen) return;
    openDrum = attachWheel(getReviewAfterDays());
    app.querySelector('#review-days-done').addEventListener('click', toggleWheel);
  } else if (shownPage === SETTINGS_PAGE.NOTIFICATIONS) {
    attachNotify(app, redrawKeepingPlace);
  } else if (!shownPage) {
    connectSettingsRows(app);
    checkThisPhone(refreshRowValues); // whether the reminder and
    checkNoticePhone(refreshRowValues); // the notifications are on here
  }
}

/** Draws the screen again where the learner was on it, with the same control in focus. */
function redrawKeepingPlace() {
  const scrolled = window.scrollY;
  const focused = document.activeElement?.id;
  renderSettingsScreen(shownPage, true);
  window.scrollTo(0, scrolled);
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
}
