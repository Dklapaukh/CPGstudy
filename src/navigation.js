/*
 * Moves between screens: sign in, sign out, the tab homes (Guidelines, Activities, Skills and
 * Mentoring), the guideline pages and the activities.
 * Depends on state.js, sync.js, guidelines.js and the screen files in views/.
 */
import {
  state,
  resetState,
  saveSession,
  clearSavedSession,
  savedSessionData,
  markSignedInBefore,
  keepUnsentChanges,
  takeUnsentChanges,
} from './state.js';
import { guidelines } from './guidelines.js';
import { mergeRemote } from './entryMerge.js';
import { serverNow } from './clock.js';
import { pendingCount, syncNow } from './sync.js';
import { signOutOfSupabase, savedAuthSession, forgetAuthSession } from './supabaseAuth.js';
import { renderSignIn } from './views/loginView.js';
import { renderSignup } from './views/signupView.js';
import { isDemoTracker, isDemoLabel } from './streakState.js';
import { renderList } from './views/listView.js';
import {
  renderGuidelineDetail,
  showSearchMatch,
  refreshDetailFromState,
  restoreGuidelinePlace,
} from './views/detailView.js';
import { renderQueueScreen, refreshQueueViews } from './views/queueView.js';
import { renderActivities } from './views/activitiesView.js';
import { renderSkills, dropShownMessage } from './views/skillsView.js';
import { skillsPageOf, isSkillsShowing } from './views/skillsHomeView.js';
import { startDraft, forgetEmptiedPatients } from './skillsLogState.js';
import { keepDrafts, restoreDrafts } from './keptDrafts.js';
import { keepRounds, restoreRounds } from './keptRounds.js';
import { askToKeepStorage, keepOnPhone, keptObject } from './phoneStorage.js';
import {
  syncSkillChecks,
  openDebriefScreen,
  openEntrySaved,
  openEntryScreen,
  openSkillForm,
} from './skillsEvents.js';
import { syncDebriefs } from './debriefState.js';
import { syncSharedJobs } from './sharedJobsState.js';
import { syncRunOffers } from './runOffers.js';
import { redrawRunOffers } from './runOfferEvents.js';
import { checkNoticePhone, leaveNoticePhone } from './noticeState.js';
import { checkThisPhone } from './reminderState.js';
import { endPushAtSignOut } from './pushSetup.js';
import { renderQuizScreen } from './views/quizView.js';
import { renderGuidelineQuizScreen } from './views/guidelineQuizView.js';
import { renderSortQuizScreen } from './views/sortQuizView.js';
import { renderMedicineTestScreen } from './views/medicineTestView.js';
import { renderDrawUpScreen } from './views/drawUpView.js';
import { renderSettingsScreen } from './views/settingsView.js';
import { sheetMove, drawWithSlide } from './views/sheetSlide.js';
import { keepScreenUnder, takeSlidAway, tidyAfterDrag } from './views/sheetDrag.js';
import { isShortcut, openShortcut } from './appShortcuts.js';
import { holdsForm, isBackOnForm, noteFormPlace } from './leaveForm.js';
import { refreshTabBar } from './views/tabBar.js';
import { loadMentorsOnce } from './mentorEvents.js';
import {
  openMentoring,
  forgetMentoring,
  readMentoringAhead,
  isMentoringShowing,
  refreshMentoring,
} from './mentoring/screen.js';
import { isMentoringAddress } from './mentoring/address.js';
import { renderMentoringDemo } from './views/mentoringDemoView.js';
import { renderScenarioList, renderScenario, scenarioFromHash } from './views/scenarioView.js';
import { openWriteScenario, refreshCustomScenariosOnList } from './customScenarioEvents.js';
import { applyAutoReview } from './settingsState.js';
import { markGuidelineSeen } from './updateState.js';
import {
  SCREEN,
  MESSAGES,
  QUEUE_HASH,
  QUIZ_HASH,
  GUIDELINE_QUIZ_HASH,
  SORT_QUIZ_HASH,
  MEDICINE_TEST_HASH,
  DRAW_UP_HASH,
  SETTINGS_HASH,
  STATS_HASH,
  SCENARIOS_HASH,
  WRITE_SCENARIO_HASH,
  ACTIVITIES_HASH,
  SKILLS_HASH,
  SKILL_LOG_HASH,
  SKILL_SAVED_HASH,
  SKILL_ENTRY_HASH,
  SKILLS_DEBRIEF_HASH,
  TAB,
  DEMO_TRACKER_LABEL,
  RUN_FOR_MARKER,
  SIGN_IN_MESSAGE_KEY,
  SIGNUP_QUERY,
  SKILL_PATIENTS_KEY,
  DRAFTS_KEY,
  ROUNDS_KEY,
  SHARED_OUTBOX_KEY,
  DECLINED_KEPT_KEY,
  LATE_DEBRIEFS_KEY,
  CREW_TODAY_KEY,
  NAME_ASK_KEY,
  PUSH_USES_KEY,
  UNSENT_BY_ACCOUNT_KEY,
  CUSTOM_SCENARIOS_KEY,
  MENTORING_SEEN_KEY_PREFIX,
} from './constants.js';
import { askFirst } from './askFirst.js';
import { noteScreen, openLayer, forgetLayers } from './screenTrail.js';

