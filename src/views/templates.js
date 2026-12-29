/*
 * Small markup helpers shared by the screens. Returns strings of markup, touches nothing else.
 * Guideline text is trusted content built into the app (see docs/content-updates.md).
 * Colours that come from the content are passed as CSS custom properties, not as styles.
 */
import { APP_NAME, BLOCK, MESSAGES } from '../constants.js';

const COMMENT_BUTTON = `<button class="comment-button" type="button" data-action="comment"
  aria-label="Comment on this point" title="Comment on this point">💬</button>`;

const INFO_ICON = `<svg class="ai-notice__icon" viewBox="0 0 16 16" aria-hidden="true">
  <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.5"></circle>
  <path d="M8 7.2v4.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path>
  <circle cx="8" cy="4.8" r="0.95" fill="currentColor"></circle></svg>`;

// Simple line icons for the Quiz choice buttons, drawn in the button's text colour.
const QUIZ_ICON_PATHS = {
  // A capsule: the Medicines quiz.
  capsule: '<path d="M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7z"/><path d="m7 10 7 7"/>',
  // An open book: the Guideline quiz.
  book:
    '<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/>' +
    '<path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',
  // A clipboard with a tick: the Medicine test.
  clipboard:
    '<rect x="8" y="2" width="8" height="4" rx="1"/>' +
    '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>' +
    '<path d="m9 14 2 2 4-4"/>',
  // A syringe: Draw up the dose.
  syringe: '<path d="m18 2 4 4M20 4l-4 4M12.5 5.5l6 6M14 7 5 16v3h3l9-9M5 19l-3 3M9 12l2.5 2.5"/>',
  // A heartbeat line: Scenarios.
  pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  // A folder: Anonymised jobs.
  folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  // Four squares: Pick the guideline (sorting pieces).
  grid:
    '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>' +
    '<rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
};

/**
 * One Quiz choice icon by name (a key of QUIZ_ICON_PATHS), hidden from screen readers, in the
 * class given (the green tile by default).
 */
export const quizIconHtml = (name, className = 'quiz-button__icon') =>
  `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${QUIZ_ICON_PATHS[name]}</svg>`;

/**
 * The small notice that the app was made with AI and is for study only. Shown on the sign-in,
 * list and guideline screens; kept quiet (small, grey) so it never gets in the way of studying.
 */
export function aiNoticeHtml() {
  return `<p class="ai-notice" role="note">${INFO_ICON}<span>${MESSAGES.AI_NOTICE}</span></p>`;
}

/** The one line saying an activity is for study only (F17), at the foot of its screen. */
export const studyOnlyHtml = () => `<p class="study-only" role="note">${MESSAGES.STUDY_ONLY}</p>`;

// A padlock: private notes on their box and button (SK-CP), and private scores (MV-U).
export const LOCK_ICON = `<svg class="log-note__lock" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect
  x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>`;

/** Who sees scores, with a padlock: at the start of each scored activity and on the demo's banner (MV-U). */
export const scoresPrivateHtml = (words = MESSAGES.SCORES_PRIVATE) =>
  `<p class="scores-private">${LOCK_ICON}<span>${words}</span></p>`;

/** The link to the privacy page, on sign-in, Make an account and Settings (F9). */
export const privacyLinkHtml = () =>
  `<p class="privacy-link"><a href="privacy.html">Privacy: what the app keeps and who sees it</a></p>`;

/**
 * The green banner at the top of the sign-in and sign-up screens, named as on the home top bar
 * and the installed app (NV-H, UR-N).
 */
export function coverHtml({ labelHtml = '', buttonHtml = '', subtitleHtml }) {
  return `<div class="cover">
    <div class="top-bar"><b class="tracker-label">${labelHtml}</b>${buttonHtml}</div>
    <h1>${APP_NAME}</h1>
    <p>EAS Clinical Practice Guidelines</p>
    <small>${subtitleHtml}</small>
  </div>`;
}

// A table with more columns than this, or with headings over several columns, is cut off on a
// phone, so it says that it scrolls (F3).
const COLUMNS_THAT_FIT = 5;
const TABLE_HINT = 'Swipe the table sideways to see every column.';

/** A guideline table. A wide one says so, as a phone shows no sign of the columns past its edge. */
function tableHtml(rows) {
  const rowsHtml = rows.map((row) => `<tr>${row.map(cellHtml).join('')}</tr>`).join('');
  const table = `<div class="table-wrap"><table>${rowsHtml}</table></div>`;
  const isWide = rows.some(
    (row) => row.length > COLUMNS_THAT_FIT || row.some((cell) => cell?.span),
  );
  return isWide ? `<div class="table-hint">${TABLE_HINT}</div>${table}` : table;
}

/** One table cell, with its header style and colour from the content; `h` is a column heading. */
function cellHtml(cell) {
  if (!cell) return '<td></td>';
  if (cell.h && cell.t) {
    const span = cell.span ? ` colspan="${cell.span}" scope="colgroup"` : ' scope="col"';
    return `<th${span}>${cell.t}</th>`;
  }
  const classes = [cell.w ? 'table-header-cell' : '', cell.bg ? 'table-cell--coloured' : ''];
  const style = cell.bg ? ` style="--block-colour:${cell.bg}"` : '';
  return `<td class="${classes.join(' ').trim()}"${style}>${cell.t}</td>`;
}

/**
 * Markup for one content block other than a heading. `commentButton` is the markup added to each
 * point; the quiz passes '' because its answers have no notes to comment into.
 */
export function blockHtml(block, commentButton = COMMENT_BUTTON) {
  const [kind] = block;
  if (kind === BLOCK.PARAGRAPH) return `<p class="indent-${block[2]}">${block[1]}</p>`;
  if (kind === BLOCK.BULLET) {
    const [, text, level, colour] = block;
    const indent = level > 1 ? ` indent-${level - 1}` : '';
    const marker = level > 1 ? '»' : '›';
    return `<div class="bullet-row${indent}" style="--block-colour:${colour}">
      <i class="bullet-marker">${marker}</i><span>${text}</span>${commentButton}</div>`;
  }
  if (kind === BLOCK.KEY) {
    const [, label, text, colour] = block;
    return `<div class="key-row" style="--block-colour:${colour}">
      <i class="key-marker">${label}</i><span>${text}</span>${commentButton}</div>`;
  }
  if (kind === BLOCK.BOX) {
    const inner = block[1].map((inside) => blockHtml(inside, commentButton)).join('');
    return `<div class="colour-box" style="--block-colour:${block[2]}">${inner}</div>`;
  }
  if (kind === BLOCK.TABLE) return tableHtml(block[1]);
  return '';
}

/**
 * Markup for a whole guideline body. Each heading becomes a button that folds the blocks under
 * it; only the first heading starts open. `commentButton` is as for blockHtml.
 */
export function bodyHtml(blocks, commentButton = COMMENT_BUTTON) {
  let html = '';
  let headingCount = 0;
  blocks.forEach((block) => {
    if (block[0] !== BLOCK.HEADING) {
      html += blockHtml(block, commentButton);
      return;
    }
    const isFirst = headingCount === 0;
    if (!isFirst) html += '</div>';
    headingCount++;
    html += `<div class="heading-bar" data-action="toggle-heading" role="button" tabindex="0"
      aria-expanded="${isFirst}" style="--block-colour:${block[2]}">${block[1]}</div>
      <div class="heading-section"${isFirst ? '' : ' hidden'}>`;
  });
  return headingCount > 0 ? `${html}</div>` : html;
}
