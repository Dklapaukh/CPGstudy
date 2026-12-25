/*
 * The pieces of Settings in the "Clinical clean" look (SR-A): white cards of rows, with small
 * uppercase headings on the screens behind the rows; a row that opens a screen (SR-L); a switch.
 * A row with more inside is an accordion (MV-L): a coloured icon, its title and its current value, and a chevron that
 * turns when it opens. Opening one closes the others, so the screen stays short. Which group is
 * open is kept here, so a redraw in place (a days-off change, the review-days wheel, a mentor
 * change) keeps it open; a fresh visit to Settings starts with all closed
 * (forgetOpenSettingsGroup). Depends on logic.js and constants.js.
 */
import { escapeHtml } from '../logic.js';
import { SETTINGS_HASH } from '../constants.js';

// The name shared by the groups' <details>, which browsers use to keep only one open.
const GROUP_NAME = 'settings-group';
let openGroup = '';

// The row icons (24-unit outline drawings). Each is drawn in its tint's colour on its soft tile.
const ICON_PATHS = {
  review: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  people:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/>' +
    '<path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14a6.5 6.5 0 0 1 3 6"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  shield: '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>',
};

/** A row's icon tile; `tint` is green, orange, blue or purple (styles/app.css). */
function iconHtml(icon, tint) {
  if (!ICON_PATHS[icon]) return '';
  return `<span class="settings-icon settings-icon--${tint}" aria-hidden="true"><svg
    viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
    stroke-linejoin="round">${ICON_PATHS[icon]}</svg></span>`;
}

/**
 * One group: `label` is its title (and its aria-label, which other code finds it by); `body` is
 * ready-made markup; `extraClass` adds a class of the group's own. `row` may give the title
 * row's `icon` and `tint` (see ICON_PATHS) and `value`, the current setting in short.
 */
export function settingsGroupHtml(label, body, extraClass = '', row = {}) {
  const classes = ['settings-group', 'accordion', extraClass].filter(Boolean).join(' ');
  const open = label === openGroup ? ' open' : '';
  const value = row.value
    ? `<span class="settings-group__value">${escapeHtml(row.value)}</span>`
    : '';
  return `<details class="${classes}" name="${GROUP_NAME}" aria-label="${escapeHtml(label)}"${open}>
    <summary>${iconHtml(row.icon, row.tint)}<h3 class="settings-group__name">${escapeHtml(label)}</h3>${value}</summary>
    <div class="settings-group__body">${body}</div></details>`;
}

/**
 * A section: its small heading over a card holding `cardsHtml` (rows or groups). `id` names the
 * heading for aria-labelledby. Gives '' when there is nothing in it, so no empty card shows.
 */
export function settingsSectionHtml(id, title, cardsHtml) {
  if (!cardsHtml.trim()) return '';
  return `<section class="settings-section" id="settings-${id}" aria-labelledby="settings-${id}-title">
    <h2 class="settings-section__title" id="settings-${id}-title">${escapeHtml(title)}</h2>
    ${cardsHtml}</section>`;
}

/** A row of the main screen that opens the screen at `page`, with its value in grey (SR-L). */
export const settingsLinkRowHtml = ({ page, title, icon, tint, value = '' }) =>
  `<a class="settings-nav" href="#${SETTINGS_HASH}/${page}">${iconHtml(icon, tint)}<span
    class="settings-nav__name">${escapeHtml(title)}</span><span class="settings-group__value"
    data-settings-value="${page}">${escapeHtml(value)}</span></a>`;

/**
 * A switch over its whole row, saying On or Off as well as by its colour. `busyText` stands in for
 * that, with a turning ring, while it changes (GD-45).
 */
export function settingsSwitchHtml({ id, label, hint, isOn, busyText = '', isDisabled = false }) {
  const words = isOn ? 'On' : 'Off';
  const busy = busyText
    ? `<span class="button-spinner" aria-hidden="true"></span>${busyText}`
    : words;
  return `<button class="settings-switch" type="button" role="switch" id="${id}" aria-checked="${isOn}"
    aria-labelledby="${id}-name" aria-describedby="${id}-hint"${busyText ? ' aria-busy="true"' : ''}
    ${busyText || isDisabled ? 'disabled' : ''}><span class="settings-switch__text"><span
    id="${id}-name">${label}</span><small id="${id}-hint">${hint}</small></span><span
    class="settings-switch__state">${busy}</span><span class="settings-switch__track"
    aria-hidden="true"></span></button>`;
}

/** A white card of rows, for settingsSectionHtml. */
export const settingsCardHtml = (rowsHtml, extraClass = '') =>
  rowsHtml.trim()
    ? `<div class="settings-card${extraClass ? ` ${extraClass}` : ''}">${rowsHtml}</div>`
    : '';

/** Starts a visit with every group closed. */
export function forgetOpenSettingsGroup() {
  openGroup = '';
}

/**
 * Keeps track of the open group and, where the browser does not do it itself, closes the others.
 * `root` is the element the groups are drawn in; call once.
 */
export function trackSettingsGroups(root) {
  // "toggle" does not bubble, so it is caught on the way down.
  root.addEventListener(
    'toggle',
    (event) => {
      const group = event.target;
      if (!group.matches?.(`details[name="${GROUP_NAME}"]`)) return;
      const label = group.getAttribute('aria-label');
      if (group.open) {
        openGroup = label;
        for (const other of root.querySelectorAll(`details[name="${GROUP_NAME}"][open]`)) {
          if (other !== group) other.open = false;
        }
      } else if (openGroup === label) {
        openGroup = '';
      }
    },
    true,
  );
}
