/*
 * What an entry is called when the app must name it to the person (a save that failed).
 * Depends on guidelines.js and constants.js.
 */
import { guidelineById } from './guidelines.js';
import {
  QUEUE_ENTRY_ID,
  STREAK_ENTRY_ID,
  DAYS_OFF_ENTRY_ID,
  GUIDELINE_OF_DAY_ENTRY_ID,
  APP_SETTINGS_ENTRY_ID,
  QUIZ_SETTINGS_ENTRY_ID,
  REMINDER_ENTRY_ID,
  SKILL_LOG_SETTINGS_ID,
  SKILL_LOG_ENTRY_PREFIX,
  SCENARIO_RUN_ENTRY_PREFIX,
  GUIDELINE_QUIZ_ENTRY_PREFIX,
  QUIZ_ENTRY_PREFIX,
} from './constants.js';

const NAMES = {
  [QUEUE_ENTRY_ID]: 'Learn next',
  [STREAK_ENTRY_ID]: 'your study streak',
  [DAYS_OFF_ENTRY_ID]: 'your days off',
  [GUIDELINE_OF_DAY_ENTRY_ID]: 'the guideline of the day',
  [APP_SETTINGS_ENTRY_ID]: 'your settings',
  [QUIZ_SETTINGS_ENTRY_ID]: 'your quiz settings',
  [REMINDER_ENTRY_ID]: 'your reminder settings',
  [SKILL_LOG_SETTINGS_ID]: 'your practice targets',
};
// Tried in order: 'quiz-order-' before 'quiz-', which starts the same.
const NAMES_BY_PREFIX = [
  [SKILL_LOG_ENTRY_PREFIX, () => 'an entry in your Skill tracker'],
  [SCENARIO_RUN_ENTRY_PREFIX, () => 'a verbal scenario run'],
  [GUIDELINE_QUIZ_ENTRY_PREFIX, (rest) => `the quiz score for ${titleOf(rest)}`],
  [QUIZ_ENTRY_PREFIX, (rest) => `the Medicines quiz for ${titleOf(rest)}`],
];

const titleOf = (id) => (guidelineById(id) || {}).t || 'a guideline';

/** "Learn next", "your notes on Asthma": how a sentence names entry `id`. */
export function entryName(id) {
  if (NAMES[id]) return NAMES[id];
  if (guidelineById(id)) return `your notes on ${titleOf(id)}`;
  const found = NAMES_BY_PREFIX.find(([prefix]) => id.startsWith(prefix));
  return found ? found[1](id.slice(found[0].length)) : 'one of your scores or dates';
}
