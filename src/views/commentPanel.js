/*
 * The comment panel, opened by a guideline point's 💬 button. It replaces the browser's prompt
 * box so that "Report a mistake in this point" can sit beside the comment box: someone who taps
 * 💬 because a point looks wrong can report it straight away.
 * The panel lives in index.html outside the app container (like the update banner), so a redraw
 * of the guideline never closes it. Listeners are attached here, so this file is self-contained.
 * Its card is lifted above the phone's keyboard while that is open (MO-L).
 * Depends on report.js, screenTrail.js, nhiBlock.js and aboveKeyboard.js.
 */
import { canReport, openReport } from '../report.js';
import { openLayer, closeLayer } from '../screenTrail.js';
import { liftAboveKeyboard } from '../aboveKeyboard.js';
import { stoppedForNhi } from '../nhiBlock.js';

const panel = document.getElementById('comment-panel');
const pointLabel = document.getElementById('comment-panel-point');
const commentInput = document.getElementById('comment-panel-input');
const fullNote = document.getElementById('comment-panel-full');
const card = panel.querySelector('.comment-panel__card');
const buttons = panel.querySelector('.comment-panel__buttons');
const saveButton = panel.querySelector('[data-action="save-comment"]');
const reportButton = document.getElementById('comment-panel-report');

// What the open panel is about: { snippet, pointText, onSave, returnFocusTo }, or null.
let openComment = null;
let stopLifting = () => {};
const LAYER = 'comment-panel';

/** Where the card must scroll, scrolls it so the box ends just above Cancel and Save. */
function showInput() {
  const buttonsTop = buttons.getBoundingClientRect().top;
  card.scrollTop += Math.max(0, commentInput.getBoundingClientRect().bottom - buttonsTop);
}

/**
 * Opens the panel for one point. Takes the point's snippet and full text, the function to call
 * with the typed comment when Save is pressed, the element to focus again on closing, and how many
 * characters the notes still have room for (`room`): past that they would never be saved.
 */
export function openCommentPanel({ snippet, pointText, onSave, returnFocusTo, room }) {
  openComment = { snippet, pointText, onSave, returnFocusTo };
  pointLabel.textContent = snippet;
  commentInput.value = '';
  commentInput.maxLength = room;
  commentInput.hidden = room === 0;
  fullNote.hidden = room > 0;
  saveButton.hidden = room === 0;
  commentInput.dispatchEvent(new Event('input', { bubbles: true })); // draws the count afresh
  reportButton.hidden = !canReport();
  panel.hidden = false;
  stopLifting = liftAboveKeyboard(panel, showInput);
  (room > 0 ? commentInput : buttons.querySelector('button')).focus();
  openLayer(LAYER, closeCommentPanel);
}

/** Hides the comment panel and returns focus to the button that opened it. */
function closeCommentPanel() {
  panel.hidden = true;
  stopLifting();
  closeLayer(LAYER);
  const returnFocusTo = openComment && openComment.returnFocusTo;
  openComment = null;
  if (returnFocusTo && returnFocusTo.isConnected) returnFocusTo.focus();
}

/** Saves the typed comment through the caller's function; an empty comment saves nothing. */
function saveComment() {
  const comment = commentInput.value.trim();
  if (stoppedForNhi(comment)) return;
  const onSave = openComment.onSave;
  closeCommentPanel();
  if (comment) onSave(comment);
}

/** Reports the point, with any comment typed so far, then closes the panel. */
function reportPoint() {
  const comment = commentInput.value.trim();
  if (stoppedForNhi(comment)) return;
  const lines = [`Point: ${openComment.pointText}`];
  if (comment) lines.push(`Comment: ${comment}`);
  closeCommentPanel();
  openReport(lines);
}

const ACTIONS = {
  'save-comment': saveComment,
  'cancel-comment': closeCommentPanel,
  'report-point': reportPoint,
};

panel.addEventListener('click', (event) => {
  if (!openComment) return;
  // A tap on the dimmed backdrop (the panel itself, not its card) cancels, like a dialog.
  if (event.target === panel) {
    closeCommentPanel();
    return;
  }
  const button = event.target.closest('[data-action]');
  if (button && ACTIONS[button.dataset.action]) ACTIONS[button.dataset.action]();
});

panel.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && openComment) closeCommentPanel();
});
