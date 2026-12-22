/*
 * Start-up: restores a saved tracker (or opens the demo on a first visit), connects the parts and
 * starts background syncing and the checks for new guidelines (feature 7). It first finishes a
 * Google sign-in (feature 25) that has just come back.
 * Depends on every other file in src/.
 */
import { state, restoreSession, hasSignedInBefore } from './state.js';
import { setSyncHandlers, syncNow, updateSyncStatus } from './sync.js';
import { attachEventListeners } from './events.js';
import {
  route,
  showLogin,
  showSignup,
  openDemo,
  signOut,
  refreshScreen,
  redrawAfterDebriefs,
} from './navigation.js';
import { recordLoadedContent, checkForUpdate } from './updateState.js';
import { applyTheme } from './theme.js';
import { listenForPasswordToggles } from './passwordField.js';
import { startWithSupabase } from './accountEvents.js';
import { loadMentorsOnce } from './mentorEvents.js';
import { rereadMentoring, readMentoringAhead } from './mentoring/screen.js';
import { syncDebriefs, debriefsNeedingPatient } from './debriefState.js';
import { syncSharedJobs, waitingJobs } from './sharedJobsState.js';
import { refreshTabBar, setSkillsNews } from './views/tabBar.js';
import {
  SCREEN,
  BACKGROUND_SYNC_INTERVAL_MS,
  IS_PREVIEW,
  SERVICE_WORKER_FILE,
  SIGNUP_QUERY,
} from './constants.js';

/** Starts the app: appearance, sync, listeners, then the first screen. */
function startApp() {
  // The preview copy says so in the tab title and a small label, so it is never taken for the live app.
  if (IS_PREVIEW) {
    document.title = `Preview · ${document.title}`;
    document.documentElement.classList.add('is-preview');
  }
  applyTheme();
  setSyncHandlers({ refreshScreen, signOut });
  // The Skills tab's dot: a debrief waiting for this person's patient details (SK-AK), or a job
  // someone logged with them waiting to be added (owner, 21 Dec 2026).
  setSkillsNews(() => debriefsNeedingPatient().length > 0 || waitingJobs().length > 0);
  attachEventListeners();
  listenForPasswordToggles();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    syncNow();
    checkForUpdate();
    if (state.screen === SCREEN.TRACKER) {
      syncDebriefs(redrawAfterDebriefs); // SK-AK
      syncSharedJobs(redrawAfterDebriefs); // jobs logged with this person
      rereadMentoring(); // the other person's changes, while the space is showing (MS-Z)
    }
  });
  window.addEventListener('pageshow', () => {
    syncNow();
    checkForUpdate();
  });
  window.addEventListener('online', () => {
    state.lastSyncFailed = false;
    syncNow();
  });
  window.addEventListener('offline', updateSyncStatus);
  setInterval(() => {
    if (!document.hidden) syncNow();
  }, BACKGROUND_SYNC_INTERVAL_MS);

  recordLoadedContent();
  openFirstScreen();
  checkForUpdate();
  registerServiceWorker();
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
  if (state.screen === SCREEN.TRACKER) {
    route();
    syncNow();
    // Read the mentor links on every opening, not only at sign-in, so the Mentoring tab's dot
    // shows after a reload (feature 31).
    loadMentorsOnce(refreshTabBar);
    syncDebriefs(redrawAfterDebriefs); // debriefs into the skills log (SK-AK)
    syncSharedJobs(redrawAfterDebriefs); // jobs others logged with this person
    readMentoringAhead(); // so the Mentoring tab opens at once (MS-AH)
  } else if (new URLSearchParams(location.search).has(SIGNUP_QUERY)) {
    showSignup(); // a crewmate's sign-up link (owner, 21 Dec 2026)
  } else if (hasSignedInBefore()) {
    showLogin();
  } else {
    openDemo(true); // first visit: the demo tracker, with its Make an account button, on any linked screen
  }
}

startApp();
