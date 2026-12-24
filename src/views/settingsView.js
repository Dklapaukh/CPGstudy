/*
 * The Settings screen (#settings), in the "Clinical clean" look (SR-A, settingsGroup.js).
 * General, in this order: Get the app, until it is installed (feature 40); appearance; the practice level (ATP, PL-A, shared with the Medicines
 * quiz and Medicine test); how many days after
 * Complete a guideline is marked for review (a button showing the days, which opens a wheel
 * like the iPhone's, so scrolling the page never turns it); practice targets
 * (skillsExtrasView.js); the Guideline of the day reminder (reminderView.js); mentors; links to
 * the staff pages for those with a role; the account or tracker, with the roster, last. Its Data tab (#stats)
 * shows the study stats (dataView.js); the roster group is in daysOffView.js.
 * The listeners are attached here, so this file is self-contained. Depends on state.js,
 * settingsState.js, theme.js, answerBy.js, logic.js, dataView.js, daysOffView.js, reminderView.js,
 * mentorEvents.js, accountGroupView.js, supabaseAuth.js,
 * staffLinks.js and constants.js.
 */
import { state } from '../state.js';
import { getReviewAfterDays, saveReviewAfterDays } from '../settingsState.js';
import { APPEARANCE, getAppearance, setAppearance } from '../theme.js';
import { ANSWER_BY_CHOICES, getAnswerBy, saveAnswerBy } from '../answerBy.js';
import { escapeHtml, initialsOf, plural } from '../logic.js';
import { patientCount } from '../skillsLogState.js';
import { aiNoticeHtml, privacyLinkHtml } from './templates.js';
import { dataHtml } from './dataView.js';
import { daysOffHtml, attachDaysOff } from './daysOffView.js';
import { settingsInstallHtml } from './getTheAppView.js';
import { isAppInstalled, thisDevice } from '../installState.js';
import { reminderHtml, attachReminder } from './reminderView.js';
import { targetsGroupHtml } from './skillsExtrasView.js';
import { mentorsGroupHtml, loadMentorsOnce, mentorLinks, menteeLinks } from '../mentorEvents.js';
import { hasPassword } from '../supabaseAuth.js';
import { accountGroupsHtml, deleteMentoringText } from './accountGroupView.js';
import { staffLinksHtml, loadStaffRolesOnce } from '../staffLinks.js';
import { REVIEW_AFTER_DAYS, SETTINGS_HASH, STATS_HASH } from '../constants.js';
import { tabBarHtml, tabHomeHref, tabLabel } from './tabBar.js';
import { getQuizSettings, saveQuizSetting } from '../quizState.js';
import { practiceLevelOptionsHtml, dailyAmountRowsHtml } from './quizView.js';
import {
  settingsGroupHtml,
  settingsSectionHtml,
  settingsCardHtml,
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

// Text size buttons, smallest first, each an "A" drawn at its size and named for screen readers.
const TEXT_SIZE_ORDER = ['small', 'default', 'large'];
// Appearance settings shown as a row of buttons; any other (Font) is a dropdown.
const BUTTON_SETTINGS = ['theme', 'textSize'];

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

/** The name card at the top of Account: initials, the name and what kind of tracker it is. */
function nameCardHtml(kind) {
  return settingsCardHtml(
    `<span class="settings-account__initials" aria-hidden="true">${escapeHtml(initialsOf(state.label))}</span>
    <span class="settings-account__text"><span class="settings-account__name">${escapeHtml(state.label)}</span>
    <span class="settings-account__kind">${kind}</span></span>`,
    'settings-account',
  );
}

/**
 * Account, always open (SR-A): the name card, then its actions as rows. A Supabase account signs
 * out; any other tracker (the demo) can be switched. The roster is here too, as it is about the
 * person (SR-H).
 */
function trackerGroupHtml() {
  const actions = state.isAccount
    ? `<button class="settings-action settings-action--danger" type="button"
        data-action="account-sign-out">Sign out</button>`
    : `<button class="settings-action" type="button" data-action="switch-tracker">Switch
      tracker</button>`;
  const kind = state.isAccount ? 'Signed in' : 'Tracker on this phone';
  return settingsSectionHtml(
    'account',
    state.isAccount ? 'Account' : 'Tracker',
    nameCardHtml(kind) +
      settingsCardHtml(daysOffHtml() + patientsGroupHtml() + accountHtml() + actions),
  );
}

/** The names of the account's mentors and mentees; none until they are read. */
const partnerNames = () =>
  [...(mentorLinks() || []), ...(menteeLinks() || [])].map(({ name }) => name);

/** Change password, Download my data and Delete my account (F23), for an account. */
const accountHtml = () =>
  state.isAccount
    ? accountGroupsHtml({ hasPassword: hasPassword(), partners: partnerNames() })
    : '';

// The group's title, by which it is found again to redraw it.
const PATIENTS_GROUP = 'Patient details';

/** "Patient details": how many jobs have them on this phone, and a button to clear them (F10). */
function patientsGroupHtml() {
  if (!state.isAccount) return '';
  const count = patientCount();
  const button = `<button class="settings-action settings-action--danger" type="button"
    data-action="patients-clear">Clear patient details from this phone</button>`;
  return settingsGroupHtml(
    PATIENTS_GROUP,
    `<p class="settings-hint" role="status">${
      count
        ? `This phone holds the patient details of ${plural(count, 'job')}. They are never sent anywhere, and they stay here after you sign out.`
        : 'This phone holds no patient details.'
    }</p>${count ? button : ''}`,
    '',
    { icon: 'shield', tint: 'blue', value: count ? String(count) : 'None' },
  );
}

/** Redraws the Patient details group once they are cleared. */
export function redrawPatients() {
  const group = app.querySelector(`[aria-label="${PATIENTS_GROUP}"]`);
  if (group) group.outerHTML = patientsGroupHtml();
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
    'Bring back Done guidelines',
    `<div class="settings-row"><span id="review-days-label">Move a Done guideline back to To
      revisit after</span>
      <button class="settings-switch-button" type="button" id="review-days-button"
        aria-expanded="${wheelOpen}" aria-controls="review-days-summary">${dayText(days)}</button>
      </div>${wheel}
      <p class="settings-hint" id="review-days-summary">${summaryText(days)}</p>`,
    '',
    { icon: 'review', tint: 'green', value: dayText(days) },
  );
}

