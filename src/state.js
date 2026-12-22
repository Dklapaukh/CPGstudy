/*
 * The one state object and saving it on the phone.
 * Screens are drawn from this state. Depends on constants.js.
 * Saved format {c, l, s, p} is unchanged so people stay signed in after the refactor; a = 1 marks
 * a Supabase account (feature 25).
 * The demo tracker's marks are never saved on the phone (nor uploaded, see sync.js).
 */
import {
  STORAGE_KEY,
  SIGNED_IN_BEFORE_KEY,
  SCREEN,
  FILTER,
  TAB,
  DEMO_TRACKER_LABEL,
  UNSENT_BY_ACCOUNT_KEY,
} from './constants.js';

export const state = {
  screen: SCREEN.LOGIN,
  // The open tracker's key: the account's id (isAccount) or, for the demo, its label.
  trackerKey: '',
  label: '', // tracker label, or the account's name
  isAccount: false,
  // The sign-in steps shown after a first Supabase sign-in (see accountEvents.js). Memory only.
  accountSetup: null,
  entries: {}, // guideline id -> { s, n, t }, the merged view of this tracker
  pendingChanges: {}, // guideline id -> { s, n, t }, edits not yet uploaded
  syncInProgress: false,
  // True once a sync this visit fetched every entry; later syncs send `since`. Memory only.
  fullSyncDone: false,
  lastSyncFailed: false,
  storageBlocked: false,
  syncTimer: 0,
  searchTimer: 0,
  filter: FILTER.ALL,
  searchText: '',
  // A search result row just tapped: { id, text }, so the guideline opens at its line (UR-L).
  searchJump: null,
  // The guideline pickers' search texts, by picker name (guidelinePickerView.js).
  pickerSearch: {},
  openPickerGroups: {}, // guideline picker groups opened by hand, by 'picker:group' (SK-AH)
  // The point of the open guideline whose 💬 is shown (its index in page order), or -1.
  shownCommentPoint: -1,
  // True while Pick the guideline shows the picker for its first guideline.
  sortPicking: false,
  listScrollY: 0,
  homeTab: TAB.GUIDELINES, // the tab home last opened, which Settings leads back to
  openSections: {}, // section name -> true while open
  currentGuideline: null,
  // Medicines quiz session { queue: [card ids], revealed, answered }, or null. Memory only; the
  // card schedules themselves are entries (see quizState.js).
  quiz: null,
  practiceChoice: '', // the medicine chosen in the quiz's "Practise one medicine" list
  // Guideline quiz play { guidelineId, steps, index, score, placed, discarded, marked, picked },
  // or null. Memory only; the best scores are entries (see guidelineQuizState.js).
  guidelineQuiz: null,
  guidelineQuizChoice: '',
  // "Pick the guideline" round { ids, items, placed, checked, score }, or null, and how many
  // guidelines the last round compared. Memory only (see sortQuizState.js).
  sortQuiz: null,
  sortQuizCount: 2,
  // Medicine test { medicineId, name, questions, index, ticked, picked, checked, score,
  // finished }, or null. Memory only (see medicineTestState.js).
  medicineTest: null,
  medicineTestChoice: '', // the medicine chosen on the Medicine test screen
  // The "Draw up the dose" round, or null, and the medicine chosen on its start screen. Memory
  // only; the best scores are entries (see drawUpState.js).
  drawUp: null,
  drawUpChoice: '',
  // Where the student was on a guideline when they pressed its Quiz button, so the quiz can
  // return there: { guidelineId, scrollY, openHeadings (true or false per heading) }, or null.
  guidelineQuizReturn: null,
  // The same for a medicine guideline's "Test this medicine" (MT-H), or null.
  medicineTestReturn: null,
  // The scenario whose guideline link was followed, so that guideline shows "Back to scenario".
  scenarioReturn: null,
  // The level picked on the Scenarios screen (SC-X; '' = the last run's level) and the scenario
  // whose Finish form is open. Memory only.
  scenarioLevel: '',
  scenarioDebriefId: null,
  scenarioSavedId: null, // the scenario whose run was just saved: its screen offers what next
  scenarioSavedForSelf: false, // that run is this learner's own, so it can be logged in Skills
  scenarioLoggedId: null, // the scenario just logged in Skills: back on its What next (SK-AF)
  // A scenario opened from a mentee's page in the manager view: { scenarioHash, mentee } (their
  // account id), so its Finish starts on saving to them (MV-M). Memory only.
  runFor: null,
  // Run codes (CS-B): whether Finish saves to someone else by their code, the code typed and
  // whose it is (kept for the next run with the same person), and this account's own code
  // shown on the Scenarios screen ({ code, until }). Memory only.
  runForCode: false,
  runCodeTyped: '',
  runCodeName: '',
  myRunCode: null,
  // Write your own (CS-A): the form's box texts (scenarioEdits.js emptyScenarioDraft, made when
  // the form first opens), the box that couldn't be kept ({ path, error }, or { error }) and the
  // two ticks. Memory only, until saved.
  customDraft: null,
  customDraftError: null,
  customMadeUp: false,
  customSuggest: true,
  // The skills log (feature 30): the entry being written in the form (see skillsLogState.js),
  // the tracker's type filter ('' for all), whether every entry is listed, and the line shown
  // once after a save. Memory only: a saved entry is an entry like any other.
  skillDraft: null,
  skillsFilter: '',
  skillsShowAll: false,
  skillsPage: '', // the page of the Skills tab shown, from its address ('' the home)
  skillsMessage: '',
  statsRange: '12', // the stats' range (SK-AA)
  // The Skill tracker's table (SK-BF): its kind and sort, whether jobs of all time are counted and
  // every row shown, and where the home was scrolled to when an item was opened from it.
  practiceKind: 'medicine',
  practiceSort: 'most',
  practiceAllTime: false,
  practiceShowAll: false,
  skillsHomeScroll: 0,
  // The skills log's mentor checks (SK-AE): { entryId: done } read from the mentoring space,
  // null until read; and the line after asking.
  skillChecks: null,
  debriefNames: {}, // the other person's name by id, for debrief entries (SK-AK)
  debriefFrom: '', // 'skills' when a debrief's form is opened from the Skills tab (SK-AK)
  // Feature 7, kept on this phone only (see updateState.js), never sent to the backend.
  updateAvailable: false,
  updateInProgress: false,
  updateFailed: false,
  updateCheckInProgress: false,
  lastUpdateCheckAt: 0, // time of the last successful check, in milliseconds
  updatedGuidelineIds: new Set(), // guidelines whose text changed in the last content update
  // What has just changed and should play its one-off animation the next time it is drawn
  // (see motion.js). Memory only.
  justChanged: new Set(),
};

