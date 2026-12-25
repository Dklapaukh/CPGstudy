/*
 * The settings sheet in every activity (SR-I): the cog in the top bar (tabBar.js) slides it up from
 * the foot of the screen. Text size, theme and font, then the study settings the activity uses, in
 * the same rows as the Settings screen. It is one <dialog> outside the app container, so nothing drawn
 * behind it closes it, and it draws nothing behind itself: `onStudyChange` does, where that is safe.
 * Done, a tap outside, Escape and the phone's Back close it; the slide is in styles/app.css.
 * Depends on activitySettings.js, settingsRows.js, settingsGroup.js, quizView.js, quizState.js,
 * logic.js and screenTrail.js.
 */
import { ACTIVITY_SETTINGS, STUDY_SETTING, whenItAppliesText } from '../activitySettings.js';
import { getQuizSettings } from '../quizState.js';
import { escapeHtml } from '../logic.js';
import { openLayer, closeLayer } from '../screenTrail.js';
import { dailyAmountRowsHtml, answerByRowHtml } from './quizView.js';
import { settingsSectionHtml, settingsCardHtml } from './settingsGroup.js';
import { appearanceRowHtml, practiceLevelRowHtml, connectSettingsRows } from './settingsRows.js';

const LAYER = 'activity-settings';
const TITLE_ID = 'activity-sheet-title';
const ID_PREFIX = 'sheet-'; // the rows may be on the screen behind too
const APPEARANCE_ORDER = ['textSize', 'theme', 'font'];

const STUDY_ROWS = {
  [STUDY_SETTING.PRACTICE_LEVEL]: () => practiceLevelRowHtml(ID_PREFIX),
  [STUDY_SETTING.ANSWER_BY]: () => answerByRowHtml('', ID_PREFIX),
  [STUDY_SETTING.DAILY_AMOUNTS]: () =>
    dailyAmountRowsHtml(getQuizSettings(), 'data-quiz-setting', ID_PREFIX),
};

let sheet = null; // the <dialog>, made when first opened
let isOpen = false;

/** One study setting's rows, with when a change takes effect if that is not at once. */
function studyRowHtml(activity, setting, play) {
  const when = whenItAppliesText(activity, setting, play);
  const note = when ? `<p class="settings-hint activity-sheet__when">${when}</p>` : '';
  return `<div class="activity-sheet__setting">${STUDY_ROWS[setting]()}${note}</div>`;
}

/** The sheet's markup for an activity; `play` as whenItAppliesText takes it. */
export function activitySheetHtml(activity, play) {
  const { title, settings } = ACTIVITY_SETTINGS[activity];
  const appearance = APPEARANCE_ORDER.map((name) => appearanceRowHtml(name, ID_PREFIX)).join('');
  const study = settings.map((setting) => studyRowHtml(activity, setting, play)).join('');
  return `<div class="activity-sheet__page">
    <h2 class="activity-sheet__title" id="${TITLE_ID}" tabindex="-1" autofocus>Settings</h2>
    ${settingsSectionHtml(`${ID_PREFIX}appearance`, 'Appearance', settingsCardHtml(appearance))}
    ${settingsSectionHtml(`${ID_PREFIX}study`, escapeHtml(title), settingsCardHtml(study))}
    <div class="activity-sheet__foot"><button class="button activity-sheet__done" type="button"
      data-sheet-done>Done</button></div></div>`;
}

/** Puts the sheet away, however it was closed, and goes back to the cog. */
function putAway() {
  if (!isOpen) return;
  isOpen = false;
  if (sheet.close) sheet.close();
  else sheet.removeAttribute('open'); // as opened below
  closeLayer(LAYER);
  // The screen may have been drawn again, so the cog on it now.
  document.querySelector('.activity-cog')?.focus({ preventScroll: true });
}

/** Makes the dialog, once. */
function makeSheet() {
  sheet = document.createElement('dialog');
  sheet.className = 'activity-sheet';
  sheet.setAttribute('aria-labelledby', TITLE_ID);
  sheet.addEventListener('click', ({ target }) => {
    // The dialog itself is only hit on the dimmed part around its page.
    if (target === sheet || target.closest('[data-sheet-done]')) putAway();
  });
  sheet.addEventListener('cancel', putAway); // Escape
  sheet.addEventListener('close', putAway); // closed by the browser itself (Android's Back)
  document.body.append(sheet);
}

/**
 * Opens the sheet for `activity` (one of ACTIVITY). `play` is { isRunning, isAnswered } and
 * `onStudyChange(name)` is called after a study setting is saved (connectSettingsRows).
 */
export function openActivitySheet(activity, play, onStudyChange) {
  if (isOpen || !ACTIVITY_SETTINGS[activity]) return;
  if (!sheet) makeSheet();
  isOpen = true;
  sheet.innerHTML = activitySheetHtml(activity, play);
  connectSettingsRows(sheet, onStudyChange);
  if (sheet.showModal) sheet.showModal();
  else sheet.setAttribute('open', ''); // older browsers and jsdom: shown, not modal
  sheet.scrollTop = 0;
  sheet.querySelector(`#${TITLE_ID}`).focus({ preventScroll: true });
  // The screen's own step keeps its scroll to itself: Back here must not move it.
  history.scrollRestoration = 'manual';
  openLayer(LAYER, putAway);
  history.scrollRestoration = 'auto';
}
