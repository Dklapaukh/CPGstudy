/*
 * Named constants for the app. Depends on nothing.
 * Entry fields (kept short because they are stored on phones and in the database): s = status
 * code, n = note text, t = time of last edit in milliseconds.
 */
// The preview copy (published from the `dev` branch at its own address) saves on the phone under its
// own names, so it is never taken for the live app's data.
export const IS_PREVIEW =
  typeof location !== 'undefined' && /(?:^|-)preview\./.test(location.hostname);
const KEY_PREFIX = IS_PREVIEW ? 'preview-' : '';
export const STORAGE_KEY = `${KEY_PREFIX}eas-cpg-tracker-v2`;
export const REQUEST_TIMEOUT_MS = 20000;
// The app's name, on every screen that shows it (tests check the pages and the manifest say the same).
export const APP_NAME = 'Up to Scratch';
// The screens visited in this tab, for Back and the "‹" links (screenTrail.js).
export const SCREEN_TRAIL_KEY = `${KEY_PREFIX}cpg-screen-trail-v1`;
// Set once someone opens a tracker other than the demo on this phone.
// Until then the app opens on the demo tracker instead of the sign-in screen.
export const SIGNED_IN_BEFORE_KEY = `${KEY_PREFIX}eas-cpg-signed-in-v1`;
// How far this phone's clock is from the server's (src/clock.js); below this it is not a wrong clock.
export const CLOCK_DIFFERENCE_KEY = `${KEY_PREFIX}cpg-clock-difference-v1`;
export const CLOCK_DIFFERENCE_IGNORED_MS = 5000;
export const SYNC_DELAY_AFTER_EDIT_MS = 900;
export const SYNC_DELAY_MORE_PENDING_MS = 500;
export const SYNC_DELAY_AFTER_FAILURE_MS = 10000;
export const BACKGROUND_SYNC_INTERVAL_MS = 30000;
// A sync asks only for entries edited after the newest one this phone has, less this margin:
// times come from each phone's clock, so another phone a little behind is still picked up. The
// first sync after the app opens asks for everything, catching a clock further behind.
export const SYNC_SINCE_MARGIN_MS = 60 * 60 * 1000;
// With more edits than this waiting, a sync reads every entry rather than naming each.
export const FULL_SYNC_AT_WAITING = 50;
// The database cuts a time further ahead than this back (supabase/schema.sql, entries_newest_wins).
export const CLOCK_AHEAD_ALLOWED_MS = 5 * 60 * 1000;
// The list is redrawn this long after typing in the search box stops (review item R8).
export const SEARCH_PAUSE_MS = 150;
export const COMMENT_CONFIRMATION_MS = 1500;
export const COMMENT_SNIPPET_LENGTH = 70;
export const DEFAULT_HEADER_COLOUR = '#00693C';

export const STATUS = { INCOMPLETE: 'i', REVIEW: 'v', COMPLETE: 'c' };
export const FILTER = {
  ALL: 'all',
  INCOMPLETE: 'inc',
  REVIEW: 'rev',
  COMPLETE: 'done',
};
// How much more likely a guideline is to be suggested, by status: Incomplete first, then
// Needs review, then Complete. Higher number means more likely.
export const SUGGESTION_WEIGHT = {
  [STATUS.INCOMPLETE]: 6,
  [STATUS.REVIEW]: 3,
  [STATUS.COMPLETE]: 1,
};

// A guideline's own entry is saved under its id, which starts like this.
export const GUIDELINE_ID_PREFIX = 'cpg-';

// The review queue is saved as one extra entry in the tracker's data, so it needs no backend
// change: its note holds the queue as JSON and its status is always Incomplete.
export const QUEUE_ENTRY_ID = 'review-queue';
export const MAX_QUEUE_SIZE = 10; // raised from 5 with the manager page's To learn (MV-S)
// The date a guideline was last marked Review or Complete is one extra entry per guideline
// (MARKED_ENTRY_PREFIX + guideline id, note = time in milliseconds), so it needs no backend change
// and editing the notes never moves it. Opening a guideline changes nothing.
export const MARKED_ENTRY_PREFIX = 'marked-';
// When a guideline was last marked Done, kept the same way, as To revisit takes the marked entry's
// place (SK-BG).
export const DONE_ENTRY_PREFIX = 'done-';

// Where "Report a mistake or request" emails go, as [name, domain]. The repository and the site
// are public, so the address is never written whole: it is joined with "@" only when the report
// button is tapped, so it is in neither the source nor the page for address-harvesting robots
// to find. Set to [] to hide the report button.
export const FEEDBACK_ADDRESS_PARTS = ['danya.klapaukh', 'gmail.com'];
export const RELATED_LIST_SIZE = 5;
export const QUEUE_HASH = 'queue';
// Why a guideline is related, by the reason code stored in content/related.js.
export const RELATED_REASON_TEXT = {
  differential: 'Named in the differential diagnosis',
  mentions: 'Mentioned in this guideline',
  'mentioned-by': 'Mentions this guideline',
  'shared-medicines': 'Uses some of the same medicines',
  'next-to': 'Next to this guideline in the numbering',
  'same-section': 'Same section',
  chosen: 'Recommended pairing',
};

// Feature 7, the update prompt. version.json is published next to index.html and names the
// guideline export date and every file of the app (see docs/content-updates.md).
export const VERSION_FILE_URL = 'version.json';
export const UPDATE_STORAGE_KEY = `${KEY_PREFIX}eas-cpg-update-v1`; // separate from STORAGE_KEY on purpose
// Opening the app fires both start-up and "pageshow", so checks closer together are skipped.
export const UPDATE_CHECK_MIN_INTERVAL_MS = 60000;
// Fetching a new version on a weak signal can take minutes; after this the next check asks again.
export const UPDATE_FETCH_LIMIT_MS = 5 * 60 * 1000;

export const SCREEN = { LOGIN: 'login', TRACKER: 'tracker' };

// First item of each content block in the guideline data.
export const BLOCK = {
  HEADING: 'h',
  PARAGRAPH: 'p',
  BULLET: 'b',
  KEY: 'k',
  BOX: 'box',
  TABLE: 'tbl',
};

