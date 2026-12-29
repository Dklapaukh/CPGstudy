/*
 * All clicks, typing and key presses. Listeners are attached once to the app container and
 * find the button or box by its data-action or id, so redrawing a screen never re-attaches them.
 */
import { showPendingCelebration, demoStreakTap } from './views/streakView.js';
import { todayStreak, recordQuizFinished, forgetTodayForDemo } from './streakState.js';
import { state } from './state.js';
import { keepDraftsSoon } from './keptDrafts.js';
import {
  keepRoundsSoon,
  putRoundAway,
  dropKeptRound,
  unfinishedRound,
  carryOnRound,
} from './keptRounds.js';
import { ROUND_KINDS } from './roundKinds.js';
import { serverNow } from './clock.js';
import { clearPatients } from './skillsLogState.js';
import { accountClickActions, accountFormActions } from './accountEvents.js';
import { skillsClickActions, skillsInput, skillsChange, openNewestMonth } from './skillsEvents.js';
import { closeForm, formPulledDown } from './leaveForm.js';
import { startSheetDrag } from './views/sheetDrag.js';
import {
  runOfferClickActions,
  runForChange,
  redrawRunFor,
  isSendingRun,
  sendRunFrom,
} from './runOfferEvents.js';
import {
  customScenarioClickActions,
  customScenarioInput,
  customScenarioChange,
} from './customScenarioEvents.js';
import { renderSkillForm } from './views/skillsView.js';
import {
  showLogin,
  showSignup,
  showOverTracker,
  SIGN_IN_LAYER,
  returnToTracker,
  route,
  refreshScreen,
} from './navigation.js';
import {
  mentoringClick,
  mentoringSubmit,
  mentoringInput,
  mentoringChange,
  hasMentoringTyping,
} from './mentoring/screen.js';
import {
  listenForBackLinks,
  matchLayer,
  takeUpLayer,
  closeLayer,
  goBackTo,
} from './screenTrail.js';
import { renderSkills } from './views/skillsView.js';
import { renderList } from './views/listView.js';
import {
  recordEdit,
  showUndoBar,
  hideUndoBar,
  showSelectedStatus,
  showNotesArea,
  updateCommentHighlights,
  commentPointTexts,
  toggleCommentPoint,
  COMMENT_POINT_SELECTOR,
  toggleHeading,
  currentGuidelinePlace,
  redrawTestLink,
} from './views/detailView.js';
import {
  refreshQueueViews,
  shownRelatedIds,
  renderQueueScreen,
  showQueuePicker,
} from './views/queueView.js';
import { getQueue, saveQueue, tickOffQueuedGuideline } from './queueState.js';
import { saveMarkedTime, saveDoneTime, doneTime, keepDoneTime } from './markedState.js';
import { addToQueue, removeFromQueue } from './queue.js';
import { markJustChanged } from './motion.js';
import { makeSnippet, appendComment, commentRoom } from './comments.js';
import { getStatus, plural } from './logic.js';
import { scenarioById, renderScenario, renderScenarioList } from './views/scenarioView.js';
import { saveScenarioRun } from './scenarioRunState.js';
import {
  saveRunForMentee,
  menteeRunFailure,
  addRunToTimeline,
  runTimelineText,
} from './mentorEvents.js';
import { scoreOf, runForSaving, debriefHasContent } from './scenarioLogic.js';
import { applyUpdate } from './updateState.js';
import {
  startSession,
  revealAnswer,
  endSession,
  rateCurrentCard,
  saveQuizSetting,
  endSessionEarly,
  startPractice,
  answerPracticeCard,
} from './quizState.js';
import { renderQuizScreen } from './views/quizView.js';
import { TODAY_STUDY } from './todayStudy.js';
import {
  keepTodayGuideline,
  chooseAnotherGuideline,
  recordGuidelineOfDayDone,
} from './guidelineOfDayState.js';
import {
  startGuidelineQuiz,
  moveCardTo,
  moveCardBy,
  discardCard,
  returnCard,
  checkStep,
  tickChoice,
  pickChoice,
  nextStep,
  endGuidelineQuiz,
  quizzedGuidelines,
} from './guidelineQuizState.js';
import { renderGuidelineQuizScreen } from './views/guidelineQuizView.js';
import { renderSortQuizScreen } from './views/sortQuizView.js';
import { renderMedicineTestScreen } from './views/medicineTestView.js';
import { renderDrawUpScreen } from './views/drawUpView.js';
import { showMarks, startPlungerDrag, marksForKey } from './views/syringe.js';
import {
  bringBenchIntoView,
  showBench,
  startPlungerPull,
  volumeForKey,
} from './views/benchView.js';
import { SYRINGES } from './drawUpBench.js';
import { startPush } from './views/pushPad.js';
import { answersByMoving, saveAnswerBy } from './answerBy.js';
import { saveHand } from './handedness.js';
import {
  startDrawUp,
  currentDrawUpQuestion,
  pickPreparation,
  goToSyringe,
  pickBenchSyringe,
  tapBenchAmpoule,
  pullBenchTo,
  shakeBench,
  takeSecondOnBench,
  takeNewOnBench,
  giveOtherOnBench,
  readyBench,
  restartBench,
  setMarks,
  checkDrawUp,
  nextDrawUp,
  endDrawUp,
} from './drawUpState.js';
import {
  startMedicineTest,
  toggleTick,
  checkTicks,
  pickTestChoice,
  nextTestQuestion,
  repeatMedicineTest,
  endMedicineTest,
} from './medicineTestState.js';
import {
  startSortQuiz,
  placeNextItem,
  takeItemBack,
  checkSortQuiz,
  endSortQuiz,
} from './sortQuizState.js';
import { canReport, openReport } from './report.js';
import {
  askOrEnd,
  dropEndQuestions,
  guidelineQuizHasAnswers,
  medicineTestHasAnswers,
  drawUpHasAnswers,
  sortQuizHasAnswers,
} from './endCheck.js';
import { startCardDrag } from './views/dragCards.js';
import { startPieceDrag } from './views/sortDrag.js';
import { toggleLineSheet, closeLineSheet, startLineSheetDrag } from './views/lineSheet.js';
import { placesOf, glideFrom } from './views/glide.js';
import { askFirst } from './askFirst.js';
import { stoppedForNhi } from './nhiBlock.js';
import { tickPhone } from './phoneTick.js';
import { getTheAppClicks, offerAccount } from './getTheApp.js';
import { tourClicks } from './tour.js';
import { noticeAskClicks } from './noticeAsk.js';
import { openCommentPanel } from './views/commentPanel.js';
import {
  UPDATE_NOW_QUESTION,
  unfinishedRoundQuestion,
  FINISH_CANCEL_QUESTION,
  STATUS,
  MESSAGES,
  MARKED_ENTRY_PREFIX,
  PATIENTS_CLEAR_QUESTION,
  COMMENT_CONFIRMATION_MS,
  SEARCH_PAUSE_MS,
  GUIDELINE_QUIZ_HASH,
  MEDICINE_TEST_HASH,
  DRAW_UP_MIXED,
  QUIZ_HASH,
  DRAW_UP_HASH,
  SORT_QUIZ_HASH,
  MAX_QUEUE_SIZE,
  DEBRIEF_TEXTS,
  DEBRIEF_COMPETENCIES,
  RATED_ON,
  SCENARIOS_HASH,
  MAX_ENTRY_NOTE_LENGTH,
} from './constants.js';

