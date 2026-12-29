/*
 * The Activities tab home: "Today's study" (plan section 14 item 18, NV-O), each quiz on its own
 * row (NV-B), then the Anonymised jobs links once their addresses are real (NV-C).
 * The Guideline of the day card takes Today's study's place until it is done (feature 33).
 * Drawn from the state. Depends on quizState.js, todayStudy.js, guidelines.js, logic.js,
 * guidelineOfDayCard.js, carryOnView.js, runOffers.js, templates.js and tabBar.js.
 */
import { demoBannerHtml } from './demoBanner.js';
import { currentStudyPlan } from '../quizState.js';
import { todayStudy, TODAY_STUDY } from '../todayStudy.js';
import { guidelineById } from '../guidelines.js';
import { addressesAreReal, plural, escapeHtml } from '../logic.js';
import { quizIconHtml } from './templates.js';
import { guidelineOfDayHtml } from './guidelineOfDayCard.js';
import { carryOnLine } from './carryOnView.js';
import { waitingRuns } from '../runOffers.js';
import { topBarHtml, tabBarHtml } from './tabBar.js';
import {
  TAB,
  QUIZ_HASH,
  GUIDELINE_QUIZ_HASH,
  SORT_QUIZ_HASH,
  MEDICINE_TEST_HASH,
  DRAW_UP_HASH,
  SCENARIOS_HASH,
  ANONYMISED_JOBS_URL,
  ADD_JOB_FORM_URL,
  PLACEHOLDER_JOB_ADDRESSES,
  ACTIVITY_FAMILY,
} from '../constants.js';

const app = document.getElementById('app');

// Anonymised jobs live outside the app (AJ-L): both links open the work pages in a new tab.
const EXTERNAL = 'target="_blank" rel="noopener noreferrer"';

/** One activity row: icon, name and a short line under it, linking to `href`, in its family's colour. */
const activityRowHtml = ({ href, icon, name, detail, family, attributes = '' }) =>
  `<a class="activity-row family--${family}" href="${href}" ${attributes}>${quizIconHtml(icon)}
    <span class="activity-row__text"><b>${name}</b><small>${detail}</small></span>
    <span class="activity-row__arrow" aria-hidden="true">›</span></a>`;

/** The Medicines quiz's line: the cards waiting today, or what the quiz is when none are. */
function medicinesDetail() {
  const plan = currentStudyPlan();
  const waiting = plan.dueIds.length + plan.newIds.length;
  return waiting
    ? `${plural(waiting, 'card')} to study today`
    : 'Flashcards that come back when due';
}

/** Verbal scenarios' line: the runs someone sent that wait for an answer (CS-I), or what they are. */
function scenariosDetail() {
  const waiting = waitingRuns().length;
  return waiting
    ? `${plural(waiting, 'run')} waiting for your answer`
    : 'Jobs talked through with a mentor, then a debrief';
}

/**
 * The quiz rows, grouped by family: medicines, then guidelines, then scenarios (NV-B, NV-Q).
 * A detail that is a function is worked out each time Activities is drawn; `round` is the kind of
 * round (roundKinds.js) that can wait there unfinished.
 */
const QUIZ_ROWS = [
  {
    href: `#${QUIZ_HASH}`,
    icon: 'capsule',
    name: 'Medicines quiz',
    detail: medicinesDetail,
    family: ACTIVITY_FAMILY.MEDICINES,
  },
  {
    href: `#${MEDICINE_TEST_HASH}`,
    round: 'medicine-test',
    icon: 'clipboard',
    name: 'Medicine test',
    detail: 'A whole medicine as multiple choice',
    family: ACTIVITY_FAMILY.MEDICINES,
  },
  {
    href: `#${DRAW_UP_HASH}`,
    round: 'draw-up',
    icon: 'syringe',
    name: 'Draw up the dose',
    detail: 'Pull a syringe to the right dose',
    family: ACTIVITY_FAMILY.MEDICINES,
  },
  {
    href: `#${GUIDELINE_QUIZ_HASH}`,
    round: 'guideline-quiz',
    icon: 'book',
    name: 'Guideline quiz',
    detail: 'Steps, numbers and decisions from one guideline',
    family: ACTIVITY_FAMILY.GUIDELINES,
  },
  {
    href: `#${SORT_QUIZ_HASH}`,
    round: 'sort-quiz',
    icon: 'grid',
    name: 'Pick the guideline',
    detail: 'Sort points between related guidelines',
    family: ACTIVITY_FAMILY.GUIDELINES,
  },
  {
    href: `#${SCENARIOS_HASH}`,
    icon: 'pulse',
    name: 'Verbal scenarios',
    detail: scenariosDetail,
    family: ACTIVITY_FAMILY.SCENARIOS,
  },
];

