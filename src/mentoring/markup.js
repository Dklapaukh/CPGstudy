/*
 * Small markup pieces the mentoring space's drawing files share (feature 31): buttons, form
 * fields, paragraphs and messages. Everything typed by a person is escaped here or by the
 * caller. Depends on items.js and logic.js.
 */
import { MAX_TEXT_LENGTH, MAX_TITLE_LENGTH } from './items.js';
import { escapeHtml } from '../logic.js';

/** A button that runs `action` (main.js ACTIONS); `data` is extra ready-made attributes. */
export const button = (action, label, data = '', style = 'ms-button') =>
  `<button class="${style}" type="button" data-action="${action}"${data}>${label}</button>`;

/** The data-id attribute for an item's buttons and forms. */
export const idData = (item) => ` data-id="${escapeHtml(item.id)}"`;

/** Typed text as paragraphs, escaped; a single line break stays a line break. */
export const paragraphs = (text) =>
  escapeHtml(text)
    .split(/\n{2,}/)
    .map((part) => `<p>${part.replace(/\n/g, '<br>')}</p>`)
    .join('');

/** A form's problem message, or nothing. */
export const problemHtml = (problem) =>
  problem ? `<p class="ms-problem" role="alert">${escapeHtml(problem)}</p>` : '';

/** A labelled form control; `label` is ready-made markup. */
export const field = (label, control) =>
  `<label class="ms-field"><span>${label}</span>${control}</label>`;

/** A text area named `name`, filled with `value`. */
export const textArea = (name, value, rows = 3) =>
  `<textarea class="ms-input" name="${name}" rows="${rows}"
    maxlength="${MAX_TEXT_LENGTH}">${escapeHtml(value)}</textarea>`;

/** A one-line box named `name`; `extra` is ready-made attributes (for example a list). */
export const textBox = (name, value, type = 'text', extra = '') =>
  `<input class="ms-input" name="${name}" type="${type}" value="${escapeHtml(value)}"
    maxlength="${MAX_TITLE_LENGTH * 4}"${extra}>`;

/** A form's Save (or other) button, greyed while a change is being saved. */
export const submitHtml = (label, isSaving, extra = '') =>
  `<div class="ms-form__buttons"><button class="ms-button ms-button--main" type="submit"
    ${isSaving ? 'disabled' : ''}>${label}</button>${extra}</div>`;