const app = document.getElementById('app');
const byId = (id) => document.getElementById(id);

/* ---------- Make an account ---------- */

/** Back from Make an account: to the tracker behind it, or else the sign-in screen. */
function leaveSignup() {
  if (state.trackerKey) leaveSignIn();
  else showLogin();
}

/** The sign-in screen's own Back: to the tracker behind it. */
function leaveSignIn() {
  closeLayer(SIGN_IN_LAYER);
  returnToTracker();
}

/* ---------- Guideline list and guideline page ---------- */

/**
 * Review or Complete was pressed: records the status and, every time, the date it was marked.
 * With no notes yet, Review opens the notes at once (a review means something to record, owner
 * 8 Dec 2026); Complete leaves them behind "Add a note", so the keyboard does not cover the page.
 */
function changeStatus(button) {
  const id = state.currentGuideline.id;
  const before = statusSnapshot(id);
  // Tapping the selected button again clears the mark (UR-D).
  const status =
    button.dataset.status === before.status ? STATUS.INCOMPLETE : button.dataset.status;
  applyStatus(status);
  lastStatusChange = { id, before };
  showUndoBar(MESSAGES.STATUS_CHANGED[status]);
  if (status === STATUS.REVIEW && !byId('notes-input').value) focusNotes();
}

// The change the Undo bar would take back: the guideline and what it was before (UR-D).
let lastStatusChange = null;

/** What Undo needs to put back: the status, when it was marked and the Learn next list. */
function statusSnapshot(id) {
  const marked = state.entries[MARKED_ENTRY_PREFIX + id];
  return {
    status: getStatus(state.entries, id),
    markedAt: marked ? Number(marked.n) || 0 : 0,
    doneAt: doneTime(id),
    queue: getQueue(),
  };
}

/** Saves `status` for the open guideline; marking also dates it and ticks it off Learn next. */
function applyStatus(status) {
  const id = state.currentGuideline.id;
  if (status === STATUS.COMPLETE) saveDoneTime(id, Date.now());
  else keepDoneTime(id);
  recordEdit(status, byId('notes-input').value);
  if (status !== STATUS.INCOMPLETE) {
    saveMarkedTime(id, Date.now());
    recordGuidelineOfDayDone(id);
    tickOffQueuedGuideline(id);
  }
  showSelectedStatus(status);
  refreshQueueViews();
}

/**
 * Undo: puts back the status, the marked date and the Learn next list from before the last change.
 * A Guideline of the day it counted for stays counted.
 */
function undoStatus() {
  const change = lastStatusChange;
  lastStatusChange = null;
  hideUndoBar();
  if (!change || !state.currentGuideline || state.currentGuideline.id !== change.id) return;
  recordEdit(change.before.status, byId('notes-input').value);
  saveMarkedTime(change.id, change.before.markedAt);
  saveDoneTime(change.id, change.before.doneAt);
  if (JSON.stringify(getQueue()) !== JSON.stringify(change.before.queue)) {
    saveQueue(change.before.queue);
  }
  showSelectedStatus(change.before.status);
  refreshQueueViews();
}

/** "Update now": asks first when opening the app afresh would lose something (T11). */
async function updateNow() {
  const hasRound = Object.keys(ROUND_KINDS).some(unfinishedRound); // on now, or waiting
  if ((hasRound || hasMentoringTyping()) && !(await askFirst(UPDATE_NOW_QUESTION))) return;
  applyUpdate();
}

/** "Add a note" was tapped (or Review marked with no note): opens the notes box and moves to it. */
function focusNotes() {
  showNotesArea(true);
  byId('notes-input').focus();
}

// Long enough for a tap on a link or Back to leave the guideline first.
const NOTE_LEFT_MS = 300;

/**
 * The notes box was left: with an NHI number in it, and the guideline still open, the pop-up asks for it
 * to be taken out (NH-C). Someone who leaves the guideline is not held up: it was never saved.
 */
function checkNoteLeft(notes) {
  setTimeout(() => {
    if (notes.isConnected && document.activeElement !== notes) stoppedForNhi(notes.value);
  }, NOTE_LEFT_MS);
}

/* ---------- Review queue ---------- */

/** Saves a new review queue and redraws the parts of the screen that show it. */
function changeQueue(newQueue) {
  saveQueue(newQueue);
  refreshQueueViews();
}

/**
 * Adds guidelines to Learn next. Each one added shows its ✓ with a bump once (UR-G), and the home card's count
 * bumps the next time it is drawn (plan 14 item 11, docs/motion.md).
 */
function addGuidelinesToQueue(guidelineIds) {
  if (!state.isAccount) {
    offerAccount(MESSAGES.LEARN_NEXT_NEEDS_ACCOUNT);
    return;
  }
  const before = getQueue();
  const after = addToQueue(before, guidelineIds);
  after
    .filter((item) => !before.some((old) => old.id === item.id))
    .forEach((item) => markJustChanged(`queue-added:${item.id}`));
  if (after.length > before.length) markJustChanged('queue-count');
  changeQueue(after);
}

const addGuidelineToQueue = (button) => addGuidelinesToQueue([button.dataset.id]);
/** Opens or closes the Learn next screen's picker; Back closes it too. */
function openQueuePicker(isOpen) {
  showQueuePicker(isOpen);
  matchLayer('queue-picker', isOpen, () => showQueuePicker(false));
}

/** A guideline was tapped in the Learn next screen's picker: closes it and adds the guideline (UR-H). */
const pickForQueue = (button) => {
  openQueuePicker(false);
  addGuidelinesToQueue([button.dataset.guideline]);
};
const addAllRelatedToQueue = () => addGuidelinesToQueue(shownRelatedIds());
/* ---------- Scenarios ---------- */

/** Picks a level on the Scenarios screen and redraws it. */
function setScenarioLevel(level) {
  state.scenarioLevel = level;
  renderScenarioList();
}

/** Opens or closes the Finish form of the scenario on screen. */
function showScenarioDebrief(scenarioId) {
  if (!scenarioId) state.scenarioDraft = null; // saved, or cancelled
  state.scenarioDebriefId = scenarioId;
  const scenario = scenarioById(state.scenarioReturn);
  if (scenario) renderScenario(scenario);
}

/** The rating ticked for each competency (null when left blank), in DEBRIEF_COMPETENCIES order. */
function readCompetencyRatings() {
  return DEBRIEF_COMPETENCIES.map((competency, index) => {
    const ticked = app.querySelector(`input[name="rating-${index}"]:checked`);
    return ticked ? Number(ticked.value) : null;
  });
}

/** Cancel on the Finish form: asks first once something on it would be lost (NV-Z). */
async function cancelFinishForm() {
  const scenarioId = state.scenarioDebriefId;
  if (debriefHasContent(readDebrief()) && !(await askFirst(FINISH_CANCEL_QUESTION))) return;
  if (state.scenarioDebriefId === scenarioId) showScenarioDebrief(null);
}

