/*
 * The app's own "are you sure?" box (UR-M), in place of the phone's plain confirm: a dialog in
 * the middle of the screen with the question, a filled safe button and the other choice in red
 * text. Shared by the study app and the staff pages (all load app.css).
 * Depends on logic.js (escapeHtml) and screenTrail.js.
 */
import { escapeHtml } from './logic.js';
import { openLayer, closeLayer } from './screenTrail.js';

const DIALOG_CLASS = 'ask-first';

/**
 * The box's markup: the question, any detail line, then the safe and the other button. With
 * `isOffer` nothing can be lost, so the other choice is the filled button and the safe one plain.
 */
export function askFirstHtml({ question, detail = '', keepLabel, goLabel, isOffer = false }) {
  const detailHtml = detail ? `<p class="ask-first__detail">${escapeHtml(detail)}</p>` : '';
  const [main, other] = isOffer
    ? [
        { value: 'go', label: goLabel },
        { value: 'keep', label: keepLabel },
      ]
    : [
        { value: 'keep', label: keepLabel },
        { value: 'go', label: goLabel },
      ];
  const otherClass = isOffer ? 'ask-first__go ask-first__go--plain' : 'ask-first__go';
  return `<form method="dialog" class="ask-first__form">
    <h2 class="ask-first__question" id="ask-first-question">${escapeHtml(question)}</h2>
    ${detailHtml}
    <div class="ask-first__buttons">
      <button class="button ask-first__keep" type="submit" value="${main.value}" autofocus>${escapeHtml(
        main.label,
      )}</button>
      <button class="${otherClass}" type="submit" value="${other.value}">${escapeHtml(other.label)}</button>
    </div></form>`;
}

/** Opens the box as a modal where the browser can (it keeps focus inside and Escape cancels). */
function openDialog(dialog) {
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', ''); // older browsers and jsdom: shown, not modal
}

/** The box's markup with more than two ways on: one button for each of `choices`, in order. */
export const askChoiceHtml = ({ question, detail = '', choices }) =>
  `<form method="dialog" class="ask-first__form">
    <h2 class="ask-first__question" id="ask-first-question">${escapeHtml(question)}</h2>
    ${detail ? `<p class="ask-first__detail">${escapeHtml(detail)}</p>` : ''}
    <div class="ask-first__buttons">${choices.map(choiceHtml).join('')}</div></form>`;

/** One choice: the first is the filled button, one that loses something red, the rest plain. */
function choiceHtml({ value, label, isLoss = false }, index) {
  const plain = isLoss ? 'ask-first__go' : 'ask-first__go ask-first__go--plain';
  return `<button class="${index ? plain : 'button ask-first__keep'}" type="submit"
    value="${value}"${index ? '' : ' autofocus'}>${escapeHtml(label)}</button>`;
}

/** Shows the box and resolves the value of the button picked, or null when it is put away. */
function showBox(html) {
  document.querySelector(`.${DIALOG_CLASS}`)?.remove(); // never two at once
  const dialog = document.createElement('dialog');
  dialog.className = DIALOG_CLASS;
  dialog.setAttribute('aria-labelledby', 'ask-first-question');
  dialog.innerHTML = html;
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
        finish(button.value);
      } else if (event.target === dialog) finish(null); // the dimmed area around the box
    });
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      finish(null); // Escape keeps things as they are
    });
    openDialog(dialog);
    openLayer(DIALOG_CLASS, () => finish(null)); // the phone's Back keeps things as they are
  });
}

/**
 * Asks before something that loses work or cannot be undone. Resolves true when the person picks
 * the other choice (`goLabel`), false for the safe one, and null (also a no) when the box is put
 * away without choosing: Escape, Back or a tap outside it.
 */
export async function askFirst(texts) {
  const answer = await showBox(askFirstHtml(texts));
  return answer === null ? null : answer === 'go';
}

/** Asks with more than two ways on ({ question, detail, choices }): the value picked, or null. */
export const askChoice = (texts) => showBox(askChoiceHtml(texts));
