/*
 * Retakes the pictures in the walkthrough (feature 60, docs/walkthrough.md): the app's own screens,
 * opened in Chrome with made-up data, saved in light and dark as icons/tour/<name>-<theme>.webp.
 * Run it when a screen in the walkthrough changes, then look at every picture:
 *
 *   node scripts/tour-pictures.js [<output folder>]
 *
 * Every name and entry here is made up. Nothing is sent anywhere: the mentoring space is answered
 * from this file. Depends on localChrome.js, which needs an installed Chrome (or CHROME_PATH).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { serveFolder, launchChrome, newPhone } from './localChrome.js';
import {
  THEME_STORAGE_KEY,
  TOUR_SEEN_KEY,
  INSTALL_RECORD_KEY,
  SUPABASE_SESSION_KEY,
  STORAGE_KEY,
  SUPABASE_URL,
} from '../src/constants.js';
import { TOUR_PICTURE, TOUR_PICTURE_FOLDER } from '../src/tourCards.js';

const THEMES = ['light', 'dark'];
const PHONE = { width: 390, height: 844 };
const PIXEL_RATIO = TOUR_PICTURE.WIDTH / PHONE.width;
const PICTURE_HEIGHT = Math.round(TOUR_PICTURE.HEIGHT / PIXEL_RATIO); // in the phone's own px
const WEBP_QUALITY = 0.8;
const SETTLE_MS = 700; // the fonts, a drawing and any movement
const TODAY = '2027-03-16T10:00:00+13:00';
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days) => Date.parse(TODAY) - days * MS_PER_DAY;

/* ---------- Made-up data ---------- */

const skill = (id, success = 1) => ({ id, attempts: 1, success, complication: '' });
const job = (days, skills, more = {}) => ({
  v: 1,
  type: 'job',
  at: daysAgo(days),
  savedAt: daysAgo(days),
  crew: 'oncare',
  skills,
  meds: [],
  guidelines: [],
  ...more,
});
const LOG = [
  job(3, [skill('iv')], { meds: [{ medicineId: 'ondansetron', indication: '' }] }),
  job(9, [skill('sga'), skill('io')]),
  job(16, [skill('iv')]),
  job(24, [skill('cpap')]),
  job(150, [skill('laryngoscopy')]),
  { ...job(40, [skill('ett'), skill('iv')]), type: 'sim', setting: '' },
];

const ME = 'made-up-learner';
const MENTOR = 'made-up-mentor';
const spaceItem = (id, kind, body) => ({
  id,
  mentor_id: MENTOR,
  mentee_id: ME,
  kind,
  body,
  done: false,
  created_by: ME,
  updated_by: ME,
  created_at: '2027-03-10T00:00:00+00:00',
  updated_at: '2027-03-10T00:00:00+00:00',
});
const broadGoal = (title) => ({ title, type: 'broad', detail: '', checkins: [] });
const SPACE = [
  spaceItem('goal-1', 'goal', broadGoal('Lead a cardiac arrest')),
  spaceItem('goal-2', 'goal', broadGoal('Confident with paediatric doses')),
  spaceItem('discuss-1', 'discuss', { text: 'When to call for backup early' }),
];

/** What the made-up account's requests are answered with. */
function answerFor(url) {
  if (url.includes('rpc/my_mentor_links')) {
    return [{ person: MENTOR, name: 'Your mentor', relation: 'mentor' }];
  }
  if (!url.includes('/mentoring_items')) return [];
  const kind = new URL(url).searchParams.get('kind');
  return kind ? SPACE.filter((row) => kind.includes(row.kind)) : SPACE;
}

/** What the phone keeps for the made-up account, signed in for good. */
function accountStorage() {
  const expiresAt = Date.parse('2090-01-01');
  const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const accessToken = `${part({ alg: 'none' })}.${part({ sub: ME, exp: expiresAt / 1000 })}.x`;
  return {
    [SUPABASE_SESSION_KEY]: JSON.stringify({
      accessToken,
      refreshToken: 'r',
      userId: ME,
      expiresAt,
    }),
    [STORAGE_KEY]: JSON.stringify({ c: ME, l: 'Sample Learner', a: 1, s: {}, p: {} }),
    'mentoring-pair': `${MENTOR}:${ME}`,
  };
}

/** Puts `notes` ({ entry id: note }) in the open tracker, in the page. */
const fillTracker = (page, notes) =>
  page.evaluate(async (wanted) => {
    const { state } = await import('/src/state.js');
    Object.entries(wanted).forEach(([id, note]) => {
      state.entries[id] = { s: 'i', n: JSON.stringify(note), t: 1 };
    });
    window.dispatchEvent(new Event('hashchange'));
  }, notes);