/** The run the Finish form describes: struggled guidelines, level, ratings and notes. */
function readDebrief() {
  const texts = Object.fromEntries(
    DEBRIEF_TEXTS.map(([key]) => [key, byId(`scenario-debrief-${key}`).value.trim()]),
  );
  return {
    at: serverNow(), // as the database checks it, and orders runs by it, whoever's phone it was run on

    struggled: [...app.querySelectorAll('input[name="struggled"]:checked')].map((box) => box.value),
    rated: RATED_ON.COMPETENCIES,
    ratings: readCompetencyRatings(),
    level: byId('scenario-debrief-level').value,
    ...texts,
  };
}

/** Keeps what is typed in the open Finish form in the state, so a redraw or reload loses nothing (F11). */
function noteFinishForm() {
  if (!state.scenarioDebriefId || !byId('scenario-debrief-level')) return;
  const mentee = byId('scenario-run-for')?.value || '';
  const person = isSendingRun() ? state.runPerson : null; // who it is sent to (CS-I)
  state.scenarioDraft = {
    ...readDebrief(),
    scenarioId: state.scenarioDebriefId,
    mentee,
    ...(person ? { person } : {}),
  };
}

/**
 * Shows What next in place of Finish, with `message` above it, and brings it into view;
 * `celebrate` plays any streak power-up once the screen is redrawn.
 */
function showRunSaved(scenarioId, message, celebrate = false) {
  state.scenarioSavedId = scenarioId; // the redraw offers what next in place of Finish
  showScenarioDebrief(null);
  if (celebrate) showPendingCelebration();
  byId('scenario-queue-message').textContent = message;
  const whatNext = byId('scenario-what-next');
  whatNext.scrollIntoView({ block: 'center' }); // the form was long: bring the choices into view
  whatNext.focus({ preventScroll: true });
}

/**
 * Saves a run a mentor ran for their mentee to the mentee's progress (MV-M), with a line on the
 * pair's Timeline (MS-AD). Nothing changes on
 * this phone (no streak day, Learn next or level). The form stays, with why, if it fails.
 */
async function saveRunForMenteeFrom(button, scenario, run, mentee) {
  const name = byId('scenario-run-for').selectedOptions[0].textContent;
  const message = byId('scenario-queue-message');
  button.disabled = true;
  message.textContent = `Saving to ${name}…`;
  try {
    await saveRunForMentee(mentee, scenario.id, runForSaving(run));
  } catch (error) {
    button.disabled = false;
    message.textContent = `${menteeRunFailure(error)} The run is not saved yet.`;
    return;
  }
  // One chosen on the Scenarios screen stays for the next run (CS-H).
  if (state.runFor?.scenarioHash !== SCENARIOS_HASH) state.runFor = null;
  state.scenarioSavedForSelf = false; // the run is the mentee's, so not logged in these Skills
  // The run goes on the pair's Timeline too (MS-AD); the run itself is saved either way.
  const onTimeline = await addRunToTimeline(mentee, runTimelineText(scenario.title)).then(
    () => ' Added to your Timeline together.',
    () => ' It could not be added to your Timeline.',
  );
  showRunSaved(
    scenario.id,
    `Run saved to ${name}.${onTimeline}` +
      ' It shows on their phone at its next sync; ticked guidelines are not added to their Learn next.',
  );
}

/**
 * Saves the run with its debrief (ratings and notes), adds the ticked guidelines to Guidelines
 * to learn, says the score and how many guidelines fitted, and plays any streak power-up. A run
 * saved to a mentee goes to them instead (saveRunForMenteeFrom), and one for someone else is sent
 * to them as a request (sendRunFrom, CS-I).
 */
function saveScenarioDebrief(button) {
  const scenario = scenarioById(button.dataset.id);
  if (!scenario) return;
  const run = readDebrief();
  if (stoppedForNhi(DEBRIEF_TEXTS.map(([key]) => run[key]))) return;
  // Sent to someone else, a run is known by its time: pressed again after a lost reply, it keeps the
  // first press's, so the database takes it once (T11).
  if (byId('scenario-run-for')?.value) {
    button.dataset.at = button.dataset.at || run.at;
    run.at = Number(button.dataset.at);
  }
  if (isSendingRun()) {
    sendRunFrom(button, scenario, run, showRunSaved);
    return;
  }
  const mentee = byId('scenario-run-for')?.value;
  if (mentee) {
    saveRunForMenteeFrom(button, scenario, run, mentee);
    return;
  }
  const { struggled } = run;
  saveScenarioRun(scenario.id, run);
  state.scenarioSavedForSelf = true; // its What next offers a Skills entry (SK-B)
  if (run.level) state.scenarioLevel = run.level; // the Scenarios screen follows the learner (SC-X)
  const score = scoreOf(run.ratings);
  const before = getQueue();
  // The demo has no Learn next (GA-L); the run itself is saved as before.
  const after = state.isAccount ? addToQueue(before, struggled) : before;
  const added = after.length - before.length;
  if (added) {
    markJustChanged('queue-count');
    changeQueue(after);
  }
  const notAdded = state.isAccount
    ? struggled.filter((id) => !after.some((item) => item.id === id))
    : [];
  showRunSaved(
    scenario.id,
    'Run saved.' +
      (score === null ? '' : ` Score ${score}%.`) +
      (added ? ` Added ${plural(added, 'guideline')} to Learn next.` : '') +
      (notAdded.length
        ? ` ${plural(notAdded.length, 'guideline')} didn't fit (the list holds ${MAX_QUEUE_SIZE}).`
        : '') +
      (struggled.length && !state.isAccount
        ? ' With an account, the guidelines you ticked go to Learn next.'
        : ''),
    true,
  );
}
/** Shows the scenario again from the top, with Finish, for another run. */
function runScenarioAgain() {
  showScenarioDebrief(null);
  window.scrollTo(0, 0);
}
const removeGuidelineFromQueue = (button) =>
  changeQueue(removeFromQueue(getQueue(), button.dataset.id));

/**
 * Opens the comment panel for the point beside the tapped 💬 button. Saving adds the comment to
 * the notes; the panel also offers "Report a mistake in this point".
 */
function addComment(button) {
  const notes = byId('notes-input');
  if (!notes) return;
  const pointText = button.parentNode.querySelector('span');
  const text = pointText ? pointText.textContent.replace(/\s+/g, ' ').trim() : '';
  const snippet = makeSnippet(text, commentPointTexts());
  openCommentPanel({
    snippet,
    room: commentRoom(notes.value, snippet, MAX_ENTRY_NOTE_LENGTH),
    pointText: text,
    onSave: (comment) => saveComment(button, comment),
    returnFocusTo: button,
  });
}

