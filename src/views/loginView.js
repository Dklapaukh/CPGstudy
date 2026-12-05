/* The passcode screen. Draws markup only; clicks are handled in events.js. */
import { escapeHtml } from '../logic.js';
import { coverHtml, aiNoticeHtml } from './templates.js';
import { GOOGLE_ADDRESS_NOTE } from '../constants.js';
import { googleButtonMarkup } from '../googleLogo.js';

const app = document.getElementById('app');

/**
 * Draws the passcode screen, with an optional message and a passcode to keep in the box.
 * `backLabel` is the label of the tracker still open behind this screen (Switch tracker): a
 * back link to it is shown. Empty or missing when no tracker is open.
 */
export function renderLogin(message, passcodeValue, backLabel) {
  const warning = message ? `<div class="warning-message">${escapeHtml(message)}</div>` : '';
  const back =
    backLabel === undefined || backLabel === null
      ? ''
      : `<a class="back-link" href="#" data-action="back-to-tracker">‹ Back${
          backLabel ? ` to ${escapeHtml(backLabel)}` : ''
        }</a>`;
  app.innerHTML = `${back}${coverHtml({ subtitleHtml: 'Study tracker · enter your passcode' })}
    <div class="page-padding">${warning}
    <p class="subtitle">Type the passcode you were given. It isn’t case sensitive.</p>
    <p class="subtitle"><b>Enter code demo to take a look</b></p>
    <input class="text-input" id="passcode-input" type="text" placeholder="Passcode"
      autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"
      value="${escapeHtml(passcodeValue || '')}">
    <button class="button" id="open-button" data-action="submit-passcode">Open</button>
    <p class="subtitle">New here?</p>
    <button class="button button--secondary" data-action="show-signup">Make an account</button>
    ${aiNoticeHtml()}</div>`;
}

/** The back link to the tracker still open behind the sign-in screen, if any. */
function backLinkHtml(backLabel) {
  if (backLabel === undefined || backLabel === null) return '';
  return `<a class="back-link" href="#" data-action="back-to-tracker">‹ Back${
    backLabel ? ` to ${escapeHtml(backLabel)}` : ''
  }</a>`;
}

/** The note under a Google button about the address Google shows (GOOGLE_ADDRESS_NOTE). */
export const googleAddressNoteHtml = () =>
  `<p class="settings-hint">${escapeHtml(GOOGLE_ADDRESS_NOTE)}</p>`;

/**
 * The "Continue with Google" button (white, outlined), used on the sign-in and Make an account
 * screens: Google signs in, or makes the account the first time.
 */
export function googleButtonHtml() {
  return `${googleButtonMarkup('google-sign-in')}${googleAddressNoteHtml()}`;
}

/** The line between the Google button and the email form. */
export const orEmailHtml = (text) => `<p class="or-divider"><span>${text}</span></p>`;

/** A small text button, for moving between the sign-in and Make an account screens. */
export const switchScreenHtml = (question, action, label) =>
  `<p class="sign-in-switch">${question} <button class="link-button" type="button"
    data-action="${action}">${label}</button></p>`;

/**
 * Draws the Supabase sign-in screen (feature 25): Google, or email and password. `emailValue`
 * refills the email box after a message; `backLabel` as for renderLogin. When nothing is open
 * behind it, a link opens the demo instead.
 */
export function renderSignIn(message, emailValue, backLabel) {
  const warning = message ? `<div class="warning-message">${escapeHtml(message)}</div>` : '';
  const demoLink =
    backLabel === null || backLabel === undefined
      ? switchScreenHtml('Just looking?', 'open-demo', 'Try the demo')
      : '';
  app.innerHTML = `${backLinkHtml(backLabel)}${coverHtml({ subtitleHtml: 'Study tracker · sign in' })}
    <div class="page-padding">${warning}
    <h2 class="sign-in-heading">Sign in</h2>
    ${googleButtonHtml()}
    ${orEmailHtml('or with your email')}
    <form class="sign-in-form" id="email-sign-in-form" novalidate>
      <label class="signup-field" for="sign-in-email">Email</label>
      <input class="text-input" id="sign-in-email" type="email" autocomplete="email"
        autocapitalize="off" spellcheck="false" value="${escapeHtml(emailValue || '')}">
      <label class="signup-field" for="sign-in-password">Password</label>
      <input class="text-input" id="sign-in-password" type="password"
        autocomplete="current-password">
      <button class="button" id="email-sign-in-button" type="submit">Sign in</button>
    </form>
    ${switchScreenHtml('Forgotten your password?', 'ask-password-reset', 'Ask the owner to reset it')}
    <p class="settings-hint">Type your email above first. It opens your email app with a message
      to the app’s owner: press Send, and they’ll send you a new password.</p>
    ${switchScreenHtml('New here?', 'show-signup', 'Make an account')}
    ${demoLink}
    ${aiNoticeHtml()}</div>`;
}