export const MESSAGES = {
  NO_SIGNAL: 'Couldn’t reach the server. Check your signal and try again.',
  GENERIC_ERROR: 'Something went wrong. Please try again.',
  NOTE_WITHOUT_NHI: 'Kept without the NHI number',
  // Asked in the app's own box (UR-M) before switching or signing out with unsent edits.
  UNSENT_CHANGES: {
    question: 'Switch with changes not uploaded?',
    detail: 'Some changes haven’t uploaded yet. If you switch now they will be lost.',
    keepLabel: 'Stay',
    goLabel: 'Switch anyway',
  },
  // The warning at the top of every screen while something is not safely saved (saveWarning.js).
  PHONE_FULL:
    'This phone couldn’t keep your latest changes: its storage is full or blocked. Free up some space, and keep the app open until your changes are saved online.',
  ENTRY_REFUSED: (name) =>
    `Not saved online: ${name}. It’s kept on this phone. Open it, change or shorten it, and save it again.`,
  NAME_NEEDED: 'Please type your first name.',
  LAST_NAME_NEEDED: 'Please type your last name.',
  SHIFT_NEEDED: 'Please choose your shift (or "Not on a shift roster").',
  LEVEL_NEEDED: 'Please choose the ATP you’re studying to (or "All levels").',
  EMAIL_NEEDED: 'Please type your email address.',
  RESET_EMAIL_NEEDED:
    'Type the email you sign in with above, then tap “Ask the owner to reset it” again.',
  EMAIL_INVALID: 'That email address doesn’t look right. Please check it.',
  PASSWORD_TOO_SHORT: 'Please choose a password of at least 8 characters.',
  PASSWORD_NEEDED: 'Please type your password.',
  PASSWORD_WEAK:
    'That password was turned down as too easy to guess. Please try a longer one with letters, numbers and a symbol.',
  AUTH_REFUSED:
    'That didn’t work. Please try again; if it happens again, tell the app’s owner this code',
  SIGN_IN_REFUSED: 'That email and password don’t match an account. Please check them.',
  ACCOUNT_EXISTS: 'There’s already an account with that email. Sign in with it instead.',
  CODE_NEEDED: 'Please type the code from the email: numbers only.',
  CODE_WRONG:
    'That code didn’t work. Check the newest email, or tap “Send a new code”; a code lasts an hour. If it worked before, tap “Sign in”.',
  CODE_SENT_AGAIN: 'A new code is on its way. Only the newest one works.',
  EMAIL_NOT_CONFIRMED:
    'This email isn’t confirmed yet. Type the code we sent when you made the account, or send a new one.',
  EMAIL_NOT_CONFIRMED_STAFF:
    'This email isn’t confirmed yet. Sign in on the study app first and type the code sent to it.',
  TOO_MANY_TRIES: 'Too many tries. Please wait a few minutes and try again.',
  GOOGLE_NOT_FINISHED: 'Google sign-in didn’t finish. Please try again.',
  SIGN_IN_AGAIN: 'Please sign in again.',
  ACCOUNT_CHANGED: 'Another account signed in on this browser. Please sign in again.',
  JOB_REPLACED: 'An entry was changed on two phones. The newest version was kept: please check it.',
  UNSENT_LOST: 'This phone’s storage is full, so changes that hadn’t uploaded were lost.',
  UNSENT_KEPT: 'Your unsent changes are kept on this phone until you sign in to the same account.',
  PROGRESS_NOT_LOADED:
    'You’re signed in, but your progress couldn’t load. Check your signal and try again.',
  DEMO_BANNER: 'You’re in the demo: nothing you mark is kept.',
  // What needs an account (GA-L), asked when it is tapped on the demo.
  ACCOUNT_OFFER: 'It’s free, and everything you do is kept.',
  LOG_NEEDS_ACCOUNT: 'Saving an entry needs an account. Make one?',
  LEARN_NEXT_NEEDS_ACCOUNT: 'Learn next needs an account. Make one?',
  SAVE_FAILED: 'Could not save on this browser',
  UPDATE_AVAILABLE: 'A new version of the app is ready.',
  GUIDELINES_AVAILABLE: 'New guidelines are ready.',
  UPDATE_BUTTON: 'Update now',
  UPDATE_DOWNLOADING: 'Downloading the update…',
  UPDATE_FAILED: 'Couldn’t download the update. Check your signal and try again.',
  UPDATED_TAG: 'Updated',
  STUDY_AID_NOTICE:
    'Study aid only. The guidelines here are an uncontrolled copy; for clinical use refer to ' +
    'the official guidelines.',
  AI_NOTICE:
    'This app was made with AI and may contain mistakes. Use it for study only. For clinical ' +
    'work, always use the official NZCPG app.',
  SCORES_PRIVATE: 'Only you can see your scores.',
  SCENARIO_SCORES_PRIVATE: 'Only you and whoever runs it with you know how it went.',
  STUDY_ONLY: 'Study only. For clinical work, use the official NZCPG app.',
  DEMO_NOT_KEPT: 'Demo: not kept',
  FEEDBACK_LINK: 'Report a mistake or request',
  MARKED_PREFIX: { [STATUS.REVIEW]: 'Marked to revisit', [STATUS.COMPLETE]: 'Marked done' },
  // What the Undo bar says after a status change on a guideline (UR-D).
  STATUS_CHANGED: {
    [STATUS.INCOMPLETE]: 'Mark cleared',
    [STATUS.REVIEW]: 'Marked to revisit',
    [STATUS.COMPLETE]: 'Marked done',
  },
};

// Settings > Account (F23, accountActions.js): the word typed to delete an account, and what is said.
export const DELETE_WORD = 'DELETE';
export const ACCOUNT_MESSAGES = {
  CHANGING: 'Changing your password…',
  CHANGED: 'Your password has been changed. Your other phones will ask you to sign in again.',
  WRONG_PASSWORD: 'That isn’t your password now. Please check it.',
  SAME_PASSWORD: 'That is the password you already have. Please choose a different one.',
  // The change was sent and no answer came, so either password may be the right one (T11).
  MAY_HAVE_CHANGED:
    'The signal dropped, so your password may or may not have changed. Try the new one first next time you sign in.',
  COLLECTING: 'Collecting your data…',
  DOWNLOADED: 'Saved to your downloads as “My study data”. Keep it somewhere private.',
  NOT_COLLECTED:
    'Couldn’t collect all of your data, so nothing was saved. Check your signal and try again.',
  TYPE_WORD: `Type ${DELETE_WORD} in the box first.`,
  DELETING: 'Deleting your account…',
  NOT_DELETED:
    'Your account wasn’t deleted. The owner’s account can’t be deleted here; for any other, please report this.',
  DELETED: 'Your account and everything in it has been deleted.',
};

// Medicines quiz (flashcards with spaced repetition). Progress is stored through the backend as
// one extra entry per medicine (QUIZ_ENTRY_PREFIX + guideline id), so a note stays far below the
// backend's 5000-character limit and two phones only overwrite each other for the same medicine.
export const QUIZ_HASH = 'quiz';
export const QUIZ_ENTRY_PREFIX = 'quiz-';
export const QUIZ_SETTINGS_ENTRY_ID = 'quiz-settings';
export const QUIZ_SECTION_NAME = 'Medicines';
// Guideline 1.1, whose table lists the medicines of each practice level (ATP). The quiz can be
// limited to one level; '' (the default) means every medicine.
export const ATP_GUIDELINE_ID = 'cpg-1-1';
export const ALL_PRACTICE_LEVELS = '';
// Daily limits, set on the quiz screen (Decisions Z6 and Z7). New cards come a whole medicine
// at a time; reviews are cards already studied that are due again.
export const QUIZ_NEW_MEDICINES_PER_DAY = { MIN: 1, MAX: 10, STEP: 1, DEFAULT: 2 };
export const QUIZ_REVIEWS_PER_DAY = { MIN: 10, MAX: 200, STEP: 10, DEFAULT: 30 };
// A card rated Again comes back after this many other cards in the same session.
export const QUIZ_AGAIN_GAP = 3;
// A card counts as mastered once its interval reaches this many days (gamification, 18 Nov 2026).
export const QUIZ_MASTERED_INTERVAL_DAYS = 21;
// The overview's milestone line names the next multiple of this many mastered cards (GM-C).
export const QUIZ_MILESTONE_STEP = 25;
export const RATING = { AGAIN: 'again', HARD: 'hard', GOOD: 'good', EASY: 'easy' };

