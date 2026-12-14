/*
 * Copies the pure rules the reminder Edge Function shares with the app (feature 33, GD-E) into
 * supabase/functions/guideline-reminder/shared/, so the function deploys on its own with the same
 * rules. tests/reminderFunction.test.js fails when a copy is out of date: run
 *   node scripts/copy-edge-shared.js
 * after changing any of these files. Depends on node:fs.
 */
import { copyFileSync, mkdirSync } from 'node:fs';

export const SHARED_FILES = ['constants.js', 'roster.js', 'reminderRules.js', 'guidelineOfDay.js'];
export const SHARED_FOLDER = 'supabase/functions/guideline-reminder/shared';

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(SHARED_FOLDER, { recursive: true });
  SHARED_FILES.forEach((file) => copyFileSync(`src/${file}`, `${SHARED_FOLDER}/${file}`));
  console.log(`Copied ${SHARED_FILES.length} files to ${SHARED_FOLDER}`);
}