const app = document.getElementById('app');

/**
 * Removes the # part of the address, and a sign-up link's ?signup now it has been followed, without
 * adding a history step.
 */
function clearHash() {
  const isLink = new URLSearchParams(location.search).has(SIGNUP_QUERY);
  try {
    history.replaceState(history.state, '', location.pathname + (isLink ? '' : location.search));
  } catch {
    // Some browsers refuse this (for example a sandboxed page). The address just keeps its #.
  }
}

/**
 * Shows the sign-in screen (`typedValue` is the email typed so far). When a tracker is still
 * open (the demo), it stays loaded and the screen has a back link to it; the tracker is only
 * left once an account opens.
 */
export function showLogin(message, typedValue) {
  state.screen = SCREEN.LOGIN;
  state.accountSetup = null;
  const backLabel = state.trackerKey ? state.label : null;
  renderSignIn(message, typedValue, backLabel);
  if (message) window.scrollTo(0, 0); // the message is at the top; on a phone it can be off screen
}

// The sign-in and Make an account screens have no address: a layer over the open tracker (the demo).
export const SIGN_IN_LAYER = 'sign-in';

/** Shows sign-in, Make an account or Get the app over the open tracker; Back calls `goBack`. */
export function showOverTracker(show, goBack = returnToTracker) {
  if (state.trackerKey) openLayer(SIGN_IN_LAYER, goBack);
  show();
}

/** Goes back from the sign-in screen to the tracker (the demo) that is still open. */
export function returnToTracker() {
  if (!state.trackerKey) return;
  state.screen = SCREEN.TRACKER;
  clearHash();
  route();
  syncNow(); // edits made before switching were paused while the sign-in screen showed
}

/** Goes back from the Get the app screen to the screen it was opened from (Settings). */
export function returnToScreen() {
  state.screen = SCREEN.TRACKER;
  route();
  syncNow();
}

/**
 * Leaves the open tracker before an account is opened from the sign-in screen. Asks first
 * (UR-M) when edits are still waiting to upload. Resolves false when the person chose to stay.
 */
export async function leaveOpenTracker() {
  if (!state.trackerKey) return true;
  // Unsent demo edits are not worth a question: the demo is shared and not anyone's progress.
  if (pendingCount() && !isDemoTracker() && !(await askFirst(MESSAGES.UNSENT_CHANGES))) {
    return false;
  }
  clearOpenTracker();
  return true;
}

// The entry half written on the demo when it was left, for the account opened next (GA-L).
let typedOnDemo = null;

