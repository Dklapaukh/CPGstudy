/*
 * The banner on the demo tracker, at the top of every tab (F27, feature 40): "Get the app", or Make
 * an account in the installed app and after "Not now"; a way in for people with an account; and that
 * nothing is kept, with the walkthrough again (feature 60). It also says that scores are private (MV-U).
 * Depends on streakState.js, installState.js, getTheAppView.js, templates.js and constants.js.
 */
import { isDemoTracker } from '../streakState.js';
import { isAppOffered, thisDevice } from '../installState.js';
import { openedFromHomeScreen } from '../pushSetup.js';
import { appIconHtml, stepsHtml } from './getTheAppView.js';
import { scoresPrivateHtml } from './templates.js';
import { MESSAGES } from '../constants.js';

/** The banner's words and main button. */
function offerHtml() {
  if (isAppOffered()) {
    return `<div class="demo-banner__offer">${appIconHtml(60, true)}<div>
        <h2>Get the app, free</h2>
        <p>Keep your progress and study with no signal.</p></div></div>${scoresPrivateHtml()}
      <button class="button" type="button" data-action="get-the-app">Get the app</button>`;
  }
  const isNewApp = openedFromHomeScreen();
  // On an iPhone this is the second half of the guide that began in Safari.
  const steps = isNewApp && thisDevice().isApple ? stepsHtml(2) : '';
  const title = isNewApp ? 'You’ve got the app. Now make your account' : 'Make your account, free';
  return `${steps}<h2>${title}</h2><p>Then your progress is kept.</p>${scoresPrivateHtml()}
    <button class="button" type="button" data-action="show-signup">Make an account</button>`;
}

/** The demo banner, or '' when an account is open. */
export function demoBannerHtml() {
  if (!isDemoTracker()) return '';
  return `<div class="demo-banner">${offerHtml()}
    <button class="demo-banner__sign-in" type="button" data-action="switch-tracker">
      I already have an account</button></div>
    <p class="demo-notice">${MESSAGES.DEMO_BANNER}
      <button class="demo-notice__tour" type="button" data-action="take-tour">Take the tour</button></p>`;
}