/** Adds a comment from the panel to the notes and shows a tick on the point's button. */
function saveComment(button, comment) {
  const notes = byId('notes-input');
  if (!notes) return; // the person has left the guideline
  const pointText = button.parentNode.querySelector('span');
  const snippet = makeSnippet(pointText ? pointText.textContent : '', commentPointTexts());
  notes.value = appendComment(notes.value, snippet, comment);
  notes.dispatchEvent(new Event('input', { bubbles: true }));
  button.textContent = '✓';
  setTimeout(() => {
    button.textContent = '💬';
  }, COMMENT_CONFIRMATION_MS);
}

/**
 * Redraws a screen for the search text typed in `inputId`, keeping the caret where the person is
 * typing. Used by the list's search and the guideline pickers.
 */
function redrawForSearch(inputId, render) {
  const input = byId(inputId);
  if (!input) return; // the person has left the screen
  const hadFocus = document.activeElement === input;
  const caret = input.selectionStart;
  render();
  if (!hadFocus) return;
  const newInput = byId(inputId);
  if (!newInput) return;
  newInput.focus();
  try {
    newInput.setSelectionRange(caret, caret);
  } catch {
    // Some input types refuse a caret position. The caret then stays at the end.
  }
}

/**
 * Records the search text as typed and redraws the list once typing has paused, so that the
 * list is not rebuilt for every keystroke.
 */
function changeSearchText(input) {
  state.searchText = input.value;
  clearTimeout(state.searchTimer);
  state.searchTimer = setTimeout(
    () => redrawForSearch('search-input', renderList),
    SEARCH_PAUSE_MS,
  );
}

// The screen each guideline picker is on, redrawn when its search text changes (item 22).
const PICKER_SCREENS = {
  'guideline-quiz': () => renderGuidelineQuizScreen(),
  'sort-first': () => renderSortQuizScreen(),
  'queue-add': () => renderQueueScreen(true),
  'skills-skill': renderSkillForm,
  'skills-medicine': renderSkillForm,
  'skills-guideline': renderSkillForm,
  'skills-learn': renderSkillForm,
  'skills-person': renderSkillForm,
  'skills-entries': () => {
    openNewestMonth();
    renderSkills();
  },
  'skills-practice': renderSkills,
  'run-person': redrawRunFor,
};

/** Records a guideline picker's search text and redraws its screen once typing has paused. */
function changePickerSearch(input) {
  const name = input.dataset.picker;
  if (!PICKER_SCREENS[name]) return;
  state.pickerSearch[name] = input.value;
  clearTimeout(state.searchTimer);
  state.searchTimer = setTimeout(
    () => redrawForSearch(input.id, PICKER_SCREENS[name]),
    SEARCH_PAUSE_MS,
  );
}

/* ---------- Back during a round (NV-R, NV-T) ---------- */

/** True while a round is on, and not already on its way back to the guideline that opened it. */
const isRoundOn = (round) => Boolean(round && !round.isLeaving);

// Each round's layer: its screen, whether one is on, and End as its button does it.
const ROUNDS = {
  quiz: { hash: QUIZ_HASH, isOn: () => isRoundOn(state.quiz), end: 'quiz-end' },
  'guideline-quiz': {
    hash: GUIDELINE_QUIZ_HASH,
    isOn: () => isRoundOn(state.guidelineQuiz),
    end: 'guideline-quiz-end',
  },
  'sort-quiz': { hash: SORT_QUIZ_HASH, isOn: () => isRoundOn(state.sortQuiz), end: 'sort-end' },
  'medicine-test': {
    hash: MEDICINE_TEST_HASH,
    isOn: () => isRoundOn(state.medicineTest),
    end: 'test-end',
  },
  'draw-up': { hash: DRAW_UP_HASH, isOn: () => isRoundOn(state.drawUp), end: 'draw-up-end' },
};

/**
 * Runs a change to a round, then keeps Back in step: a round started on its own start screen is a
 * layer over it, and Back there is End (asking first when there are answers, NV-M).
 */
function withRoundLayer(name, change) {
  const round = ROUNDS[name];
  const wasOn = round.isOn();
  change();
  if (wasOn && !round.isOn()) closeLayer(name);
  else if (!wasOn && round.isOn()) openRoundLayer(name);
}

/** The layer of the round now on. */
function openRoundLayer(name) {
  // The step under the layer keeps its scroll to itself, or Back would move the round when it only asks.
  history.scrollRestoration = 'manual';
  matchLayer(name, true, backFromRound(name));
  history.scrollRestoration = 'auto';
}

/** What Back does during a round: End, and still on after End asked, it holds its place again. */
const backFromRound = (name) => () => {
  pressEnd(ROUNDS[name].end, true);
  if (ROUNDS[name].isOn()) openRoundLayer(name);
};

/**
 * A round started from another screen (Today's study, "Quiz this guideline", "Test this medicine")
 * has its layer too, once its screen shows, so Back there is End as well.
 */
function holdShownRound() {
  if (history.state?.layer) return; // on a step of a layer now gone: screenTrail.js steps past it
  const shown = shownRound();
  if (shown) openRoundLayer(shown);
}

/** The name of the round on, when its screen is the one showing. */
const shownRound = () =>
  Object.keys(ROUNDS).find(
    (name) => location.hash === `#${ROUNDS[name].hash}` && ROUNDS[name].isOn(),
  );

/**
 * As holdShownRound, for a round the app opened on again after the phone reloaded it (feature 42):
 * the step it was on is still in the history, so its layer takes that step back.
 */
export function holdReopenedRound() {
  const shown = shownRound();
  if (shown && history.state?.layer) takeUpLayer(shown, backFromRound(shown));
  else holdShownRound();
}

/** True while a round on now is asking "End now?". */
const isAskingToEnd = () =>
  [state.guidelineQuiz, state.sortQuiz, state.medicineTest, state.drawUp].some(
    (round) => round && round.endAsked,
  );

/**
 * End, by its button, the Back at the top or the phone's Back (`isBack`): its question shows in the
 * bar at the foot (NV-X), so nothing moves. Once it shows, only its End ends the round: another Back
 * leaves it asking (NV-U).
 */
function pressEnd(action, isBack) {
  if (isBack && isAskingToEnd()) return;
  clickActions[action]();
}

/** Ends a round: back to the guideline that opened it (`place`, or null), else its start screen. */
const endOrReturn = (round, place, end) => () => {
  if (!place) return end();
  round.isLeaving = true; // it stays drawn until the guideline shows, which ends it (route)
  return goBackTo(`#${place.guidelineId}`);
};

/* ---------- Unfinished rounds (feature 42, keptRounds.js) ---------- */

/** "Keep for later" in End's question: the round waits, and its screen is left as by End. */
function keepRoundForLater({ dataset }) {
  const { round: name } = dataset;
  putRoundAway(name);
  state[ROUND_KINDS[name].field].endAsked = true; // answered: End does not ask again
  clickActions[ROUNDS[name].end]();
}

/** Carries on with an unfinished round, from its start screen or from anywhere else. */
function carryOn(name) {
  const { hash, returnField } = ROUND_KINDS[name];
  const isHere = location.hash === `#${hash}`;
  if (returnField) {
    const isOnGuideline = !isHere && state.currentGuideline?.id === location.hash.slice(1);
    state[returnField] = isOnGuideline ? currentGuidelinePlace() : null;
  }
  if (isHere) {
    state.sortPicking = false; // one still on, with Change guideline open over it
    CHANGE_ROUND[name](() => carryOnRound(name), true)();
    return;
  }
  carryOnRound(name);
  location.hash = hash;
}