/** Forgets the open tracker and everything loaded for it. */
function clearOpenTracker() {
  typedOnDemo = isDemoTracker() ? state.skillDraft : null;
  // Another window may have signed in to an account since: its unsent work is set aside (T11).
  const saved = savedSessionData();
  if (saved && saved.a && saved.c !== state.trackerKey) keepUnsentChanges(saved.c, saved.p);
  resetState();
  forgetMentoring();
  clearSavedSession();
}

/**
 * Shows the Make an account screen. `details` is { message, nameValue, shiftValue, emailValue }.
 * The tracker behind it (the demo) stays loaded, as for the sign-in screen, until the new one
 * opens.
 */
export function showSignup(details = {}) {
  state.screen = SCREEN.LOGIN; // background syncing pauses, as on the sign-in screen
  renderSignup(details);
  if (details.message) window.scrollTo(0, 0); // as showLogin: bring the message into view
}

// The quizzes a guideline can open, each with its saved place, its round and its own address:
// "Quiz this guideline" and a medicine's "Test this medicine" (MT-H).
const GUIDELINE_RETURNS = [
  { returnKey: 'guidelineQuizReturn', roundKey: 'guidelineQuiz', hash: GUIDELINE_QUIZ_HASH },
  { returnKey: 'medicineTestReturn', roundKey: 'medicineTest', hash: MEDICINE_TEST_HASH },
];

/**
 * Coming back to the guideline whose quiz or test button opened it: ends the play (a finished
 * one is already saved) and puts the guideline back where the student was. Going anywhere else
 * drops the saved place, so it is never restored later by surprise.
 */
function handleQuizReturn(id) {
  GUIDELINE_RETURNS.forEach(({ returnKey, roundKey, hash }) => {
    const place = state[returnKey];
    if (!place || id === hash) return;
    state[returnKey] = null;
    if (id !== place.guidelineId) return;
    state[roundKey] = null;
    restoreGuidelinePlace(place);
  });
}

/**
 * Forgets the scenario a guideline was opened from once the student goes anywhere other than
 * one of its guidelines or the scenario itself.
 */
function keepScenarioReturn(id, scenario) {
  const from = state.scenarioReturn && scenarioFromHash(`scenario-${state.scenarioReturn}`);
  if (scenario || (from && from.guidelines.includes(id))) return;
  state.scenarioReturn = null;
}

/**
 * Reads a scenario address opened for a mentee (#scenario-<id>/for/<their id>, MV-M): keeps who
 * it is for in the state, for Finish, and returns the address without it.
 */
function takeRunFor(address) {
  const [id, mentee] = address.split(RUN_FOR_MARKER);
  if (mentee === undefined) return id;
  Object.assign(state, {
    runFor: { scenarioHash: id, mentee },
    runForOther: false,
    runPerson: null,
  });
  history.replaceState(history.state, '', `${location.pathname}${location.search}#${id}`);
  return id;
}

// The tab homes: opening one ends a run meant for someone else, so the same scenario opened later from
// Activities is not saved to them by surprise.
const isTabHome = (id) =>
  !id || id === ACTIVITIES_HASH || id === SKILLS_HASH || isMentoringAddress(id);

let shownAddress = null; // the address last drawn, to tell when the log form opens or closes

/** Shows the screen named in the web address; the log form slides up over it, and down (SK-CB). */
export function route() {
  if (state.screen !== SCREEN.TRACKER) return;
  const address = location.hash.slice(1);
  if (isBackOnForm()) return;
  if (isShortcut(address)) {
    openShortcut(address); // from the app's icon (feature 54)
    return;
  }
  const move = sheetMove(shownAddress, address);
  if (move === 'down' && holdsForm()) return; // Back on an entry with something in it asks (SK-CJ)
  shownAddress = address;
  if (move === 'up') keepScreenUnder();
  drawWithSlide(takeSlidAway() ? '' : move, () => {
    drawScreen();
    noteFormPlace();
    tidyAfterDrag();
    if (move === 'up') window.scrollTo(0, 0); // it opens at its top, however far down + Log was
  });
}

