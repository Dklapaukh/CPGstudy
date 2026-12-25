/*
 * What each activity's settings sheet holds (SR-I, docs/list-and-settings.md): text size, theme and
 * font in all of them, then only the study settings that activity uses. Pure.
 * Depends on nothing.
 */

// The activities, as the cog in their top bar names them.
export const ACTIVITY = {
  MEDICINES_QUIZ: 'medicines-quiz',
  MEDICINE_TEST: 'medicine-test',
  DRAW_UP: 'draw-up',
  GUIDELINE_QUIZ: 'guideline-quiz',
  PICK_GUIDELINE: 'pick-the-guideline',
  SCENARIOS: 'verbal-scenarios',
};

export const STUDY_SETTING = {
  PRACTICE_LEVEL: 'practiceLevel',
  ANSWER_BY: 'answerBy',
  DAILY_AMOUNTS: 'dailyAmounts',
};

/**
 * By activity: its `title`, the study `settings` it uses, and the `noun` for one go at it, when a
 * change waits for the next one.
 */
export const ACTIVITY_SETTINGS = {
  [ACTIVITY.MEDICINES_QUIZ]: {
    title: 'Medicines quiz',
    settings: [STUDY_SETTING.PRACTICE_LEVEL, STUDY_SETTING.ANSWER_BY, STUDY_SETTING.DAILY_AMOUNTS],
    noun: 'session',
  },
  [ACTIVITY.MEDICINE_TEST]: {
    title: 'Medicine test',
    settings: [STUDY_SETTING.PRACTICE_LEVEL],
    noun: 'test',
  },
  [ACTIVITY.DRAW_UP]: {
    title: 'Draw up the dose',
    settings: [STUDY_SETTING.PRACTICE_LEVEL],
    noun: 'round',
  },
  [ACTIVITY.GUIDELINE_QUIZ]: { title: 'Guideline quiz', settings: [] },
  [ACTIVITY.PICK_GUIDELINE]: { title: 'Pick the guideline', settings: [] },
  [ACTIVITY.SCENARIOS]: { title: 'Verbal scenarios', settings: [] },
};

/**
 * When a change of `setting` takes effect, in a few words, or '' when it does at once. `play` is
 * { isRunning (a round, test or session is on), isAnswered (its Medicines quiz card is turned) }.
 */
export function whenItAppliesText(activity, setting, { isRunning, isAnswered }) {
  if (!isRunning) return '';
  if (setting !== STUDY_SETTING.ANSWER_BY) {
    return `Applies from your next ${ACTIVITY_SETTINGS[activity].noun}.`;
  }
  return isAnswered ? 'Applies from the next card.' : '';
}
