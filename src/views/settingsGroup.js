/*
 * Settings > General groups as accordions (MV-L): each group is a closed card whose title opens
 * it, and opening one closes the others, so the screen stays short. Which group is open is kept
 * here, so a redraw in place (a days-off change, the review-days wheel, a mentor change) keeps
 * it open; a fresh visit to Settings starts with all closed (forgetOpenSettingsGroup).
 * Depends on logic.js.
 */
import { escapeHtml } from '../logic.js';

// The name shared by the groups' <details>, which browsers use to keep only one open.
const GROUP_NAME = 'settings-group';
let openGroup = '';

/**
 * One group: `label` is its title (and its aria-label, which other code finds it by); `body` is
 * ready-made markup; `extraClass` adds a class of the group's own.
 */
export function settingsGroupHtml(label, body, extraClass = '') {
  const classes = ['settings-group', 'accordion', extraClass].filter(Boolean).join(' ');
  const open = label === openGroup ? ' open' : '';
  return `<details class="${classes}" name="${GROUP_NAME}" aria-label="${escapeHtml(label)}"${open}>
    <summary><h2 class="settings-group__name">${escapeHtml(label)}</h2></summary>${body}</details>`;
}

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
