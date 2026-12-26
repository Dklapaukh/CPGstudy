/*
 * Links in Settings, People to the manager and editor pages, shown only to accounts with the
 * matching role (roles table, docs/supabase.md): manager or owner gets the manager page, editor
 * the editor page. The roles are read once per account while the app is open; a failed read
 * just leaves the links out, as everyone can still open the pages by their address.
 * Depends on state.js, supabaseData.js and views/settingsGroup.js.
 */
import { settingsSectionHtml, settingsCardHtml } from './views/settingsGroup.js';
import { state } from './state.js';
import { readAllRows } from './supabaseData.js';

export const STAFF_PAGES = [
  { roles: ['manager', 'owner'], href: 'manager.html', name: 'Manager page' },
  { roles: ['editor'], href: 'editor.html', name: 'Editor page' },
];

// roles: null until read, then the account's role names.
let staff = { account: '', roles: null, isLoading: false };

/** The staff state for the open account, starting afresh when the account changes. */
function current() {
  if (staff.account !== state.trackerKey) {
    staff = { account: state.trackerKey, roles: null, isLoading: false };
  }
  return staff;
}

/** The pages an account with these role names may open: STAFF_PAGES entries. */
export const staffPagesFor = (roles) =>
  STAFF_PAGES.filter((page) => page.roles.some((role) => roles.includes(role)));

/** Reads the account's roles the first time Settings shows for it, then redraws. */
export async function loadStaffRolesOnce(redraw) {
  const now = current();
  if (!state.isAccount || now.roles !== null || now.isLoading) return;
  now.isLoading = true;
  try {
    const rows = await readAllRows('roles?select=role', state.trackerKey);
    now.roles = rows.map((row) => row.role);
  } catch {
    now.roles = []; // no links this time; the pages still open by their address
  }
  now.isLoading = false;
  redraw();
}

/** The Staff pages part, or '' when the account has no role (or roles are not read yet). */
export function staffLinksHtml() {
  const now = current();
  if (!state.isAccount || !now.roles) return '';
  const pages = staffPagesFor(now.roles);
  if (!pages.length) return '';
  const links = pages
    .map(
      (page) =>
        `<a class="settings-row settings-link" href="${page.href}">${page.name}<span aria-hidden="true">›</span></a>`,
    )
    .join('');
  return settingsSectionHtml('staff', 'Staff pages', settingsCardHtml(links));
}
