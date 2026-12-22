/*
 * The mentoring space's addresses in the app (docs/mentoring.md, MS-AH): #mentoring is the
 * Overview, #mentoring/goals the Goals, and so on. Pure functions, used by navigation.js,
 * accountEvents.js, report.js and screen.js.
 * Depends on constants.js.
 */
import { MENTORING_HASH } from '../constants.js';

export const OVERVIEW_SECTION = 'overview';
// Old addresses: Sessions became the Timeline (MS-M).
const RENAMED_SECTIONS = { sessions: 'timeline' };

/** Whether an address (without its #) is the mentoring space or one of its sections. */
export const isMentoringAddress = (address) =>
  address === MENTORING_HASH || address.startsWith(`${MENTORING_HASH}/`);

/** The id of the section an address (without its #) names; the Overview when it names none. */
export function sectionOfAddress(address) {
  const id = address.slice(MENTORING_HASH.length + 1);
  return RENAMED_SECTIONS[id] || id || OVERVIEW_SECTION;
}

/** The address of a section, with its #. */
export const sectionHref = (sectionId) =>
  sectionId === OVERVIEW_SECTION ? `#${MENTORING_HASH}` : `#${MENTORING_HASH}/${sectionId}`;
