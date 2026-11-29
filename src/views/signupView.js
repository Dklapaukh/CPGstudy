/*
 * The Make an account screen: a name box and the shift (for the streak's days off), then the new
 * passcode. Markup only; see events.js.
 * The hidden "website" box is a bot trap: people never see it, form-filling bots fill it in.
 */
import { escapeHtml } from '../logic.js';
import { coverHtml, aiNoticeHtml } from './templates.js';
import { NO_ROSTER_CHOICE } from '../daysOffState.js';
import { ROSTER_PATTERN, FOUR_FOUR_SHIFTS, THREE_THREE_DAY_NAMES } from '../constants.js';

const app = document.getElementById('app');

/** The box showing the new account's passcode, with Copy and Open buttons. */
function createdAccountHtml(created) {
  return `<div class="success-box"><b>Your account is ready, ${escapeHtml(created.label)}</b>
    <p class="subtitle">This is your passcode. Write it down or copy it now: you’ll need it to
      sign in on another phone or after signing out.</p>
    <div class="passcode-display" id="new-passcode">${escapeHtml(created.code)}</div>
    <button class="button button--secondary" id="copy-button" data-action="copy-passcode">
      Copy passcode</button>
    <button class="button" data-action="open-signup-tracker">Start studying</button></div>`;
}

/** The shift drop-down: each 4:4 shift, each day of the 3:3 cycle, or no roster. */
function shiftSelectHtml(chosen) {
  const option = (value, text) =>
    `<option value="${value}"${value === chosen ? ' selected' : ''}>${text}</option>`;
  const fourFour = FOUR_FOUR_SHIFTS.map((shift) =>
    option(`${ROSTER_PATTERN.FOUR_FOUR}:${shift.id}`, shift.name),
  );
  const threeThree = THREE_THREE_DAY_NAMES.map((name, index) =>
    option(`${ROSTER_PATTERN.THREE_THREE}:${index + 1}`, `Today is day ${index + 1} (${name})`),
  );
  return `<label class="signup-field" for="signup-shift">Your shift, so days off don't break
      your study streak</label>
    <select class="text-input" id="signup-shift">${option('', 'Choose your shift')}
    <optgroup label="4 on, 4 off">${fourFour.join('')}</optgroup>
    <optgroup label="3 on, 3 off">${threeThree.join('')}</optgroup>
    ${option(NO_ROSTER_CHOICE, 'Not on a shift roster')}</select>
    <p class="settings-hint">You can change it later in Settings.</p>`;
}

/**
 * Draws the Make an account screen. `created` is { code, label } once the account is made;
 * `nameValue` and `shiftValue` refill the form after a message.
 */
export function renderSignup({ message, nameValue, shiftValue, created }) {
  const warning = message ? `<div class="warning-message">${escapeHtml(message)}</div>` : '';
  const back = created ? '' : '<a class="back-link" href="#" data-action="signup-back">‹ Back</a>';
  const form = `<p class="subtitle">Type your name and we’ll make you a passcode. Your progress
      is saved to it, so you can pick up on any phone.</p>
    <label class="signup-trap" aria-hidden="true">Website
      <input id="signup-website" type="text" tabindex="-1" autocomplete="off"></label>
    <input class="text-input" id="signup-name" type="text" placeholder="Your name"
      autocomplete="name" maxlength="60" value="${escapeHtml(nameValue || '')}">
    ${shiftSelectHtml(shiftValue || '')}
    <button class="button" id="signup-button" data-action="submit-signup">
      Make my account</button>`;
  app.innerHTML = `${back}${coverHtml({ subtitleHtml: 'Make an account' })}
    <div class="page-padding">${warning}${created ? createdAccountHtml(created) : form}
    ${aiNoticeHtml()}</div>`;
}
