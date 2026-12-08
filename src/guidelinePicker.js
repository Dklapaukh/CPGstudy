/*
 * Choosing one guideline from a long list (plan section 14 item 22, docs/guideline-quiz.md
 * PG-J): the Guideline quiz and "Change guideline" in Pick the guideline. A search box narrows a
 * list grouped by section, with Learn next guidelines first. Pure: takes the guidelines and
 * returns the groups, so it is tested without the page. Depends on nothing.
 */

// The group of Learn next guidelines, listed before the sections.
export const LEARN_NEXT_GROUP = 'Learn next';

/** The search text as compared: lower case, spaces squeezed, a leading "cpg" dropped. */
const normalised = (text) =>
  text
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^cpg\s*/, '');

/**
 * True when a guideline ({ number, title, section }) matches the search. A search starting with a
 * digit matches the start of "number title" ("4" finds 4.1 and 4.2, not 14.1); words match
 * anywhere in its title or section.
 */
export function pickerMatches(guideline, searchText) {
  const wanted = normalised(searchText);
  if (!wanted) return true;
  if (/^\d/.test(wanted)) {
    return `${guideline.number} ${guideline.title}`.toLowerCase().startsWith(wanted);
  }
  return `${guideline.title} ${guideline.section}`.toLowerCase().includes(wanted);
}

/**
 * The picker's groups: [{ name, guidelines }], Learn next first (in Learn next order), then each
 * section in guideline order, each guideline once, only those matching `searchText`, and no
 * empty groups. `guidelines` are { id, number, title, section } in guideline order.
 */
export function pickerGroups(guidelines, searchText, learnNextIds) {
  const matching = guidelines.filter((guideline) => pickerMatches(guideline, searchText));
  const byId = new Map(matching.map((guideline) => [guideline.id, guideline]));
  const learnNext = learnNextIds.map((id) => byId.get(id)).filter(Boolean);
  const groups = learnNext.length ? [{ name: LEARN_NEXT_GROUP, guidelines: learnNext }] : [];
  const listed = new Set(learnNext.map((guideline) => guideline.id));
  for (const guideline of matching) {
    if (listed.has(guideline.id)) continue;
    let group = groups.find((candidate) => candidate.name === guideline.section);
    if (!group) {
      group = { name: guideline.section, guidelines: [] };
      groups.push(group);
    }
    group.guidelines.push(guideline);
  }
  return groups;
}