// Guideline quiz (feature 9): put a guideline's actions in order, then number and
// course-of-treatment questions. The best and most recent score per guideline are saved, as one
// extra entry (GUIDELINE_QUIZ_ENTRY_PREFIX + guideline id), so it needs no backend change.
export const GUIDELINE_QUIZ_HASH = 'guideline-quiz';
export const GUIDELINE_QUIZ_ENTRY_PREFIX = 'quiz-order-';
// "Pick the guideline" quiz: sort pieces of two related guidelines into their boxes. Nothing
// is saved but the streak day.
export const SORT_QUIZ_HASH = 'pick-guideline';
// Medicine test: every topic of one medicine as multiple-choice questions. The best score per
// medicine and practice level is saved (MT-F) as one extra entry (MEDICINE_TEST_ENTRY_PREFIX +
// medicine id), so it needs no backend change; the prefix is not one the backend reads.
export const MEDICINE_TEST_HASH = 'medicine-test';
export const MEDICINE_TEST_ENTRY_PREFIX = 'medicine-test-';
// Draw up the dose (feature 38). The best score per practice level is saved as one extra entry for
// each medicine (DRAW_UP_ENTRY_PREFIX + medicine id) and one for the mixed rounds.
export const DRAW_UP_HASH = 'draw-up';
export const DRAW_UP_ENTRY_PREFIX = 'draw-up-';
export const DRAW_UP_MIXED = 'mixed';
// Scenarios (Quiz > Scenarios): openings for mentors to run, from content/scenarios.js with the
// editors' changes (content/scenario-edits.js). The list is #scenarios and one scenario is
// #scenario-<id>. Finishing one saves its run and debrief (decision 18 Nov 2026, C3) as one extra
// entry (SCENARIO_RUN_ENTRY_PREFIX + scenario id, note = JSON), so it needs no backend change.
export const SCENARIOS_HASH = 'scenarios';
// The bottom tab bar (docs/navigation.md): Guidelines · Activities · Skills · Mentoring. Each tab
// has its own home; ACTIVITIES_HASH is the Activities home, SKILLS_HASH the Skills home.
// The activity families (NV-Q): each has its own colour on Activities and in its screens.
export const ACTIVITY_FAMILY = {
  MEDICINES: 'medicines',
  GUIDELINES: 'guidelines',
  SCENARIOS: 'scenarios',
};
export const TAB = {
  GUIDELINES: 'guidelines',
  ACTIVITIES: 'activities',
  SKILLS: 'skills',
  MENTORING: 'mentoring',
};
// A sign-up link shared from the Skills log's second-person search opens Make an account (?signup).
export const SIGNUP_QUERY = 'signup';
export const ACTIVITIES_HASH = 'activities';
export const SCENARIO_RUN_ENTRY_PREFIX = 'scenario-run-';
// Scenarios a manager recommends (MV-S): written by recommend_scenario, shown until run.
export const RECOMMENDED_ENTRY_ID = 'recommended-scenarios';
// Only the latest runs are kept and each debrief text is cut to MAX_DEBRIEF_NOTE; older runs are
// dropped until the entry's note fits MAX_SCENARIO_RECORD, under the backend's 5000 characters.
export const SCENARIO_RUNS_KEPT = 3;
export const MAX_DEBRIEF_NOTE = 400;
export const MAX_SCENARIO_RECORD = 4500;
// The debrief (decision 19 Nov 2026): a PEARLS guide (Eppich and Cheng 2015) for the mentor,
// then each competency (once each intended outcome) rated on how much help the learner needed (an entrustment-style
// scale, after the O-SCORE). A run's score is its ratings as a percentage of the most possible.
export const DEBRIEF_RATINGS = [
  { value: 0, name: 'Not done', help: 'missed, or I had to do it' },
  { value: 1, name: 'Talked through', help: 'I had to talk them through it' },
  { value: 2, name: 'Prompted', help: 'they needed a prompt' },
  { value: 3, name: 'Independent', help: 'done well without help' },
];
export const DEBRIEF_RATING_TOP = 3;
// What the debrief rates (SC-R, 26 Nov 2026): the same six competencies in every run, so scores
// compare across scenarios. A scenario's outcomes stay as what it emphasises and are not rated.
// Runs saved before then rated the outcomes instead; a run's `rated` field says which (a run
// with no `rated` rated outcomes). `help` says what to look for.
export const DEBRIEF_COMPETENCIES = [
  {
    key: 'assessment',
    name: 'Structured assessment',
    help: 'A systematic primary and secondary survey, history and vitals',
  },
  {
    key: 'problem',
    name: 'Problem representation',
    help: 'Sums up the patient and the main problem in a sentence or two',
  },
  {
    key: 'differentials',
    name: 'Differentials',
    help: 'Names the likely and the dangerous alternatives, and looks for them',
  },
  {
    key: 'management',
    name: 'Management to the CPG',
    help: 'Treatment, doses and destination follow the guidelines',
  },
  {
    key: 'escalation',
    name: 'Escalation and consultation',
    help: 'Calls for more help, an ICP or clinical advice when it is needed',
  },
  {
    key: 'handover',
    name: 'Handover and communication',
    help: 'A clear, structured handover; clear talk with the patient, family and crew',
  },
];
export const RATED_ON = { OUTCOMES: 'outcomes', COMPETENCIES: 'competencies' };
// The three free-text parts of the debrief, saved with the run (key, label, placeholder).
export const DEBRIEF_TEXTS = [
  ['plus', 'Went well', 'What the learner did well'],
  ['delta', 'To work on', 'What to do differently next time'],
  ['takeaway', 'Learner’s take-away', 'In the learner’s words: one thing they will do next time'],
];
export const SCENARIO_HASH_PREFIX = 'scenario-';
// Write your own verbal scenario (CS-A); not under scenario-, so no scenario id can clash with it.
export const WRITE_SCENARIO_HASH = 'write-scenario';
// Custom verbal scenarios (CS-A) kept on this phone by account, so they open without signal:
// the ones written here and those someone ran with this person.
export const CUSTOM_SCENARIOS_KEY = `${KEY_PREFIX}cpg-custom-scenarios-v1`;
// Verbal scenarios shown as cards on a guideline page before the rest fold (AC-F).
export const SCENARIO_LINKS_SHOWN = 3;
// A scenario opened for a mentee, from their page in the manager view: #scenario-<id>/for/<their
// account id>. Finish then starts on saving the run to them (MV-M).
export const RUN_FOR_MARKER = '/for/';
// Two filters (decision 19 Nov 2026, option B; simplified 3 Dec 2026): the scenario's level,
// and whether it has one patient or more. Delegation is no longer a load of its own. The levels (SC-O, SC-U, 26 Nov 2026): 1 one condition to assess in a
// structured way; 2 a story that fits more than one condition (X or Y); 3 two problems at once
// (X and Y). Severity is separate, so an arrest can be level 1. `short` is the chip's text.
export const SCENARIO_COMPLEXITY = {
  1: { name: 'Common presentation', short: 'Common' },
  2: { name: 'Undifferentiated presentation', short: 'Undifferentiated' },
  3: { name: 'Complex or atypical', short: 'Complex' },
};
export const SCENARIO_LOADS = {
  single: { name: 'Single patient', short: 'Single' },
  several: { name: 'Multiple patients', short: 'Multiple' },
};
// Who a scenario suits (decision 24 Nov 2026), lowest first. A scenario may suit several; editors
// set them on the editor page while reviewing. `short` is the editor's pill and dropdown text.
// Learners see only `number`, "Level 1" to "Level 5" (owner, 3 Dec 2026, SC-X).
export const SCENARIO_LEVELS = {
  student: { name: 'Student', short: 'Student', number: 1 },
  grad: { name: 'Graduate paramedic', short: 'Grad', number: 2 },
  supervised: { name: 'Supervised paramedic', short: 'Supervised', number: 3 },
  paramedic: { name: 'Paramedic', short: 'Paramedic', number: 4 },
  icp: { name: 'Intensive care paramedic', short: 'ICP', number: 5 },
};
// How many not-yet-run scenarios the Scenarios screen offers at once (owner, 3 Dec 2026, SC-X).
export const SCENARIOS_RECOMMENDED = 2;
// Variation cards (SC-N, src/scenarioVariations.js): what a card changes (its lever), and for a
// Complexity card how the two problems relate (after Piette and Kerr; Boyd 2005).
export const SCENARIO_LEVERS = {
  uncertainty: { name: 'Uncertainty' },
  complexity: { name: 'Complexity' },
  severity: { name: 'Severity' },
  deterioration: { name: 'Deterioration' },
  escalation: { name: 'Escalation' },
  scene: { name: 'Scene load' },
};
export const COMPLEXITY_RUNGS = {
  unrelated: { name: 'Unrelated' },
  complementary: { name: 'Complementary' },
  overlapping: { name: 'Overlapping' },
  contradictory: { name: 'Contradictory' },
};
// Above a scenario's "give if asked" facts: how freely to give them by level (SC-P; expertise
// reversal effect, Kalyuga): the less experienced the learner, the more freely.
// How freely to give the facts: `editor` names practice levels, `learner` numbers them (SC-X).
export const GIVE_IF_ASKED_GUIDE = {
  editor:
    'Facts the learner finds out by asking. Student: give freely. Grad and Supervised: give when asked. Paramedic and ICP: give only when asked precisely.',
  learner:
    'Facts the learner finds out by asking. Level 1: give freely. Levels 2 and 3: give when asked. Levels 4 and 5: give only when asked precisely.',
};
// The vitals row, in this order.
export const SCENARIO_VITALS = [
  ['gcs', 'GCS'],
  ['rr', 'RR'],
  ['spo2', 'SpO₂'],
  ['hr', 'HR'],
  ['bp', 'BP'],
  ['temp', 'Temp'],
  ['bgl', 'BGL'],
  ['pain', 'Pain'],
];
// Anonymised jobs (docs/anonymised-jobs.md, AJ-L): kept outside the app, which holds no job
// data. The Quiz choice's "Anonymised jobs" button opens the SharePoint page that holds them and
// its "Add a job" link opens the work form staff send a job with, each in a new tab.
// PLACEHOLDERS: replace both with the real addresses (plan section 8). Activities hides both
// links while either is still one of PLACEHOLDER_JOB_ADDRESSES (NV-C).
export const PLACEHOLDER_JOB_ADDRESSES = [
  'https://example.sharepoint.com/sites/anonymised-jobs',
  'https://forms.office.com/add-a-job',
];
export const ANONYMISED_JOBS_URL = 'https://example.sharepoint.com/sites/anonymised-jobs';
export const ADD_JOB_FORM_URL = 'https://forms.office.com/add-a-job';
// Scenario editing on the editor page. Paused 25 Nov 2026 while editors reviewed the scenarios
// and switched back on 26 Nov 2026 when the owner called the review finished (plan 8.3, SC-M).
// While false the page shows no way to change a scenario (tap-to-edit, leave out, undo, delete,
// keep or drop, + New scenario) and refuses every save of a
// `scenario|<id>` edit, including the levels a review ticks.
export const SCENARIO_EDITING_ENABLED = true;

