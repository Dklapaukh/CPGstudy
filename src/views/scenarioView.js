/*
 * Scenarios (Quiz > Scenarios): the screen (#scenarios) offers, for the learner's level (Level 1
 * to 5 to learners, SC-X), at most two scenarios not yet run, its benchmark set first; done ones
 * and a progress table are folded below; and one scenario
 * (#scenario-<id>). A scenario is only an opening for a mentor to run: story, suburb, vitals,
 * "give if asked" facts and patient background, the intention and intended outcomes (folded)
 * and its guidelines.
 * Finish scenario opens the debrief: a PEARLS guide, the learner's level, what the scenario
 * emphasises (its outcomes), a rating of each of the six competencies (SC-R), the guidelines the learner struggled with (they go to Learn next) and three short notes;
 * the run and its score are saved (scenarioRunState.js).
 * A guideline opened from here gets a "Back to scenario" link (state.scenarioReturn).
 * Scenarios come from content/scenarios.js with the editors' changes, new scenarios and deletions (content/scenario-edits.js). A level's order
 * starts with its benchmark set (SC-L, content/scenario-sets.js with content/scenario-set-edits.js).
 * Custom scenarios (CS-A, customScenarios.js) open here too, after the bank's, and are listed
 * under Your own; run codes (CS-B) let anyone save a run to someone else.
 * Depends on state.js, logic.js, guidelines.js, constants.js, scenarioEdits.js, scenarioSets.js,
 * scenarioLogic.js, scenarioRunState.js, customScenarios.js, runCodes.js, scenarioMarkup.js,
 * customScenarioView.js and templates.js.
 */
import { studyOnlyHtml } from './templates.js';
import { state } from '../state.js';
import { escapeHtml, formatUpdatedDate } from '../logic.js';
import { guidelineById } from '../guidelines.js';
import { scenarios } from '../../content/scenarios.js';
import { scenarioEdits } from '../../content/scenario-edits.js';
import { liveScenarios } from '../scenarioEdits.js';
import { scenarioSets } from '../../content/scenario-sets.js';
import { scenarioSetEdits } from '../../content/scenario-set-edits.js';
import { liveSets, SCENARIO_SETS_EDIT_ID } from '../scenarioSets.js';
import {
  levelsInUse,
  latestScore,
  scenarioProgress,
  levelName,
  levelOrder,
  nextScenarios,
} from '../scenarioLogic.js';
import { getScenarioRuns, lastLearnerLevel, recommendedScenarioIds } from '../scenarioRunState.js';
import { menteeLinks, loadMentorsOnce } from '../mentorEvents.js';
import { RUN_FOR_CODE, RUN_CODE_MINUTES } from '../runCodes.js';
import { customScenarios, customScenarioById } from '../customScenarios.js';
import { customScenarioCardHtml } from './customScenarioView.js';
import {
  SCENARIOS_HASH,
  ACTIVITIES_HASH,
  SCENARIO_HASH_PREFIX,
  WRITE_SCENARIO_HASH,
  SCENARIO_LEVELS,
  DEBRIEF_RATINGS,
  DEBRIEF_COMPETENCIES,
  RATED_ON,
  DEBRIEF_TEXTS,
  MAX_DEBRIEF_NOTE,
  ACTIVITY_FAMILY,
  TAB,
} from '../constants.js';
import { scenarioBodyHtml, scenarioRowHtml, scenarioHref, foldHtml } from './scenarioMarkup.js';
import { activitiesBackLinkHtml, activityTabBarHtml } from './tabBar.js';

const app = document.getElementById('app');
const shownScenarios = liveScenarios(scenarios, scenarioEdits);
// The benchmark and "move on" sets (SC-L), by learner level, with the editors' changes.
const shownSets = liveSets(
  scenarioSets,
  scenarioSetEdits[SCENARIO_SETS_EDIT_ID],
  shownScenarios.map((scenario) => scenario.id),
);

/** The ids of the bank's scenarios (not the custom ones), for reading custom scenarios (CS-A). */
export const bankScenarioIds = () => shownScenarios.map((scenario) => scenario.id);

