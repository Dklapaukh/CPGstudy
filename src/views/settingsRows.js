/*
 * Rows of the Settings screen (settingsView.js): theme, text size and font, and the practice level; and
 * what a tap or choice in them saves.
 * Depends on theme.js, quizState.js and quizView.js.
 */
import { APPEARANCE, getAppearance, setAppearance } from '../theme.js';
import { getQuizSettings, saveQuizSetting } from '../quizState.js';
import { practiceLevelOptionsHtml } from './quizView.js';

// Text size buttons, smallest first, each an "A" drawn at its size and named for screen readers.
const TEXT_SIZE_ORDER = ['small', 'default', 'large'];

/** One appearance choice as a button: pressed when chosen; Text size draws an "A" at its size. */
function appearanceButtonHtml(name, value, text, isChosen) {
  const isTextSize = name === 'textSize';
  const content = isTextSize ? 'A' : text;
  const spokenName = isTextSize ? ` aria-label="${text}"` : '';
  return `<button class="settings-choice${isTextSize ? ` settings-choice--size-${value}` : ''}"
    type="button" data-appearance="${name}" data-value="${value}"${spokenName}
    aria-pressed="${isChosen}">${content}</button>`;
}

/** The buttons for Theme or Text size, as one group named by `labelId`. */
function choicesHtml(name, labelId) {
  const { choices } = APPEARANCE[name];
  const values = name === 'textSize' ? TEXT_SIZE_ORDER : Object.keys(choices);
  const buttons = values.map((value) =>
    appearanceButtonHtml(name, value, choices[value], value === getAppearance(name)),
  );
  return `<div class="settings-choices" role="group" aria-labelledby="${labelId}">${buttons.join('')}</div>`;
}

/** Theme on one line, then Text: its size as three "A"s and its font as a dropdown (SR-L). */
export function appearanceRowsHtml() {
  const { label, choices } = APPEARANCE.font;
  const current = getAppearance('font');
  const fonts = Object.entries(choices).map(
    ([value, text]) =>
      `<option value="${value}"${value === current ? ' selected' : ''}>${text}</option>`,
  );
  return `<div class="settings-row settings-row--choices"><span id="appearance-theme-label">${APPEARANCE.theme.label}</span>
      ${choicesHtml('theme', 'appearance-theme-label')}</div>
    <div class="settings-row settings-row--choices"><span id="appearance-text-label">Text<span
      class="visually-hidden"> size</span></span><div class="settings-text-choices">
      ${choicesHtml('textSize', 'appearance-text-label')}
      <select class="settings-select settings-select--plain" data-appearance="font"
        aria-label="${label}">${fonts.join('')}</select></div></div>`;
}

/**
 * The practice level (PL-A): the same setting as the Medicines quiz's and Medicine test's
 * dropdowns, first on Settings.
 */
export function practiceLevelRowHtml() {
  return `<label class="settings-row"><span>ATP you’re studying to</span>
    <select class="settings-select settings-select--plain" id="settings-practice-level"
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

/** Connects the rows drawn in `root`: each saves what is chosen in it. */
export function connectSettingsRows(root) {
  root.querySelectorAll('[data-appearance]').forEach(connectAppearance);
  root.querySelectorAll('[data-quiz-setting]').forEach((select) =>
    select.addEventListener('change', () => {
      saveQuizSetting(select.dataset.quizSetting, select.value);
    }),
  );
}
