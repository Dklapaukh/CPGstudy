/*
 * Manager page looks, on trial (MV-O): the owner compares a few designs on the preview with a
 * small switcher at the bottom of the page, then one is kept and this file goes. The choice is
 * kept on this device only. Styles are in styles/manager-looks.css.
 * Depends on constants.js.
 */
import { KEY_PREFIX } from '../constants.js';

const LOOK_KEY = `${KEY_PREFIX}cpg-manager-look`;
export const LOOKS = [
  { id: 'current', name: 'Current' },
  { id: 'clinical', name: 'Clinical' },
  { id: 'command', name: 'Command' },
  { id: 'report', name: 'Report' },
];

/** The saved look, or 'current' when none (or an unknown one) is saved. */
function savedLook() {
  try {
    const saved = localStorage.getItem(LOOK_KEY);
    return LOOKS.some((look) => look.id === saved) ? saved : 'current';
  } catch {
    return 'current'; // blocked storage: the page keeps its current look
  }
}

/** Puts a look on the page and marks its switcher button. */
function useLook(id) {
  document.documentElement.dataset.look = id;
  for (const button of document.querySelectorAll('.look-switcher button')) {
    button.setAttribute('aria-pressed', String(button.dataset.look === id));
  }
}

/** Applies the saved look and adds the switcher to the page, once. */
export function startLooks() {
  const switcher = document.createElement('div');
  switcher.className = 'look-switcher';
  switcher.setAttribute('role', 'group');
  switcher.setAttribute('aria-label', 'Try a page look');
  switcher.innerHTML =
    '<span class="look-switcher__label">Look</span>' +
    LOOKS.map((look) => `<button type="button" data-look="${look.id}">${look.name}</button>`).join(
      '',
    );
  switcher.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-look]');
    if (!button) return;
    try {
      localStorage.setItem(LOOK_KEY, button.dataset.look);
    } catch {
      // Blocked storage: the look lasts until the page is closed.
    }
    useLook(button.dataset.look);
  });
  document.body.append(switcher);
  useLook(savedLook());
}