/**
 * The scenario with this id, or undefined: the bank's first, then a custom one written here or
 * run with this person (CS-A). A custom scenario the editors added to the bank is the bank's.
 */
export const scenarioById = (id) =>
  shownScenarios.find((scenario) => scenario.id === id) || customScenarioById(id);

/** The scenarios that use a guideline, in list order (AC-F). */
export const scenariosForGuideline = (id) =>
  shownScenarios.filter((scenario) => scenario.guidelines.includes(id));

/** The scenario named by an address like "scenario-long-lie", or undefined. */
export const scenarioFromHash = (hash) =>
  hash.startsWith(SCENARIO_HASH_PREFIX)
    ? scenarioById(hash.slice(SCENARIO_HASH_PREFIX.length))
    : undefined;

/** One chip; `action` and `value` say what it sets, `tip` is its tooltip. */
const chipHtml = (action, value, text, isOn, tip = text) =>
  `<button class="filter-chip" type="button" data-action="${action}" data-value="${escapeHtml(String(value))}"
    title="${escapeHtml(tip)}" aria-pressed="${isOn}">${escapeHtml(text)}</button>`;

/** The level chips, Level 1 to 5 (SC-X): only levels with a benchmark set or a scenario. */
function levelChipsHtml(chosen) {
  const chips = levelsShown()
    .map((key) => chipHtml('scenario-level', key, levelName(key), chosen === key, levelName(key)))
    .join('');
  return `<div class="filter-chips scenario-level-chips" role="group" aria-label="Level">${chips}</div>`;
}

/** The levels learners can pick: those with a benchmark set or a scenario that suits them. */
const levelsShown = () => {
  const inUse = levelsInUse(shownScenarios);
  return Object.keys(SCENARIO_LEVELS).filter((key) => shownSets[key].length || inUse.includes(key));
};

/** The level shown: the one picked, else the level of this tracker's last run, else the lowest. */
function chosenLevel() {
  const levels = levelsShown();
  return [state.scenarioLevel, lastLearnerLevel()].find((key) => levels.includes(key)) || levels[0];
}

const scoreText = (score) => (score === null ? 'not rated' : `${score}%`);

/** A list row, with when the scenario was last run on this tracker and its latest score. */
function rowHtml(scenario) {
  const record = getScenarioRuns(scenario.id);
  const [last] = record.runs;
  const score = latestScore(record);
  const meta = last
    ? `<small class="scenario-run">✓ Run ${escapeHtml(formatUpdatedDate(last.at))}${
        score === null ? '' : ` · ${score}%`
      }</small>`
    : '';
  return scenarioRowHtml(scenario, scenarioHref(scenario), meta);
}

const isDone = (scenario) => getScenarioRuns(scenario.id).count > 0;

/** The progress fold: for each complexity and number of patients, how many were run and the average. */
function progressHtml() {
  const progress = scenarioProgress(shownScenarios, (scenario) => getScenarioRuns(scenario.id));
  const rows = (list) =>
    list
      .map(
        (
          row,
        ) => `<tr><th scope="row">${escapeHtml(row.name)}</th><td>${row.run} of ${row.total}</td>
        <td>${row.average === null ? '–' : `${row.average}%`}</td></tr>`,
      )
      .join('');
  if (!progress.complexity.some((row) => row.run)) return '';
  const body = `<p class="scenario-intro">Verbal scenarios run on this tracker, and the average of each
    one's latest score (older runs were rated on the scenario's outcomes).</p>
    <table class="scenario-progress"><thead><tr><th scope="col">Presentation</th><th scope="col">Run</th>
    <th scope="col">Average</th></tr></thead><tbody>${rows(progress.complexity)}</tbody>
    <thead><tr><th scope="col">Patients</th><th scope="col"></th><th scope="col"></th></tr></thead>
    <tbody>${rows(progress.load)}</tbody></table>`;
  return foldHtml('Your progress', body, false);
}

/** What to say when every scenario at the level has been run: try the next level up. */
function levelDoneHtml(level) {
  const levels = levelsShown();
  const next = levels[levels.indexOf(level) + 1];
  const tail = next
    ? `Try ${escapeHtml(levelName(next))}, or run one again from Done below.`
    : 'Run one again from Done below.';
  return `<p class="empty-message">Every ${escapeHtml(levelName(level))} scenario is done. ${tail}</p>`;
}

