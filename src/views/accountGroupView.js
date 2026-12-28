/*
 * Your name, Change password and Delete my account (Settings, behind the name) and Download my data (Settings,
 * Privacy and data) (F23). Markup only;
 * accountActions.js does the work and writes in each group's message line, so nothing typed or
 * focused is lost to a redraw. Depends on settingsGroup.js, passwordField.js, logic.js and constants.js.
 */
import { settingsGroupHtml, settingsCardHtml } from './settingsGroup.js';
import { nameFieldsHtml } from './nameFields.js';
import { splitName } from '../fullName.js';
import { passwordFieldMarkup } from '../passwordField.js';
import { escapeHtml } from '../logic.js';
import { MIN_PASSWORD_LENGTH, DELETE_WORD } from '../constants.js';

/** An empty line that says how an action went, read out by a screen reader as it changes. */
const messageHtml = (id) =>
  `<p class="settings-hint account-message" id="${id}" role="status"></p>`;

/** Your name; `isOpen` when the last name is still to be added (SK-CX). */
const nameGroupHtml = (name) =>
  settingsGroupHtml(
    'Your name',
    `<p class="settings-hint">Your mentor, your manager and the people you work with see it.</p>
    <form class="sign-in-form" id="change-name-form" novalidate>
      ${nameFieldsHtml('change', splitName(name))}
      <button class="button" id="change-name-button" type="submit">Save name</button>
      </form>${messageHtml('change-name-message')}`,
    '',
    { icon: 'people', tint: 'blue', isOpen: !splitName(name).last },
  );

/** Change password; someone who only uses Google has none here. */
function passwordGroupHtml(hasPassword) {
  const content = hasPassword
    ? `<form class="sign-in-form" id="change-password-form" novalidate>
      <label class="signup-field" for="current-password">Your password now</label>
      ${passwordFieldMarkup('current-password', 'current-password')}
      <label class="signup-field" for="new-password">New password (at least ${MIN_PASSWORD_LENGTH} characters)</label>
      ${passwordFieldMarkup('new-password', 'new-password')}
      <button class="button" id="change-password-button" type="submit">Change password</button>
      </form>${messageHtml('change-password-message')}`
    : '<p class="settings-hint">You sign in with Google, so there is no password here. Change it in your Google account.</p>';
  return settingsGroupHtml('Change password', content, '', { icon: 'key', tint: 'green' });
}

/** Download my data, for the Privacy and data screen. */
export const downloadHtml = () =>
  `<div class="settings-body"><p class="settings-hint">One page with everything the app holds about you, which opens in any browser and
      can be printed. Patient details are left out: they stay on this phone.</p>
    <button class="settings-switch-button" type="button" id="download-data-button" data-action="account-download">Download
      my data</button>${messageHtml('download-data-message')}</div>`;

/** "Dana", "Dana and Kim", "Dana, Kim and Sam". */
const namesText = (names) =>
  names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] || '';

/** Who loses the shared mentoring space too: `partners` are the names of the mentors and mentees. */
export const deleteMentoringText = (partners) =>
  partners.length
    ? `Mentoring: the space you share with ${namesText(partners)} is deleted for both of you. Download your data first to keep your copy. They can save theirs for 30 days.`
    : '';

/** Delete my account, with who else it touches and a word to type first. */
function deleteGroupHtml(partners) {
  return settingsGroupHtml(
    'Delete my account',
    `<p class="settings-hint">This deletes your account and everything in it for good: your marks, notes, scores,
      Skill tracker and mentoring. The patient details, half-written entries and unsent sharing on this phone
      go too. It can’t be undone.</p>
    <p class="settings-hint account-message" id="delete-account-mentoring">${escapeHtml(deleteMentoringText(partners))}</p>
    <p class="settings-hint">Jobs other people have added to their own log stay with them.</p>
    <form class="sign-in-form" id="delete-account-form" novalidate>
      <label class="signup-field" for="delete-account-word">Type ${DELETE_WORD} to confirm</label>
      <input class="text-input" id="delete-account-word" type="text" autocomplete="off"
        autocapitalize="characters" spellcheck="false">
      <button class="settings-action settings-action--danger" id="delete-account-button" type="submit">Delete my
        account for good</button></form>${messageHtml('delete-account-message')}`,
    'settings-group--danger',
  );
}

/**
 * The screen behind the name: the name, the password, then, apart from them, deleting the account. `hasPassword`
 * is false for someone who only signs in with Google.
 */
export const accountHtml = ({ name, hasPassword, partners }) =>
  `<div class="settings-apart">${settingsCardHtml(nameGroupHtml(name))}${settingsCardHtml(passwordGroupHtml(hasPassword))}${settingsCardHtml(
    deleteGroupHtml(partners),
  )}</div>`;
