/*
 * What's new in the mentoring space (feature 31, MS-AC): which sections the other person has
 * added to or changed since this person last opened them. Remembered on each phone or computer
 * (owner, 11 Dec 2026), so no database change. Used by the mentoring space ("New" on its section
 * cards, rows and side list) and the study app (a dot on the Mentoring tab).
 * A pair's record is { since, sections: { [sectionId]: time } }: the times are the database's
 * updated_at (ISO strings, which sort in time order), so a phone's clock never matters.
 * Pure functions, then two small ones that read and keep the records on this browser.
 * Depends on constants.js.
 */
import { MENTORING_SEEN_KEY_PREFIX } from '../constants.js';

// The section each kind of item shows in. My notes are the mentor's own, so never new.
export const SECTION_OF_KIND = {
  discuss: 'discuss',
  session: 'timeline',
  goal: 'goals',
  debrief: 'debriefs',
  debrief_headings: 'debriefs',
  structure: 'structure',
  resource: 'resources',
  skill_check: 'checks',
};

/** The newest updated_at among `items`, or '' for none. */
export const newestTime = (items) =>
  items.reduce((newest, item) => (item.updated_at > newest ? item.updated_at : newest), '');

/** The pair's record, or a new one from the newest item: nothing is new the first time. */
export const pairRecord = (record, items) =>
  record && typeof record.since === 'string' && record.sections
    ? record
    : { since: newestTime(items), sections: {} };

/**
 * The ids of the sections with an item the other person (not `me`) changed since `record`. Your
 * own debrief is not new when they confirm it: it says so itself (MS-AL).
 */
export function newSections(items, me, record) {
  const found = new Set();
  for (const item of items) {
    const section = SECTION_OF_KIND[item.kind];
    if (!section || !item.updated_by || item.updated_by === me) continue;
    if (item.kind === 'debrief' && item.done && item.created_by === me) continue;
    if (item.updated_at > (record.sections[section] || record.since)) found.add(section);
  }
  return found;
}

/** The record once `section` has been opened: seen up to its newest item. */
export function withSectionSeen(record, items, section) {
  const newest = newestTime(items.filter((item) => SECTION_OF_KIND[item.kind] === section));
  const before = record.sections[section] || record.since;
  return newest > before
    ? { ...record, sections: { ...record.sections, [section]: newest } }
    : record;
}

/** The pair key both pages use: "<mentor id>:<mentee id>". */
export const pairKeyOf = (mentorId, menteeId) => `${mentorId}:${menteeId}`;

const storageKey = (me) => `${MENTORING_SEEN_KEY_PREFIX}${me}`;

/** This person's records on this browser, by pair key ({} when none or storage is blocked). */
export function readSeen(me) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(me)) || '{}');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}

/** Keeps one pair's record on this browser. */
export function keepSeen(me, pairKey, record) {
  try {
    localStorage.setItem(storageKey(me), JSON.stringify({ ...readSeen(me), [pairKey]: record }));
  } catch {
    // storage blocked: "New" shows again next time, which is harmless
  }
}
