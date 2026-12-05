/* The passcode screen. Draws markup only; clicks are handled in events.js. */
import { escapeHtml } from '../logic.js';
import { coverHtml, aiNoticeHtml } from './templates.js';
import { GOOGLE_ADDRESS_NOTE } from '../constants.js';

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

/** The "Sign in with Google" button, used on the sign-in and Make an account screens. */
export function googleButtonHtml(text) {
  return `<button class="button" type="button" data-action="google-sign-in">
    ${text}</button>${googleAddressNoteHtml()}`;
}

/**
 * Draws the Supabase sign-in screen (feature 25): Google, or email and password. `emailValue`
 * refills the email box after a message; `backLabel` as for renderLogin. When nothing is open
 * behind it, a link opens the demo instead.
 */
export function renderSignIn(message, emailValue, backLabel) {
  const warning = message ? `<div class="warning-message">${escapeHtml(message)}</div>` : '';
  const demoLink =
    backLabel === null || backLabel === undefined
      ? '<button class="button button--secondary" type="button" data-action="open-demo">Take a look at the demo</button>'
      : '';
  app.innerHTML = `${backLinkHtml(backLabel)}${coverHtml({ subtitleHtml: 'Study tracker · sign in' })}
    <div class="page-padding">${warning}
    ${googleButtonHtml('Sign in with Google')}
    <p class="subtitle">Or sign in with your email:</p>
    <form class="sign-in-form" id="email-sign-in-form" novalidate>
      <label class="signup-field" for="sign-in-email">Email</label>
      <input class="text-input" id="sign-in-email" type="email" autocomplete="email"
        autocapitalize="off" spellcheck="false" value="${escapeHtml(emailValue || '')}">
      <label class="signup-field" for="sign-in-password">Password</label>
      <input class="text-input" id="sign-in-password" type="password"
        autocomplete="current-password">
      <button class="button" id="email-sign-in-button" type="submit">Sign in</button>
    </form>
    <p class="settings-hint">Forgotten your password? Ask the app’s owner to reset it.</p>
    <p class="subtitle">New here?</p>
    <button class="button button--secondary" type="button" data-action="show-signup">
      Make an account</button>
    ${demoLink}
    ${aiNoticeHtml()}</div>`;
}