/** The quiz rows with today's details filled in: an unfinished round comes first (feature 42). */
const quizRows = () =>
  QUIZ_ROWS.map(({ round, detail, ...row }) => ({
    ...row,
    detail: (round && carryOnLine(round)) || (typeof detail === 'function' ? detail() : detail),
  }));

/** The Anonymised jobs row and "Add a job" link, or nothing while either address is a placeholder. */
function jobsHtml() {
  const addresses = [ANONYMISED_JOBS_URL, ADD_JOB_FORM_URL];
  if (!addressesAreReal(addresses, PLACEHOLDER_JOB_ADDRESSES)) return '';
  const jobs = activityRowHtml({
    href: ANONYMISED_JOBS_URL,
    icon: 'folder',
    name: 'Anonymised jobs <span aria-hidden="true">↗</span>',
    detail: 'Real jobs, anonymised, to quiz yourself on',
    family: ACTIVITY_FAMILY.SCENARIOS,
    attributes: EXTERNAL,
  });
  return `${jobs}<a class="activities__link" href="${ADD_JOB_FORM_URL}" ${EXTERNAL}>Add a job you went to <span aria-hidden="true">↗</span></a>`;
}

/** "4.2 Chest pain", a guideline's number and name, escaped. */
function guidelineName(guidelineId) {
  const guideline = guidelineById(guidelineId);
  return guideline ? escapeHtml(`${guideline.n} ${guideline.t}`) : '';
}

/** What Today's study names and the action its button runs, for the pick of todayStudy(). */
function todayStudyText(pick) {
  if (pick.kind === TODAY_STUDY.MEDICINES) {
    return { name: 'Medicines quiz', detail: `${plural(pick.cards, 'card')} waiting` };
  }
  const why = pick.kind === TODAY_STUDY.LEARN_NEXT ? 'from Learn next' : 'a random guideline';
  return { name: 'Guideline quiz', detail: `${guidelineName(pick.guidelineId)} · ${why}` };
}

/**
 * The Today's study button above the quiz rows: it names the quiz it picked and starts it. Once
 * every guideline was played today (rare) it says so instead.
 */
function todayStudyHtml() {
  const pick = todayStudy();
  if (!pick) {
    return `<p class="today-study today-study--done">Today's study done ✓</p>`;
  }
  const { name, detail } = todayStudyText(pick);
  const guideline = pick.guidelineId ? ` data-guideline="${escapeHtml(pick.guidelineId)}"` : '';
  const family =
    pick.kind === TODAY_STUDY.MEDICINES ? ACTIVITY_FAMILY.MEDICINES : ACTIVITY_FAMILY.GUIDELINES;
  return `<button class="today-study family--${family}" type="button" data-action="today-study"
    data-kind="${pick.kind}"${guideline}><span class="today-study__label">Today's study</span>
    <b class="today-study__name">${name}</b>
    <small>${detail}</small>
    <span class="today-study__go" aria-hidden="true">Start ›</span></button>`;
}

/** Draws the Activities home with its tab bar. */
export function renderActivities() {
  const rows = quizRows().map(activityRowHtml).join('');
  app.innerHTML = `${demoBannerHtml()}<header class="home-header">${topBarHtml()}</header>
    <div class="page-padding activities-screen"><h1 class="visually-hidden">Activities</h1>
    ${guidelineOfDayHtml() || todayStudyHtml()}
    <div class="activity-list">${rows}${jobsHtml()}</div>
    </div>${tabBarHtml(TAB.ACTIVITIES)}`;
}
