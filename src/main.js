/*
 * Start-up: restores a saved tracker (or opens the demo on a first visit), connects the parts and
 * starts background syncing and the checks for new guidelines (feature 7). It first finishes a
 * Google sign-in (feature 25) that has just come back.
 * Depends on every other file in src/.
 */
import {
  state,
  restoreSession,
  hasSignedInBefore,
  takeOtherWindowsWork,
  saveSession,
} from './state.js';
import { listenForFullPhone, isPhoneFull, tryKeepingAgain } from './phoneStorage.js';
import { ignoreSecondTaps } from './doubleTap.js';
import { drawSaveWarning } from './saveWarning.js';
import { keepDrafts } from './keptDrafts.js';
import { keepRounds } from './keptRounds.js';
import { setSyncHandlers, syncNow, updateSyncStatus } from './sync.js';
import { attachEventListeners, holdReopenedRound } from './events.js';
import {
  route,
  showLogin,
  openDemo,
  signOut,
  refreshScreen,
  redrawAfterDebriefs,
  redrawAfterRunOffers,
  redrawMentoringNews,
  openPhoneData,
  takeSignInMessage,
} from './navigation.js';
import { recordLoadedContent, checkForUpdate } from './updateState.js';
import { applyTheme } from './theme.js';
import { guidelineOfDayNumber } from './guidelineOfDay.js';
import { keepFocus } from './keepFocus.js';
import { warnWhenBoxFills } from './textLimit.js';
import { keepBoxesAboveKeyboard } from './aboveKeyboard.js';
import { keepScreenAwake } from './screenAwake.js';
import { listenForPasswordToggles } from './passwordField.js';
import { startWithSupabase } from './accountEvents.js';
import { endPushIfSignedOut } from './supabaseAuth.js';
import { loadMentorsOnce } from './mentorEvents.js';
import { startGetTheApp, openSignupLink } from './getTheApp.js';
import { openTourWhenDue } from './tour.js';
import { rereadMentoring, readMentoringAhead } from './mentoring/screen.js';
import { syncSkillChecks } from './skillsEvents.js';
import { checkThisPhone } from './reminderState.js';
import { checkNoticePhone } from './noticeState.js';
import { askNoticesWhenDue } from './noticeAsk.js';
import { syncDebriefs, debriefsNeedingPatient, lateDebriefs } from './debriefState.js';
import { syncSharedJobs, waitingJobs, linkedChanges, declinedJobs } from './sharedJobsState.js';
import { syncRunOffers, listenForRuns } from './runOffers.js';
import { hasRunNews } from './runOfferEvents.js';
import { listenForAccepted } from './acceptedJobs.js';
import { isSkillsShowing } from './views/skillsHomeView.js';
import { setSkillsNews, setActivitiesNews } from './views/tabBar.js';
import {
  SCREEN,
  BACKGROUND_SYNC_INTERVAL_MS,
  IS_PREVIEW,
  SERVICE_WORKER_FILE,
  SIGNUP_QUERY,
  STORAGE_KEY,
  MESSAGES,
} from './constants.js';

let shownDay = guidelineOfDayNumber(Date.now());

/** Draws the screen afresh when a new day has begun since it was drawn, as overnight (F39). */
function redrawOnNewDay() {
  const day = guidelineOfDayNumber(Date.now());
  if (day === shownDay) return;
  shownDay = day;
  refreshScreen();
}