/** One appearance choice as a button: pressed when chosen; Text size draws an "A" at its size. */
function appearanceButtonHtml(name, value, text, isChosen) {
  const isTextSize = name === 'textSize';
  const content = isTextSize ? 'A' : text;
  const spokenName = isTextSize ? ` aria-label="${text}"` : '';
  return `<button class="settings-choice${isTextSize ? ` settings-choice--size-${value}` : ''}"
    type="button" data-appearance="${name}" data-value="${value}"${spokenName}
    aria-pressed="${isChosen}">${content}</button>`;
}

/** One appearance setting: Theme and Text size as rows of buttons, Font as a dropdown. */
function appearanceRowHtml([name, { label, choices }]) {
  const current = getAppearance(name);
  const labelId = `appearance-${name}-label`;
  if (BUTTON_SETTINGS.includes(name)) {
    const values = name === 'textSize' ? TEXT_SIZE_ORDER : Object.keys(choices);
    const buttons = values.map((value) =>
      appearanceButtonHtml(name, value, choices[value], value === current),
    );
    return `<div class="settings-row settings-row--${name}"><span id="${labelId}">${label}</span>
      <div class="settings-choices" role="group" aria-labelledby="${labelId}">${buttons.join('')}</div></div>`;
  }
  const options = Object.entries(choices).map(
    ([value, text]) =>
      `<option value="${value}"${value === current ? ' selected' : ''}>${text}</option>`,
  );
  return `<label class="settings-row"><span>${label}</span>
    <select class="settings-select settings-select--plain" data-appearance="${name}">${options.join('')}</select></label>`;
}

/**
 * The practice level (PL-A): the same setting as the Medicines quiz's and Medicine test's
 * dropdowns, first in Study. Not data-setting, so a change here only saves (attachListeners).
 */
function practiceLevelRowHtml() {
  return `<label class="settings-row"><span>ATP you’re studying to</span>
    <select class="settings-select settings-select--plain" id="settings-practice-level">${practiceLevelOptionsHtml(
      getQuizSettings().practiceLevel,
    )}</select></label>`;
}