/** The manager's recommendations still to run (MV-S), above Up next; nothing when none. */
function recommendedHtml() {
  const recommended = recommendedScenarioIds().map(scenarioById).filter(Boolean);
  return recommended.length
    ? `<section class="scenario-card scenario-card--recommended"><h2 class="scenario-group-title">Recommended by your manager</h2>
      ${recommended.map(rowHtml).join('')}</section>`
    : '';
}

/**
 * Draws the Scenarios screen (SC-X): level chips, the level's progress, at most two scenarios
 * not yet run (its benchmark set first, in order, then the rest that suit it, simplest first),
 * then the level's finished scenarios and the progress table, folded. There is no full list.
 * Scenarios a manager recommended come first, at any level, until run (MV-S).
 */
export function renderScenarioList() {
  const level = chosenLevel();
  if (!level) {
    app.innerHTML = '<p class="empty-message">No verbal scenarios yet.</p>';
    return;
  }
  addMenteesOnceRead(null);
  const order = levelOrder(shownScenarios, level, shownSets[level]);
  const done = order.filter(isDone);
  const next = nextScenarios(order, isDone);
  const percent = order.length ? Math.round((done.length / order.length) * 100) : 0;
  const upNext = next.length
    ? `<section class="scenario-card"><h2 class="scenario-group-title">Up next</h2>
      ${next.map(rowHtml).join('')}</section>`
    : levelDoneHtml(level);
  const doneFold = done.length
    ? foldHtml(`Done (${done.length})`, done.map(rowHtml).join(''), false)
    : '';
  app.innerHTML = `${activitiesBackLinkHtml(ACTIVITY_FAMILY.SCENARIOS)}
    <div class="page-padding scenario-screen family--${ACTIVITY_FAMILY.SCENARIOS}"><h1 class="quiz-title">Verbal scenarios</h1>
    <p class="scenario-intro">Jobs talked through: openings for a mentor to run. Pick your level, run the two up next,
    and finish each one to unlock the next.</p>
    ${runForCardHtml()}${levelChipsHtml(level)}
    <p class="scenario-level-progress">${escapeHtml(levelName(level))}: <b>${done.length} of ${order.length}</b>
    done</p>
    <div class="scenario-level-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"
      aria-valuenow="${percent}" aria-label="${escapeHtml(levelName(level))} progress"><span
      style="width: ${percent}%"></span></div>
    ${recommendedHtml()}${upNext}${doneFold}${progressHtml()}${yourOwnHtml()}${runCodeCardHtml()}${studyOnlyHtml()}</div>
    ${activityTabBarHtml(false)}`;
}

/**
 * A run's ratings, as a list: of the six competencies, or for a run saved before them, of the
 * scenario's intended outcomes.
 */
function ratingsHtml(scenario, run) {
  const names =
    run.rated === RATED_ON.COMPETENCIES
      ? DEBRIEF_COMPETENCIES.map((competency) => competency.name)
      : scenario.outcomes || [];
  const items = names
    .map((outcome, index) => {
      const rating = DEBRIEF_RATINGS.find((each) => each.value === run.ratings[index]);
      return `<li>${escapeHtml(outcome)}: <b>${rating ? escapeHtml(rating.name) : 'not rated'}</b></li>`;
    })
    .join('');
  return items ? `<ul class="scenario-fact">${items}</ul>` : '';
}

