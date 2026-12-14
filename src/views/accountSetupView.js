/*
 * The steps after a first Supabase sign-in (feature 25): the name, shift and practice level (asked here after
 * Google, which has no form of ours), then "Do you have an old passcode?" (SB-B), which Settings
 * also opens. Markup only; clicks and forms are handled in accountEvents.js.
 */
import { escapeHtml } from '../logic.js';
import { coverHtml, aiNoticeHtml } from './templates.js';
import { shiftSelectHtml, practiceLevelSignupHtml } from './signupView.js';

const app = document.getElementById('app');

const warningHtml = (message) =>
  message ? `<div class="warning-message">${escapeHtml(message)}</div>` : '';

/** Draws the name, shift and level step. `nameValue` starts as the name Google gave. */
export function renderAccountDetails({ message, nameValue, shiftValue, levelValue }) {
  app.innerHTML = `${coverHtml({ subtitleHtml: 'Welcome' })}
    <div class="page-padding">${warningHtml(message)}
    <p class="subtitle">You’re signed in. Check your name, which your mentor and manager see,
      and choose your shift and practice level.</p>
    <form class="sign-in-form" id="account-details-form" novalidate>
      <label class="signup-field" for="account-name">Your name</label>
      <input class="text-input" id="account-name" type="text" autocomplete="name" maxlength="60"
        value="${escapeHtml(nameValue || '')}">
      ${shiftSelectHtml(shiftValue || '')}
      ${practiceLevelSignupHtml(levelValue || '')}
      <button class="button" id="account-details-button" type="submit">Continue</button>
    </form>${aiNoticeHtml()}</div>`;
}

/** The box shown once an old passcode's progress has been brought across. */
function claimedHtml(claimed) {
  const label = escapeHtml(claimed.label);
  const items = claimed.copied === 1 ? '1 saved item' : `${claimed.copied} saved items`;
  const text =
    claimed.copied === 0
      ? `“${label}” had nothing saved yet, so there was nothing to bring across.`
      : `${items} from “${label}” are now in your account.`;
  return `<div class="success-box"><b>${claimed.copied === 0 ? 'Passcode found' : 'Progress brought across'}</b>
    <p class="subtitle">${text}</p>
    <button class="button" type="button" data-action="finish-account-setup">
      Start studying</button></div>`;
}

/** The old passcode form, with a way on: "I don't have one" at sign-up, Back from Settings. */
function oldPasscodeFormHtml(passcodeValue, fromSettings) {
  const skip = fromSettings
    ? ''
    : `<button class="button button--secondary" type="button"
        data-action="finish-account-setup">I don’t have one</button>`;
  return `<p class="subtitle">If you used this app with a passcode before, type it here to bring
      that progress into your account. A passcode shared by several people can be used by each
      of them.</p>
    <form class="sign-in-form" id="old-passcode-form" novalidate>
      <label class="signup-field" for="old-passcode">Old passcode</label>
      <input class="text-input" id="old-passcode" type="text" autocapitalize="off"
        autocomplete="off" autocorrect="off" spellcheck="false"
        value="${escapeHtml(passcodeValue || '')}">
      <button class="button" id="old-passcode-button" type="submit">
        Bring my progress across</button>
    </form>${skip}`;
}

/**
 * Draws "Do you have an old passcode?". `passcodeValue` refills the box (an old passcode found
 * on this phone is offered); `claimed` is { label, copied } once it worked; `fromSettings` gives
 * a back link to Settings instead of the "I don't have one" button.
 */
export function renderOldPasscode({ message, passcodeValue, claimed, fromSettings }) {
  const back = fromSettings
    ? '<a class="back-link" href="#" data-action="finish-account-setup">‹ Back</a>'
    : '';
  const body = claimed ? claimedHtml(claimed) : oldPasscodeFormHtml(passcodeValue, fromSettings);
  app.innerHTML = `${back}${coverHtml({ subtitleHtml: 'Do you have an old passcode?' })}
    <div class="page-padding">${warningHtml(message)}${body}${aiNoticeHtml()}</div>`;
}
