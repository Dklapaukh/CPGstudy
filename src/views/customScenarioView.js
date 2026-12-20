/*
 * Custom verbal scenarios in the study app (CS-A, docs/custom-scenarios.md): the Write your own
 * screen (#write-scenario), the editors' New scenario form with two ticks (it's made up; suggest
 * it for the bank), and the card on a custom scenario's screen saying whose it is and where it
 * stands with the editors, with Delete for its writer.
 * Depends on state.js, logic.js, constants.js, customScenarios.js, views/scenarioDraftForm.js and
 * views/tabBar.js.
 */
import { state } from '../state.js';
import { escapeHtml } from '../logic.js';
import { SCENARIOS_HASH, ACTIVITY_FAMILY } from '../constants.js';
import { myCustomScenario, customScenarioById } from '../customScenarios.js';
import { draftFieldsHtml, draftErrorText } from './scenarioDraftForm.js';

const app = document.getElementById('app');

/** Where a scenario its writer suggested stands with the editors (custom_scenarios status). */
const STATUS_TEXT = {
  new: 'Suggested for the bank: the editors haven’t looked at it yet.',
  added: 'The editors added it to the verbal scenarios for everyone.',
  declined: 'The editors kept it out of the bank. You can still run it.',
};

/** A tick box of the form; `isOn` starts it ticked. */
const tickHtml = (
  id,
  isOn,
  text,
) => `<label class="scenario-check"><input type="checkbox" id="${id}"
  ${isOn ? 'checked' : ''}><span>${text}</span></label>`;

/** The Write your own screen: the scenario form, the two ticks and Save and run it. */
export function renderWriteScenario() {
  const draft = state.customDraft;
  const error = state.customDraftError;
  // A box that couldn't be kept names the box; a tick not ticked or a failed save just says why.
  const errorText = error?.path ? draftErrorText(draft, error) : error?.error;
  const warning = errorText
    ? `<div class="warning-message" role="alert">${escapeHtml(errorText)}</div>`
    : '';
  app.innerHTML = `<a class="back-link family--${ACTIVITY_FAMILY.SCENARIOS}" href="#${SCENARIOS_HASH}">‹ Verbal scenarios</a>
    <div class="page-padding scenario-screen family--${ACTIVITY_FAMILY.SCENARIOS}">
    <h1 class="quiz-title">Write your own</h1>
    <p class="scenario-intro">Write a verbal scenario to run now, on the form the editors use. Every
    box is needed except those marked optional. It is kept with your account, and you can run it
    with anyone.</p>
    ${draftFieldsHtml(draft)}
    <h2 class="scenario-label">Before you save</h2>
    ${tickHtml('custom-made-up', state.customMadeUp, '<b>It’s made up.</b> No real patient, job or person is in it, even with names changed.')}
    ${tickHtml('custom-suggest', state.customSuggest, '<b>Suggest it for the bank.</b> Editors check it, set the levels it suits and may add it to the verbal scenarios for everyone.')}
    ${warning}
    <button class="scenario-queue-button scenario-queue-button--main" type="button"
      data-action="custom-scenario-save">Save and run it</button>
    <a class="scenario-queue-button scenario-next-link" href="#${SCENARIOS_HASH}">Cancel</a>
    <p class="scenario-queue-message" id="custom-scenario-message" role="status"></p></div>`;
}

/**
 * The card at the top of a custom scenario (CS-A): written by you, where it stands with the
 * editors, and Delete; or that someone else wrote it. '' for a bank scenario.
 */
export function customScenarioCardHtml(scenario) {
  const mine = myCustomScenario(scenario.id);
  if (!mine && !customScenarioById(scenario.id)) return '';
  const text = mine
    ? `Your own scenario. ${mine.suggested ? STATUS_TEXT[mine.status] || STATUS_TEXT.new : 'Kept to yourself: not suggested for the bank.'}`
    : 'A scenario someone wrote and ran with you.';
  const remove =
    mine && mine.status !== 'added'
      ? `<button class="scenario-queue-button" type="button" data-action="custom-scenario-delete"
          data-id="${escapeHtml(scenario.id)}">Delete this scenario</button>`
      : '';
  return `<section class="scenario-card scenario-custom-card"><p class="scenario-intro">${escapeHtml(text)}</p>
    ${remove}<p class="scenario-queue-message" id="custom-scenario-message" role="status"></p></section>`;
}
