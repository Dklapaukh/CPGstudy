/*
 * The rows shared by the Settings screen and the settings sheet in every activity (SR-I): theme,
 * text size and font, and the practice level; and what a tap or choice in them, or in the Medicines
 * quiz's own rows (quizView.js), saves. `idPrefix` tells a second copy on the page apart.
 * Depends on theme.js, answerBy.js, quizState.js and quizView.js.
 */
import { APPEARANCE, getAppearance, setAppearance } from '../theme.js';
import { saveAnswerBy } from '../answerBy.js';
import { getQuizSettings, saveQuizSetting } from '../quizState.js';
import { practiceLevelOptionsHtml } from './quizView.js';

// Text size buttons, smallest first, each an "A" drawn at its size and named for screen readers.
const TEXT_SIZE_ORDER = ['small', 'default', 'large'];
// Appearance settings shown as a row of buttons; any other (Font) is a dropdown.
const BUTTON_SETTINGS = ['theme', 'textSize'];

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
export function appearanceRowHtml(name, idPrefix = '') {
  const { label, choices } = APPEARANCE[name];
  const current = getAppearance(name);
  const labelId = `${idPrefix}appearance-${name}-label`;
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
 * dropdowns, first in Study.
 */
export function practiceLevelRowHtml(idPrefix = '') {
  return `<label class="settings-row"><span>ATP you’re studying to</span>
    <select class="settings-select settings-select--plain" id="${idPrefix}settings-practice-level"
      data-quiz-setting="practiceLevel">${practiceLevelOptionsHtml(
        getQuizSettings().practiceLevel,
      )}</select></label>`;
}

/** Moves the pressed state of a row of buttons to the one chosen. */
function showPressed(button) {
  for (const other of button.parentElement.children) {
    other.setAttribute('aria-pressed', String(other === button));
  }
}

/** Saves an appearance control's choice, which shows at once without drawing anything again. */
function connectAppearance(control) {
  const { appearance, value } = control.dataset;
  if (control.tagName === 'SELECT') {
    control.addEventListener('change', () => setAppearance(appearance, control.value));
    return;
  }
  control.addEventListener('click', () => {
    setAppearance(appearance, value);
    showPressed(control);
  });
}

/**
 * Connects the rows drawn in `root`: each saves what is chosen in it. `onStudyChange(name)` is then
 * called for a study setting: 'answerBy', 'practiceLevel' or a daily amount's name.
 */
export function connectSettingsRows(root, onStudyChange = () => {}) {
  root.querySelectorAll('[data-appearance]').forEach(connectAppearance);
  root.querySelectorAll('[data-answer-by]').forEach((button) =>
    button.addEventListener('click', () => {
      saveAnswerBy(button.dataset.answerBy);
      showPressed(button);
      onStudyChange('answerBy');
    }),
  );
  root.querySelectorAll('[data-quiz-setting]').forEach((select) =>
    select.addEventListener('change', () => {
      saveQuizSetting(select.dataset.quizSetting, select.value);
      onStudyChange(select.dataset.quizSetting);
    }),
  );
}
