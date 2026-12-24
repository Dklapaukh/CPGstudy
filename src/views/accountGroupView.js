/*
 * Settings > Account: Change password, Download my data and Delete my account (F23). Markup only;
 * accountActions.js does the work and writes in each group's message line, so nothing typed or
 * focused is lost to a redraw. Depends on settingsGroup.js, passwordField.js, logic.js and constants.js.
 */
import { settingsGroupHtml } from './settingsGroup.js';
import { passwordFieldMarkup } from '../passwordField.js';
import { escapeHtml } from '../logic.js';
import { MIN_PASSWORD_LENGTH, DELETE_WORD } from '../constants.js';

/** An empty line that says how an action went, read out by a screen reader as it changes. */
const messageHtml = (id) =>
  `<p class="settings-hint account-message" id="${id}" role="status"></p>`;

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

const downloadGroupHtml = () =>
  settingsGroupHtml(
    'Download my data',
    `<p class="settings-hint">One page with everything the app holds about you, which opens in any browser and
      can be printed. Patient details are left out: they stay on this phone.</p>
    <button class="settings-action" type="button" id="download-data-button" data-action="account-download">Download
      my data</button>${messageHtml('download-data-message')}`,
    '',
    { icon: 'download', tint: 'blue' },
  );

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
    '',
    { icon: 'bin', tint: 'orange' },
  );
}

/** The three groups. `hasPassword` is false for someone who only signs in with Google. */
export const accountGroupsHtml = ({ hasPassword, partners }) =>
  passwordGroupHtml(hasPassword) + downloadGroupHtml() + deleteGroupHtml(partners);
