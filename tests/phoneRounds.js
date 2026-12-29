/*
 * How each of the five activities is played, for tests/inChrome.test.js: where it starts, and what to
 * press next at every step until its finish screen. Depends on nothing.
 */
const action = (name) => `[data-action="${name}"]`;
const ready = (name) => `${action(name)}:enabled`;

export const ROUND_BAR = '.round-bar';
export const PUSH_PAD = '[data-push]';
const MAX_STEPS = 200; // far more than any round has: a round that never ends fails

/**
 * `start` begins a round; `opening` are presses made once, on its first question. `steps` are in
 * order of preference: the first one on the screen is pressed (`unless` something else is there).
 * `notAnswers` are presses that answer nothing yet, so End does not ask after them.
 */
export const ACTIVITIES = [
  {
    name: 'Guideline quiz',
    hash: 'guideline-quiz',
    start: action('guideline-quiz-random'),
    opening: [ready('guideline-quiz-down'), action('guideline-quiz-discard')],
    steps: [
      { press: ready('guideline-quiz-next') },
      {
        press: ready('guideline-quiz-tick'),
        unless: `${action('guideline-quiz-tick')}[aria-pressed="true"]`,
      },
      { press: ready('guideline-quiz-check') },
      { press: ready('guideline-quiz-pick') },
    ],
    end: action('guideline-quiz-end'),
    keepGoing: action('guideline-quiz-keep'),
  },
  {
    name: 'Medicine test',
    hash: 'medicine-test',
    start: action('test-start'),
    steps: [
      { press: ready('test-next') },
      { press: ready('test-tick'), unless: `${action('test-tick')}[aria-pressed="true"]` },
      { press: ready('test-check') },
      { press: ready('test-pick') },
    ],
    end: action('test-end'),
    keepGoing: action('test-keep'),
  },
  {
    name: 'Draw up the dose',
    hash: 'draw-up',
    start: action('draw-up-mixed'),
    steps: [
      { press: ready('draw-up-next') },
      { press: ready('draw-up-check') },
      { press: ready('draw-up-ready') },
      { press: `[data-bench="give"] ${action('draw-up-less')}` },
      { press: action('draw-up-size') },
      {
        press: '[data-ampoule="saline10"]', // on every bench, and can always be drawn up from
        unless: `${action('draw-up-ampoule')}[aria-pressed="true"]`,
      },
      { press: ready('draw-up-more') },
      { press: ready('draw-up-syringe') },
      { press: ready('draw-up-prepare') },
    ],
    notAnswers: [action('draw-up-size')],
    end: action('draw-up-end'),
    keepGoing: action('draw-up-keep'),
  },
  {
    name: 'Pick the guideline',
    hash: 'pick-guideline',
    start: `${action('sort-start')}[data-count="3"]`,
    steps: [{ press: ready('sort-check') }, { press: ready('sort-place') }],
    end: action('sort-end'),
    keepGoing: action('sort-keep'),
  },
  {
    name: 'Medicines quiz',
    hash: 'quiz',
    start: action('quiz-start'),
    steps: [{ press: action('quiz-sure') }, { press: `${action('quiz-rate')}:nth-child(3)` }],
    end: action('quiz-end'),
  },
];
// The Medicines quiz's own settings on its start screen: folded, and its two ways of answering.
export const QUIZ_SETTINGS = '.quiz-settings > summary';
export const ANSWER_BY_MOVING = `${action('quiz-answer-by')}[data-answer-by="moving"]`;
export const ANSWER_BY_TAPPING = `${action('quiz-answer-by')}[data-answer-by="tapping"]`;

/** The Medicines quiz answered by moving: the land is pushed up, then Got it. */
export const MOVING_QUIZ = {
  ...ACTIVITIES.find(({ hash }) => hash === 'quiz'),
  name: 'Medicines quiz by moving',
  answerBy: 'moving',
  steps: [{ press: `${ready('quiz-rate')}:nth-child(2)` }, { press: PUSH_PAD }],
};

/** True when `selector` is the first answer of a round in which `pressed` were pressed before it. */
export const isFirstAnswer = ({ notAnswers = [] }, pressed, selector) =>
  [...pressed].every((each) => notAnswers.includes(each)) && !notAnswers.includes(selector);

/** The step to take now, from the page; null once the round is over (its bar has gone). */
const nextStep = (page, steps) =>
  page.evaluate(
    ([all, bar]) => {
      if (!document.querySelector(bar)) return null;
      const has = (selector) => Boolean(selector && document.querySelector(selector));
      return all.find((step) => has(step.press) && !has(step.unless))?.press ?? 'nothing to press';
    },
    [steps, ROUND_BAR],
  );

/**
 * Plays a round already started, to its finish screen. `pressIt(selector)` makes one press;
 * `look(selector)` runs after each with what was pressed.
 */
export async function playToTheEnd(page, activity, pressIt, look) {
  for (const selector of activity.opening || []) {
    await pressIt(selector);
    await look(selector);
  }
  for (let count = 0; count < MAX_STEPS; count++) {
    const selector = await nextStep(page, activity.steps);
    if (!selector) return;
    await pressIt(selector);
    await look(selector);
  }
  throw new Error(`${activity.name}: no finish screen after ${MAX_STEPS} steps`);
}
