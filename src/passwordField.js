/*
 * A password box with a Show / Hide button inside it (UR-P), for the sign-in, Make an account and
 * staff sign-in forms. No dependencies.
 */

const TOGGLE_ACTION = 'toggle-password';

/** The box and its button. `id` is the input's id; `autocomplete` its autocomplete value. */
export const passwordFieldMarkup = (id, autocomplete) =>
  `<div class="password-field">
    <input class="text-input" id="${id}" type="password" autocomplete="${autocomplete}">
    <button class="password-field__toggle" type="button" data-action="${TOGGLE_ACTION}"
      aria-controls="${id}" aria-pressed="false" aria-label="Show password">Show</button>
  </div>`;

/**
 * Shows or hides the password next to `button`. The input is changed in place rather than
 * redrawn (an exception to style guide rule 7), so what was typed and the keyboard stay.
 */
export function togglePassword(button) {
  const input = document.getElementById(button.getAttribute('aria-controls'));
  if (!input) return;
  const shown = input.type === 'password';
  input.type = shown ? 'text' : 'password';
  button.textContent = shown ? 'Hide' : 'Show';
  button.setAttribute('aria-pressed', String(shown));
  button.setAttribute('aria-label', shown ? 'Hide password' : 'Show password');
}

/** Lets every Show button on the page work; each page calls this once at start. */
export function listenForPasswordToggles() {
  document.addEventListener('click', (event) => {
    const button = event.target.closest(`[data-action="${TOGGLE_ACTION}"]`);
    if (button) togglePassword(button);
  });
}