/** Draws the list, or the guideline or screen named in the web address. */
function drawScreen() {
  keepDrafts(); // a form just saved or cancelled is forgotten
  dropShownMessage();
  applyAutoReview(); // Complete guidelines past the "mark for review after" days
  const id = takeRunFor(location.hash.slice(1));
  noteScreen();
  const index = guidelines.findIndex((guideline) => guideline.id === id);
  const scenario = scenarioFromHash(id);
  keepScenarioReturn(id, scenario);
  if (isTabHome(id)) Object.assign(state, { runFor: null, runForOther: false, runPerson: null });
  if (index < 0 && id && app.querySelector('.guideline-row')) state.listScrollY = window.scrollY;
  if (index >= 0) {
    // Remember where the list was scrolled to, so Back returns to the same place.
    if (!app.querySelector('.guideline-body')) state.listScrollY = window.scrollY;
    markGuidelineSeen(id); // the "Updated" tag lasts until the guideline is opened (feature 7)
    renderGuidelineDetail(index);
    handleQuizReturn(id);
    if (state.searchJump && state.searchJump.id === id) showSearchMatch(state.searchJump.text);
  } else if (id === ACTIVITIES_HASH) {
    state.homeTab = TAB.ACTIVITIES;
    renderActivities();
    window.scrollTo(0, 0);
  } else if (id === SKILLS_HASH || id.startsWith(`${SKILLS_HASH}/`)) {
    state.homeTab = TAB.SKILLS;
    if (app.querySelector('.skills-home')) state.skillsHomeScroll = window.scrollY;
    state.skillsPage = skillsPageOf(id);
    state.skillsShowAll = false;
    renderSkills();
    syncSkillChecks(); // which entries a mentor confirmed (SK-AE)
    syncDebriefs(redrawAfterDebriefs); // debriefs written by the other person (SK-AK)
    syncSharedJobs(redrawAfterDebriefs); // jobs others logged with this person
    // Back from an item or a page returns to the same place on the home.
    window.scrollTo(0, state.skillsPage ? 0 : state.skillsHomeScroll);
    if (!state.skillsPage) state.skillsHomeScroll = 0;
  } else if (id.startsWith(`${SKILLS_DEBRIEF_HASH}/`)) {
    openDebriefScreen(id); // a debrief opened from Mentoring (SK-AK)
    window.scrollTo(0, 0);
  } else if (id === SKILL_LOG_HASH) {
    // A form opened by its address alone (a reload, a shared link) starts a new entry.
    if (!state.skillDraft) startDraft();
    openSkillForm();
  } else if (id === SKILL_SAVED_HASH) {
    openEntrySaved(); // "Entry saved", in the form's place (SK-BV)
  } else if (id.startsWith(`${SKILL_ENTRY_HASH}/`)) {
    openEntryScreen(id); // a saved entry to read, once it is locked (feature 51)
    window.scrollTo(0, 0);
  } else if (id === QUEUE_HASH) {
    renderQueueScreen();
  } else if (id === QUIZ_HASH) {
    renderQuizScreen();
  } else if (id === SETTINGS_HASH || id === STATS_HASH || id.startsWith(`${SETTINGS_HASH}/`)) {
    renderSettingsScreen(id === STATS_HASH ? STATS_HASH : id.slice(SETTINGS_HASH.length + 1));
  } else if (id === GUIDELINE_QUIZ_HASH) {
    renderGuidelineQuizScreen();
    window.scrollTo(0, 0);
  } else if (id === MEDICINE_TEST_HASH) {
    renderMedicineTestScreen();
    window.scrollTo(0, 0);
  } else if (id === DRAW_UP_HASH) {
    renderDrawUpScreen();
    window.scrollTo(0, 0);
  } else if (id === WRITE_SCENARIO_HASH) {
    openWriteScenario(); // Write your own (CS-A)
    window.scrollTo(0, 0);
  } else if (id === SCENARIOS_HASH || scenario) {
    if (scenario) renderScenario(scenario);
    else {
      Object.assign(state, { runOfferMessage: null, runSentMessage: '' }); // each said once
      renderScenarioList();
      refreshCustomScenariosOnList(); // custom scenarios written or run elsewhere (CS-A)
      syncRunOffers(redrawAfterRunOffers, { isNow: true }); // runs sent to this person, or by them (CS-I)
    }
    window.scrollTo(0, 0);
  } else if (isMentoringAddress(id)) {
    if (state.isAccount) {
      state.homeTab = TAB.MENTORING;
      openMentoring(id);
    } else renderMentoringDemo(); // mentoring needs an account (MS-AF)
    window.scrollTo(0, 0);
  } else if (id === SORT_QUIZ_HASH) {
    renderSortQuizScreen();
    window.scrollTo(0, 0);
  } else {
    state.homeTab = TAB.GUIDELINES;
    renderList();
    window.scrollTo(0, state.listScrollY);
  }
  if (index < 0) handleQuizReturn(id);
  keepRounds(); // after handleQuizReturn, which ends a round left for its guideline
  state.searchJump = null; // only the opening it was tapped for
}

