/*
 * What an entry shares when its owner asks a mentor to confirm it (SK-AE), and whether the
 * mentor's confirmation still holds: only while the entry says what the mentor confirmed (F19).
 * Pure functions, tested in tests/skillChecks.test.js. Depends on skillsLog.js and constants.js.
 */
import { levelName } from './skillsLog.js';
import { ENTRY_TYPE_NAMES } from './constants.js';

/** A time as a local date, 2026-12-23. */
function isoDate(time) {
  const date = new Date(time);
  const two = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** What a skill check shares: the date, type and each skill; never the patient. */
export const checkBody = (entry, skillName) => ({
  entryId: entry.entryId,
  date: isoDate(entry.at),
  type: ENTRY_TYPE_NAMES[entry.type].tab,
  skills: entry.skills.map((item) => ({
    ...(item.id ? { id: item.id } : {}),
    name: skillName(item),
    level: levelName(item.level),
    attempts: item.attempts,
    success: Boolean(item.success),
  })),
});

/** What the mentor vouches for, as one text to compare. A listed skill may be renamed later. */
const claims = ({ date, type, skills }) =>
  JSON.stringify([
    date,
    type,
    (Array.isArray(skills) ? skills : []).map((skill) => [
      skill.id || skill.name,
      skill.level,
      skill.attempts,
      Boolean(skill.success),
    ]),
  ]);

/** Checks from the database as { entryId: body } of those whose newest was confirmed by the mentor. */
export function confirmedChecks(rows) {
  const confirmed = {};
  rows.forEach(({ body, done, updated_by: savedBy, mentor_id: mentor }) => {
    if (!body || typeof body.entryId !== 'string') return;
    if (done && savedBy === mentor) confirmed[body.entryId] = body;
    else delete confirmed[body.entryId]; // asked again since, or not the mentor's own doing
  });
  return confirmed;
}

/** True when a mentor confirmed `entry` as it is now. `checks` is confirmedChecks, or null. */
export function isCheckConfirmed(checks, entry, skillName) {
  const body = checks && checks[entry.entryId];
  if (!body) return false;
  const now = checkBody(entry, skillName);
  // Checks sent before 23 Dec 2026 name each skill without its id.
  const hasIds = (body.skills || []).some((skill) => skill.id);
  if (!hasIds) now.skills.forEach((skill) => delete skill.id);
  return claims(body) === claims(now);
}
