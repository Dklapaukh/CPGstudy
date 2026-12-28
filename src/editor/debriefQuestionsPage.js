/*
 * Editor page: the default debrief questions (MS-AO, docs/editor.md). The first screen's "Debrief
 * questions" section lists them; "Change" opens one box, a question per line. Saved as one row of
 * the edits table (DEBRIEF_QUESTIONS_EDIT_ID), which the daily copy puts in the app.
 * main.js calls setUpDebriefQuestions once, then the exported functions to draw and handle clicks.
 * Depends on logic.js, staffPage.js, mentoring/items.js and content/debrief-question-edits.js.
 */
import { escapeHtml } from '../logic.js';
import { warningHtml, noteHtml, actionButtonHtml } from '../staffPage.js';
import {
  DEBRIEF_QUESTIONS_EDIT_ID,
  MAX_HEADINGS,
  MAX_TITLE_LENGTH,
  debriefQuestionsEdit,
  defaultDebriefQuestions,
} from '../mentoring/items.js';
import { debriefQuestionEdits } from '../../content/debrief-question-edits.js';

const SECTION = 'Debrief questions';
const BOX_ID = 'debrief-questions-text';
const TOO_MANY = `Please keep to ${MAX_HEADINGS} questions at most.`;

let deps = null; // { state, request, render } from main.js
let box = null; // the open box, { text, error }, or null

/** Connects this part of the page to main.js's state, request and render. */
export function setUpDebriefQuestions(given) {
  deps = given;
}

const savedEdit = () => deps.state.edits[DEBRIEF_QUESTIONS_EDIT_ID];
const linesOf = (text) => text.split('\n').filter((line) => line.trim());

/** The open box, with its limits, any error and its buttons. */
const boxHtml = () => `<div class="editor-inline">
    <label class="editor-label" for="${BOX_ID}">Questions, one per line</label>
    <textarea class="text-input editor-box" id="${BOX_ID}" rows="${MAX_HEADINGS}">${escapeHtml(box.text)}</textarea>
    ${noteHtml(`At most ${MAX_HEADINGS}, each up to ${MAX_TITLE_LENGTH} characters.`)}${warningHtml(box.error)}
    <div class="editor-buttons">${actionButtonHtml('debrief-questions-save', 'Save', '', 'button')}
      ${actionButtonHtml('debrief-questions-cancel', 'Cancel')}</div></div>`;

/** "edited" when they differ from the standard ones, and whether the app has the change yet. */
function badgesHtml() {
  const saved = JSON.stringify(savedEdit());
  const isPublished = JSON.stringify(debriefQuestionEdits[DEBRIEF_QUESTIONS_EDIT_ID]) === saved;
  return [saved ? 'edited' : '', isPublished ? '' : 'Not in the app yet']
    .filter(Boolean)
    .map((badge) => `<span class="editor-badge">${badge}</span>`)
    .join(' ');
}

/** The first screen's section: the questions in order, and the box or the buttons to change them. */
export function debriefQuestionsSectionHtml(isOpen) {
  const questions = defaultDebriefQuestions(savedEdit());
  const reset = savedEdit()
    ? actionButtonHtml('debrief-questions-reset', 'Back to the standard questions')
    : '';
  const controls = box
    ? boxHtml()
    : `<div class="editor-buttons">${actionButtonHtml('debrief-questions-open', 'Change')}${reset}</div>`;
  return `<details class="section-group" data-section="${SECTION}"${isOpen ? ' open' : ''}>
    <summary><span class="section-name">${SECTION}</span>
    <span class="section-count">${questions.length}</span></summary>
    <div class="editor-set">${noteHtml('The questions every debrief starts with, in the skills log and in Mentoring. A mentor and learner who set their own keep theirs, and debriefs already written keep their questions. Changes reach the app the next morning.')}<p>${badgesHtml()}</p><ol>${questions
      .map((question) => `<li>${escapeHtml(question)}</li>`)
      .join('')}</ol>${controls}</div></details>`;
}

/** Closes the box without saving, as on leaving the first screen. */
export function closeDebriefQuestions() {
  box = null;
}

/** Saves the edit (null goes back to the standard questions); the box stays open if it fails. */
async function save(edit) {
  if (await deps.request({ action: 'edit-save', id: DEBRIEF_QUESTIONS_EDIT_ID, edit })) {
    closeDebriefQuestions();
    deps.render();
  }
}

/** Saves the box, or shows why its text can't be kept. */
function saveBox() {
  const questions = linesOf(box.text);
  const { edit, problem } =
    questions.length > MAX_HEADINGS ? { problem: TOO_MANY } : debriefQuestionsEdit(questions);
  box.error = problem || '';
  if (problem) deps.render();
  else save(edit);
}

const ACTIONS = {
  'debrief-questions-open': () => {
    box = { text: defaultDebriefQuestions(savedEdit()).join('\n'), error: '' };
    deps.render();
    document.getElementById(BOX_ID)?.focus();
  },
  'debrief-questions-cancel': () => {
    closeDebriefQuestions();
    deps.render();
  },
  'debrief-questions-save': saveBox,
  'debrief-questions-reset': () => save(null),
};

/** Handles a click on one of this section's buttons; true when it was one. */
export function debriefQuestionsClick(action) {
  if (!Object.hasOwn(ACTIONS, action)) return false;
  ACTIONS[action]();
  return true;
}

/** Keeps what is typed in the box for any redraw; true when it was this box. */
export function debriefQuestionsInput(target) {
  if (target.id !== BOX_ID || !box) return false;
  box.text = target.value;
  return true;
}