// Settings screen. Appearance (theme, text size, font) belongs to this phone (localStorage).
// "Mark for review N days after Complete" belongs to the tracker, so every phone using it shares it:
// one extra entry (APP_SETTINGS_ENTRY_ID, note = JSON), so it needs no backend change. 0 is off.
export const SETTINGS_HASH = 'settings';
export const STATS_HASH = 'stats'; // the Data tab of Settings
// The screens behind Settings' rows (#settings/people), and what each is called.
export const SETTINGS_PAGE = {
  DONE: 'done',
  NOTIFICATIONS: 'notifications',
  PEOPLE: 'people',
  PRIVACY: 'privacy',
  ACCOUNT: 'account',
};
export const SETTINGS_PAGE_TITLES = {
  [SETTINGS_PAGE.DONE]: 'Bring back Done guidelines',
  [SETTINGS_PAGE.NOTIFICATIONS]: 'Notifications and roster',
  [SETTINGS_PAGE.PEOPLE]: 'People',
  [SETTINGS_PAGE.PRIVACY]: 'Privacy and data',
  [SETTINGS_PAGE.ACCOUNT]: 'Your account',
};
export const THEME_STORAGE_KEY = `${KEY_PREFIX}eas-cpg-theme-v1`;
// The Skills tab's trial looks (SK-AP): ?skills-look=<name> still sets data-skills-look, but no
// style reads it since the owner's pick (21 Dec 2026); kept for a later trial.
export const SKILLS_LOOK_STORAGE_KEY = `${KEY_PREFIX}eas-cpg-skills-look-v1`;
export const SKILLS_LOOKS = ['slate', 'field', 'academic', 'ink'];
export const SKILLS_LOOK_QUERY = 'skills-look';
export const TEXT_SIZE_STORAGE_KEY = `${KEY_PREFIX}eas-cpg-text-size-v1`;
export const FONT_STORAGE_KEY = `${KEY_PREFIX}eas-cpg-font-v1`;
// "Answer by" (DD-K): push up to answer, or tap. Belongs to this phone, like the appearance.
export const ANSWER_BY_STORAGE_KEY = `${KEY_PREFIX}eas-cpg-answer-by-v1`;
// The hand that pulls the plunger in "Draw up the dose" (DU-AG). Belongs to this phone too.
export const HAND_STORAGE_KEY = `${KEY_PREFIX}eas-cpg-hand-v1`;
export const HAND = { LEFT: 'left', RIGHT: 'right' };
export const ANSWER_BY = { MOVING: 'moving', TAPPING: 'tapping' };
export const APP_SETTINGS_ENTRY_ID = 'app-settings';
export const REVIEW_AFTER_DAYS = { MIN: 0, MAX: 180, DEFAULT: 0 };