/** Starts the app: appearance, sync, listeners, then the first screen. */
function startApp() {
  // The preview copy says so in the tab title and a small label, so it is never taken for the live app.
  if (IS_PREVIEW) {
    document.title = `Preview · ${document.title}`;
    document.documentElement.classList.add('is-preview');
  }
  applyTheme();
  setSyncHandlers({ refreshScreen, signOut, jobReplaced });
  listenForFullPhone(drawSaveWarning);
  // The Skills tab's dot: anything the Skills home asks or says at its top, such as a debrief waiting
  // for patient details (SK-AK) or a job to add (owner, 21 Dec 2026).
  setSkillsNews(() =>
    [debriefsNeedingPatient, waitingJobs, linkedChanges, declinedJobs, lateDebriefs].some(
      (asks) => asks().length > 0,
    ),
  );
  setActivitiesNews(hasRunNews); // a scenario run to answer (CS-I)
  ignoreSecondTaps(document); // first, so nothing else hears them
  attachEventListeners();
  startGetTheApp();
  listenForPasswordToggles();
  warnWhenBoxFills(document);
  keepBoxesAboveKeyboard();
  keepScreenAwake(document.getElementById('app'));
  keepFocus(document.getElementById('app'), document.getElementById('announcer'));

  document.addEventListener('visibilitychange', () => {
    keepDrafts(); // the phone may close a hidden app without warning
    keepRounds();
    if (document.hidden) return;
    redrawOnNewDay();
    syncNow();
    checkForUpdate();
    if (state.screen === SCREEN.TRACKER) {
      syncDebriefs(redrawAfterDebriefs); // SK-AK
      syncSharedJobs(redrawAfterDebriefs); // jobs logged with this person
      syncRunOffers(redrawAfterRunOffers); // scenario runs to answer (CS-I)
      if (isSkillsShowing()) syncSkillChecks(); // what a mentor confirmed meanwhile
      rereadMentoring(); // the other person's changes, while the space is showing (MS-Z)
    }
  });
  // A job accepted on its notification while the app is open (NT-G).
  listenForAccepted(() => {
    if (state.screen === SCREEN.TRACKER) syncSharedJobs(redrawAfterDebriefs, { isNow: true });
  });
  // A scenario run sent to this person while the app is open (CS-J).
  listenForRuns(() => {
    if (state.screen === SCREEN.TRACKER) syncRunOffers(redrawAfterRunOffers, { isNow: true });
  });
  window.addEventListener('pagehide', keepDrafts);
  window.addEventListener('pagehide', keepRounds);
  window.addEventListener('pageshow', () => {
    syncNow();
    checkForUpdate();
  });
  window.addEventListener('online', () => {
    state.lastSyncFailed = false;
    syncNow();
    if (state.screen !== SCREEN.TRACKER) return;
    syncSharedJobs(redrawAfterDebriefs); // offers that waited (F35)
    syncRunOffers(redrawAfterRunOffers, { isNow: true }); // and scenario runs (CS-I)
  });
  window.addEventListener('offline', updateSyncStatus);
  window.addEventListener('storage', followOtherWindow);
  setInterval(() => {
    if (document.hidden) return;
    if (isPhoneFull()) {
      saveSession();
      tryKeepingAgain();
    }
    redrawOnNewDay();
    syncNow();
  }, BACKGROUND_SYNC_INTERVAL_MS);

  recordLoadedContent();
  endPushIfSignedOut(); // any left by a sign-out that was cut off (NT-E)
  openFirstScreen();
  checkForUpdate();
  registerServiceWorker();
}

/**
 * Another window of the app saved the tracker (F13): its edits join this window's at once. When
 * it signed out instead, a sync finds that out and this window signs out too.
 */
function followOtherWindow(event) {
  if (event.key !== STORAGE_KEY || state.screen !== SCREEN.TRACKER || !state.isAccount) return;
  if (event.newValue === null) syncNow();
  else if (takeOtherWindowsWork()) refreshScreen();
}

/** A job changed on two phones cannot be joined: the Skills home says the newest was kept (F33). */
function jobReplaced() {
  state.skillsMessage = MESSAGES.JOB_REPLACED;
}

/**
 * Registers the service worker on every visit (UR-A), so the app can be installed and opens
 * offline. After the page has loaded, so keeping the files never slows the first screen.
 */
function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const register = () => navigator.serviceWorker.register(SERVICE_WORKER_FILE).catch(() => {});
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

/** The first screen: a Google sign-in coming back, the saved tracker, sign-in or the demo. */
function openFirstScreen() {
  if (startWithSupabase()) return;
  restoreSession();
  // A crewmate's sign-up link (owner, 21 Dec 2026), also on a phone that has only seen the demo.
  if (!state.isAccount && new URLSearchParams(location.search).has(SIGNUP_QUERY)) {
    if (state.screen === SCREEN.TRACKER) route();
    openSignupLink();
    return;
  }
  if (state.screen === SCREEN.TRACKER) {
    openPhoneData();
    route();
    holdReopenedRound(); // one the phone reloaded the app in the middle of (feature 42)
    syncNow();
    // Read the mentor links on every opening, not only at sign-in, so the Mentoring tab's dot
    // shows after a reload (feature 31).
    loadMentorsOnce(redrawMentoringNews);
    syncDebriefs(redrawAfterDebriefs); // debriefs into the skills log (SK-AK)
    syncSharedJobs(redrawAfterDebriefs); // jobs others logged with this person
    syncRunOffers(redrawAfterRunOffers); // scenario runs to answer (CS-I)
    checkThisPhone(() => {}); // the reminder still reaches this phone (GD-46)
    checkNoticePhone(); // and so do notifications about jobs and debriefs (feature 41)
    readMentoringAhead(); // so the Mentoring tab opens at once (MS-AH)
    askNoticesWhenDue(); // once, for someone who signed in before the app asked (NT-H)
    openTourWhenDue(); // the demo again, first opened by a link to one screen
  } else if (hasSignedInBefore()) {
    showLogin(takeSignInMessage());
  } else {
    openDemo(true); // first visit: the demo tracker, with its Get the app button, on any linked screen
    openTourWhenDue();
  }
}

startApp();
