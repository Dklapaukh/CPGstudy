/* The sign-in screen. Draws markup only; clicks are handled in events.js and accountEvents.js. */
import { escapeHtml } from '../logic.js';
import { coverHtml, aiNoticeHtml } from './templates.js';
import { GOOGLE_ADDRESS_NOTE, OFFERS_MICROSOFT } from '../constants.js';
import { googleButtonMarkup, microsoftButtonMarkup } from '../providerButtons.js';

const app = document.getElementById('app');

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
 * The Google and Microsoft buttons (white, outlined), used on the sign-in and Make an account
 * screens: each signs in, or makes the account the first time.
 */
export function providerButtonsHtml() {
  const microsoft = OFFERS_MICROSOFT ? microsoftButtonMarkup('microsoft-sign-in') : '';
  return `${microsoft}${googleButtonMarkup('google-sign-in')}${googleAddressNoteHtml()}`;
}

/** The line between the Google button and the email form. */
export const orEmailHtml = (text) => `<p class="or-divider"><span>${text}</span></p>`;

/** A small text button, for moving between the sign-in and Make an account screens. */
export const switchScreenHtml = (question, action, label) =>
  `<p class="sign-in-switch">${question} <button class="link-button" type="button"
    data-action="${action}">${label}</button></p>`;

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
  app.innerHTML = `${backLinkHtml(backLabel)}${coverHtml({ subtitleHtml: 'Study tracker · sign in' })}
    <div class="page-padding">${warning}
    <h2 class="sign-in-heading">Sign in</h2>
    ${providerButtonsHtml()}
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