// Study streak (feature 14): the days a quiz was finished, one extra entry (note = JSON), so it
// needs no backend change. About two years of days are kept, far below the note limit.
export const STREAK_ENTRY_ID = 'study-streak';
export const STREAK_DAYS_KEPT = 750;
// The tracker label used for demonstrations: a double tap on its rat switches today's streak
// off and on (owner, 17 Nov 2026). Compared without case or surrounding spaces.
export const DEMO_TRACKER_LABEL = 'demo';
// Supabase (feature 25, docs/supabase.md): the project's address and publishable key. Both are
// public by design; the database's row level security rules are what keep data private.
export const SUPABASE_URL = 'https://ntivdqtfkczabisjbzeh.supabase.co';
// Shown under each Google button: Google names the sign-in service's address, not the app.
// The note under each Google button: one short line, with "Why?" opening the rest (UR-N).
export const GOOGLE_ADDRESS_NOTE = {
  short: `Google may show a ${new URL(SUPABASE_URL).host} address.`,
  why: 'That’s this app’s sign-in service (Supabase), so it’s safe to continue. Google shares only your name and email.',
};
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_DnldSXVGFGB1x1GckdMTyw_kMg36wTE';
// What this person has seen of each mentoring space, by pair, on this browser (MS-AC).
// Adding a mentor by code, in Settings and in Mentoring's Start mentoring (MS-AF).
export const MENTOR_CODE_MESSAGES = {
  CODE_NEEDED: 'Please type your mentor’s code.',
  CODE_NOT_FOUND:
    'That code wasn’t recognised. Codes work once and last a day: ask your mentor for a new one.',
};
// The Mentoring tab: the mentoring space, a section at #mentoring/<section> (MS-AH), or on the demo,
// which has no account, a screen that says so (MS-AF).
export const MENTORING_HASH = 'mentoring';
// The Mentoring address to open after a Google sign-in, kept for this tab only while away at Google.
export const AFTER_SIGN_IN_KEY = `${KEY_PREFIX}cpg-after-sign-in-v1`;
export const MENTORING_SEEN_KEY_PREFIX = `${KEY_PREFIX}cpg-mentoring-seen-v1-`;
// The signed-in Supabase session (its tokens).
export const SUPABASE_SESSION_KEY = `${KEY_PREFIX}cpg-supabase-session-v1`;
// The secret kept while the person is away at Google (PKCE): only the browser that started a
// sign-in can finish it.
export const PKCE_VERIFIER_KEY = `${KEY_PREFIX}cpg-pkce-verifier-v1`;
export const PKCE_VERIFIER_BYTES = 32;
// Where an old passcode was set aside at the switch-over; kept only to clear it (SB-P).
export const RETIRED_OLD_PASSCODE_KEY = `${KEY_PREFIX}cpg-old-passcode-v1`;
// Unsent changes of accounts signed out without being asked: { account id: { entry id: entry } }.
// A new account waiting for its emailed code (F7, emailCheck.js), kept for a day.
export const SIGNUP_WAITING_KEY = `${KEY_PREFIX}cpg-signup-waiting-v1`;
export const SIGNUP_WAITING_MS = 24 * 60 * 60 * 1000;
// Why someone was signed out, kept for the page opened afresh after it (navigation.js).
export const SIGN_IN_MESSAGE_KEY = `${KEY_PREFIX}cpg-sign-in-message-v1`;
export const UNSENT_BY_ACCOUNT_KEY = `${KEY_PREFIX}cpg-unsent-by-account-v1`;
// Sign-in service replies that mean a renewal token is no longer good. Anything else (busy,
// server error, a Wi-Fi sign-in page) is temporary.
export const SESSION_ENDED_STATUSES = [400, 401, 403];
// A session is renewed this long before it runs out, so a request never carries a stale one.
export const SESSION_RENEW_MARGIN_MS = 60000;
// Supabase returns at most 1000 rows per request, so entries are fetched in pages of this size.
export const ENTRIES_PAGE_SIZE = 1000;
export const MIN_PASSWORD_LENGTH = 8;
// The rule the database checks for each saved entry (supabase/schema.sql); one bad entry would
// make the whole save fail, so such an entry is never sent.
export const STORABLE_ENTRY_ID = /^[A-Za-z0-9_.-]{1,40}$/;
export const MAX_ENTRY_NOTE_LENGTH = 5000;
export const MAX_ENTRY_ID_LENGTH = 40; // as in STORABLE_ENTRY_ID

// Days off (feature 24): a rostered day off or a day marked off neither adds to the streak nor
// breaks it. One extra entry (note = JSON { roster, extraDays }), so it needs no backend change.
export const DAYS_OFF_ENTRY_ID = 'study-days-off';
export const ROSTER_PATTERN = {
  FOUR_FOUR: '4:4',
  THREE_THREE: '3:3',
  CUSTOM: 'custom', // a repeating cycle, each day ticked on or off (owner, 11 Dec 2026)
  WEEKLY: 'weekly', // the same days of the week off every week
};
export const ROSTER_DAYS_ON = { '4:4': 4, '3:3': 3 }; // then as many days off
// A custom cycle is 2 to 16 days long (owner, 11 Dec 2026); saved as '1' for on, '0' for off.
export const CUSTOM_CYCLE_DAYS = { MIN: 2, MAX: 16, DEFAULT: 8 };
// Days of the week, Monday first, as the weekly roster numbers them (0 to 6).
export const WEEKDAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];
// The first day on of each 4 on, 4 off shift (owner, 29 Nov 2026); every 8 days after repeats.
export const FOUR_FOUR_SHIFTS = [
  { id: 'green', name: 'Green', firstDayOn: '2026-12-01' },
  { id: 'red', name: 'Red', firstDayOn: '2026-12-03' },
  { id: 'brown', name: 'Brown', firstDayOn: '2026-12-05' },
  { id: 'blue', name: 'Blue', firstDayOn: '2026-12-07' },
];
// The 3 on, 3 off cycle's days as people know them (day 1 is the first day on).
export const THREE_THREE_DAY_NAMES = [
  'first day on',
  'day on',
  'last day on',
  'first day off',
  'day off',
  'last day off',
];
// Marked days off: from this many days back (a forgotten sick day) up to a year ahead, at most
// MAX_RANGE days at a time.
export const DAYS_OFF_LIMITS = { DAYS_BACK: 7, DAYS_AHEAD: 365, MAX_RANGE: 25 };
// At most this many marked days are kept (the newest), so the note stays far below the
// backend's 5000-character limit (about 6 characters a day).
export const DAYS_OFF_MARKED_KEPT = 500;

