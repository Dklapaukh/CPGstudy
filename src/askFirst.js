/*
 * The app's own "are you sure?" box (UR-M), in place of the phone's plain confirm: a dialog in
 * the middle of the screen with the question, a filled safe button and the other choice in red
 * text. Shared by the study app, the mentoring page and the staff pages (all load app.css).
 * Depends on logic.js (escapeHtml) and screenTrail.js.
 */
import { escapeHtml } from './logic.js';
import { openLayer, closeLayer } from './screenTrail.js';

const DIALOG_CLASS = 'ask-first';

/** The box's markup: the question, any detail line, then the safe and the other button. */
export function askFirstHtml({ question, detail = '', keepLabel, goLabel }) {
  const detailHtml = detail ? `<p class="ask-first__detail">${escapeHtml(detail)}</p>` : '';
  return `<form method="dialog" class="ask-first__form">
    <h2 class="ask-first__question" id="ask-first-question">${escapeHtml(question)}</h2>
    ${detailHtml}
    <div class="ask-first__buttons">
      <button class="button ask-first__keep" type="submit" value="keep" autofocus>${escapeHtml(
        keepLabel,
      )}</button>
      <button class="ask-first__go" type="submit" value="go">${escapeHtml(goLabel)}</button>
    </div></form>`;
}

/** Opens the box as a modal where the browser can (it keeps focus inside and Escape cancels). */
function openDialog(dialog) {
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', ''); // older browsers and jsdom: shown, not modal
}

/**
 * Asks before something that loses work or cannot be undone. Resolves true when the person picks
 * the other choice (`goLabel`), false for the safe one, Escape or a tap outside the box.
 */
export function askFirst(texts) {
  document.querySelector(`.${DIALOG_CLASS}`)?.remove(); // never two at once
  const dialog = document.createElement('dialog');
  dialog.className = DIALOG_CLASS;
  dialog.setAttribute('aria-labelledby', 'ask-first-question');
  dialog.innerHTML = askFirstHtml(texts);
  document.body.append(dialog);
  return new Promise((resolve) => {
    const finish = async (answer) => {
      dialog.remove();
      await closeLayer(DIALOG_CLASS); // its history step goes before what the answer does next
      resolve(answer);
    };
    dialog.addEventListener('click', (event) => {
      const button = event.target.closest('button[value]');
      if (button) {
        event.preventDefault(); // answered here, so it also works where dialog forms do not
        finish(button.value === 'go');
      } else if (event.target === dialog) finish(false); // the dimmed area around the box
    });
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      finish(false); // Escape keeps things as they are
    });
    openDialog(dialog);
    openLayer(DIALOG_CLASS, () => finish(false)); // the phone's Back keeps things as they are
  });
}
