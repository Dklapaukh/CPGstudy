/*
 * The Settings screen (#settings). General, in this order: appearance; how many days after
 * Complete a guideline is marked for review (a button showing the days, which opens a wheel
 * like the iPhone's, so scrolling the page never turns it); streak days off; the Guideline of the
 * day reminder (reminderView.js); mentors; links to
 * the staff pages for those with a role; the account or tracker last. Its Data tab (#stats)
 * shows the study stats (dataView.js); the streak days off group is in daysOffView.js.
 * The listeners are attached here, so this file is self-contained. Depends on state.js,
 * settingsState.js, theme.js, logic.js, dataView.js, daysOffView.js, reminderView.js,
 * mentorEvents.js,
 * staffLinks.js and constants.js.
 */
import { state } from '../state.js';
import { getReviewAfterDays, saveReviewAfterDays } from '../settingsState.js';
import { APPEARANCE, getAppearance, setAppearance } from '../theme.js';
import { escapeHtml } from '../logic.js';
import { dataHtml } from './dataView.js';
import { daysOffHtml, attachDaysOff } from './daysOffView.js';
import { reminderHtml, attachReminder } from './reminderView.js';
import { mentorsGroupHtml, loadMentorsOnce } from '../mentorEvents.js';
import { staffLinksHtml, loadStaffRolesOnce } from '../staffLinks.js';
import { REVIEW_AFTER_DAYS, SETTINGS_HASH, STATS_HASH } from '../constants.js';
import { tabBarHtml, tabHomeHref, tabLabel } from './tabBar.js';
import {
  settingsGroupHtml,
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

const dayText = (days) => (days === 0 ? 'Off' : `${days} ${days === 1 ? 'day' : 'days'}`);

/** The sentence under the wheel saying what the chosen days do. */
function summaryText(days) {
  return days === 0
    ? 'Complete guidelines stay Complete.'
    : `Complete guidelines go back to Needs review ${dayText(days)} after they were marked.`;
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

/** A Supabase account's name with Sign out, and a way to bring an old passcode's progress. */
function accountGroupHtml() {
  return settingsGroupHtml(
    'Account',
    `<div class="settings-row"><span>${escapeHtml(state.label)}</span>
    <button class="settings-switch-button" type="button" data-action="account-sign-out">Sign
    out</button></div>
    <div class="settings-row"><span>Used a passcode before?</span>
    <button class="settings-switch-button" type="button" data-action="show-old-passcode">Bring
    its progress</button></div>`,
  );
}

/** The account's name with Sign out, or the demo's name with the Switch tracker button. */
function trackerGroupHtml() {
  if (state.isAccount) return accountGroupHtml();
  return settingsGroupHtml(
    'Tracker',
    `<div class="settings-row"><span>${escapeHtml(state.label)}</span>
    <button class="settings-switch-button" type="button" data-action="switch-tracker">Switch
    tracker</button></div>`,
  );
}

/** The two tabs at the top: General (the settings) and Data (the stats). */
function tabsHtml(showData) {
  const tab = (href, name, isCurrent) =>
    `<a class="settings-tab" href="#${href}"${isCurrent ? ' aria-current="page"' : ''}>${name}</a>`;
  return `<nav class="settings-tabs" aria-label="Settings sections">
    ${tab(SETTINGS_HASH, 'General', !showData)}${tab(STATS_HASH, 'Data', showData)}</nav>`;
}

/**
 * The review-after group: a button showing the days; tapped, it opens the wheel with Done
 * below. Closed by default so scrolling down the page cannot turn the wheel by accident.
 */
function reviewDaysHtml(days) {
  const wheel = wheelOpen
    ? `${wheelHtml(days)}<button class="settings-switch-button settings-done" type="button"
        id="review-days-done">Done</button>`
    : '';
  return settingsGroupHtml(
    'Review after Complete',
    `<div class="settings-row"><span id="review-days-label">Mark for review after
      Complete</span>
      <button class="settings-switch-button" type="button" id="review-days-button"
        aria-expanded="${wheelOpen}" aria-controls="review-days-summary">${dayText(days)}</button>
      </div>${wheel}
      <p class="settings-hint" id="review-days-summary">${summaryText(days)}</p>`,
  );
}

/** One appearance setting: its name and a dropdown of its choices. */
function appearanceRowHtml([name, { label, choices }]) {
  const current = getAppearance(name);
  const options = Object.entries(choices).map(
    ([value, text]) =>
      `<option value="${value}"${value === current ? ' selected' : ''}>${text}</option>`,
  );
  return `<label class="settings-row"><span>${label}</span>
    <select class="settings-select" data-appearance="${name}">${options.join('')}</select></label>`;
}

/** Theme, text size and font, always in view under a plain heading (MV-N). */
function appearanceHtml() {
  return `<section class="settings-appearance" aria-labelledby="appearance-title">
    <h2 class="settings-group__name" id="appearance-title">Appearance</h2>
    <div class="settings-group">${Object.entries(APPEARANCE).map(appearanceRowHtml).join('')}</div>
    </section>`;
}

/** The General tab: appearance, review after, days off, the reminder, mentors, staff pages, then the account. */
function generalHtml(days) {
  return `${appearanceHtml()}
    ${reviewDaysHtml(days)}
    ${daysOffHtml()}${reminderHtml()}
    ${mentorsGroupHtml()}${staffLinksHtml()}${trackerGroupHtml()}`;
}

/**
 * Draws the Settings screen; `showData` opens the Data tab (stats). A visit starts with the
 * review-days wheel closed; `keepWheel` keeps it as it was, for a redraw in place.
 */
export function renderSettingsScreen(showData = false, keepWheel = false) {
  if (!keepWheel) {
    wheelOpen = false;
    forgetOpenSettingsGroup(); // a fresh visit starts with every group closed
  }
  if (openDrum) saveNow(openDrum); // a turn not yet saved is kept
  openDrum = null;
  const days = getReviewAfterDays();
  app.innerHTML = `<a class="back-link" href="${tabHomeHref(state.homeTab)}">‹ ${tabLabel(state.homeTab)}</a>
    <div class="page-padding settings-screen"><h1 class="quiz-title">Settings</h1>
    <span class="sync-status"></span>
    ${tabsHtml(showData)}
    ${showData ? dataHtml() : generalHtml(days)}</div>${tabBarHtml(state.homeTab)}`;
  window.scrollTo(0, 0);
  if (!showData) attachListeners(days);
  if (!showData) loadMentorsOnce(redrawMentors);
  if (!showData) loadStaffRolesOnce(redrawStaffLinks);
}

/** Adds the Staff pages group once the account's roles are read, if General is still showing. */
function redrawStaffLinks() {
  const account = app.querySelector('[aria-label="Account"]');
  if (account && !app.querySelector('[aria-label="Staff pages"]')) {
    account.insertAdjacentHTML('beforebegin', staffLinksHtml());
  }
}

/** Redraws the Mentors group after a mentor change, if Settings > General is still showing. */
export function redrawMentors() {
  const group = app.querySelector('[aria-label="Mentors"]');
  if (group) group.outerHTML = mentorsGroupHtml();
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

/** Connects the appearance dropdowns and the wheel. */
function attachListeners(startDays) {
  for (const select of app.querySelectorAll('[data-appearance]')) {
    select.addEventListener('change', () => setAppearance(select.dataset.appearance, select.value));
  }
  app.querySelector('#review-days-button').addEventListener('click', toggleWheel);
  if (wheelOpen) {
    openDrum = attachWheel(startDays);
    app.querySelector('#review-days-done').addEventListener('click', toggleWheel);
  }
  attachDaysOff(app, redrawKeepingPlace);
  attachReminder(app, redrawKeepingPlace);
}

/** Draws the General tab again where the learner was on it (after a days-off change). */
function redrawKeepingPlace() {
  const scrolled = window.scrollY;
  renderSettingsScreen(false, true);
  window.scrollTo(0, scrolled);
}