/** Loads a tracker (or a Supabase account) into the state and saves it, without showing it. */
function loadTracker(key, label, remoteEntries, isAccount) {
  resetState();
  state.trackerKey = key;
  state.isAccount = isAccount;
  state.label = label || '';
  if (!isDemoLabel(state.label) || isAccount) markSignedInBefore();
  state.entries = mergeRemote({}, {}, remoteEntries || {}, 0).entries;
  saveSession();
}

/** Opens the demo tracker, which keeps nothing anywhere (feature 26). */
function beginDemoSession(keepAddress) {
  loadTracker(DEMO_TRACKER_LABEL, DEMO_TRACKER_LABEL, {}, false);
  enterTracker(keepAddress);
}

/**
 * Loads a signed-in Supabase account (its id, name and entries). It is shown by enterTracker,
 * after any first sign-in steps (accountEvents.js).
 */
export function loadAccount(userId, name, entries) {
  loadTracker(userId, name, entries, true);
  restoreUnsentChanges(userId);
  openPhoneData();
  // An entry typed on the demo waits on the Skills home to be finished and saved (GA-L).
  if (typedOnDemo && !state.skillDraft) state.skillDraft = typedOnDemo;
  typedOnDemo = null;
}

/**
 * What this phone keeps for the open account, looked at when its tracker opens: half-written forms
 * and unfinished rounds come back (F11, feature 42), patient details of deleted entries go (F10), and the phone is asked to
 * protect it all (F12).
 */
export function openPhoneData() {
  if (!state.isAccount) return;
  restoreDrafts();
  restoreRounds();
  forgetEmptiedPatients();
  askToKeepStorage();
}

/** Queues again what was set aside for this account, joined with what the database has now. */
function restoreUnsentChanges(userId) {
  const waiting = takeUnsentChanges(userId);
  const own = Object.fromEntries(
    Object.entries(waiting).map(([id, { s, n, t }]) => [id, { s, n, t }]),
  );
  const merged = mergeRemote(own, waiting, state.entries, serverNow());
  Object.assign(state, { entries: merged.entries, pendingChanges: merged.pending });
  saveSession();
}

/**
 * Shows the loaded tracker's list and starts syncing it. With `keepAddress`, the screen named in
 * the web address (a shared link) is shown instead of the list.
 */