/** The debriefs, folded: the scores of the runs kept, then the latest run in full. */
function debriefsHtml(scenario) {
  const { count, runs } = getScenarioRuns(scenario.id);
  const [last] = runs;
  if (!last) return '';
  const scores = runs
    .map((run) => `${scoreText(run.score)} (${escapeHtml(formatUpdatedDate(run.at))})`)
    .join(' · ');
  const struggled = last.struggled
    .map(guidelineById)
    .filter(Boolean)
    .map((guideline) => `<li>${escapeHtml(guideline.n)} ${escapeHtml(guideline.t)}</li>`)
    .join('');
  const texts = DEBRIEF_TEXTS.concat([['note', 'Debrief note']])
    .filter(([key]) => last[key])
    .map(
      ([key, label]) => `<p class="scenario-label">${label}</p>
      <p class="scenario-fact">${escapeHtml(last[key])}</p>`,
    )
    .join('');
  const runsText = count === 1 ? 'Run once' : `Run ${count} times`;
  const body = `<p class="scenario-label">${runsText}</p>
    <p class="scenario-fact scenario-scores">${runs.length === 1 ? 'Score' : 'Scores, newest first'}: ${scores}</p>
    ${last.level ? `<p class="scenario-label">Learner’s level</p><p class="scenario-fact">${escapeHtml(levelName(last.level))}</p>` : ''}
    ${last.ratings.length ? `<p class="scenario-label">${last.rated === RATED_ON.COMPETENCIES ? 'Latest competencies' : 'Latest outcomes'}</p>${ratingsHtml(scenario, last)}` : ''}
    <p class="scenario-label">Struggled with</p>
    ${struggled ? `<ul class="scenario-fact">${struggled}</ul>` : '<p class="scenario-fact">Nothing ticked</p>'}
    ${texts}`;
  return foldHtml('Debriefs', body, false);
}

/** The PEARLS guide for the mentor (Eppich and Cheng 2015), in four steps. */
const DEBRIEF_GUIDE = [
  ['Reactions', 'Start with how it felt. Let them let off steam before anything else.'],
  [
    'Description',
    'Ask them to sum up the case and the main problem in a sentence or two, so you agree on what happened.',
  ],
  [
    'Analysis',
    'Go through the competencies below, starting with what this scenario emphasises. Ask what went well and what they would change. Where there was a gap, say what you saw and ask what they were thinking at the time. Teach directly when the gap is knowledge.',
  ],
  ['Summary', 'Ask for one or two things they will do next time, in their own words.'],
];

/** The PEARLS debrief guide, as a numbered list. */
function guideHtml() {
  const steps = DEBRIEF_GUIDE.map(
    ([name, text]) => `<li><b>${name}.</b> ${escapeHtml(text)}</li>`,
  ).join('');
  return foldHtml('Debrief guide', `<ol class="scenario-guide">${steps}</ol>`, true);
}

/** One competency with what to look for and its four ratings, as radio buttons drawn as pills. */
function competencyRatingHtml(competency, index) {
  const pills = DEBRIEF_RATINGS.map(
    (rating) => `<label class="rating-pill" title="${escapeHtml(rating.help)}">
      <input type="radio" name="rating-${index}" value="${rating.value}">
      <span>${escapeHtml(rating.name)}</span></label>`,
  ).join('');
  return `<fieldset class="scenario-outcome"><legend>${escapeHtml(competency.name)}</legend>
    <p class="scenario-intro scenario-competency-help">${escapeHtml(competency.help)}</p>
    <div class="rating-pills">${pills}</div></fieldset>`;
}

/** The learner's level dropdown, starting on the level of this tracker's last run. */
function learnerLevelHtml() {
  const chosen = lastLearnerLevel();
  const options = ['<option value="">Not said</option>']
    .concat(
      Object.keys(SCENARIO_LEVELS).map(
        (key) =>
          `<option value="${key}"${chosen === key ? ' selected' : ''}>${escapeHtml(levelName(key))}</option>`,
      ),
    )
    .join('');
  return `<label class="quiz-setting scenario-theme-setting">Learner’s level
    <select id="scenario-debrief-level">${options}</select></label>`;
}

/**
 * The choice "Save this run to" starts on: someone's code, a mentee, or '' (Me). One made on the
 * Scenarios screen (`scenario` null) holds for whichever scenario is run next (CS-H).
 */
function runForPicked(scenario) {
  if (state.runForCode) return RUN_FOR_CODE;
  const hashes = [SCENARIOS_HASH, scenario && `${SCENARIO_HASH_PREFIX}${scenario.id}`];
  return hashes.includes(state.runFor?.scenarioHash) ? state.runFor.mentee : '';
}

