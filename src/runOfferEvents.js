/*
 * The study app's handling of scenario runs sent as a request (feature 58, CS-I, docs/custom-scenarios.md): "Save this run
 * to" with its search for someone, on the Finish form and at the top of the Scenarios screen (CS-H), sending the
 * run, and the taps on the runs waiting for an answer.
 * Depends on state.js, runOffers.js, sharedJobsState.js, mentorEvents.js, customScenarioEvents.js, sync.js, askFirst.js,
 * logic.js, constants.js and the scenario views.
 */
import { state } from './state.js';
import {
  RUN_FOR_OTHER,
  syncRunOffers,
  waitingRuns,
  sentRuns,
  answerRun,
  isRunInRecord,
  sendRun,
  sendRunAgain,
  withdrawRun,
} from './runOffers.js';
import { loadCrewPeopleOnce, findByEmail } from './sharedJobsState.js';
import { menteeLinks } from './mentorEvents.js';
import { refreshCustomScenariosOnList } from './customScenarioEvents.js';
import { syncNow } from './sync.js';
import { askFirst } from './askFirst.js';
import { escapeHtml } from './logic.js';
import { SCENARIOS_HASH, SCENARIO_HASH_PREFIX } from './constants.js';
import { renderScenarioList, runForHtml, scenarioById } from './views/scenarioView.js';
import {
  answerMessageHtml,
  waitingCardsHtml,
  sentFoldHtml,
  RUN_SEARCH,
} from './views/runOffersView.js';

const byId = (id) => document.getElementById(id);
const isListShowing = () => location.hash === `#${SCENARIOS_HASH}`;
const SEARCH_BOX = 'run-person-search';
const NO_ACCOUNT = 'No account has that email. Check it with them, or ask them to make an account.';

/* ---------- Who a run is for ---------- */

/** The scenario whose Finish form is open, or null on the Scenarios screen (CS-H). */
const scenarioBeingFinished = () =>
  isListShowing() ? null : scenarioById(state.scenarioDebriefId) || null;

/** Redraws "Save this run to", in a Finish form or on the Scenarios screen, leaving the rest alone. */
export function redrawRunFor() {
  const field = byId('scenario-run-for-field');
  if (!field) return;
  const { id, selectionStart: caret } = document.activeElement || {};
  field.outerHTML = runForHtml(scenarioBeingFinished());
  if (id !== SEARCH_BOX || !byId(SEARCH_BOX)) return;
  byId(SEARCH_BOX).focus(); // typing goes on as the people arrive
  byId(SEARCH_BOX).setSelectionRange(caret, caret);
}

/** Keeps a mentee as who the run is for ('' for yourself), here or for whichever scenario is run next. */
function keepMentee(mentee) {
  const scenario = scenarioBeingFinished();
  const scenarioHash = scenario ? `${SCENARIO_HASH_PREFIX}${scenario.id}` : SCENARIOS_HASH;
  state.runFor = mentee ? { scenarioHash, mentee } : null;
}

/** Opens the search for someone else, or closes it. */
function chooseOther(isOther) {
  Object.assign(state, { runForOther: isOther, runPerson: null, runPersonFound: null });
  state.pickerSearch[RUN_SEARCH] = '';
  if (isOther) loadCrewPeopleOnce('', redrawRunFor); // drawn again as they arrive
  redrawRunFor();
}

/**
 * "Save this run to" changed: keep who it is, and show or hide the search. Chosen on the Scenarios screen
 * it is for whichever scenario is run next. True when it was that choice.
 */
export function runForChange(target) {
  if (target.id !== 'scenario-run-for') return false;
  const isOther = target.value === RUN_FOR_OTHER;
  keepMentee(isOther ? '' : target.value);
  if (isOther !== state.runForOther) chooseOther(isOther);
  return true;
}

/** Someone tapped in the search. A mentee's run is saved straight away, as when chosen in the list (MV-M). */
function pickPerson({ dataset: { person, name } }) {
  if ((menteeLinks() || []).some((mentee) => mentee.person === person)) {
    keepMentee(person);
    chooseOther(false);
    return;
  }
  state.runPerson = { person, name };
  redrawRunFor();
}

/** Looks up the whole email typed in the search. */
async function findPerson(button) {
  const text = (state.pickerSearch[RUN_SEARCH] || '').trim();
  button.disabled = true;
  const found = await findByEmail(text, '');
  if (!state.runForOther || state.runPerson) return; // chosen otherwise meanwhile
  state.runPersonFound = { text, value: found === null ? NO_ACCOUNT : found };
  redrawRunFor();
}