export function enterTracker(keepAddress = false) {
  state.accountSetup = null;
  state.screen = SCREEN.TRACKER;
  forgetLayers(); // the sign-in screen's
  state.syncInProgress = false;
  state.lastSyncFailed = false;
  if (!keepAddress) clearHash();
  route();
  syncNow();
  loadMentorsOnce(redrawMentoringNews); // the Mentoring tab's dot, when the other person changed something
  syncDebriefs(redrawAfterDebriefs); // debriefs into the skills log, and the Skills tab's dot (SK-AK)
  syncSharedJobs(redrawAfterDebriefs); // jobs others logged with this person, and the dot
  syncRunOffers(redrawAfterRunOffers); // scenario runs to answer, and the Activities tab's dot (CS-I)
  checkThisPhone(() => {}); // the reminder, ended here by a sign-out (NT-E)
  checkNoticePhone(); // notifications about jobs and debriefs (feature 41)
  readMentoringAhead(); // so the Mentoring tab opens at once (MS-AH)
}

/** Once the mentor links and any farewell copies are read (F23): the tab's dot, and Mentoring if open. */
export function redrawMentoringNews() {
  if (state.screen !== SCREEN.TRACKER) return;
  if (isMentoringShowing()) refreshMentoring();
  refreshTabBar();
}

/** After the debriefs are read (SK-AK): the Skills home again if it shows, else the tab bar. */
export function redrawAfterDebriefs() {
  if (state.screen !== SCREEN.TRACKER) return;
  if (isSkillsShowing()) renderSkills();
  else refreshTabBar();
}

/** After the scenario runs sent to or by this person are read (CS-I): where they show, else the tab's dot. */
export function redrawAfterRunOffers() {
  if (state.screen !== SCREEN.TRACKER) return;
  redrawRunOffers();
  if (app.querySelector('.activities-screen')) renderActivities();
  else refreshTabBar();
}

/** Sets the open account's unsent edits aside; a full phone first drops the saved tracker they are in. */
function setUnsentAside() {
  const keep = () => keepUnsentChanges(state.trackerKey, state.pendingChanges);
  return keep() || (clearSavedSession() && keep());
}

/**
 * Leaves the tracker. A chosen sign-out asks first (UR-M) when edits are still waiting to upload.
 * A forced one (`message` says why) cannot ask, so an account's edits are set aside instead.
 */
export async function signOut(message) {
  const unsent = pendingCount() > 0 && !isDemoTracker();
  if (!message && unsent && !(await askFirst(MESSAGES.UNSENT_CHANGES))) return;
  let unsentText = '';
  if (message && unsent && state.isAccount) {
    unsentText = setUnsentAside() ? MESSAGES.UNSENT_KEPT : MESSAGES.UNSENT_LOST;
  }
  keepDrafts(); // half-written forms wait for the same account (F11)
  keepRounds(); // and unfinished rounds (feature 42)
  // Only this tracker's own sign-in is ended: another account's belongs to another page.
  const session = savedAuthSession();
  if (state.isAccount && session && session.userId === state.trackerKey) {
    await leaveNoticePhone(); // while still signed in (feature 41)
    signOutOfSupabase();
  }
  clearOpenTracker();
  clearHash();
  openAfresh(message ? `${message} ${unsentText}`.trim() : '');
}

// What this phone keeps by account, forgotten when the account is deleted (F23): patient details,
// half-written forms, unfinished rounds, unsent sharing, edits set aside and the scenarios they wrote or ran.
const KEPT_BY_ACCOUNT = [
  SKILL_PATIENTS_KEY,
  DRAFTS_KEY,
  ROUNDS_KEY,
  SHARED_OUTBOX_KEY,
  DECLINED_KEPT_KEY,
  LATE_DEBRIEFS_KEY,
  CREW_TODAY_KEY,
  NAME_ASK_KEY,
  PUSH_USES_KEY,
  UNSENT_BY_ACCOUNT_KEY,
  CUSTOM_SCENARIOS_KEY,
];

/** Forgets everything this phone keeps for `account`, leaving any other person's alone. */
function forgetAccountOnPhone(account) {
  KEPT_BY_ACCOUNT.forEach((name) => {
    const all = keptObject(name);
    delete all[account];
    keepOnPhone(name, Object.keys(all).length ? JSON.stringify(all) : null);
  });
  keepOnPhone(`${MENTORING_SEEN_KEY_PREFIX}${account}`, null);
}