// Two taps closer together than this are a double tap; a single tap waits this long.
export const DOUBLE_TAP_MS = 300;

// Guideline of the day (feature 33, docs/guideline-of-the-day.md): one extra entry (note = JSON
// { days: { day number: { id, ... } } }), the last GUIDELINE_OF_DAY_DAYS_KEPT days kept.
export const GUIDELINE_OF_DAY_ENTRY_ID = 'guideline-of-day';
export const GUIDELINE_OF_DAY_DAYS_KEPT = 90;
// The day turns over at 06:00 New Zealand time for everyone, so a night shift sees one guideline
// (GD-18).
export const GUIDELINE_OF_DAY_TIME_ZONE = 'Pacific/Auckland';
export const GUIDELINE_OF_DAY_START_HOUR = 6;
// Someone who reviewed today's guideline this recently is offered another (GD-7).
export const GUIDELINE_OF_DAY_REVIEWED_DAYS = 14;
// The first day of the first run through the list; no guideline repeats until a run is done
// (owner, 12 Dec 2026).
export const GUIDELINE_OF_DAY_FIRST_DAY = '2026-12-13';
// Guideline of the day reminders (feature 33, GD-C to GD-E): web push. The public key pairs with
// the private key kept as an Edge Function secret (never in the repo); public by design.
export const PUSH_PUBLIC_KEY =
  'BKpLvkigrTE0IOLw-LHytJVMyrg9G4i4IXiZFYAMTEZ4svqid_RvDMaUXfPUssd53Aw0sOZJgPWS8H17goCZCzI';
export const SERVICE_WORKER_FILE = 'sw.js';

// How long the Undo bar stays after a guideline's status changes (UR-D), in milliseconds.
export const UNDO_SHOW_MS = 5000;
// Get the app (feature 40): what this phone has answered, and how long the Install button waits for
// a browser that never says the app is installed.
export const INSTALL_RECORD_KEY = `${KEY_PREFIX}cpg-install-v1`;
export const INSTALL_WAIT_MS = 15000;
// The walkthrough (feature 60): '1' once it has opened by itself on this phone.
export const TOUR_SEEN_KEY = `${KEY_PREFIX}cpg-tour-seen-v1`;
// Shift times for the reminder (owner, 12 Dec 2026, GD-10, GD-14 to GD-16), never typed by
// users. 4 on, 4 off and 3 on, 3 off by day of the cycle; days of the week early or late.
export const FOUR_FOUR_SHIFT_TIMES = [
  { start: '06:00', end: '18:00' },
  { start: '06:00', end: '18:00' },
  { start: '18:00', end: '06:00' },
  { start: '18:00', end: '06:00' },
];
export const THREE_THREE_SHIFT_TIMES = [
  { start: '06:00', end: '18:00' },
  { start: '10:00', end: '22:00' },
  { start: '21:00', end: '07:00' },
];
export const WEEKLY_SHIFT = { EARLY: 'early', LATE: 'late' };
export const WEEKLY_SHIFT_TIMES = {
  early: { start: '08:30', end: '16:30' },
  late: { start: '16:30', end: '00:30' },
};
// How long into the shift the reminder comes, in minutes: 2 hours unless the person chooses
// another time from FIRST to LAST in STEP steps (GD-19, GD-42). A reminder never comes after
// LATEST, so a night shift's reminder stays on the same guideline day (GD-43). A late run of the
// sender still sends it up to REMINDER_LATE_LIMIT_MINUTES after, but no later.
export const SHIFT_REMINDER_AFTER = {
  DEFAULT: 120,
  FIRST: 30,
  LAST: 240,
  STEP: 30,
  LATEST: '23:30',
};
export const REMINDER_LATE_LIMIT_MINUTES = 180;
// The reminder settings, synced like any entry (note = JSON { on, daysOff, offTime, afterStart }).
export const REMINDER_ENTRY_ID = 'guideline-of-day-reminder';
// Days-off reminders come at one time the user chooses, on the hour (GD-23).
export const DAYS_OFF_REMINDER_TIME = { DEFAULT: '10:00', FIRST_HOUR: 7, LAST_HOUR: 21 };

/* ---------- Skills log (feature 30, docs/skills-log.md) ---------- */

