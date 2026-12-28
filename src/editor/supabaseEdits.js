/*
 * The editor page's requests (feature 25, docs/supabase.md), answered as { ok, name, edits } or
 * { ok: false, error }. An editor is an account with the 'editor' role (roles table); edits are
 * rows of the edits table, which only editors may change.
 * Depends on supabaseData.js, staffSupabase.js and supabaseStats.js.
 */
import { splitName } from '../fullName.js';
import { readAllRows, changeRows } from '../supabaseData.js';
import { signedInUserId, staffFailure } from '../staffSupabase.js';
import { UNNAMED } from '../manager/supabaseStats.js';

// As the database's check on the edits table (supabase/schema.sql).
const EDIT_ID_PATTERN = /^[\w.|-]{1,120}$/;
const MAX_EDIT_LENGTH = 20000;

/** True when the database will keep this edit (an object or null, not too long). */
export function isStorableEdit(id, edit) {
  const isObject = edit === null || (typeof edit === 'object' && !Array.isArray(edit));
  const length = edit === null ? 0 : JSON.stringify(edit).length;
  return EDIT_ID_PATTERN.test(String(id || '')) && isObject && length <= MAX_EDIT_LENGTH;
}

/** Edits rows [{ id, edit }] as the page's { id: edit }. */
export const editsFromRows = (rows) => Object.fromEntries(rows.map((row) => [row.id, row.edit]));

/** Saves one edit, or removes it when `edit` is null. */
function saveEdit(id, edit) {
  if (edit === null) return changeRows(`edits?id=eq.${encodeURIComponent(id)}`, 'DELETE');
  return changeRows('edits?on_conflict=id', 'POST', { id, edit }, true);
}

/**
 * One editor request ('editor-open' or 'edit-save' with id and edit), answered from the database.
 * Errors: 'not-editor', 'bad-edit', 'signed-out' (sign in again), 'no-signal'.
 */
export async function supabaseEditorRequest(body) {
  if (body.action === 'edit-save' && !isStorableEdit(body.id, body.edit)) {
    return { ok: false, error: 'bad-edit' };
  }
  try {
    const me = signedInUserId();
    const [roles, profiles] = await Promise.all([
      readAllRows('roles?select=role&role=eq.editor'),
      readAllRows(`profiles?select=name&id=eq.${me}`),
    ]);
    if (roles.length === 0) return { ok: false, error: 'not-editor' };
    if (body.action === 'edit-save') await saveEdit(body.id, body.edit);
    const rows = await readAllRows('edits?select=id,edit&order=id');
    return {
      ok: true,
      // The first name only: reviews are kept under it, and it is published with them (SK-CX).
      name: splitName(profiles[0]?.name).first || UNNAMED,
      edits: editsFromRows(rows),
    };
  } catch (error) {
    const failure = staffFailure(error);
    return { ok: false, error: failure.signedOut ? 'signed-out' : 'no-signal' };
  }
}