/** "Answer by: Moving or Tapping" (DD-K), kept on this phone, with what each does. */
function answerByRowHtml() {
  const current = getAnswerBy();
  const buttons = Object.entries(ANSWER_BY_CHOICES).map(
    ([value, text]) => `<button class="settings-choice" type="button" data-answer-by="${value}"
      aria-pressed="${value === current}">${text}</button>`,
  );
  return `<div><div class="settings-row"><span id="answer-by-label">Answer by</span>
    <div class="settings-choices" role="group" aria-labelledby="answer-by-label"
      aria-describedby="answer-by-hint">${buttons.join('')}</div></div>
    <p class="settings-hint" id="answer-by-hint">For the Medicines quiz. Moving: drag the mountain up to say how
      sure you are, then Missed it or Got it. Tapping: tap how sure you are, then Again, Hard, Good or
      Easy.</p></div>`;
}

// Set by "Change daily amounts" on the Medicines quiz: the next Settings visit opens at Study.
let scrollToStudy = false;

/** Opens Settings › General at the Study section (the Medicines quiz's daily amounts, UR-B). */
export function openStudySettings() {
  scrollToStudy = true;
  window.location.hash = SETTINGS_HASH;
}

/** Theme, text size and font, always in view under a plain heading (MV-N). */
function appearanceHtml() {
  const rows = Object.entries(APPEARANCE).map(appearanceRowHtml).join('');
  return settingsSectionHtml('appearance', 'Appearance', settingsCardHtml(rows));
}

/**
 * The General tab, in this order: Appearance; Study (practice level, answer by, the Medicines quiz's
 * daily amounts, bringing back Done guidelines, practice targets, the reminder);
 * People (mentors, staff pages); then the account or tracker with the roster, and the AI notice (UR-R).
 */
function generalHtml(days) {
  const study =
    practiceLevelRowHtml() +
    answerByRowHtml() +
    dailyAmountRowsHtml(getQuizSettings()) +
    reviewDaysHtml(days) +
    targetsGroupHtml() +
    reminderHtml();
  const people = mentorsGroupHtml() + staffLinksHtml();
  const install = isAppInstalled() ? '' : settingsInstallHtml(thisDevice());
  return `${install}${appearanceHtml()}
    ${settingsSectionHtml('study', 'Study', settingsCardHtml(study))}
    ${settingsSectionHtml('people', 'People', settingsCardHtml(people, 'settings-people'))}
    ${trackerGroupHtml()}${aiNoticeHtml()}${privacyLinkHtml()}`;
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
  if (scrollToStudy && !showData) app.querySelector('#settings-study')?.scrollIntoView?.();
  scrollToStudy = false;
  if (!showData) attachListeners(days);
  if (!showData) loadMentorsOnce(redrawMentors);
  if (!showData) loadStaffRolesOnce(redrawStaffLinks);
}

/** Adds the Staff pages group once the account's roles are read, if General is still showing. */
function redrawStaffLinks() {
  const mentors = app.querySelector('[aria-label="Mentors"]');
  if (mentors && !app.querySelector('[aria-label="Staff pages"]')) {
    mentors.insertAdjacentHTML('afterend', staffLinksHtml());
  }
}

/** Redraws the Mentors group after a mentor change, if Settings > General is still showing. */
export function redrawMentors() {
  const group = app.querySelector('[aria-label="Mentors"]');
  if (group) group.outerHTML = mentorsGroupHtml();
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

/** Moves the pressed state of a row of buttons to the one chosen. */
function showPressed(button) {
  for (const other of button.parentElement.children) {
    other.setAttribute('aria-pressed', String(other === button));
  }
}

/** Saves an appearance button's choice and shows it pressed. */
function chooseAppearance(button) {
  setAppearance(button.dataset.appearance, button.dataset.value);
  showPressed(button);
}

/** Saves the "Answer by" choice and shows it pressed. */
function chooseAnswerBy(button) {
  saveAnswerBy(button.dataset.answerBy);
  showPressed(button);
}

/** Connects the appearance buttons and dropdown, the practice level and the wheel. */
function attachListeners(startDays) {
  for (const control of app.querySelectorAll('[data-appearance]')) {
    if (control.tagName === 'SELECT') {
      control.addEventListener('change', () =>
        setAppearance(control.dataset.appearance, control.value),
      );
    } else {
      control.addEventListener('click', () => chooseAppearance(control));
    }
  }
  for (const button of app.querySelectorAll('[data-answer-by]')) {
    button.addEventListener('click', () => chooseAnswerBy(button));
  }
  const level = app.querySelector('#settings-practice-level');
  level.addEventListener('change', () => saveQuizSetting('practiceLevel', level.value));
  for (const amount of app.querySelectorAll('[data-quiz-setting]')) {
    amount.addEventListener('change', () =>
      saveQuizSetting(amount.dataset.quizSetting, amount.value),
    );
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