const FLASHCARD = 'cpg-14-31|adverse'; // Midazolam, common adverse effects: short, and no dose
// Exacerbation of Asthma (2.1): the question shown. Its wrong answers have nothing to do with
// asthma. Taking the pictures stops when the app could no longer ask it with these choices.
const QUIZ = {
  guidelineId: 'cpg-2-1',
  prompt: 'Which of these is a red flag in Exacerbation of Asthma?',
  answer: 'Unable to talk in full sentences.',
  wrong: [
    'Altered sensation in the saddle area.',
    'Urinary retention.',
    'Associated with a bite wound.',
  ],
  shuffle: 0.3, // puts the right one third
};

/* ---------- The pictures ---------- */

/** Scrolls so that `selector` is `gap` px from the top. */
const scrollToTop = (page, selector, gap = 12) =>
  page.evaluate(
    ([wanted, above]) => {
      document.body.style.paddingBottom = '100vh'; // room to scroll a short screen
      window.scrollBy(0, document.querySelector(wanted).getBoundingClientRect().top - above);
    },
    [selector, gap],
  );

/** Asthma typed in the Guidelines search. */
async function search(page) {
  await page.fill('#search-input', 'asthma');
  await page.waitForTimeout(SETTLE_MS);
  await scrollToTop(page, '#search-input');
}

/** A flashcard, answered after pushing the mountain up to Certain. */
async function flashcard(page) {
  await page.click('[data-action="quiz-start"]');
  await page.evaluate(async (cardId) => {
    const { state } = await import('/src/state.js');
    const { renderQuizScreen } = await import('/src/views/quizView.js');
    state.quiz.queue = [cardId, ...state.quiz.queue.slice(1)];
    renderQuizScreen();
    document.querySelector('[data-action="quiz-sure"][data-level="3"]').click();
  }, FLASHCARD);
  await scrollToTop(page, '.quiz-left');
}

/** The Guideline quiz question in QUIZ, in the place of the last one on red flags, answered right. */
async function guidelineQuiz(page) {
  const asked = await page.evaluate(async ({ guidelineId, answer, wrong, shuffle }) => {
    const { state } = await import('/src/state.js');
    const { sections } = await import('/src/guidelines.js');
    const { startGuidelineQuiz } = await import('/src/guidelineQuizState.js');
    const { guidelineQuestions, playContext, questionStep } =
      await import('/src/guidelineQuizPlay.js');
    const { renderGuidelineQuizScreen } = await import('/src/views/guidelineQuizView.js');
    const context = playContext(sections, {});
    const quizzed = context.quizzed.find(({ id }) => id === guidelineId);
    const question = guidelineQuestions(quizzed, context).find(
      (each) => each.kind === 'red-flag' && each.answer === answer,
    );
    if (!question || !wrong.every((flag) => question.pool.includes(flag))) return null;
    const step = questionStep({ ...question, wrong }, quizzed, context, () => shuffle);
    startGuidelineQuiz(guidelineId);
    const quiz = state.guidelineQuiz;
    quiz.index = quiz.steps.findLastIndex(({ type }) => type === 'red-flag');
    quiz.steps[quiz.index] = step;
    renderGuidelineQuizScreen();
    document.querySelectorAll('.choice-buttons button')[step.choices.indexOf(answer)].click();
    return { prompt: step.prompt, choices: [...step.choices].sort() };
  }, QUIZ);
  const expected = { prompt: QUIZ.prompt, choices: [QUIZ.answer, ...QUIZ.wrong].sort() };
  if (JSON.stringify(asked) !== JSON.stringify(expected)) {
    throw new Error(
      `The quiz question has changed: choose another (QUIZ). ${JSON.stringify(asked)}`,
    );
  }
  await scrollToTop(page, '.page-padding', 0);
}

/** The first dose of adenosine, 6 mg in 2 ml, drawn up in a 5 ml syringe. */
async function drawUp(page) {
  await page.click('text=Start this medicine');
  await page.click('[data-action="draw-up-size"][data-size="5"]');
  await page.click('[data-action="draw-up-ampoule"][data-ampoule="adenosine"]');
  const reading = page.locator('.bench__reading');
  while (!/In syringe\s*2 ml/.test(await reading.innerText())) {
    await page.click('[data-action="draw-up-more"]');
  }
  await scrollToTop(page, '.bench', 0);
}

/** The Skill tracker with the made-up log. */
async function skills(page) {
  await fillTracker(
    page,
    Object.fromEntries(LOG.map((entry, index) => [`skill-log-sample${index}`, entry])),
  );
}

