/*
 * The "Check your email" screen (F7): the code a new account's email was sent. Markup only; its
 * form and buttons are handled in emailCheck.js and accountEvents.js.
 */
import { escapeHtml } from '../logic.js';
import { coverHtml } from './templates.js';
import { switchScreenHtml } from './loginView.js';

const app = document.getElementById('app');

/** Draws the screen; `message` is a problem, `note` good news, `code` refills the box. */
export function renderEmailCheck({ email, message, note, code }) {
  const warning = message ? `<div class="warning-message">${escapeHtml(message)}</div>` : '';
  const news = note ? `<p class="settings-hint" role="status">${escapeHtml(note)}</p>` : '';
  app.innerHTML = `${coverHtml({ subtitleHtml: 'Make an account' })}
    <div class="page-padding">${warning}
    <h2 class="sign-in-heading">Check your email</h2>
    <p>We’ve sent a code to <strong>${escapeHtml(email)}</strong>. Type it here to finish. It can
      take a few minutes; if it isn’t there, look in your junk folder.</p>${news}
    <form class="sign-in-form" id="email-code-form" novalidate>
      <label class="signup-field" for="email-code">Code from the email</label>
      <input class="text-input" id="email-code" type="text" inputmode="numeric"
        autocomplete="one-time-code" maxlength="12" value="${escapeHtml(code || '')}">
      <button class="button" id="email-code-button" type="submit">Confirm</button>
    </form>
    ${switchScreenHtml('No email?', 'send-new-code', 'Send a new code')}
    ${switchScreenHtml('Wrong email?', 'signup-start-again', 'Start again')}
    ${switchScreenHtml('Already confirmed?', 'code-to-sign-in', 'Sign in')}</div>`;
}
