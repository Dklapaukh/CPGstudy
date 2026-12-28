/*
 * The step after a first Supabase sign-in (feature 25): the name, shift and practice level,
 * asked here after Google, which has no form of ours. Markup only; the form is handled in
 * accountEvents.js.
 */
import { escapeHtml } from '../logic.js';
import { coverHtml, aiNoticeHtml } from './templates.js';
import { nameFieldsHtml } from './nameFields.js';
import { shiftSelectHtml, practiceLevelSignupHtml } from './signupView.js';

const app = document.getElementById('app');

const warningHtml = (message) =>
  message ? `<div class="warning-message">${escapeHtml(message)}</div>` : '';

/** Draws the name, shift and level step. `nameValue` ({ first, last }) starts as the name Google gave. */
export function renderAccountDetails({ message, nameValue, shiftValue, levelValue }) {
  app.innerHTML = `${coverHtml({ subtitleHtml: 'Welcome' })}
    <div class="page-padding">${warningHtml(message)}
    <p class="subtitle">You’re signed in. Check your name, which your mentor, manager and the people you work with see,
      and choose your shift and the ATP you’re studying to.</p>
    <form class="sign-in-form" id="account-details-form" novalidate>
      ${nameFieldsHtml('account', nameValue)}
      ${shiftSelectHtml(shiftValue || '')}
      ${practiceLevelSignupHtml(levelValue || '')}
      <button class="button" id="account-details-button" type="submit">Continue</button>
    </form>${aiNoticeHtml()}</div>`;
}