/** The box for someone else's run code, with whose it is once a whole code is typed (CS-B). */
const runCodeBoxHtml =
  () => `<label class="scenario-label" for="scenario-run-code">Their code</label>
  <input class="text-input scenario-run-code" id="scenario-run-code" type="text"
    autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="8"
    value="${escapeHtml(state.runCodeTyped)}">
  <p class="scenario-intro" id="scenario-run-code-name" role="status">${escapeHtml(state.runCodeName)}</p>
  <p class="scenario-intro">They get it on their phone: Verbal scenarios › Show my code. It lasts
  ${RUN_CODE_MINUTES} minutes.</p>`;

/**
 * "Save this run to": Me, one of the account's mentees (MV-M) or someone else by their run code
 * (CS-B); '' for a phone with no account. Starts on the mentee whose page in the manager view
 * opened this scenario, or on the choice made on the Scenarios screen, where `scenario` is null.
 */
export function runForHtml(scenario) {
  if (!state.isAccount) return '<span id="scenario-run-for-field"></span>';
  const picked = runForPicked(scenario);
  const choices = [
    { person: '', name: 'Me' },
    ...(menteeLinks() || []), // redrawn once the mentees are read
    { person: RUN_FOR_CODE, name: 'Someone else' },
  ];
  const options = choices
    .map(
      ({ person, name }) =>
        `<option value="${escapeHtml(person)}"${person === picked ? ' selected' : ''}>${escapeHtml(name)}</option>`,
    )
    .join('');
  const label = scenario ? 'Save this run to' : 'Save runs to';
  return `<div id="scenario-run-for-field"><label class="quiz-setting scenario-theme-setting">${label}
    <select id="scenario-run-for">${options}</select></label>
    ${picked === RUN_FOR_CODE ? runCodeBoxHtml() : ''}</div>`;
}

/** At the top of the Scenarios screen, for an account: who the next runs are for (CS-H). */
const runForCardHtml = () =>
  state.isAccount
    ? `<section class="scenario-card scenario-run-for-card">
      <h2 class="scenario-group-title">Running one for someone else?</h2>
      <p class="scenario-intro">Choose who here first, then pick a scenario. It stays chosen while
        you are in Verbal scenarios.</p>${runForHtml(null)}</section>`
    : '';

/**
 * Custom scenarios (CS-A), for an account: Write your own, then "Your own (n)", folded, with
 * those written here and those someone wrote and ran with this person.
 */
function yourOwnHtml() {
  if (!state.isAccount) return '';
  const { mine, shared } = customScenarios();
  const rows = [...mine.map((each) => each.scenario), ...shared].map(rowHtml).join('');
  return `<a class="scenario-queue-button scenario-next-link" href="#${WRITE_SCENARIO_HASH}">+ Write your own</a>
    ${rows ? foldHtml(`Your own (${mine.length + shared.length})`, rows, false) : ''}`;
}

/** The time a run code lasts until, such as "10:45 pm". */
const untilText = (until) =>
  new Date(until).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/**
 * The learner's side of a run code (CS-B), for an account: Show my code, then the code in large
 * letters until it runs out, so anyone running a scenario with them can save it to them.
 */
function runCodeCardHtml() {
  if (!state.isAccount) return '';
  const mine = state.myRunCode && state.myRunCode.until > Date.now() ? state.myRunCode : null;
  const body = mine
    ? `<p class="scenario-run-code-shown" aria-label="Your code: ${escapeHtml(mine.code.split('').join(' '))}">${escapeHtml(mine.code)}</p>
      <p class="scenario-intro">Lasts until ${escapeHtml(untilText(mine.until))}. Whoever runs it picks
      Someone else at the top of Verbal scenarios and types it. The run comes to this phone at its next sync.</p>`
    : `<p class="scenario-intro">Anyone can run a verbal scenario with you, not just a mentor. Show
      them your code so they can save the run to you.</p>`;
  return `<section class="scenario-card scenario-run-code-card">
    <h2 class="scenario-group-title">Someone running one with you?</h2>${body}
    <button class="scenario-queue-button" type="button" data-action="run-code-show">${mine ? 'New code' : 'Show my code'}</button>
    <p class="scenario-queue-message" id="run-code-message" role="status"></p></section>`;
}