// The Skills tab home (the tracker) and the entry form.
export const SKILLS_HASH = 'skills';
export const SKILL_LOG_HASH = 'skills-log';
// The shortcuts on the app's own icon (feature 54, manifest.webmanifest): each opens its form.
export const LOG_JOB_SHORTCUT = 'log-job';
export const ADD_DEBRIEF_SHORTCUT = 'add-debrief';
// "Entry saved", in the form's place after a save (SK-BV).
export const SKILL_SAVED_HASH = 'skills-saved';
// One saved entry to read (feature 51, SK-CQ): #skills-entry/<entry id>.
export const SKILL_ENTRY_HASH = 'skills-entry';
// An entry locks this long after it is first saved, and a form still open then can be saved once, up
// to an hour late (feature 51, src/entryLock.js).
export const LOCK_AFTER_MS = 24 * 60 * 60 * 1000;
export const LATE_SAVE_MS = 60 * 60 * 1000;
// Entries from before feature 51 all lock at this moment. AT ITS RELEASE set it to 24 hours after the
// release, here and in private.entry_locks_at (supabase/schema.sql and its change file): plan 8.10.
export const OLD_ENTRIES_LOCK_AT = '2026-12-29T17:30:00+13:00';
// Each entry is one extra entry (prefix + its own id, note = JSON), so it syncs, stays private to
// the learner (the entries table's row-level security) and needs no backend change (SK-K). A
// deleted entry keeps its id with an empty note, so the deletion reaches the learner's other phones.
export const SKILL_LOG_ENTRY_PREFIX = 'skill-log-';
export const SKILL_LOG_VERSION = 1;
// A mentoring debrief's entry in each person's skills log (feature 30, SK-AK): this prefix and the
// debrief's id, so it stays under the 40-character limit and is told apart from the learner's own.
export const DEBRIEF_ENTRY_PREFIX = `${SKILL_LOG_ENTRY_PREFIX}d`;
// The debrief form, opened from Mentoring's Debriefs: #skills-debrief/<new or the
// debrief's id>/<mentor id>:<mentee id> (SK-AK).
export const SKILLS_DEBRIEF_HASH = 'skills-debrief';
// A Job's patient details stay on this phone only (SK-K), by account, never in the database.
export const SKILL_PATIENTS_KEY = `${KEY_PREFIX}cpg-skill-patients-v1`;
// Jobs whose other person said they were not there, left as they are all the same (SK-BR), by account.
export const DECLINED_KEPT_KEY = `${KEY_PREFIX}cpg-declined-kept-v1`;
// Debriefs that reached this log after their mentoring link was removed, until answered (SK-CH), by account.
export const LATE_DEBRIEFS_KEY = `${KEY_PREFIX}cpg-late-debriefs-v1`;
// Who this person is working with today, filled in on new entries (SK-BS), by account.
// When each account's ask for a last name was put away (SK-CX, nameAsk.js).
export const NAME_ASK_KEY = `${KEY_PREFIX}cpg-name-ask-v1`;
export const CREW_TODAY_KEY = `${KEY_PREFIX}cpg-crew-today-v1`;
// What this phone's push subscription is used for, by account (src/pushUses.js).
export const PUSH_USES_KEY = `${KEY_PREFIX}cpg-push-uses-v1`;
// Kept when a sign-out ended this phone's notifications, so the next sign-in sets them up again (NT-E).
export const PUSH_ENDED_KEY = `${KEY_PREFIX}cpg-push-ended-v1`;
// Offers and answers about shared jobs not sent yet, by account (F35, sharedOutbox.js).
export const SHARED_OUTBOX_KEY = `${KEY_PREFIX}cpg-shared-outbox-v1`;
// A second tap this soon and this near (in px) is a double tap (F30, doubleTap.js), except on the
// buttons people do tap quickly.
export const SECOND_TAP_MS = 350;
export const SECOND_TAP_DISTANCE = 30;
export const REPEATED_TAP_ACTIONS = [
  'skills-entries-month',
  'skills-attempts',
  'draw-up-less',
  'draw-up-more',
  'streak-demo-tap', // the demo's rat, which has a double tap of its own
];
// Half-written forms, by account, on this phone only (F11, keptDrafts.js).
export const DRAFTS_KEY = `${KEY_PREFIX}cpg-half-written-v1`;
export const KEEP_DRAFTS_AFTER_MS = 400;
// Unfinished rounds, by account, on this phone only (feature 42, keptRounds.js), and for how long.
export const ROUNDS_KEY = `${KEY_PREFIX}cpg-unfinished-rounds-v1`;
export const KEEP_ROUND_FOR_MS = 7 * 24 * 60 * 60 * 1000;
export const ENTRY_TYPE = { JOB: 'job', SCENARIO: 'scenario', SIMULATION: 'sim' };
// The tracker's word and filter for each type (SK-J).
export const ENTRY_TYPE_NAMES = {
  job: { tab: 'Job', count: 'done', filter: 'Done' },
  scenario: { tab: 'Verbal scenario', count: 'talked through', filter: 'Talked through' },
  sim: { tab: 'Simulation', count: 'practised', filter: 'Practised' },
};
// On a Job (SK-E, amended 17 Dec 2026): on care, or the offsider, who is not in charge but
// mentoring the one on care.
export const CREW_POSITIONS = [
  { id: 'oncare', name: 'On care' },
  { id: 'offsider', name: 'Offsider' },
];
// Patient age bands (SK-L): a child picks a 7.2 table band (its heading in guideline 7.2, kept as
// `table`); 14-15 years has no column. Adults are 16 and over (1.2); older adults 65 and over (1.20).
export const CHILD_BAND = 'child';
export const CHILD_AGE_BANDS = [
  { id: 'under-1', name: 'Under 1', short: '<1', table: '5 kg / less than one year' },
  { id: '1', name: '1 year', short: '1', table: '10 kg / 1 year' },
  { id: '2-5', name: '2–5', table: '20 kg / 2-5 years' },
  { id: '6-10', name: '6–10', table: '30 kg / 6-10 years' },
  { id: '11-13', name: '11–13', table: '40 kg / 11-13 years' },
  { id: '14-15', name: '14–15', table: '' },
];
export const AGE_BANDS = [
  { id: CHILD_BAND, name: 'Child' },
  { id: '16-24', name: '16–24' },
  { id: '25-39', name: '25–39' },
  { id: '40-64', name: '40–64' },
  { id: '65-plus', name: '65+' },
];
export const SEXES = [
  { id: 'm', name: 'Male' },
  { id: 'f', name: 'Female' },
];
export const STATUS_CODES = ['0', '1', '2', '3', '4'];
// Outcomes (SK-M), from 1.6 Treatment and Referral Decisions, 1.24 and 1.15. Status at hospital
// is asked only after a transport to a facility by ambulance (SK-F).
export const OUTCOMES = [
  { id: 'ed', name: 'Transported to ED', toHospital: true },
  {
    id: 'facility',
    name: 'Transported to another facility (primary care, PCI, birthing unit)',
    toHospital: true,
  },
  { id: 'alternative', name: 'Alternative transport', toHospital: false },
  { id: 'community', name: 'Not transported, managed in the community', toHospital: false },
  { id: 'declined', name: 'Declined treatment or transport', toHospital: false },
  { id: 'died', name: 'Died or resuscitation stopped', toHospital: false },
];
export const SIMULATION_SETTINGS = [
  { id: 'station', name: 'Station training' },
  { id: 'course', name: 'Course' },
  { id: 'cpd', name: 'CPD day' },
];
// Most attempts one skill can be logged with in an entry.
export const MAX_SKILL_ATTEMPTS = 20;
// Free text in an entry (a complication, why a guideline was left, a medicine typed by hand).
export const MAX_SKILL_LOG_TEXT = 200;
// An entry's Additional notes (SK-AJ): longer than other free text, well inside the note limit.
export const MAX_SKILL_LOG_NOTES = 1000;
// Each debrief note kept in the entries themselves (no mentor link, SK-AS): shorter, so three of
// them, the notes and the lesson stay inside an entry's 5000 characters.
export const MAX_ENTRY_DEBRIEF_NOTE = 500;
// As many as a pair may have headings (MAX_HEADINGS), so a mentoring debrief keeps them all (SK-BU).
export const MAX_ENTRY_DEBRIEF_NOTES = 8;
// Memorable quotes in an entry (SK-BW), each up to MAX_SKILL_LOG_TEXT.
export const MAX_ENTRY_QUOTES = 5;
// Choosing skills or medicines shows this many favourites once this many jobs are logged (SK-AY).
export const FAVOURITES_SHOWN = 3;
export const FAVOURITES_AFTER_JOBS = 5;
// A list of entries shows this many before "Show all" (All entries ends with a whole day).
export const ENTRIES_SHOWN = 10;
// All entries: its two views, and the most dots a calendar day has before a number (SK-CS).
export const ENTRIES_VIEW = { LIST: 'list', CALENDAR: 'calendar' };
export const MAX_DAY_DOTS = 4;
export const AVERAGE_MONTH_MS = 30.44 * 24 * 60 * 60 * 1000;
// How a skill was done (SK-W): learner-rated. Since 21 Dec 2026 (owner) a skill supervised counts
// as done on a patient; one witnessed (stored as 'observed') counts as practice, marked witnessed.
export const SKILL_LEVELS = [
  { id: 'observed', name: 'Witnessed' },
  { id: 'help', name: 'Did it with direct help' },
  { id: 'supervised', name: 'Did it, supervised' },
  { id: 'own', name: 'Did it on my own' },
  { id: 'supervisor', name: 'I supervised it' },
];
export const SUPERVISOR_LEVEL = 'supervisor';
export const SUPERVISED_LEVEL = 'supervised';
export const WITNESSED_LEVEL = 'observed';
// How many jobs the Skills home's Recent activity shows (SK-AW).
export const RECENT_JOBS = 3;
// The Skill tracker's table (SK-BF): what it lists, its sorts, how far back jobs are counted, and how
// many logged rows show before "Show all".
export const PRACTICE_KIND = { MEDICINE: 'medicine', SKILL: 'skill', GUIDELINE: 'guideline' };
export const PRACTICE_SORT = { MOST: 'most', LEAST: 'least' };
export const PRACTICE_MONTHS = 12;
export const PRACTICE_ROWS_SHOWN = 10;
// The learner's own settings for the log, one more synced entry: practice targets (SK-Z). Its note is not an entry, so the tracker skips it.
export const SKILL_LOG_SETTINGS_ID = `${SKILL_LOG_ENTRY_PREFIX}settings`;
// The practice-target periods a learner can choose, in months (SK-Z).
export const TARGET_MONTHS = [1, 2, 3, 6, 12];
// The stats' date ranges (SK-AA): months back, 0 for everything.
export const STATS_RANGES = [
  { id: '3', name: '3 months', months: 3 },
  { id: '12', name: '12 months', months: 12 },
  { id: 'all', name: 'All', months: 0 },
];
// The stats' entries-per-month chart shows this many months.
export const STATS_MONTHS_SHOWN = 6;
// Shown when text with an NHI number would be saved or sent: there is no way to save it anyway (NH-A).
export const NHI_BLOCKED = (nhi) => ({
  question: 'This looks like an NHI number. Take it out to save.',
  detail: `Found: ${nhi}`,
  choices: [{ value: 'back', label: 'Go back and take it out' }],
});