/* ---------- Sending a run ---------- */

/** True when Finish sends the run to someone else as a request. */
export const isSendingRun = () => byId('scenario-run-for')?.value === RUN_FOR_OTHER;

const howItWent = (name) => ({
  sent: `Sent to ${name}. It goes in their record once they add it. Ticked guidelines are not added to their Learn next.`,
  later: `Kept on this phone. It goes to ${name} once there is signal.`,
  refused: `It couldn’t be sent to ${name}. It is kept on this phone: see Sent, on Verbal scenarios.`,
});

/** Shows how sending went where the run was just finished, if that is still on screen. */
function sayUnderRun(scenarioId, text) {
  const isShowing = location.hash === `#${SCENARIO_HASH_PREFIX}${scenarioId}`;
  const line = byId('scenario-queue-message');
  if (isShowing && line && byId('scenario-what-next')) line.textContent = text;
}

/**
 * Sends a run to whoever was picked. Nothing changes on this phone (no streak day, Learn next or level), as for
 * a mentee. The form closes at once, as the run is kept on the phone until it has gone; one a full phone can't keep
 * stays in the form until it has. `showRunSaved(id, message)` shows What next.
 */
export async function sendRunFrom(button, scenario, run, showRunSaved) {
  const message = byId('scenario-queue-message');
  const person = state.runPerson;
  if (!person) {
    message.textContent = 'Choose who to send it to first. The run is not saved yet.';
    (byId(SEARCH_BOX) || byId('scenario-run-for')).focus();
    return;
  }
  const words = howItWent(person.name || 'them');
  const sending = `Sending to ${person.name || 'them'}…`;
  const { isKept, whenTried } = sendRun(person, scenario, run);
  button.disabled = true;
  message.textContent = sending;
  const finish = (text) => {
    state.scenarioSavedForSelf = false; // the run is theirs, so not logged in these Skills
    showRunSaved(scenario.id, text);
  };
  if (isKept) finish(sending);
  const outcome = await whenTried;
  if (isKept) sayUnderRun(scenario.id, words[outcome]);
  else if (outcome === 'sent') finish(words.sent);
  else {
    button.disabled = false;
    message.textContent =
      'It couldn’t be sent just now, and this phone is too full to keep it. The run is not saved yet: try again.';
  }
  syncRunOffers(redrawRunOffers, { isNow: true });
}

/* ---------- Runs waiting for an answer ---------- */

/** The app's own title for a scenario, or '' for one not on this phone. */
const titleOf = (id) => scenarioById(id)?.title || '';

/** Changes a message in place, only when it says something else, so it is read out once. */
function setMessage(id, content) {
  if (byId(id).innerHTML !== content) byId(id).innerHTML = content;
}

/** Redraws the runs to answer and those sent, if the Scenarios screen shows, leaving the rest alone. */
export function redrawRunOffers() {
  if (!isListShowing() || !byId('run-offers')) return;
  setMessage('run-offer-message', answerMessageHtml(titleOf));
  setMessage('run-sent-message', escapeHtml(state.runSentMessage));
  byId('run-offer-cards').innerHTML = waitingCardsHtml(titleOf);
  const isOpen = byId('run-sent').querySelector('details')?.open;
  byId('run-sent-fold').innerHTML = sentFoldHtml();
  const fold = byId('run-sent').querySelector('details');
  if (isOpen && fold) fold.open = true;
}

/** Says how an answer went at the top of the Scenarios screen, `scenarioId` being one to open. */
function sayAnswer(text, scenarioId = '') {
  state.runOfferMessage = { text, scenarioId };
  redrawRunOffers();
}

/** Puts the focus on a message, when the button used has gone with its card. */
const focusOn = (id) => byId(id)?.focus({ preventScroll: true });

/** The run is in the record: reads it to this phone, with its scenario if someone wrote that themselves, and says so. */
async function showAdded({ scenarioId }, title) {
  const me = state.trackerKey;
  await Promise.all([refreshCustomScenariosOnList([scenarioId]), syncNow()]);
  if (state.trackerKey !== me) return;
  state.runOfferMessage = { text: `${title} is in your record.`, scenarioId };
  const isFocused = document.activeElement?.id === 'run-offer-message';
  if (!isListShowing() || byId(SEARCH_BOX)) {
    redrawRunOffers();
    return;
  }
  renderScenarioList(); // its row now says Run
  if (isFocused) focusOn('run-offer-message');
}