/** What the scenario emphasises (its intended outcomes), as a list; '' when it has none. */
function emphasisHtml(scenario) {
  const items = (scenario.outcomes || [])
    .map((outcome) => `<li>${escapeHtml(outcome)}</li>`)
    .join('');
  return items
    ? `<h3 class="scenario-label">What this scenario emphasises</h3>
    <ul class="scenario-fact">${items}</ul>`
    : '';
}

/** The Finish form: the guide, level, emphasis, competency ratings, hard guidelines and notes. */
function debriefFormHtml(scenario) {
  const competencies = DEBRIEF_COMPETENCIES.map(competencyRatingHtml).join('');
  const scale = DEBRIEF_RATINGS.map(
    (rating) => `<b>${escapeHtml(rating.name)}</b>: ${escapeHtml(rating.help)}`,
  ).join('; ');
  const boxes = scenario.guidelines
    .map(guidelineById)
    .filter(Boolean)
    .map(
      (guideline) => `<label class="scenario-check"><input type="checkbox" name="struggled"
        value="${escapeHtml(guideline.id)}"><span><b>${escapeHtml(guideline.n)}</b>
        ${escapeHtml(guideline.t)}</span></label>`,
    )
    .join('');
  const texts = DEBRIEF_TEXTS.map(
    ([
      key,
      label,
      placeholder,
    ]) => `<label class="scenario-label" for="scenario-debrief-${key}">${label}</label>
    <textarea class="text-input scenario-note" id="scenario-debrief-${key}" rows="2"
      maxlength="${MAX_DEBRIEF_NOTE}" placeholder="${escapeHtml(placeholder)}"></textarea>`,
  ).join('');
  return `<section class="scenario-card scenario-debrief">
    <h2 class="scenario-group-title">Finish scenario</h2>${guideHtml()}
    ${runForHtml(scenario)}${learnerLevelHtml()}${emphasisHtml(scenario)}
    <h3 class="scenario-label">Competencies</h3>
    <p class="scenario-intro">Rate how much help the learner needed. ${scale}. Leave one blank if
    it didn't come up.</p>${competencies}
    <h3 class="scenario-label">Add to Learn next</h3>
    <p class="scenario-intro">Tick the guidelines the learner struggled with. They go to
    Learn next.</p>${boxes}${texts}
    <button class="scenario-queue-button scenario-queue-button--main" type="button"
      data-action="scenario-finish-save" data-id="${escapeHtml(scenario.id)}">Save the run</button>
    <button class="scenario-queue-button" type="button" data-action="scenario-finish-cancel">Cancel</button>
    </section>`;
}

/** The next scenario not yet run at the level shown on the Scenarios screen, or undefined. */
function nextScenario() {
  const level = chosenLevel();
  return level
    ? nextScenarios(levelOrder(shownScenarios, level, shownSets[level]), isDone, 1)[0]
    : undefined;
}

/**
 * "Log it in Skills" after the learner's own run: a prefilled Scenario entry (SK-B); once saved,
 * the learner is back here and it says so (SK-AF).
 */
const logInSkillsHtml = (scenario, logged) =>
  state.scenarioSavedForSelf
    ? `${
        logged
          ? '<p class="scenario-logged">✓ Logged in Skills</p>'
          : `<button class="scenario-queue-button" type="button" data-action="skills-from-scenario"
        data-id="${escapeHtml(scenario.id)}">Log it in Skills</button>`
      }`
    : '';

/**
 * Shown in place of Finish once a run is saved: where to go next. Back to Mentoring (when the run
 * was opened from there), the next scenario up at the
 * learner's level (or a note that the level is done), this one again, the Scenarios list, or
 * the Activities home; after the learner's own run, a Skills entry (SK-B).
 */
