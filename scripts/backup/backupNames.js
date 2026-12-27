/*
 * The backups' file names and how long they are kept (docs/backups.md). The name holds the time it was
 * made, so a file copied or moved keeps its age. No dependencies.
 */

// The privacy page says 8 weeks: change both together (tests/backup.test.js checks it).
export const WEEKS_KEPT = 8;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const NAME = /^(?:live|test)-(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d)Z\.locked$/;

/** "live-2026-12-27T01-02-03Z.locked": Windows allows no colons in a name. */
export const fileNameFor = (project, madeAt) =>
  `${project}-${madeAt.toISOString().slice(0, 19).replaceAll(':', '-')}Z.locked`;

export const isBackupName = (name) => NAME.test(name);

/** The backups made more than 8 weeks before `now`. Other files are never named. */
export function copiesToDelete(names, now) {
  return names.filter((name) => {
    const [, day, hours, minutes, seconds] = NAME.exec(name) ?? [];
    return day && now - new Date(`${day}T${hours}:${minutes}:${seconds}Z`) > WEEKS_KEPT * WEEK_MS;
  });
}