/**
 * Wraps an action that starts a new round of a kind: with one unfinished it asks first, and Start
 * new throws that one away. Put away without choosing, nothing changes.
 */
const startingNew = (name, start) => (element) => {
  const unfinished = unfinishedRound(name);
  if (!unfinished) return start(element);
  return askFirst(unfinishedRoundQuestion(unfinished)).then((isNew) => {
    if (isNew === null) return;
    if (!isNew) carryOn(name);
    else {
      dropKeptRound(name);
      start(element);
    }
  });
};

/** Closes the "Change guideline" picker of Pick the guideline: Back's way out of it. */
function closeSortPicker() {
  state.sortPicking = false;
  renderSortQuizScreen();
}

/* ---------- Medicines quiz ---------- */

/** Runs a change to the quiz session, then redraws the quiz screen. */
const changeQuiz = (change) => (element) => {
  withRoundLayer('quiz', () => change(element));
  renderQuizScreen();
  showPendingCelebration();
};
/**
 * Runs `answer`, which redraws the screen and so removes the button used. When answers are by moving
 * the focus then goes to what a keyboard or screen reader needs next (`selector`: the answer, the
 * next card), which is read out. Its outline shows only for someone using the keyboard.
 */
function answerThenFocus(answer, selector) {
  const isByKeyboard = Boolean(document.querySelector(':focus-visible'));
  answer();
  if (!answersByMoving()) return;
  app.querySelector(selector)?.focus({ preventScroll: true, focusVisible: isByKeyboard });
}

/** A Medicines quiz action that ends on a card, which then has the focus. */
const changeQuizCard = (change) => (element) => {
  answerThenFocus(() => changeQuiz(change)(element), '.quiz-card');
};

/** How sure you are, pushed or tapped, turns the card over (DD-J, DD-Z). */
const sayHowSure = (level) => {
  if (!state.quiz) return;
  revealAnswer(level, answersByMoving());
  markJustChanged('quiz-card-turned');
};

/**
 * Wraps a change that marks answers (a pick, Check), so the next drawing shows the marks and the
 * verdict arriving once (plan 14 items 12 and 14, MO-E and MO-F).
 */
const marking = (change) => (element) => {
  markJustChanged('answer-marked');
  change(element);
};

/* ---------- Guideline quiz ---------- */

// What glides after a change (MO-H): guideline quiz cards still being ordered, Pick the guideline
// pieces; each is matched across the redraw by its data-card or data-sort-item index.
const MOVABLE_CARDS = '.order-card[data-card]';
const SORT_PIECES = '[data-sort-item]';

/**
 * Runs a change to the guideline quiz, then redraws it. `toTop` scrolls to the top for a new
 * step; moving a card keeps the scroll position so the list does not jump under the finger.
 */
const changeGuidelineQuiz =
  (change, toTop = false) =>
  (element, places = placesOf(MOVABLE_CARDS, 'card')) => {
    withRoundLayer('guideline-quiz', () => change(element));
    const scrollY = window.scrollY;
    renderGuidelineQuizScreen();
    window.scrollTo(0, toTop || !state.guidelineQuiz ? 0 : scrollY);
    // A card moved with the arrows, put aside or dropped glides to its new place (MO-H).
    if (!toTop) glideFrom(places, MOVABLE_CARDS, 'card');
    showPendingCelebration();
  };
const cardIndexOf = (button) => Number(button.dataset.card);

/** A "Pick the guideline" action: changes the round, redraws, then plays any streak power-up. */
const changeSortQuiz =
  (change, toTop = false) =>
  (element, places = placesOf(SORT_PIECES, 'sortItem')) => {
    withRoundLayer('sort-quiz', () => change(element));
    matchLayer('sort-picker', state.sortPicking, closeSortPicker);
    const scrollY = window.scrollY;
    renderSortQuizScreen();
    window.scrollTo(0, toTop || !state.sortQuiz ? 0 : scrollY);
    // A piece put in a box, or taken back, glides there (MO-H).
    if (!toTop) glideFrom(places, SORT_PIECES, 'sortItem');
    showPendingCelebration();
  };

/** A Medicine test action: changes the test, redraws, then plays any streak power-up. */
const changeMedicineTest =
  (change, toTop = false) =>
  (element) => {
    withRoundLayer('medicine-test', () => change(element));
    const scrollY = window.scrollY;
    renderMedicineTestScreen();
    window.scrollTo(0, toTop || !state.medicineTest ? 0 : scrollY);
    showPendingCelebration();
  };
const optionIndexOf = (button) => Number(button.dataset.option);

/** Starts the test of the medicine chosen in the dropdown. */
function startChosenMedicineTest() {
  const select = byId('medicine-test-choice');
  if (!select) return;
  state.medicineTestChoice = select.value;
  startMedicineTest(select.value);
}

/** A "Draw up the dose" action: changes the round, redraws, then plays any streak power-up. */
const changeDrawUp =
  (change, toTop = false) =>
  (element) => {
    withRoundLayer('draw-up', () => change(element));
    const scrollY = window.scrollY;
    renderDrawUpScreen();
    window.scrollTo(0, toTop || !state.drawUp ? 0 : scrollY);
    showPendingCelebration();
  };

/** Pulls the plunger to a mark. Only the syringe is changed, so a drag or a focus is not lost. */
function pullPlungerTo(marks) {
  const question = currentDrawUpQuestion();
  if (question) showMarks(question, setMarks(marks));
}

/** Changes the bench of a dose drawn up by hand, and only what changed on the screen. */
function changeBenchBy(change) {
  const question = currentDrawUpQuestion();
  if (!question?.isByHand) return;
  change(state.drawUp.bench);
  showBench(question, state.drawUp.bench);
}

/**
 * A bench change that may bring back the shelf of syringes: the screen is drawn again only when it
 * does, so a button that changed nothing else keeps the focus.
 */
const changeToShelf = (change) => (button) => {
  changeBenchBy(change);
  if (state.drawUp?.bench.size === 0) changeDrawUp(() => {})(button);
};
const takeSecondOnScreen = changeToShelf(takeSecondOnBench);
const takeNewOnScreen = changeToShelf(takeNewOnBench);

/** − or +: the plunger one stop or one mark down (-1) or up (1). */
function nudgePlunger(direction) {
  if (!currentDrawUpQuestion()?.isByHand) pullPlungerTo(state.drawUp.marks + direction);
  else changeBenchBy(({ size, volume }) => pullBenchTo(volume + direction * SYRINGES[size].stop));
}

/** Starts the doses of the medicine chosen in the dropdown. */
function startChosenDrawUp() {
  const select = byId('draw-up-choice');
  if (!select) return;
  state.drawUpChoice = select.value;
  startDrawUp(select.value);
}

