/* The sign-in screen. Draws markup only; clicks are handled in events.js and accountEvents.js. */
import { escapeHtml } from '../logic.js';
import { aiNoticeHtml, privacyLinkHtml } from './templates.js';
import { googleButtonMarkup, googleAddressNoteMarkup } from '../googleLogo.js';
import { passwordFieldMarkup } from '../passwordField.js';
import { titleCoverHtml } from './getTheAppView.js';
import { isAppInstalled, installRecord } from '../installState.js';
import { APP_NAME } from '../constants.js';

const app = document.getElementById('app');

/** The back link to the tracker still open behind the sign-in screen, if any. */
function backLinkHtml(backLabel) {
  if (backLabel === undefined || backLabel === null) return '';
  return `<a class="back-link" href="#" data-action="back-to-tracker">‹ Back${
    backLabel ? ` to ${escapeHtml(backLabel)}` : ''
  }</a>`;
}

/**
 * The "Continue with Google" button (white, outlined), used on the sign-in and Make an account
 * screens: Google signs in, or makes the account the first time.
 */
export function googleButtonHtml() {
  return `${googleButtonMarkup('google-sign-in')}${googleAddressNoteMarkup()}`;
}

/** The line between the Google button and the email form. */
export const orEmailHtml = (text) => `<p class="or-divider"><span>${text}</span></p>`;

/** A small text button, for moving between the sign-in and Make an account screens. */
export const switchScreenHtml = (question, action, label) =>
  `<p class="sign-in-switch">${question} <button class="link-button" type="button"
    data-action="${action}">${label}</button></p>`;

/** The way in for someone new: the app first, unless it is here already or was turned down. */
function newHereHtml() {
  const isAccountOnly = isAppInstalled() || installRecord().notNow;
  const [text, action, label] = isAccountOnly
    ? ['Make an account to keep your progress.', 'show-signup', 'Make an account']
    : ['Make an account and get the app.', 'get-the-app', 'Get the app'];
  return `<div class="install-card new-here"><p><b>New here?</b><br><small>${text}</small></p>
    <button class="button" type="button" data-action="${action}">${label}</button></div>`;
}

/** "Forgotten your password?", which opens to how the owner resets it (SB-N). */
const forgottenPasswordHtml = () => `<details class="forgotten-password">
    <summary>Forgotten your password?</summary>
    <p>Type your email above first, then <button class="link-button" type="button"
      data-action="ask-password-reset">ask the owner to reset it</button>. It opens your email app
      with a message to the app’s owner: press Send, and they’ll send you a new password.</p>
    </details>`;

/**
 * Draws the sign-in screen (feature 25): Google, or email and password. `emailValue`
 * refills the email box after a message; `backLabel` is the label of the tracker still open
 * behind this screen (the demo), which gets a back link, or null when none is open. When nothing
 * is open behind it, a link opens the demo instead.
 */
export function renderSignIn(message, emailValue, backLabel) {
  const warning = message ? `<div class="warning-message">${escapeHtml(message)}</div>` : '';
  const demoLink =
    backLabel === null || backLabel === undefined
      ? switchScreenHtml('Just looking?', 'open-demo', 'Try the demo')
      : '';
  app.innerHTML = `${titleCoverHtml({
    backHtml: backLinkHtml(backLabel),
    title: 'Sign in',
    text: `${APP_NAME} · EAS Clinical Practice Guidelines`,
  })}
    <div class="page-padding">${warning}
    ${googleButtonHtml()}
    ${orEmailHtml('or with your email')}
    <form class="sign-in-form" id="email-sign-in-form" novalidate>
      <label class="signup-field" for="sign-in-email">Email</label>
      <input class="text-input" id="sign-in-email" type="email" autocomplete="email"
        autocapitalize="off" spellcheck="false" value="${escapeHtml(emailValue || '')}">
      <label class="signup-field" for="sign-in-password">Password</label>
      ${passwordFieldMarkup('sign-in-password', 'current-password')}
      <button class="button" id="email-sign-in-button" type="submit">Sign in</button>
    </form>
    ${forgottenPasswordHtml()}
    ${newHereHtml()}
    ${demoLink}
    ${aiNoticeHtml()}${privacyLinkHtml()}</div>`;
}