function whatNextHtml(scenario, logged) {
  const next = nextScenario();
  // A run started from the mentoring space leads back to its Scenarios section (MS-AD).
  const backToMentoring =
    state.homeTab === TAB.MENTORING
      ? `<a class="scenario-queue-button scenario-queue-button--main scenario-next-link"
          href="#mentoring/scenarios">‹ Back to Mentoring</a>`
      : '';
  const nextLink = next
    ? `<a class="scenario-queue-button scenario-queue-button--main scenario-next-link"
        href="${scenarioHref(next)}">Next scenario: ${escapeHtml(next.title)}</a>`
    : `<p class="scenario-intro">Every ${escapeHtml(levelName(chosenLevel()))} scenario is done.
        The Verbal scenarios list suggests the next level.</p>`;
  return `<section class="scenario-card scenario-what-next" id="scenario-what-next" tabindex="-1"
    aria-labelledby="scenario-what-next-title">
    <h2 class="scenario-group-title" id="scenario-what-next-title">What next?</h2>
    ${backToMentoring}${nextLink}${logInSkillsHtml(scenario, logged)}
    <button class="scenario-queue-button" type="button" data-action="scenario-run-again">
      Run it again</button>
    <a class="scenario-queue-button scenario-next-link" href="#${SCENARIOS_HASH}">All verbal scenarios</a>
    <a class="scenario-queue-button scenario-next-link" href="#${ACTIVITIES_HASH}">Activities home</a>
    </section>`;
}

/** "Save this run to" again as it was chosen in a half-written Finish form. */
function keepRunFor({ scenarioId, mentee }) {
  state.runForCode = mentee === RUN_FOR_CODE;
  const scenarioHash = `${SCENARIO_HASH_PREFIX}${scenarioId}`;
  state.runFor = mentee && !state.runForCode ? { scenarioHash, mentee } : null;
}

/** Puts back what was typed in this scenario's Finish form, when it is open (state.scenarioDraft). */
function fillFinishForm(draft) {
  const byId = (id) => document.getElementById(id);
  byId('scenario-debrief-level').value = draft.level;
  DEBRIEF_TEXTS.forEach(([key]) => {
    byId(`scenario-debrief-${key}`).value = draft[key] || '';
  });
  app.querySelectorAll('input[name="struggled"]').forEach((box) => {
    box.checked = draft.struggled.includes(box.value);
  });
  draft.ratings.forEach((rating, index) => {
    const pill = app.querySelector(`input[name="rating-${index}"][value="${rating}"]`);
    if (pill) pill.checked = true;
  });
}

/** Reads the account's mentees for "Save this run to"; puts the choice in once they arrive. */
function addMenteesOnceRead(scenario) {
  loadMentorsOnce(() => {
    const field = document.getElementById('scenario-run-for-field');
    if (field) field.outerHTML = runForHtml(scenario);
  });
}

/** Draws one scenario. Guidelines opened from it link back here. */
export function renderScenario(scenario) {
  state.scenarioReturn = scenario.id;
  const draft =
    state.scenarioDraft?.scenarioId === scenario.id && state.scenarioDebriefId === scenario.id
      ? state.scenarioDraft
      : null;
  if (draft) keepRunFor(draft); // who the half-written run was to be saved to
  const logged = state.scenarioLoggedId === scenario.id;
  const justSaved = state.scenarioSavedId === scenario.id || logged;
  state.scenarioSavedId = null; // shown once, straight after the save
  state.scenarioLoggedId = null;
  let finish = `<button class="scenario-queue-button" type="button" data-action="scenario-finish">
          Finish scenario</button>`;
  if (state.scenarioDebriefId === scenario.id) finish = debriefFormHtml(scenario);
  else if (justSaved) finish = whatNextHtml(scenario, logged);
  addMenteesOnceRead(scenario);
  app.innerHTML = `<a class="back-link family--${ACTIVITY_FAMILY.SCENARIOS}" href="#${SCENARIOS_HASH}">‹ Verbal scenarios</a>
    <div class="page-padding scenario-screen family--${ACTIVITY_FAMILY.SCENARIOS}">${customScenarioCardHtml(scenario)}${scenarioBodyHtml(scenario)}
    ${debriefsHtml(scenario)}${finish}
    <p class="scenario-queue-message" id="scenario-queue-message" role="status">${
      logged ? 'Saved to your skills log.' : ''
    }</p>${studyOnlyHtml()}</div>`;
  if (draft) fillFinishForm(draft);
  if (logged) document.getElementById('scenario-what-next').scrollIntoView?.({ block: 'center' });
}