/** A key on the syringe moves the plunger, as on any slider. */
function moveSyringeByKey(event) {
  if (event.target.closest('[data-plunger]')) {
    const volume = volumeForKey(event.key, state.drawUp.bench);
    if (volume === null) return;
    event.preventDefault();
    changeBenchBy(() => pullBenchTo(volume));
    return;
  }
  const question = event.target.closest('[data-syringe]') && currentDrawUpQuestion();
  if (!question) return;
  const marks = marksForKey(event.key, state.drawUp.marks, question.scale);
  if (marks === null) return;
  event.preventDefault();
  pullPlungerTo(marks);
}

/** Starts the guideline tapped in the picker, and remembers it as the choice. */
function startChosenGuidelineQuiz(button) {
  state.guidelineQuizChoice = button.dataset.guideline;
  startGuidelineQuiz(button.dataset.guideline);
}

/** Starts a guideline picked at random, and marks it in the picker for next time. */
function startRandomGuidelineQuiz() {
  const all = quizzedGuidelines();
  const picked = all[Math.floor(Math.random() * all.length)];
  state.guidelineQuizChoice = picked.id;
  startGuidelineQuiz(picked.id);
}

/**
 * Today's study (item 18, NV-O): starts the quiz its button names. The Medicines quiz opens a
 * session straight away; a guideline quiz starts a play of its guideline. Back returns to
 * Activities, where the button then names the next pick.
 */
function startTodayStudy(button) {
  if (button.dataset.kind === TODAY_STUDY.MEDICINES) {
    startSession();
    location.hash = QUIZ_HASH;
    return;
  }
  startTodayGuidelineQuiz(button);
}

/** Today's study's guideline quiz. */
const startTodayGuidelineQuiz = startingNew('guideline-quiz', (button) => {
  state.guidelineQuizReturn = null;
  state.guidelineQuizChoice = button.dataset.guideline;
  startGuidelineQuiz(button.dataset.guideline);
  location.hash = GUIDELINE_QUIZ_HASH;
});

/** A Guideline of the day choice that changes the card: saves it, then redraws the screen. */
const changeGuidelineOfDay = (change) => () => {
  change();
  refreshScreen();
};

/**
 * "Quiz this guideline" on a guideline: remembers where the student is on the page, starts that
 * guideline's quiz and opens the quiz screen. Coming back is handled by route().
 */
function quizOpenGuideline() {
  if (!state.currentGuideline) return;
  state.guidelineQuizReturn = currentGuidelinePlace();
  state.guidelineQuizChoice = state.currentGuideline.id;
  startGuidelineQuiz(state.currentGuideline.id);
  location.hash = GUIDELINE_QUIZ_HASH;
}

/**
 * Starts a medicine guideline's Medicine test (MT-H): as quizOpenGuideline, at the chosen
 * practice level or at the level given ('' for every card, MT-I, MT-J).
 */
const testMedicineFromGuideline = startingNew('medicine-test', (level) => {
  if (!state.currentGuideline) return;
  state.medicineTestReturn = currentGuidelinePlace();
  state.medicineTestChoice = state.currentGuideline.id;
  startMedicineTest(state.currentGuideline.id, Math.random, level);
  location.hash = MEDICINE_TEST_HASH;
});

/**
 * "Test this medicine": starts the test, or, when the practice level misses some of the
 * medicine's cards, opens or closes the choice of level (MT-I, MT-J).
 */
function testOpenMedicine(button) {
  const offer = document.getElementById('test-offer');
  if (!offer) {
    testMedicineFromGuideline();
    return;
  }
  offer.hidden = !offer.hidden;
  button.setAttribute('aria-expanded', String(!offer.hidden));
}

/**
 * The answer to "What is your practice level?" under "Test this medicine" (PL-B): saves it,
 * then starts the test, or opens the choice of each level's test when that level misses cards.
 */
function testSetLevel(button) {
  saveQuizSetting('practiceLevel', button.dataset.level);
  redrawTestLink();
  testOpenMedicine(document.querySelector('[data-action="test-this-medicine"]'));
}

/* ---------- Demo streak ---------- */

/**
 * Demo tracker, double tap on the rat: switches today's streak off (sad rat) or back on, which
 * plays the power-up as a finished quiz would. Lets the owner show the celebration on demand.
 */
function toggleDemoStreak() {
  if (todayStreak().isActive) {
    forgetTodayForDemo();
    renderList();
    return;
  }
  recordQuizFinished();
  renderList();
  showPendingCelebration();
}

// How each kind's screen is changed and redrawn.
const CHANGE_ROUND = {
  'guideline-quiz': changeGuidelineQuiz,
  'medicine-test': changeMedicineTest,
  'sort-quiz': changeSortQuiz,
  'draw-up': changeDrawUp,
};

/* ---------- Ending a round (NV-M) ---------- */

// End asks first on a round with answers; pressing End again ends it. Any other action (an
// answer, Keep going) drops the question, so it never lingers on the screen.
const END_ACTIONS = new Set(['guideline-quiz-end', 'sort-end', 'test-end', 'draw-up-end']);
const dropOpenEndQuestions = () =>
  dropEndQuestions([state.guidelineQuiz, state.sortQuiz, state.medicineTest, state.drawUp]);
// Keep going: the click handler has already dropped the question; the wrapper redraws.
const keepGoing = (change) => change(() => {});

/** A guideline quiz card dropped by dragging: an answer, so any End question goes. */
const dropDraggedCard = (cardIndex, listName, position, places) =>
  changeGuidelineQuiz(() => {
    dropOpenEndQuestions();
    moveCardTo(cardIndex, listName, position);
  })(null, places);

/** The land let go past a line: how sure you are of the card (DD-J). */
const answerByPush = (level) => changeQuizCard(() => sayHowSure(level))();

/** Puts the current "Pick the guideline" piece on a guideline, with a light tick (MO-M). */
function placePiece(side) {
  placeNextItem(side);
  tickPhone();
}

/** A "Pick the guideline" piece dropped on a guideline's box: an answer, as dropDraggedCard. */
const dropDraggedPiece = (side, places) =>
  changeSortQuiz(() => {
    dropOpenEndQuestions();
    placePiece(side);
  })(null, places);

/* ---------- Listeners ---------- */

