/*
 * The card on Guidelines asking for a last name (feature 57, SK-CX). Depends on nameAsk.js and constants.js.
 */
import { isNameAskDue } from '../nameAsk.js';
import { SETTINGS_HASH, SETTINGS_PAGE } from '../constants.js';

/** The card, or '' when there is nothing to ask. */
export const nameAskHtml = () =>
  isNameAskDue()
    ? `<section class="name-ask"><h2>What’s your last name?</h2>
      <p>So the people you work with can tell who’s who when they add you to a job.</p>
      <a class="button" href="#${SETTINGS_HASH}/${SETTINGS_PAGE.ACCOUNT}">Add your last name</a>
      <button class="name-ask__later" type="button" data-action="name-ask-later">Not now</button></section>`
    : '';
