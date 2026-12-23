/*
 * The notice on the demo tracker, at the top of every tab (F27): nothing is kept, with the Make an
 * account button and a way in for people with an account.
 * Depends on streakState.js and constants.js.
 */
import { isDemoTracker } from '../streakState.js';
import { MESSAGES } from '../constants.js';

/** The demo notice, or '' when an account is open. */
export function demoBannerHtml() {
  if (!isDemoTracker()) return '';
  return `<div class="demo-banner"><p>${MESSAGES.DEMO_BANNER}</p>
    <button class="button" data-action="show-signup">Make an account</button>
    <button class="demo-banner__sign-in" type="button" data-action="switch-tracker">
      I already have an account</button></div>`;
}
