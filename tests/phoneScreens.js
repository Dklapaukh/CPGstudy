/*
 * The walk through the app's screens for tests/inChrome.test.js: every main screen, then each
 * activity from its start screen to its finish screen, with its settings sheet and End's question.
 * Depends on phoneBrowser.js and phoneRounds.js.
 */
import { openScreen, press, putCelebrationAway, settle } from './phoneBrowser.js';
import {
  ACTIVITIES,
  ANSWER_BY_MOVING,
  ANSWER_BY_TAPPING,
  PUSH_PAD,
  QUIZ_SETTINGS,
  isFirstAnswer,
  playToTheEnd,
} from './phoneRounds.js';

const SCENARIO = '.scenario-row';
const FINISH_SCENARIO = '[data-action="scenario-finish"]';
const ADD_SKILL = '[data-action="skills-picker"][data-picker="skill"]';
const FIRST_SKILL = '[data-action="skills-toggle-skill"]';
const BACK_TO_ENTRY = '.back-link--button[data-action="skills-picker"]';
const CLOSED_NOTE = '[data-action="skills-note-open"]';

// Each main screen: its name, address and something that is on it once it is drawn.
const SCREENS = [
  ['Guidelines home', '', '.filter-chip'],
  ['Guideline page', 'cpg-3-8', '.guideline-body'],
  ['Activities', 'activities', '.activity-row'],
  ['Skills home', 'skills', '.skills-home'],
  ['Log form', 'skills-log', '.skills-log-form'],
  ['Mentoring', 'mentoring', '.tab-bar'],
  ['Settings', 'settings', '.settings-nav'],
  ['Settings: Bring back Done', 'settings/done', '#review-days-button'],
  ['Settings: Notifications and roster', 'settings/notifications', '.settings-notify'],
  ['Settings: Privacy and data', 'settings/privacy', '.privacy-link'],
  ['Skills to keep up', 'skills/targets', '.skills-targets'],
  ['Verbal scenarios', 'scenarios', SCENARIO],
];
const [firstActivity] = ACTIVITIES;
const medicinesQuiz = ACTIVITIES.find(({ hash }) => hash === 'quiz');

/** End's question, over the first answered step; the Medicines quiz has none (every rating is saved). */
async function lookAtEndQuestion(page, { name, end, keepGoing }, look) {
  if (!keepGoing) return;
  await press(page, end);
  await page.waitForSelector(keepGoing);
  await look(`${name}: End's question`);
  await press(page, keepGoing);
}

/** One activity: its start screen, the first of each kind of step, the sheet, End and the finish. */
async function walkActivity(page, activity, look) {
  const { name, hash, start, end } = activity;
  await openScreen(page, hash, start);
  await look(`${name}: start`);
  await press(page, start);
  await look(`${name}: question`);

  const seen = new Set();
  const lookOnce = async (selector) => {
    if (seen.has(selector) || !(await page.$(end))) return;
    const isFirst = isFirstAnswer(activity, seen, selector);
    seen.add(selector);
    await look(`${name}: after ${selector}`);
    if (isFirst) await lookAtEndQuestion(page, activity, look);
  };
  await playToTheEnd(page, activity, (selector) => press(page, selector), lookOnce);
  if (activity === firstActivity) await putCelebrationAway(page); // the day's first finish only
  await look(`${name}: finish`);
}

/** The log form's search page, then the form with a skill added and every writing box open. */
async function walkLogForm(page, look) {
  await openScreen(page, 'skills-log', ADD_SKILL);
  await press(page, ADD_SKILL);
  await page.waitForSelector(BACK_TO_ENTRY);
  await look('Log form: search page');
  await press(page, FIRST_SKILL);
  await press(page, BACK_TO_ENTRY);
  await page.waitForSelector(CLOSED_NOTE);
  while (await page.$(CLOSED_NOTE)) await press(page, CLOSED_NOTE);
  await look('Log form: filled in');
}

/** All entries with a few logged: its list, then its calendar (SK-CS). The demo's log starts empty. */
async function walkEntries(page, look) {
  await page.evaluate(async () => {
    const { state } = await import('/src/state.js');
    const log = await import('/src/skillsLog.js');
    const { SKILL_LOG_ENTRY_PREFIX, SKILL_LOG_VERSION } = await import('/src/constants.js');
    const DAY = 24 * 60 * 60 * 1000;
    const TYPES = ['job', 'job', 'sim', 'scenario'];
    // Three busy days: one entry, four (a dot each), then six (a number).
    [1, 4, 6].forEach((count, index) => {
      for (let one = 0; one < count; one += 1) {
        const at = Date.now() - index * 3 * DAY;
        const note = JSON.stringify({
          v: SKILL_LOG_VERSION,
          type: TYPES[one % TYPES.length],
          at,
          savedAt: at,
          skills: [{ id: 'io', level: 'done' }],
          meds: [],
          guidelines: [],
          people: [],
        });
        state.entries[`${SKILL_LOG_ENTRY_PREFIX}walk-${index}-${one}`] = { s: '', n: note, t: at };
      }
    });
    if (!log.logEntriesFrom(state.entries).length)
      throw new Error('the walk’s entries were not read');
  });
  await openScreen(page, 'skills/entries', '.skills-days .skills-entry');
  await look('All entries: list');
  await press(page, '[data-action="skills-entries-view"][data-view="calendar"]');
  await look('All entries: calendar');
}

/** The Medicines quiz answered by moving: a question before and after, then back to tapping. */
async function walkMoving(page, look) {
  const { hash, start, steps, end } = medicinesQuiz;
  await openScreen(page, hash, start);
  await press(page, QUIZ_SETTINGS);
  await press(page, ANSWER_BY_MOVING);
  await look('Medicines quiz: its settings open');
  await press(page, start);
  await page.waitForSelector(PUSH_PAD);
  await look('Medicines quiz by moving: question');
  await press(page, steps[0].press);
  await look('Medicines quiz by moving: answered');
  await press(page, end);
  await openScreen(page, hash, start);
  await press(page, ANSWER_BY_TAPPING);
}

/** Visits every screen on `page`, the same way each time; `look(name)` runs once each is still. */
export async function walkTheApp(page, look) {
  const lookWhenStill = async (name) => {
    await settle(page);
    await look(name);
  };
  for (const [name, hash, selector] of SCREENS) {
    await openScreen(page, hash, selector);
    await lookWhenStill(name);
  }
  await press(page, SCENARIO); // the first in the list, which is the last screen above
  await page.waitForSelector(FINISH_SCENARIO);
  await lookWhenStill('Scenario');
  await press(page, FINISH_SCENARIO);
  await lookWhenStill('Finish scenario form');
  await walkLogForm(page, lookWhenStill);
  await walkEntries(page, lookWhenStill);
  await walkMoving(page, lookWhenStill);
  for (const activity of ACTIVITIES) await walkActivity(page, activity, lookWhenStill);
}
