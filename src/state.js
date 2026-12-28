/*
 * The one state object and saving it on the phone.
 * Screens are drawn from this state. Depends on phoneStorage.js, entryMerge.js and constants.js.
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
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { mergeWindow } from './entryMerge.js';

export const state = {
  screen: SCREEN.LOGIN,
  // The open tracker's key: the account's id (isAccount) or, for the demo, its label.
  trackerKey: '',
  label: '', // tracker label, or the account's name
  isAccount: false,
  // The sign-in steps shown after a first Supabase sign-in (see accountEvents.js). Memory only.
  accountSetup: null,
  entries: {}, // guideline id -> { s, n, t }, the merged view of this tracker
  // Edits not yet uploaded: guideline id -> { s, n, t, base }, base being what the database held
  // before them (entryStore.js).
  pendingChanges: {},
  refusedChanges: {}, // waiting edits the database would not take: id -> the refused edit's t (F37)
  syncInProgress: false,
  // True once a sync this visit fetched every entry; later syncs send `since`. Memory only.
  fullSyncDone: false,
  lastSyncFailed: false,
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
  // Unfinished rounds kept on this phone, by kind: { round, place, at, version, isOpen }, isOpen
  // while it is the one on above; or { isDropped, at } after an update ended it (keptRounds.js).
  keptRounds: {},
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
  // What is typed in the open Finish form ({ scenarioId, struggled, ratings, level, plus, … }), or
  // null; kept on the phone until the run is saved (keptDrafts.js).
  scenarioDraft: null,
  // A scenario opened from a mentee's page in the manager view: { scenarioHash, mentee } (their
  // account id), so its Finish starts on saving to them (MV-M). Memory only.
  runFor: null,
  // A run sent to someone else (CS-I): whether that is chosen, who ({ person, name }, or null until picked), the
  // last email looked up in the search ({ text, value }), and what the Scenarios screen says about the last
  // answer given ({ text, scenarioId }) or run taken back. Memory only.
  runForOther: false,
  runPerson: null,
  runPersonFound: null,
  runOfferMessage: null,
  runSentMessage: '',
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
  // Changes to an entry that locked before they were saved, to copy (feature 51); where its page leads back to.
  lateDraft: null,
  entryBackTo: '',
  entryProblem: '',
  skillsFilter: '',
  skillsShowAll: false,
  // All entries (SK-CS): its view, and the calendar's month and day ('' the newest with an entry).
  entriesView: 'list',
  entriesMonth: '',
  entriesDay: '',
  skillsPage: '', // the page of the Skills tab shown, from its address ('' the home)
  skillsMessage: '',
  savedEntry: null, // what the "Entry saved" screen shows (SK-BV, skillsEvents.js, showSaved)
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
  updateHasGuidelines: false, // the new version has newer guidelines, so the banner says so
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

// What belongs to the phone and not to the person, so it stays when one signs out.
const PHONE_FIELDS = [
  'screen',
  'updateAvailable',
  'updateHasGuidelines',
  'updateInProgress',
  'updateFailed',
  'updateCheckInProgress',
  'lastUpdateCheckAt',
  'updatedGuidelineIds',
];
const startingState = structuredClone(state);

/** Puts everything about the open tracker back as when the app starts, half-typed forms included. */
export function resetState() {
  clearTimeout(state.syncTimer);
  clearTimeout(state.searchTimer);
  const fresh = structuredClone(startingState);
  PHONE_FIELDS.forEach((field) => delete fresh[field]);
  Object.assign(state, fresh);
}

// The saved tracker as this window last wrote or read it: any other text is another window's.
let lastSavedText = '';

/**
 * Takes in what another window saved since (F13): the same account's edits join this window's;
 * another account's unsent edits are set aside for it, as this window is about to save over them.
 * Returns true when this window's entries changed.
 */
export function takeOtherWindowsWork() {
  const saved = savedSessionData();
  if (!saved || JSON.stringify(saved) === lastSavedText || !state.trackerKey) return false;
  if (saved.c !== state.trackerKey) {
    if (saved.a) keepUnsentChanges(saved.c, saved.p);
    return false;
  }
  const merged = mergeWindow(state.entries, state.pendingChanges, {
    entries: saved.s || {},
    pending: saved.p || {},
  });
  const changed = JSON.stringify(merged.entries) !== JSON.stringify(state.entries);
  state.entries = merged.entries;
  state.pendingChanges = merged.pending;
  return changed;
}

/**
 * Saves the signed-in tracker on this phone so it works offline. For the demo only its key
 * is kept: anything marked in it lasts until the app is closed (owner, 29 Nov 2026). Returns
 * whether it was kept (false on a full phone).
 */
export function saveSession() {
  const isDemo = isDemoLabel(state.label);
  if (state.isAccount) takeOtherWindowsWork();
  const text = JSON.stringify({
    c: state.trackerKey,
    l: state.label,
    s: isDemo ? {} : state.entries,
    p: isDemo ? {} : state.pendingChanges,
    ...(state.isAccount ? { a: 1 } : {}),
  });
  const isKept = keepOnPhone(STORAGE_KEY, text);
  if (isKept) lastSavedText = text;
  return isKept;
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
  const saved = savedSessionData();
  if (!saved) return;
  state.trackerKey = saved.c;
  state.isAccount = saved.a === 1;
  state.label = saved.l || '';
  state.entries = saved.s || {};
  state.pendingChanges = saved.p || {};
  state.screen = SCREEN.TRACKER;
  lastSavedText = JSON.stringify(saved);
}

/** Forgets the saved tracker. */
export const clearSavedSession = () => keepOnPhone(STORAGE_KEY, null);

/** Writes the set-aside changes of every account, or forgets them when no account has any. */
const storeUnsentByAccount = (kept) =>
  keepOnPhone(UNSENT_BY_ACCOUNT_KEY, Object.keys(kept).length === 0 ? null : JSON.stringify(kept));

/**
 * Sets an account's unsent changes aside, for a sign-out the person did not choose. Returns
 * whether they were kept.
 */
export function keepUnsentChanges(userId, changes) {
  if (!userId || !changes || Object.keys(changes).length === 0) return true;
  const kept = keptObject(UNSENT_BY_ACCOUNT_KEY);
  kept[userId] = { ...kept[userId], ...changes };
  return storeUnsentByAccount(kept);
}

/** Returns an account's set-aside changes ({} when none) and forgets them. */
export function takeUnsentChanges(userId) {
  const kept = keptObject(UNSENT_BY_ACCOUNT_KEY);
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
