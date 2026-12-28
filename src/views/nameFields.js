/*
 * The first and last name boxes (feature 57, SK-CX): on Make an account, the step after a first Google sign-in and
 * Settings. Markup, and reading them back. Depends on fullName.js and logic.js.
 */
import { escapeHtml } from '../logic.js';
import { FIRST_NAME_LETTERS, LAST_NAME_LETTERS } from '../fullName.js';

/** The two boxes, with ids starting with `prefix`, filled with { first, last }. */
export const nameFieldsHtml = (prefix, { first = '', last = '' } = {}) =>
  `<label class="signup-field" for="${prefix}-first-name">First name</label>
    <input class="text-input" id="${prefix}-first-name" type="text" autocomplete="given-name"
      maxlength="${FIRST_NAME_LETTERS}" value="${escapeHtml(first)}">
    <label class="signup-field" for="${prefix}-last-name">Last name</label>
    <input class="text-input" id="${prefix}-last-name" type="text" autocomplete="family-name"
      maxlength="${LAST_NAME_LETTERS}" value="${escapeHtml(last)}">`;

/** What is typed in them: { first, last }. */
export const typedName = (prefix) => ({
  first: document.getElementById(`${prefix}-first-name`).value.trim(),
  last: document.getElementById(`${prefix}-last-name`).value.trim(),
});
