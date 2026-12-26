/*
 * A switch on Settings' Notifications and roster screen, and changing one (SR-M): it slides to where
 * it was tapped at once, as a phone's own do, and is saved behind that. Its knob pulses only
 * if saving takes long (styles/app.css), and it slides back if saving fails.
 * Depends on pushUses.js.
 */
import { inTurn } from '../pushUses.js';

const SLIDE_MS = 250; // --motion-settle, which the knob slides over

const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const stateWord = (isOn) => (isOn ? 'On' : 'Off');

/** A switch over its whole row, saying On or Off as well as by its colour. */
export function settingsSwitchHtml({ id, label, hint, isOn, isBusy = false, isDisabled = false }) {
  return `<button class="settings-switch" type="button" role="switch" id="${id}" aria-checked="${isOn}"
    aria-labelledby="${id}-name" aria-describedby="${id}-hint"${isBusy ? ' aria-busy="true"' : ''}
    ${isDisabled ? 'disabled' : ''}><span class="settings-switch__text"><span
    id="${id}-name">${label}</span><small id="${id}-hint">${hint}</small></span><span
    class="settings-switch__state">${stateWord(isOn)}</span><span class="settings-switch__track"
    aria-hidden="true"></span></button>`;
}

/** Slides the switch `id` where it stands, if it is still showing. */
function slide(id, isOn, isBusy) {
  const button = document.getElementById(id);
  if (!button) return;
  button.setAttribute('aria-checked', String(isOn));
  button.setAttribute('aria-busy', String(isBusy));
  button.querySelector('.settings-switch__state').textContent = stateWord(isOn);
}

/**
 * Changes the switch `id` to `isOn`: shows it at once, then does `work`, after any other switch's.
 * `isOnNow` says how it really is afterwards. Resolves to what `work` gave, once it is safe to redraw.
 */
export async function changeSwitch({ id, isOn, work, isOnNow }) {
  slide(id, isOn, true);
  const [outcome] = await Promise.all([inTurn(work), pause(SLIDE_MS)]);
  if (isOnNow() !== isOn) {
    slide(id, isOnNow(), false);
    await pause(SLIDE_MS);
  }
  return outcome;
}
