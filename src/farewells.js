/*
 * What is left of a mentoring space once the other person has deleted their account (F23): a copy
 * kept 30 days for this person to save, shown at the top of Mentoring, then deleted by the database.
 * Depends on state.js, supabaseData.js, myData.js, downloadPage.js, askFirst.js, logic.js and
 * mentoring/items.js.
 */
import { state } from './state.js';
import { readAllRows, changeRows } from './supabaseData.js';
import { pageHtml, mentoringItemsHtml } from './myData.js';
import { downloadPage } from './downloadPage.js';
import { askFirst } from './askFirst.js';
import { escapeHtml } from './logic.js';
import { readableDate, todayDate } from './mentoring/items.js';
import { APP_NAME } from './constants.js';

// { account, copies: [{ id, other_name, was_mentor, items, delete_after }] }
let farewells = { account: '', copies: [] };

const copies = () => (farewells.account === state.trackerKey ? farewells.copies : []);

/** True while a copy waits to be saved or deleted (the Mentoring tab's dot). */
export const hasFarewells = () => copies().length > 0;

/** Reads the open account's copies, then redraws when there are some. Quiet when it fails. */
export async function readFarewells(redraw) {
  const account = state.trackerKey;
  try {
    const rows = await readAllRows(
      'farewell_copies?select=id,other_name,was_mentor,items,delete_after&order=delete_after',
      account,
    );
    if (state.trackerKey !== account) return;
    farewells = { account, copies: rows };
  } catch {
    return; // read again the next time the app opens
  }
  if (hasFarewells()) redraw();
}

const nameOf = (copy) => copy.other_name || 'Someone';

/** The notices at the top of Mentoring, one for each copy; '' when there are none. */
export const farewellsHtml = () =>
  copies()
    .map((copy) => {
      const until = readableDate(todayDate(new Date(copy.delete_after)));
      const id = `data-id="${escapeHtml(copy.id)}"`;
      return `<section class="ms-card ms-farewell" aria-label="Mentoring with ${escapeHtml(nameOf(copy))}">
        <h3>${escapeHtml(nameOf(copy))} has deleted their account</h3>
        <p>Your shared mentoring record goes with it. Save a copy if you want one: it is deleted on
          ${escapeHtml(until)}.</p>
        <button class="ms-button ms-button--main" type="button" data-action="farewell-save" ${id}>Save a copy</button>
        <button class="ms-link-button ms-link-button--danger" type="button" data-action="farewell-delete" ${id}>Delete it now</button>
        </section>`;
    })
    .join('');

const copyById = (id) => copies().find((copy) => copy.id === id);

/** Saves a copy as a page on this phone. */
export function saveFarewell(id) {
  const copy = copyById(id);
  if (!copy) return;
  const role = copy.was_mentor ? 'your mentor' : 'your mentee';
  const page = pageHtml(
    `Mentoring with ${nameOf(copy)}`,
    `From ${APP_NAME}. ${nameOf(copy)} was ${role}. Saved ${readableDate(todayDate())}.`,
    mentoringItemsHtml(copy.items),
  );
  downloadPage('Mentoring record.html', page);
}

/** Deletes a copy early, once asked. Rejects when the database can't be reached. */
export async function deleteFarewell(id) {
  const copy = copyById(id);
  const question = {
    question: `Delete your mentoring record with ${copy ? nameOf(copy) : 'them'}?`,
    detail: 'It can’t be undone. Save a copy first if you want one.',
    keepLabel: 'Keep it',
    goLabel: 'Delete it',
  };
  if (!copy || !(await askFirst(question))) return;
  await changeRows(
    `farewell_copies?id=eq.${encodeURIComponent(id)}`,
    'DELETE',
    undefined,
    false,
    state.trackerKey,
  );
  farewells.copies = farewells.copies.filter((each) => each.id !== id);
}
