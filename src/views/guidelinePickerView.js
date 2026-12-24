/*
 * The guideline picker on screen (plan section 14 item 22, PG-J): a search box over a list of
 * guidelines grouped by section, Learn next first. The groups are folded, so the sections are
 * scrolled first (SK-AH); a search, Learn next and the group of the current choice open. Tapping a
 * row runs the caller's action with the guideline's id. A group opened by hand stays open over
 * redraws (state.openPickerGroups). The search text is kept in state.pickerSearch, by picker name, so a redraw
 * (after typing pauses, or a sync) keeps it.
 * Depends on state.js, logic.js, queueState.js and guidelinePicker.js.
 */
import { state } from '../state.js';
import { escapeHtml } from '../logic.js';
import { getQueue } from '../queueState.js';
import { pickerGroups, LEARN_NEXT_GROUP } from '../guidelinePicker.js';

/** One guideline's row: number, name and the caller's short detail (such as a best score). */
const rowHtml = ({ id, number, title, detail }, action, chosenId) => `<li><button
    class="picker-row${id === chosenId ? ' picker-row--chosen' : ''}" type="button"
    data-action="${action}" data-guideline="${escapeHtml(id)}"><span class="picker-row__number">${escapeHtml(
      number,
    )}</span><span class="picker-row__title">${escapeHtml(title)}</span>${
      detail ? `<small class="picker-row__detail">${escapeHtml(detail)}</small>` : ''
    }</button></li>`;

/**
 * The picker named `name` (used for its element ids and saved search): `guidelines` are
 * { id, number, title, section, detail } in guideline order; `action` is the data-action of each
 * row; `chosenId` is marked as the current choice; `label` names the search box.
 */
export function guidelinePickerHtml({ name, guidelines, action, chosenId = '', label }) {
  const searchText = state.pickerSearch[name] || '';
  const learnNextIds = getQueue()
    .filter((item) => !item.done)
    .map((item) => item.id);
  const groups = pickerGroups(guidelines, searchText, learnNextIds);
  const searching = searchText.trim() !== '';
  const isOpen = (group) =>
    searching ||
    group.name === LEARN_NEXT_GROUP ||
    Boolean(state.openPickerGroups[`${name}:${group.name}`]) ||
    group.guidelines.some((guideline) => guideline.id === chosenId);
  const list = groups.length
    ? groups
        .map(
          (group) =>
            `<li><details class="picker-group" data-picker-group="${escapeHtml(
              `${name}:${group.name}`,
            )}"${isOpen(group) ? ' open' : ''}><summary class="picker-group__name">${escapeHtml(
              group.name,
            )}<span class="picker-group__count">${group.guidelines.length}</span></summary><ul
              class="picker-group__rows">${group.guidelines
                .map((guideline) => rowHtml(guideline, action, chosenId))
                .join('')}</ul></details></li>`,
        )
        .join('')
    : '<li class="empty-message">No guideline matches. Try a number such as 4.2, or a word.</li>';
  return `<div class="guideline-picker">
    <input class="text-input picker-search" id="${name}-search" type="search" autocomplete="off"
      data-picker="${name}" value="${escapeHtml(searchText)}" aria-label="${escapeHtml(label)}"
      placeholder="Search by name or number">
    <ul class="picker-groups" id="${name}-list">${list}</ul></div>`;
}
