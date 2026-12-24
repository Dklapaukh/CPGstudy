/*
 * The Make an account screen (feature 25): Google, or a name, the shift (for the streak's days
 * off), the practice level (PL-C), an email and a password. Markup only; see events.js and accountEvents.js.
 */
import { escapeHtml } from '../logic.js';
import { aiNoticeHtml, privacyLinkHtml } from './templates.js';
import { googleButtonHtml, orEmailHtml, switchScreenHtml } from './loginView.js';
import { NO_ROSTER_CHOICE, CUSTOM_LATER_CHOICE, SKIPPED_ROSTER_CHOICE } from '../daysOffState.js';
import { ROSTER_PATTERN, FOUR_FOUR_SHIFTS, THREE_THREE_DAY_NAMES } from '../constants.js';
import { ALL_LEVELS_CHOICE } from '../accountForms.js';
import { practiceLevels } from '../quizState.js';
import { passwordFieldMarkup } from '../passwordField.js';
import { titleCoverHtml, stepsHtml } from './getTheAppView.js';
import { isOfferDue, hasInstallButton, thisDevice } from '../installState.js';
import { openedFromHomeScreen } from '../pushSetup.js';
import { comesBeforeAccount } from '../installGuide.js';
import { state } from '../state.js';

const app = document.getElementById('app');

/**
 * The shift drop-down: skip for now (UR-O), each 4:4 shift, each day of the 3:3 cycle, a custom
 * roster (set up later in Settings) or no roster.
 */
export function shiftSelectHtml(chosen) {
  const option = (value, text) =>
    `<option value="${value}"${value === chosen ? ' selected' : ''}>${text}</option>`;
  const fourFour = FOUR_FOUR_SHIFTS.map((shift) =>
    option(`${ROSTER_PATTERN.FOUR_FOUR}:${shift.id}`, shift.name),
  );
  const threeThree = THREE_THREE_DAY_NAMES.map((name, index) =>
    option(`${ROSTER_PATTERN.THREE_THREE}:${index + 1}`, `Today is day ${index + 1} (${name})`),
  );
  return `<label class="signup-field" for="signup-shift">Your shift (optional), so days off
      don't break your study streak</label>
    <select class="text-input" id="signup-shift">${option(SKIPPED_ROSTER_CHOICE, 'Skip for now')}
    <optgroup label="4 on, 4 off">${fourFour.join('')}</optgroup>
    <optgroup label="3 on, 3 off">${threeThree.join('')}</optgroup>
    ${option(CUSTOM_LATER_CHOICE, 'Custom roster (set it up later in Settings > General)')}
    ${option(NO_ROSTER_CHOICE, 'Not on a shift roster')}</select>
    <p class="settings-hint">You can set or change it later in Settings.</p>`;
}

/**
 * The practice level drop-down (PL-C): each level of the CPG 1.1 table, then All levels. It
 * sets which medicines and doses the Medicine test and Medicines quiz cover.
 */
export function practiceLevelSignupHtml(chosen) {
  const option = (value, text) =>
    `<option value="${escapeHtml(value)}"${value === chosen ? ' selected' : ''}>${escapeHtml(text)}</option>`;
  const levels = practiceLevels().map((level) => option(level, level));
  return `<label class="signup-field" for="signup-level">ATP (Authority to Practise) you’re studying to</label>
    <select class="text-input" id="signup-level">${option('', 'Choose an ATP')}
    ${levels.join('')}${option(ALL_LEVELS_CHOICE, 'All levels')}</select>
    <p class="settings-hint">This sets the medicines and doses you study and test, and those the
      Skills log offers. You can change it later in Settings.</p>`;
}

/**
 * The Make an account form: Google, or name, shift, practice level, email and password. `values` refills
 * the boxes after a message (never the password).
 */
function emailSignupHtml({ nameValue, shiftValue, levelValue, emailValue }) {
  return `${googleButtonHtml()}
    ${orEmailHtml('or make one with your email')}
    <form class="sign-in-form" id="email-signup-form" novalidate>
      <label class="signup-field" for="signup-name">Your name</label>
      <input class="text-input" id="signup-name" type="text" autocomplete="name" maxlength="60"
        value="${escapeHtml(nameValue || '')}">
      ${shiftSelectHtml(shiftValue || '')}
      ${practiceLevelSignupHtml(levelValue || '')}
      <label class="signup-field" for="signup-email">Email</label>
      <input class="text-input" id="signup-email" type="email" autocomplete="email"
        autocapitalize="off" spellcheck="false" value="${escapeHtml(emailValue || '')}">
      <label class="signup-field" for="signup-password">Choose a password (at least 8
        characters)</label>
      ${passwordFieldMarkup('signup-password', 'new-password')}
      <button class="button" id="email-signup-button" type="submit">Make my account</button>
    </form>
    ${switchScreenHtml('Already have an account?', 'signup-back', 'Sign in')}`;
}

/** The green top, with which half of getting the app this is (feature 40), if it is one. */
function signupCoverHtml() {
  // Named only when the demo is what Back leads to; else it is the sign-in screen.
  const backHtml = `<a class="back-link" href="#" data-action="signup-back">‹ Back${
    state.trackerKey ? ' to demo' : ''
  }</a>`;
  const cover = { backHtml, title: 'Make an account', text: 'Then your progress is kept.' };
  if (openedFromHomeScreen() && thisDevice().isApple) cover.steps = stepsHtml(2);
  else if (isOfferDue() && !comesBeforeAccount(thisDevice())) {
    cover.steps = stepsHtml(1);
    cover.text = `Next, install the app.${hasInstallButton() ? ' It takes one tap.' : ''}`;
  }
  return titleCoverHtml(cover);
}

/**
 * Draws the Make an account screen; `nameValue`, `shiftValue`, `levelValue` and `emailValue`
 * refill the form after a message.
 */
export function renderSignup({ message, nameValue, shiftValue, levelValue, emailValue }) {
  const warning = message ? `<div class="warning-message">${escapeHtml(message)}</div>` : '';
  app.innerHTML = `${signupCoverHtml()}
    <div class="page-padding">${warning}
    ${emailSignupHtml({ nameValue, shiftValue, levelValue, emailValue })}${aiNoticeHtml()}${privacyLinkHtml()}</div>`;
}
