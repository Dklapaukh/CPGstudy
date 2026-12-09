/*
 * What the manager and editor pages share: small markup helpers, the messages for a refused
 * request, and the warning box that shows them.
 * Depends on logic.js and constants.js.
 */
import { escapeHtml } from './logic.js';
import { MESSAGES } from './constants.js';

/** A short note under a heading or field; `text` is trusted markup. */
export const noteHtml = (text) => `<p class="editor-note">${text}</p>`;

/** A button that runs `action` when tapped; `data` is extra attribute markup (see dataIdAttr). */
export const actionButtonHtml = (action, label, data = '', style = 'switch-button') =>
  `<button class="${style}" type="button" data-action="${action}"${data}>${label}</button>`;

/**
 * The study app's address from a staff page: they sit beside index.html, so a relative link keeps
 * the preview on the preview. `hash` opens a screen (for example `#scenarios`).
 */
export const studyAppHref = (hash = '') => `./${hash}`;

/** The top-bar link back to the study app, styled like the buttons beside it. */
export const STUDY_APP_LINK_HTML = `<a class="switch-button" href="${studyAppHref()}">Study app</a>`;

/** The escaped ` data-id="…"` attribute that tells an action which item it is for. */
export const dataIdAttr = (id) => ` data-id="${escapeHtml(id)}"`;

/** The message for a refused reply. `extra` adds page-specific messages by error code. */
export function refusalMessage(error, extra = {}) {
  const fallback = error === 'no-signal' ? MESSAGES.NO_SIGNAL : MESSAGES.GENERIC_ERROR;
  return extra[error] || fallback;
}

/** The red warning box for a message; nothing when there is no message. */
export const warningHtml = (message) =>
  message ? `<div class="warning-message" role="alert">${escapeHtml(message)}</div>` : '';