const clickActions = {
  ...accountClickActions,
  ...getTheAppClicks,
  ...tourClicks,
  ...noticeAskClicks,
  ...skillsClickActions,
  'skills-close': closeForm,
  ...runOfferClickActions,
  ...customScenarioClickActions,
  'switch-tracker': () => showOverTracker(showLogin),
  'show-signup': () => showOverTracker(showSignup),
  'signup-back': leaveSignup,
  'streak-demo-tap': () => demoStreakTap(toggleDemoStreak),
  'back-to-tracker': leaveSignIn,
  // A search result found by its text: the link opens the guideline, at the line (UR-L).
  'jump-to-match': (row) => {
    state.searchJump = { id: row.getAttribute('href').slice(1), text: state.searchText };
  },
  'set-filter': (element) => {
    state.filter = element.dataset.filter;
    renderList();
  },
  'set-status': changeStatus,
  'undo-status': undoStatus,
  'focus-notes': focusNotes,
  'add-to-queue': addGuidelineToQueue,
  'add-all-to-queue': addAllRelatedToQueue,
  'remove-from-queue': removeGuidelineFromQueue,
  'queue-picker-open': () => {
    openQueuePicker(true);
    app.querySelector('.queue-picker')?.scrollIntoView?.();
  },
  'queue-picker-close': () => openQueuePicker(false),
  'queue-pick': pickForQueue,
  'scenario-level': (button) => setScenarioLevel(button.dataset.value),
  'patients-clear': async () => {
    if (!(await askFirst(PATIENTS_CLEAR_QUESTION))) return;
    clearPatients();
    refreshScreen();
  },
  'scenario-finish': () => showScenarioDebrief(state.scenarioReturn),
  'scenario-finish-cancel': cancelFinishForm,
  'scenario-finish-save': saveScenarioDebrief,
  'scenario-run-again': runScenarioAgain,
  comment: addComment,
  'toggle-heading': toggleHeading,
  'line-sheet-toggle': toggleLineSheet,
  'quiz-start': changeQuiz(startSession),
  'quiz-sure': changeQuizCard((button) => sayHowSure(Number(button.dataset.level))),
  'quiz-rate': changeQuizCard((button) => {
    markJustChanged('quiz-card-next');
    rateCurrentCard(button.dataset.rating);
  }),
  'quiz-end': changeQuiz(endSessionEarly),
  'quiz-answer-by': (button) => {
    saveAnswerBy(button.dataset.answerBy);
    renderQuizScreen();
  },
  'quiz-finish-done': changeQuiz(endSession),
  'quiz-practise': changeQuiz(() => {
    const select = byId('quiz-practice-medicine');
    if (select) startPractice(select.value);
  }),
  'quiz-practice-answer': changeQuizCard((button) => {
    markJustChanged('quiz-card-next');
    answerPracticeCard(button.dataset.rating);
  }),
  'round-keep-for-later': keepRoundForLater,
  'round-carry-on': ({ dataset }) => carryOn(dataset.round),
  'quiz-this-guideline': startingNew('guideline-quiz', quizOpenGuideline),
  'test-this-medicine': testOpenMedicine,
  'test-this-medicine-level': (button) => testMedicineFromGuideline(button.dataset.level),
  'test-this-medicine-set-level': testSetLevel,
  'today-study': startTodayStudy,
  'guideline-of-day-anyway': changeGuidelineOfDay(keepTodayGuideline),
  'guideline-of-day-another': changeGuidelineOfDay(chooseAnotherGuideline),
  'guideline-quiz-start': startingNew(
    'guideline-quiz',
    changeGuidelineQuiz(startChosenGuidelineQuiz, true),
  ),
  'guideline-quiz-random': startingNew(
    'guideline-quiz',
    changeGuidelineQuiz(startRandomGuidelineQuiz, true),
  ),
  'guideline-quiz-up': changeGuidelineQuiz((button) => moveCardBy(cardIndexOf(button), -1)),
  'guideline-quiz-down': changeGuidelineQuiz((button) => moveCardBy(cardIndexOf(button), 1)),
  'guideline-quiz-discard': changeGuidelineQuiz((button) => discardCard(cardIndexOf(button))),
  'guideline-quiz-return': changeGuidelineQuiz((button) => returnCard(cardIndexOf(button))),
  'guideline-quiz-check': changeGuidelineQuiz(marking(checkStep)),
  'guideline-quiz-pick': changeGuidelineQuiz(
    marking((button) => pickChoice(Number(button.dataset.choice))),
  ),
  'guideline-quiz-tick': changeGuidelineQuiz((button) => tickChoice(Number(button.dataset.choice))),
  'guideline-quiz-next': changeGuidelineQuiz(nextStep, true),
  'guideline-quiz-again': changeGuidelineQuiz(
    () => startGuidelineQuiz(state.guidelineQuiz.guidelineId),
    true,
  ),
  'guideline-quiz-end': changeGuidelineQuiz(() =>
    askOrEnd(
      state.guidelineQuiz,
      guidelineQuizHasAnswers,
      endOrReturn(state.guidelineQuiz, state.guidelineQuizReturn, endGuidelineQuiz),
    ),
  ),
  'guideline-quiz-keep': keepGoing(changeGuidelineQuiz),
  'sort-start': startingNew(
    'sort-quiz',
    changeSortQuiz(
      (button) => startSortQuiz(Number(button.dataset.count), button.dataset.first),
      true,
    ),
  ),
  'sort-place': changeSortQuiz((button) => placePiece(Number(button.dataset.side))),
  'sort-take-back': changeSortQuiz((button) => takeItemBack(Number(button.dataset.item))),
  'sort-check': changeSortQuiz(marking(checkSortQuiz), true), // its score is at the top (NV-Z)
  'sort-end': changeSortQuiz(() => askOrEnd(state.sortQuiz, sortQuizHasAnswers, endSortQuiz)),
  'sort-keep': keepGoing(changeSortQuiz),
  'sort-change-open': changeSortQuiz(() => (state.sortPicking = true), true),
  'sort-change-cancel': changeSortQuiz(() => (state.sortPicking = false), true),
  'sort-pick-first': startingNew(
    'sort-quiz',
    changeSortQuiz((button) => {
      const count = state.sortQuiz ? state.sortQuiz.ids.length : state.sortQuizCount;
      startSortQuiz(count, button.dataset.guideline);
    }, true),
  ),
  'test-start': startingNew('medicine-test', changeMedicineTest(startChosenMedicineTest, true)),
  'test-tick': changeMedicineTest((button) => toggleTick(optionIndexOf(button))),
  'test-check': changeMedicineTest(marking(checkTicks)),
  'test-pick': changeMedicineTest(marking((button) => pickTestChoice(optionIndexOf(button)))),
  'test-next': changeMedicineTest(nextTestQuestion, true),
  // A level button (MT-J) tests that level; the single Go again repeats the same one.
  'test-again': changeMedicineTest((button) => repeatMedicineTest(button.dataset.level), true),
  'test-end': changeMedicineTest(() =>
    askOrEnd(
      state.medicineTest,
      medicineTestHasAnswers,
      endOrReturn(state.medicineTest, state.medicineTestReturn, endMedicineTest),
    ),
  ),
  'test-keep': keepGoing(changeMedicineTest),
  'draw-up-mixed': startingNew(
    'draw-up',
    changeDrawUp(() => startDrawUp(DRAW_UP_MIXED), true),
  ),
  'draw-up-medicine': startingNew('draw-up', changeDrawUp(startChosenDrawUp, true)),
  'draw-up-prepare': changeDrawUp(marking((button) => pickPreparation(optionIndexOf(button)))),
  'draw-up-syringe': changeDrawUp(goToSyringe, true),
  'draw-up-hand': changeDrawUp((button) => saveHand(button.dataset.handChoice)),
  'draw-up-size': (button) => {
    changeDrawUp(() => pickBenchSyringe(Number(button.dataset.size)))(button);
    bringBenchIntoView();
  },
  'draw-up-ampoule': (button) => changeBenchBy(() => tapBenchAmpoule(button.dataset.ampoule)),
  'draw-up-shake': () => changeBenchBy(shakeBench),
  'draw-up-second': takeSecondOnScreen,
  'draw-up-new': takeNewOnScreen,
  'draw-up-ready': changeDrawUp(readyBench),
  'draw-up-other': changeDrawUp(giveOtherOnBench),
  'draw-up-restart': changeDrawUp(restartBench, true),
  'draw-up-less': () => nudgePlunger(-1),
  'draw-up-more': () => nudgePlunger(1),
  'draw-up-check': changeDrawUp(marking(() => checkDrawUp())),
  'draw-up-next': changeDrawUp(nextDrawUp, true),
  'draw-up-again': changeDrawUp(() => startDrawUp(state.drawUp.kind), true),
  'draw-up-end': changeDrawUp(() => askOrEnd(state.drawUp, drawUpHasAnswers, endDrawUp)),
  'draw-up-keep': keepGoing(changeDrawUp),
};