/** The rat's celebration, on a streak of 12 days. */
async function streak(page) {
  await page.evaluate(async (count) => {
    const { state } = await import('/src/state.js');
    const { todayNumber, recordQuizFinished } = await import('/src/streakState.js');
    const { showPendingCelebration } = await import('/src/views/streakView.js');
    const days = Array.from({ length: count - 1 }, (_, index) => todayNumber() - count + 1 + index);
    state.entries['study-streak'] = { s: 'i', n: JSON.stringify({ days }), t: 1 };
    recordQuizFinished();
    showPendingCelebration();
  }, 12);
  await page.waitForTimeout(5000); // the power-up, to its end
}

/** The made-up mentoring space, from its sections down. */
const mentoring = (page) => scrollToTop(page, '.ms-section-card', 100);

// Each picture: its name, the screen's address, what is done there, and (optional) whether it needs
// the made-up account and a taller phone than the picture, for screens with a bar at their foot.
const PICTURES = [
  { name: 'guidelines', hash: '', show: search },
  { name: 'flashcards', hash: 'quiz', show: flashcard },
  { name: 'quizzes', hash: 'guideline-quiz', show: guidelineQuiz, height: PHONE.height },
  { name: 'draw-up', hash: 'draw-up', show: drawUp, height: PHONE.height },
  { name: 'scenarios', hash: 'scenario-netball-ankle', show: () => {} },
  { name: 'skills', hash: 'skills', show: skills },
  { name: 'streak', hash: '', show: streak },
  { name: 'mentoring', hash: 'mentoring', show: mentoring, isAccount: true },
];

/** A PNG as WebP, made by Chrome, so nothing needs installing. */
async function asWebp(page, png) {
  const address = await page.evaluate(
    async ([data, quality]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext('2d').drawImage(image, 0, 0);
      return canvas.toDataURL('image/webp', quality);
    },
    [png.toString('base64'), WEBP_QUALITY],
  );
  return Buffer.from(address.split(',')[1], 'base64');
}

/** Takes one picture in one theme on a fresh phone. */
async function takePicture({ browser, origin, maker }, picture, theme, folder) {
  const { name, hash, show, isAccount = false, height = PICTURE_HEIGHT } = picture;
  const phone = await newPhone(browser, {
    viewport: { width: PHONE.width, height },
    deviceScaleFactor: PIXEL_RATIO,
    timezoneId: 'Pacific/Auckland',
    locale: 'en-NZ',
    serviceWorkers: 'block',
  });
  await phone.route(`${SUPABASE_URL}/**`, (route) =>
    route.fulfill({
      json: answerFor(route.request().url()),
      headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' },
    }),
  );
  const kept = {
    [THEME_STORAGE_KEY]: theme,
    [TOUR_SEEN_KEY]: '1',
    [INSTALL_RECORD_KEY]: JSON.stringify({ shown: true }),
    ...(isAccount ? accountStorage() : {}),
  };
  await phone.addInitScript((items) => {
    Object.entries(items).forEach(([key, value]) => localStorage.setItem(key, value));
  }, kept);
  const page = await phone.newPage();
  await page.clock.setFixedTime(TODAY);
  await page.goto(`${origin}/index.html${hash ? `#${hash}` : ''}`);
  await page.waitForSelector('#app > *');
  await page.addStyleTag({ content: '.demo-banner, .demo-notice { display: none !important; }' });
  await page.waitForTimeout(SETTLE_MS);
  await show(page);
  await page.waitForTimeout(SETTLE_MS);
  const png = await page.screenshot({
    clip: { x: 0, y: 0, width: PHONE.width, height: PICTURE_HEIGHT },
  });
  const webp = await asWebp(maker, png);
  await writeFile(join(folder, `${name}-${theme}.webp`), webp);
  await phone.close();
  return webp.length;
}

/** Every picture in both themes, into `folder`; says how big they are together. */
async function takeAll(folder) {
  await mkdir(folder, { recursive: true });
  const { server, origin } = await serveFolder(resolve('.'));
  const browser = await launchChrome();
  let bytes = 0;
  try {
    const maker = await browser.newPage();
    for (const picture of PICTURES) {
      for (const theme of THEMES) {
        bytes += await takePicture({ browser, origin, maker }, picture, theme, folder);
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`${PICTURES.length * THEMES.length} pictures in ${folder}, ${bytes >> 10} KB`);
}

await takeAll(resolve(process.argv[2] || TOUR_PICTURE_FOLDER));
