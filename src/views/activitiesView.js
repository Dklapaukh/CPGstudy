/*
 * The Activities tab home: each quiz on its own row (NV-B), then the Anonymised jobs links once
 * their addresses are real (NV-C). "Today's study" (plan section 14, item 18) will go above the
 * rows. Drawn from the state. Depends on quizState.js, logic.js, templates.js and tabBar.js.
 */
import { currentStudyPlan } from '../quizState.js';
import { addressesAreReal, plural } from '../logic.js';
import { quizIconHtml } from './templates.js';
import { topBarHtml, tabBarHtml } from './tabBar.js';
import {
  TAB,
  QUIZ_HASH,
  GUIDELINE_QUIZ_HASH,
  SORT_QUIZ_HASH,
  MEDICINE_TEST_HASH,
  SCENARIOS_HASH,
  ANONYMISED_JOBS_URL,
  ADD_JOB_FORM_URL,
  PLACEHOLDER_JOB_ADDRESSES,
} from '../constants.js';

const app = document.getElementById('app');

// Anonymised jobs live outside the app (AJ-L): both links open the work pages in a new tab.
const EXTERNAL = 'target="_blank" rel="noopener noreferrer"';

/** One activity row: icon, name and a short line under it, linking to `href`. */
const activityRowHtml = ({ href, icon, name, detail, attributes = '' }) =>
  `<a class="activity-row" href="${href}" ${attributes}>${quizIconHtml(icon)}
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

/** The quiz rows, in the order the owner chose (NV-B). */
const quizRows = () => [
  { href: `#${QUIZ_HASH}`, icon: 'capsule', name: 'Medicines quiz', detail: medicinesDetail() },
  {
    href: `#${GUIDELINE_QUIZ_HASH}`,
    icon: 'book',
    name: 'Guideline quiz',
    detail: 'Steps, numbers and decisions from one guideline',
  },
  {
    href: `#${SORT_QUIZ_HASH}`,
    icon: 'grid',
    name: 'Pick the guideline',
    detail: 'Sort points between related guidelines',
  },
  {
    href: `#${MEDICINE_TEST_HASH}`,
    icon: 'clipboard',
    name: 'Medicine test',
    detail: 'A whole medicine as multiple choice',
  },
  {
    href: `#${SCENARIOS_HASH}`,
    icon: 'pulse',
    name: 'Scenarios',
    detail: 'Jobs run with a mentor, then a debrief',
  },
];

/** The Anonymised jobs row and "Add a job" link, or nothing while either address is a placeholder. */
function jobsHtml() {
  const addresses = [ANONYMISED_JOBS_URL, ADD_JOB_FORM_URL];
  if (!addressesAreReal(addresses, PLACEHOLDER_JOB_ADDRESSES)) return '';
  const jobs = activityRowHtml({
    href: ANONYMISED_JOBS_URL,
    icon: 'folder',
    name: 'Anonymised jobs <span aria-hidden="true">↗</span>',
    detail: 'Real jobs, anonymised, to quiz yourself on',
    attributes: EXTERNAL,
  });
  return `${jobs}<a class="activities__link" href="${ADD_JOB_FORM_URL}" ${EXTERNAL}>Add a job you went to <span aria-hidden="true">↗</span></a>`;
}

/** Draws the Activities home with its tab bar. */
export function renderActivities() {
  const rows = quizRows().map(activityRowHtml).join('');
  app.innerHTML = `<header class="home-header">${topBarHtml()}</header>
    <div class="page-padding activities-screen"><h1 class="visually-hidden">Activities</h1>
    <div class="activity-list">${rows}${jobsHtml()}</div>
    </div>${tabBarHtml(TAB.ACTIVITIES)}`;
}