/** Typing in the search box or in the notes. */
function handleInput(event) {
  const { target } = event;
  if (mentoringInput()) return;
  if (skillsInput(target)) return;
  if (customScenarioInput(target)) return;
  if (event.target.id === 'search-input') changeSearchText(event.target);
  if (event.target.dataset.picker) changePickerSearch(event.target);
  if (event.target.id === 'notes-input') {
    recordEdit(getStatus(state.entries, state.currentGuideline.id), event.target.value);
    updateCommentHighlights();
    showNotesArea(true);
  }
}

/** A quiz setting or a picker changed. */
function handleChange(event) {
  const { target } = event;
  if (mentoringChange(event)) return;
  if (skillsChange(target) || runForChange(target)) return;
  if (customScenarioChange(target)) return;
  if (event.target.dataset.setting) {
    saveQuizSetting(event.target.dataset.setting, event.target.value);
    // The practice level is also on two other medicines screens: redraw whichever is open.
    if (event.target.closest('.medicine-test-screen')) renderMedicineTestScreen();
    else if (event.target.closest('.draw-up-screen')) renderDrawUpScreen();
    else renderQuizScreen();
  }
  // Remembered so a redraw (for example after a sync) keeps the medicine chosen.
  if (event.target.id === 'quiz-practice-medicine') state.practiceChoice = event.target.value;
  if (event.target.id === 'medicine-test-choice') state.medicineTestChoice = event.target.value;
  if (event.target.id === 'draw-up-choice') state.drawUpChoice = event.target.value;
}

/** Enter or Space on a folding heading, a key on the syringe, or Escape on an open guideline line. */
function handleKeydown(event) {
  if (event.key === 'Escape') closeLineSheet();
  const heading = event.target.closest && event.target.closest('[data-action="toggle-heading"]');
  if (heading && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    toggleHeading(heading);
  }
  if (event.target.closest) moveSyringeByKey(event);
}

/** Attaches every listener for the app container. Called once at start-up. */
export function attachEventListeners() {
  app.addEventListener('click', (event) => {
    if (mentoringClick(event)) return; // the mentoring space has actions of its own
    const element = event.target.closest('[data-action]');
    // A tap on a guideline point (not a link in it) shows its 💬 button (item 23, CM-A).
    const point =
      !element && !event.target.closest('a') && event.target.closest(COMMENT_POINT_SELECTOR);
    if (point) toggleCommentPoint(point);
    if (!element || !clickActions[element.dataset.action]) return;
    if (END_ACTIONS.has(element.dataset.action)) {
      pressEnd(element.dataset.action, element.matches('.back-link'));
      return;
    }
    dropOpenEndQuestions();
    clickActions[element.dataset.action](element);
  });

  // Dragging a guideline quiz card by its grip (the arrows do the same without dragging).
  app.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('.order-grip')) return;
    startCardDrag(event, dropDraggedCard);
  });

  // Dragging the current "Pick the guideline" piece onto a guideline (the buttons do the same).
  app.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('[data-sort-drag]')) return;
    startPieceDrag(event, dropDraggedPiece);
  });

  // Pulling up the guideline's line after an answer (tapping it does the same, DD-N).
  app.addEventListener('pointerdown', (event) => {
    if (event.target.closest('.line-sheet__grip')) startLineSheetDrag(event);
  });

  // Pulling the log form down off the screen (Close does the same, but asks; SK-CJ).
  app.addEventListener('touchstart', (event) => startSheetDrag(event, formPulledDown), {
    passive: true,
  });

  // Pulling the syringe's plunger (the − and + buttons and the arrow keys do the same).
  app.addEventListener('pointerdown', (event) => {
    const question = event.target.closest('[data-syringe]') && currentDrawUpQuestion();
    if (question) startPlungerDrag(event, state.drawUp.marks, question.scale, pullPlungerTo);
    else if (event.target.closest('[data-plunger]'))
      startPlungerPull(event, state.drawUp.bench, (volume) =>
        changeBenchBy(() => pullBenchTo(volume)),
      );
  });

  // Pushing the land up to say how sure you are (DD-J).
  app.addEventListener('pointerdown', (event) => {
    if (event.target.closest('[data-push]')) startPush(event, answerByPush);
  });

  // The Supabase sign-in forms (accountEvents.js): sent here instead of reloading the page.
  app.addEventListener('submit', (event) => {
    event.preventDefault();
    if (mentoringSubmit(event)) return;
    const send = accountFormActions[event.target.id];
    if (send) send();
  });

  app.addEventListener('input', handleInput);
  app.addEventListener('focusout', ({ target }) => {
    if (target.id === 'notes-input') checkNoteLeft(target);
  });
  app.addEventListener('change', handleChange);
  // Whatever a tap or letter changed in a half-written form is kept on the phone (F11).
  ['input', 'change'].forEach((type) => app.addEventListener(type, noteFinishForm));
  ['input', 'change', 'click'].forEach((type) => app.addEventListener(type, keepDraftsSoon));
  // So is an answer or a move in a round (feature 42); a drag ends in a pointerup, not a click.
  ['click', 'pointerup', 'keyup'].forEach((type) => app.addEventListener(type, keepRoundsSoon));
  app.addEventListener('keydown', handleKeydown);

  // The toggle event does not bubble, so it is caught on the way down (capture).
  app.addEventListener(
    'toggle',
    (event) => {
      if (event.target.matches('details.section-group')) {
        state.openSections[event.target.dataset.section] = event.target.open;
      }
      if (event.target.matches('details.picker-group')) {
        state.openPickerGroups[event.target.dataset.pickerGroup] = event.target.open;
      }
    },
    true,
  );

  window.addEventListener('hashchange', () => {
    route();
    holdShownRound();
  });
  listenForBackLinks(app);

  // The update banner sits outside the app container (see views/updateView.js).
  byId('update-banner').addEventListener('click', (event) => {
    if (event.target.closest('[data-action="apply-update"]')) updateNow();
  });

  const reportFooter = byId('report-footer');
  reportFooter.hidden = !canReport();
  reportFooter.addEventListener('click', (event) => {
    if (event.target.closest('[data-action="report"]')) openReport();
  });
}