/** Leaves an account that has just been deleted (F23): nothing of it stays on this phone. */
export function leaveDeletedAccount(message) {
  const account = state.trackerKey;
  clearOpenTracker(); // first, so nothing half-written is kept again
  forgetAuthSession();
  forgetAccountOnPhone(account);
  clearHash();
  openAfresh(message);
}

/**
 * Shows the sign-in screen on a page opened afresh, so nothing one person did is left in memory
 * for the next on the same phone (F29), once the phone's notifications have ended (NT-E). `message` is
 * kept for the new page to show.
 */
function openAfresh(message) {
  showLogin(message); // seen while the page opens, and enough by itself if it can't
  try {
    if (message) sessionStorage.setItem(SIGN_IN_MESSAGE_KEY, message);
  } catch {
    return; // storage blocked: the message would be lost, and the state is cleared already
  }
  endPushAtSignOut().then(() => location.reload());
}

/** The message kept for the sign-in screen by a sign-out, forgotten as it is read. */
export function takeSignInMessage() {
  try {
    const message = sessionStorage.getItem(SIGN_IN_MESSAGE_KEY) || '';
    sessionStorage.removeItem(SIGN_IN_MESSAGE_KEY);
    return message;
  } catch {
    return ''; // storage blocked: none was kept
  }
}

// Screens a background sync leaves alone (see refreshScreen).
const REDRAW_EXEMPT =
  '.settings-screen, .scenario-screen, .sort-quiz-screen, .skills-form, .skills-skill-page, .skills-targets';

/** Redraws after new data arrived, without losing typing, focus or scroll position. */
export function refreshScreen() {
  if (state.screen !== SCREEN.TRACKER) return;
  const scrollY = window.scrollY;
  forgetEmptiedPatients(); // an entry deleted on another phone (F10)
  applyAutoReview(); // new data may hold a newer setting or an older Complete
  if (app.querySelector(REDRAW_EXEMPT)) {
    // Nothing to redraw: it would move the wheel being turned, close a scenario's folds, change
    // a round under the learner or an entry being typed, and nothing saved changes them.
  } else if (isMentoringShowing()) {
    refreshMentoring();
  } else if (state.currentGuideline && app.querySelector('.guideline-body')) {
    refreshDetailFromState();
  } else if (app.querySelector('.activities-screen')) {
    renderActivities(); // the Medicines quiz's count may have changed
  } else if (isSkillsShowing()) {
    renderSkills(); // entries logged on another phone may have arrived
    window.scrollTo(0, scrollY);
  } else if (app.querySelector('.queue-screen')) {
    refreshQueueViews();
  } else if (app.querySelector('.medicine-test-screen')) {
    // Only the picker is redrawn (a new practice level may have arrived): a test is never
    // interrupted.
    if (!state.medicineTest) renderMedicineTestScreen();
  } else if (app.querySelector('.draw-up-screen')) {
    if (!state.drawUp) renderDrawUpScreen(); // only the start screen, as the Medicine test
  } else if (app.querySelector('.guideline-quiz-screen')) {
    // Only the picker is redrawn (best scores may have arrived): a play is never interrupted.
    if (!state.guidelineQuiz) renderGuidelineQuizScreen();
  } else if (app.querySelector('.quiz-screen')) {
    // Only the overview is redrawn: redrawing a card would hide an answer being read.
    if (!state.quiz || state.quiz.queue.length === 0) renderQuizScreen();
  } else if (!(document.activeElement && document.activeElement.id === 'search-input')) {
    renderList();
    window.scrollTo(0, scrollY);
  }
}

/**
 * Opens the demo tracker: the first visit on this phone, or "Try the demo" on the sign-in screen.
 * A first visit keeps a shared link (`keepAddress`), so it opens the screen it names.
 */
export function openDemo(keepAddress = false) {
  beginDemoSession(keepAddress);
}