/**
 * "Add to my record": says how it went, once the database has said so. One no longer waiting is in the record all the
 * same when an earlier answer got there and only its reply was lost.
 */
async function addRun({ dataset: { offer: id } }) {
  const offer = waitingRuns().find((run) => run.id === id);
  if (!offer) return;
  const me = state.trackerKey;
  const title = titleOf(offer.scenarioId) || offer.title;
  const { whenTried, whenHeard } = answerRun(id, true);
  sayAnswer(`Adding ${title}…`);
  focusOn('run-offer-message');
  let outcome = await whenTried;
  if (state.trackerKey !== me) return;
  if (outcome === 'later') {
    sayAnswer(`${title} goes in your record once there is signal.`);
    outcome = await whenHeard;
    if (state.trackerKey !== me) return;
  }
  if (outcome === 'refused') {
    sayAnswer(`${title} couldn’t be added just now. Try again later.`);
    return;
  }
  const isAdded = outcome === 'done' || (await isRunInRecord(offer));
  if (state.trackerKey !== me) return;
  if (isAdded) await showAdded(offer, title);
  else if (isAdded === false) sayAnswer('That run is no longer waiting, so nothing was added.');
  else
    sayAnswer(
      'That run is no longer waiting. Open the scenario to see whether it is in your record.',
    );
}

/** "No thanks", asked first, as the run is gone for good. */
async function declineRun({ dataset: { offer: id } }) {
  const offer = waitingRuns().find((run) => run.id === id);
  if (!offer) return;
  const isSure = await askFirst({
    question: 'Say no to this run?',
    detail: 'It is deleted for good, and nothing goes in your record.',
    keepLabel: 'Go back',
    goLabel: 'No thanks',
  });
  if (!isSure) return;
  const me = state.trackerKey;
  const { whenHeard } = answerRun(id, false);
  sayAnswer(`${titleOf(offer.scenarioId) || offer.title}, from ${offer.name}, was not added.`);
  focusOn('run-offer-message');
  if ((await whenHeard) === 'refused' && state.trackerKey === me) {
    sayAnswer('That couldn’t be done just now. Try again later.');
  }
}

/** Says what became of a run sent, under the button that was used. */
function saySent(text) {
  state.runSentMessage = text;
  redrawRunOffers();
  focusOn('run-sent-message');
}

/** "Withdraw", or "Delete" for one that could not go, asked first, as nobody can get it back. */
async function takeBackRun({ dataset: { offer: id } }) {
  const run = sentRuns().find((sent) => sent.id === id);
  if (!run) return;
  const isSure = await askFirst({
    question: run.refusal ? 'Delete this run?' : 'Withdraw this run?',
    detail: `It is deleted for good, and ${run.name} won’t get it.`,
    keepLabel: 'Keep it',
    goLabel: run.refusal ? 'Delete it' : 'Withdraw it',
  });
  if (!isSure) return;
  withdrawRun(id);
  saySent(`${run.title}, to ${run.name}, was ${run.refusal ? 'deleted' : 'withdrawn'}.`);
}

/** "Try again" for a run that could not go. */
async function sendAgain(button) {
  const { offer: id } = button.dataset;
  const run = sentRuns().find((sent) => sent.id === id);
  if (!run) return;
  button.disabled = true;
  await sendRunAgain(id);
  const now = sentRuns().find((sent) => sent.id === id);
  if (now?.refusal) saySent(`Not sent to ${run.name}. ${now.refusal}`);
  else saySent(now ? `It goes to ${run.name} once there is signal.` : `Sent to ${run.name}.`);
  syncRunOffers(redrawRunOffers, { isNow: true });
}

export const runOfferClickActions = {
  'run-person-pick': pickPerson,
  'run-person-find': findPerson,
  'run-person-clear': () => chooseOther(true),
  'run-people-again': () => chooseOther(true),
  'run-offer-add': addRun,
  'run-offer-decline': declineRun,
  'run-offer-withdraw': takeBackRun,
  'run-offer-again': sendAgain,
};

/** True when the Activities tab has news: a run to answer, or one sent that could not go. */
export const hasRunNews = () =>
  waitingRuns().length > 0 || sentRuns().some(({ refusal }) => refusal);