/** True when `label` is the demonstration tracker's label (any case, spaces ignored). */
export const isDemoLabel = (label) => (label || '').trim().toLowerCase() === DEMO_TRACKER_LABEL;

/**
 * Saves the signed-in tracker on this phone so it works offline. For the demo only its key
 * is kept: anything marked in it lasts until the app is closed (owner, 29 Nov 2026).
 */
export function saveSession() {
  const isDemo = isDemoLabel(state.label);
  try {
    const saved = {
      c: state.trackerKey,
      l: state.label,
      s: isDemo ? {} : state.entries,
      p: isDemo ? {} : state.pendingChanges,
      ...(state.isAccount ? { a: 1 } : {}),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    state.storageBlocked = false;
  } catch {
    state.storageBlocked = true;
  }
}

/** The saved tracker { c, l, s, p, a }, or null. */
export function savedSessionData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved && saved.c ? saved : null;
  } catch {
    return null; // blocked or corrupt storage: nothing saved
  }
}

/** Restores a saved tracker, if any, into the state. */
export function restoreSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.c) {
      state.trackerKey = saved.c;
      state.isAccount = saved.a === 1;
      state.label = saved.l || '';
      state.entries = saved.s || {};
      state.pendingChanges = saved.p || {};
      state.screen = SCREEN.TRACKER;
    }
  } catch {
    // Blocked or corrupt storage: starting at the sign-in screen is the safe fallback.
  }
}

/** Forgets the saved tracker. */
export function clearSavedSession() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Blocked storage: there is nothing saved to remove.
  }
}

/** The set-aside unsent changes of every account on this phone. */
function unsentByAccount() {
  try {
    return JSON.parse(localStorage.getItem(UNSENT_BY_ACCOUNT_KEY)) || {};
  } catch {
    return {}; // blocked or corrupt storage: nothing was kept
  }
}

/** Writes the set-aside changes, removing the item when no account has any. */
function storeUnsentByAccount(kept) {
  try {
    if (Object.keys(kept).length === 0) localStorage.removeItem(UNSENT_BY_ACCOUNT_KEY);
    else localStorage.setItem(UNSENT_BY_ACCOUNT_KEY, JSON.stringify(kept));
  } catch {
    // Blocked storage: the saved tracker could not be kept either.
  }
}

/** Sets an account's unsent changes aside, for a sign-out the person did not choose. */
export function keepUnsentChanges(userId, changes) {
  if (!userId || !changes || Object.keys(changes).length === 0) return;
  const kept = unsentByAccount();
  kept[userId] = { ...kept[userId], ...changes };
  storeUnsentByAccount(kept);
}

/** Returns an account's set-aside changes ({} when none) and forgets them. */
export function takeUnsentChanges(userId) {
  const kept = unsentByAccount();
  const changes = kept[userId] || {};
  delete kept[userId];
  storeUnsentByAccount(kept);
  return changes;
}

/** Notes that this phone has opened a real tracker (not just the demo). */
export function markSignedInBefore() {
  try {
    localStorage.setItem(SIGNED_IN_BEFORE_KEY, '1');
  } catch {
    // Blocked storage: the demo may open again next time, which is harmless.
  }
}

/** True when this phone has signed in before, so the app should not open on the demo. */
export function hasSignedInBefore() {
  try {
    return localStorage.getItem(SIGNED_IN_BEFORE_KEY) === '1';
  } catch {
    return true; // blocked storage: the sign-in screen is the safe start
  }
}