// Asked before saving text that looks like it identifies someone (SK-AD).
export const IDENTIFIER_QUESTION = (reason) => ({
  question: 'This may identify someone',
  detail: `${reason} Entries keep no names, NHI, addresses or dates of birth.`,
  keepLabel: 'Go back and change it',
  goLabel: 'Save anyway',
});

// Asked before saving an entry that changed elsewhere since its form was opened (F33).
export const ENTRY_CHANGED_QUESTION = (wasDeleted) => ({
  question: wasDeleted ? 'This entry was deleted' : 'This entry has changed',
  detail: wasDeleted
    ? 'It was deleted on another phone since you opened it here. Saving brings it back.'
    : 'It was changed on another phone since you opened it here. Saving replaces that version with this one.',
  keepLabel: 'Don’t save yet',
  goLabel: 'Save this version',
});
// Asked before "Update now" opens the app afresh over a round or something typed (T11).
export const UPDATE_NOW_QUESTION = {
  question: 'Update now?',
  detail: 'You are in the middle of something that isn’t saved. Updating starts it again.',
  keepLabel: 'Finish first',
  goLabel: 'Update now',
};
// Asked before a new round takes the place of an unfinished one (feature 42, UF-C).
export const unfinishedRoundQuestion = ({ title, placeText }) => ({
  question: `You’re on ${placeText} in ${title}. Start a new one instead?`,
  detail: 'Starting a new one throws that one away.',
  keepLabel: 'Carry on',
  goLabel: 'Start new',
});
// Asked before another entry takes the place of an unfinished one (T11).
export const LEAVE_CHOICE = { SAVE: 'save', DRAFT: 'draft', STAY: 'stay', DROP: 'drop' };
/**
 * Asked by Close or Back on a log entry with something in it (SK-CJ). Only one choice says "save",
 * so it can't be mixed up with the draft; it is left out while there is not enough to save. Once the entry
 * has locked, a draft of changes could never be saved, so it is not offered (feature 51).
 */
export const LEAVE_ENTRY_QUESTION = ({ isSaved, isDebrief, canSave, isKept, isLocked = false }) => {
  const noun = isDebrief ? 'debrief' : 'entry';
  const save = {
    value: LEAVE_CHOICE.SAVE,
    label: isSaved ? 'Save my changes' : `Save ${noun} as it is`,
  };
  const draft = {
    value: LEAVE_CHOICE.DRAFT,
    label: isSaved ? 'Keep my changes as a draft' : 'Keep as a draft',
  };
  const detail = isSaved
    ? `A draft keeps your changes on this phone to finish later. The saved ${noun} stays as it was until you save.`
    : 'A draft stays on this phone, to finish later from the Skills tab.';
  const keptDetail = isKept ? detail : ''; // the demo keeps nothing on the phone
  const lockedDetail = `This ${noun} has just locked. Save your changes now, or they are lost.`;
  return {
    question: isSaved ? `You’ve changed this ${noun}` : `This ${noun} isn’t saved yet`,
    detail: isLocked ? lockedDetail : keptDetail,
    choices: [
      ...(canSave ? [save] : []),
      ...(isLocked ? [] : [draft]),
      { value: LEAVE_CHOICE.STAY, label: 'Keep writing' },
      { value: LEAVE_CHOICE.DROP, label: isSaved ? 'Undo my changes' : 'Delete', isLoss: true },
    ],
  };
};
export const UNFINISHED_ENTRY_QUESTION = {
  question: 'You have an unfinished entry',
  detail: 'Opening another one now loses what you have written in it.',
  keepLabel: 'Finish that one first',
  goLabel: 'Open the other one',
};
// Asked by Cancel on a verbal scenario's Finish form with something on it (NV-Z).
export const FINISH_CANCEL_QUESTION = {
  question: 'Cancel this form?',
  detail: 'Your ratings, ticks and notes on it will be lost, and the run is not saved.',
  keepLabel: 'Keep filling it in',
  goLabel: 'Lose them',
};
export const PATIENTS_CLEAR_QUESTION = {
  question: 'Clear all patient details?',
  detail:
    'The patient details of every job go from this phone. The entries themselves stay. This can’t be undone.',
  keepLabel: 'Keep them',
  goLabel: 'Clear them',
};

// Asked before an entry is deleted (UR-M's own box).
export const SKILLS_DELETE_QUESTION = {
  question: 'Delete this entry?',
  detail: 'It goes from every phone you use, and this can’t be undone.',
  keepLabel: 'Keep it',
  goLabel: 'Delete',
};
// Asked before a debrief is deleted (SK-AK): it goes from both people's mentoring space and logs.
export const DEBRIEF_DELETE_QUESTION = (name) => ({
  question: 'Delete this debrief?',
  detail: `It goes for both of you: from your mentoring space, your skills log and ${name}’s. This can’t be undone.`,
  keepLabel: 'Keep it',
  goLabel: 'Delete',
});
