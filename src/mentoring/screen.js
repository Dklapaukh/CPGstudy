/*
 * The mentoring space (feature 31, docs/mentoring.md), a screen of the app since MS-AH: pick the
 * mentor or mentee, then the pair's shared space, a section per address (#mentoring/goals). One
 * state object, one way to draw: every change calls render(). Items are rows of mentoring_items,
 * which only the two people of a link can reach (supabase/schema.sql); progress numbers come as
 * on the manager page. navigation.js opens it, events.js passes on the taps and typing while it
 * shows, and main.js reads it ahead once the app is open.
 * Depends on items.js, overview.js, view.js, address.js, seen.js, state.js, navigation.js,
 * screenTrail.js, mentorEvents.js, supabaseData.js, guidelines.js, logic.js, scenarioEdits.js,
 * scenarioSets.js, settingsState.js, manager/supabaseStats.js, the scenario content files and constants.js.
 */
import { state as appState } from '../state.js';
import { sections } from '../guidelines.js';
import { plural } from '../logic.js';
import { scenarios } from '../../content/scenarios.js';
import { scenarioEdits } from '../../content/scenario-edits.js';
import { liveScenarios } from '../scenarioEdits.js';
import { scenarioSets } from '../../content/scenario-sets.js';
import { scenarioSetEdits } from '../../content/scenario-set-edits.js';
import { liveSets, SCENARIO_SETS_EDIT_ID } from '../scenarioSets.js';
import { QUIZ_SECTION_NAME, MENTOR_CODE_MESSAGES, MAX_QUEUE_SIZE, MESSAGES } from '../constants.js';
import { debriefGuidelines } from '../debriefLog.js';
import { askFirst } from '../askFirst.js';
import { isSetUpSkipped, skipSetUp } from '../settingsState.js';
import { stoppedForNhi } from '../nhiBlock.js';
import { goBackTo, openLayer, closeLayer } from '../screenTrail.js';
import { route, signOut } from '../navigation.js';
import { syncNow } from '../sync.js';
import {
  readAllRows,
  changeRows,
  addRowOnce,
  changeItemIfSame,
  ItemChangedError,
  callDatabaseFunction,
  SignedOutError,
  AccountChangedError,
} from '../supabaseData.js';
import { saveFarewell, deleteFarewell } from '../farewells.js';
import {
  readMentorLinks,
  latestMentorLinks,
  noteSpaceRead,
  failureMessage,
  sendMentorCode,
  makeMentorCode,
  lastingMentorCode,
  forgetMentorCode,
} from '../mentorEvents.js';
import { statsFromSupabase, UNNAMED } from '../manager/supabaseStats.js';
import { KIND, itemBody, withCheckin, withAnswer, MAX_HEADINGS, MAX_STEPS } from './items.js';
import { progressCards, scenarioLists, scenarioLevel } from './overview.js';
import { pageHtml, sectionsFor, SUMMARY_SECTION, START_SIDE } from './view.js';
import { stepRowHtml } from './forms.js';
import { problemHtml } from './markup.js';
import { sectionOfAddress, sectionHref, OVERVIEW_SECTION } from './address.js';
import { newSections, pairKeyOf, pairRecord, withSectionSeen, readSeen, keepSeen } from './seen.js';

const PAIR_STORAGE_KEY = 'mentoring-pair';
// Asked in the app's own box (UR-M).
const DELETE_CHECK = {
  question: 'Delete this for both of you?',
  detail: 'This can’t be undone.',
  keepLabel: 'Keep',
  goLabel: 'Delete',
};
const PROGRESS_FAILED = 'Progress could not be loaded.';
const ITEM_CHANGED =
  'This was changed since you opened it. Save again to put yours in its place, or Cancel to see it.';
const ITEM_GONE = 'This was deleted since you opened it. Copy your text to add it as a new one.';
// Forms that add to an item rather than change what it says.
const FOLLOW_UPS = ['checkin', 'answer'];
// Asked before typing in a form is lost (MS-AI).
const LEAVE_CHECK = {
  question: 'Leave without saving?',
  detail: 'What you typed here will be lost.',
  keepLabel: 'Keep writing',
  goLabel: 'Leave',
};
// The history step held while a form has typing in it, so the phone's Back asks first (MS-AI).
const FORM_LAYER = 'mentoring-form';
// How long the read-ahead waits for a quiet moment, and the wait where the browser cannot say.
const QUIET_LIMIT_MS = 3000;
const QUIET_FALLBACK_MS = 1000;
const LEARN_MESSAGES = {
  ADDED: (count, whose) => `${plural(count, 'guideline')} added to ${whose}.`,
  NOTHING: (whose) =>
    `Nothing added to ${whose}: already there, or Learn next is full (${MAX_QUEUE_SIZE}).`,
  FAILED: 'That didn’t work. Check your signal and try again.',
};

const SPACE_GONE = (name) =>
  `You and ${name} are no longer linked, so this can’t be saved. Copy anything you want to keep.`;

const app = document.getElementById('app');

// No form open.
const NO_FORMS = { editing: '', editingFrom: '', adding: '', answering: '', problems: {} };

/**
 * Start mentoring as it opens: `side` is the open card (START_SIDE, '' for neither); a mentor's
 * `code` and whether it is being made; what a learner has `typed` and the `problem` with it.
 */
const closedStart = () => ({ side: '', code: '', isMakingCode: false, typed: '', problem: '' });

/** An empty space for `account`, as before anything is read. */
const emptySpace = (account = '') => ({
  account, // whose space this is; another account starts afresh
  message: '',
  isLoading: false,
  linksRead: false, // whether the links below have been read, so none means nobody is linked
  pairs: [], // [{ key, mentorId, menteeId, isMentor, other: { id, name } }]
  pairKey: '',
  section: OVERVIEW_SECTION,
  items: [], // the open pair's mentoring_items rows
  itemsFor: '', // the key of the pair whose items those are
  cards: null, // the Overview's progress cards once loaded
  scenarios: null, // the Scenarios section's { run, notRun } once loaded
  tracker: null, // the mentee's tracker once loaded, for the scenario level (MS-U)
  scenarioLevel: '', // the level chip picked in Scenarios, or '' for the mentee's own
  progressMessage: '',
  answering: '', // the id of the to-discuss item whose answer form is open
  learnMessages: {}, // what adding a debrief's guidelines to a list did, by debrief id
  problems: {}, // what is wrong with a form, by item id or kind
  editing: '', // the id of the item whose form is open
  editingFrom: '', // when that item was last changed as its form shows it (updated_at)
  adding: '', // the kind whose add form is open
  isSaving: false,
  start: closedStart(), // Start mentoring, with nobody linked (MS-AF)
});
// Memory only: nothing of a space is kept on the phone.
const state = emptySpace();
let readRun = 0; // counts the reads, so an older one that ends late is dropped
let currentRead = null; // the read under way, shared by whoever wants one
let changeCount = 0; // counts the saves, so a read begun before one never undoes it on screen
let isLayerOpen = false; // whether FORM_LAYER is open
let cachedContent = null;

/** Whether the mentoring space is on screen: its taps, forms and reading run only then. */
export const isMentoringShowing = () => Boolean(app.querySelector('.ms-page'));

/** Forgets the space, when its account is left or another opens. */
export function forgetMentoring(account = '') {
  Object.assign(state, emptySpace(account));
  readRun += 1;
  currentRead = null;
}

/** Starts afresh when the open account is not the one the space was read for. */
function matchAccount() {
  if (state.account !== appState.trackerKey) forgetMentoring(appState.trackerKey);
}

/** Whether the section can be shown to this person: one of theirs. */
const isKnownSection = (pair, sectionId) =>
  Boolean(pair) &&
  (sectionId === SUMMARY_SECTION ||
    sectionsFor(pair.isMentor).some((section) => section.id === sectionId));

/** What the progress cards need from the content, built once. */
function content() {
  if (cachedContent) return cachedContent;
  const studySections = sections.filter((section) => section.name !== QUIZ_SECTION_NAME);
  const medicines = sections.find((section) => section.name === QUIZ_SECTION_NAME);
  cachedContent = {
    studyGuidelines: studySections.flatMap((section) => section.items),
    medicines: medicines ? medicines.items : [],
    // Every guideline and medicine, for the debrief's guideline boxes (MS-P).
    guidelines: sections
      .flatMap((section) => section.items)
      .map((item) => ({ id: item.id, number: item.n, title: item.t })),
    scenarios: liveScenarios(scenarios, scenarioEdits),
  };
  // The benchmark sets by level (SC-L), with the editors' changes, for the scenario level.
  cachedContent.sets = liveSets(
    scenarioSets,
    scenarioSetEdits[SCENARIO_SETS_EDIT_ID],
    cachedContent.scenarios.map((scenario) => scenario.id),
  );
  return cachedContent;
}

/** The open pair, or null. */
const currentPair = () => state.pairs.find((pair) => pair.key === state.pairKey) || null;

/** The pairs from my_mentor_links() rows: 'mentee' rows are people I mentor. */
function pairsFromLinks(links, me) {
  return links.map((link) => {
    const isMentor = link.relation === 'mentee';
    const [mentorId, menteeId] = isMentor ? [me, link.person] : [link.person, me];
    return {
      key: pairKeyOf(mentorId, menteeId),
      mentorId,
      menteeId,
      isMentor,
      other: { id: link.person, name: String(link.name || '').trim() || UNNAMED },
    };
  });
}

/** The key of the pair open last time on this browser, or '' (none, or another account's). */
function rememberedPairKey() {
  try {
    const key = localStorage.getItem(PAIR_STORAGE_KEY) || '';
    return key.split(':').includes(state.account) ? key : '';
  } catch {
    return ''; // storage blocked: start with the first person
  }
}

/** Keeps the open pair for next time on this browser. */
function rememberPair() {
  try {
    localStorage.setItem(PAIR_STORAGE_KEY, state.pairKey);
  } catch {
    // storage blocked: the first person opens next time, which is fine
  }
}

/** The ids of the last-open pair, enough to read its space before the links are known, or null. */
function rememberedPair() {
  const key = rememberedPairKey();
  if (!key) return null;
  const [mentorId, menteeId] = key.split(':');
  return { key, mentorId, menteeId, isMentor: mentorId === state.account };
}

/** Runs a request: { ok: true, reply }, or { ok: false, message, signedOut }. */
async function attempt(work) {
  try {
    return { ok: true, reply: await work() };
  } catch (error) {
    const signedOut = error instanceof SignedOutError;
    const isOther = error instanceof AccountChangedError;
    return {
      ok: false,
      signedOut,
      message: isOther ? MESSAGES.ACCOUNT_CHANGED : failureMessage(error),
    };
  }
}

/**
 * Handles a failed request: a sign-in that ended goes to the app's sign-in screen, anything else
 * shows its message. Quiet when the space is not showing (reading ahead, offline).
 */
function showFailure(result) {
  if (!isMentoringShowing()) return;
  state.message = result.message;
  if (result.signedOut) signOut(result.message);
}

/** Reads the space, or waits for the read already under way. */
function readAll(readLinks) {
  if (!currentRead) {
    const reading = loadAll(readLinks).finally(() => {
      if (currentRead === reading) currentRead = null;
    });
    currentRead = reading;
  }
  return currentRead;
}

/**
 * Reads the links, then the open pair's space. `readLinks` gives the links (from the database,
 * or those the app has just read).
 */
async function loadAll(readLinks = readMentorLinks) {
  readRun += 1;
  const run = readRun;
  state.isLoading = true;
  state.message = '';
  renderUnlessTyping();
  // The pair open last time is read together with the links, not after them (MS-AG).
  const expected = currentPair() || rememberedPair();
  const early = expected && { key: expected.key, reading: readSpace(expected) };
  const result = await attempt(readLinks);
  if (run !== readRun) return; // a newer read, or another account, took over
  state.isLoading = false;
  if (!result.ok) {
    showFailure(result);
    renderUnlessTyping();
    return;
  }
  state.linksRead = true;
  state.pairs = pairsFromLinks(result.reply, state.account);
  if (state.pairs.length) forgetMentorCode();
  if (!currentPair()) state.pairKey = rememberedPairKey();
  if (!currentPair()) state.pairKey = (state.pairs[0] || {}).key || '';
  renderUnlessTyping();
  if (currentPair()) await loadSpace(early);
}

/** Reads a pair's items and the mentee's progress together: { items, progress, change }. */
async function readSpace(pair) {
  const change = changeCount;
  const [items, progress] = await Promise.all([loadItems(pair), readProgress(pair)]);
  return { items, progress, change };
}

/**
 * Shows the open pair's space once read. `early` is a read already under way, { key, reading },
 * used when it is for this pair. What is shown stays until the new arrives, unless it was another
 * pair's; a form with typing in it is never redrawn.
 */
async function loadSpace(early) {
  const pair = currentPair();
  const { account } = state;
  rememberPair();
  if (state.itemsFor !== pair.key) {
    Object.assign(state, { cards: null, scenarios: null, tracker: null, scenarioLevel: '' });
  }
  const isEarly = Boolean(early) && early.key === pair.key;
  const { items, progress, change } = await (isEarly ? early.reading : readSpace(pair));
  // Another person was picked meanwhile, or another account opened.
  if (state.account !== account || currentPair()?.key !== pair.key) return;
  state.progressMessage = progress.ok ? '' : PROGRESS_FAILED;
  // A mentee's own entries as they are now: a sync may have ended since the read began.
  if (progress.ok) showProgress(pair, pair.isMentor ? progress.reply : ownProgressRows());
  if (items.ok && change === changeCount) keepItems(pair, items.reply);
  else if (!items.ok) showFailure(items);
  renderUnlessTyping();
}

/** Puts a pair's items just read in the state, and tells the tab's dot about them (MS-AC). */
function keepItems(pair, items) {
  Object.assign(state, { items, itemsFor: pair.key });
  noteSpaceRead(pair.key, items);
}

/** The pair's items, oldest first. */
const loadItems = (pair) =>
  attempt(() =>
    readAllRows(
      `mentoring_items?select=*&mentor_id=eq.${pair.mentorId}&mentee_id=eq.${pair.menteeId}` +
        '&order=created_at',
      state.account,
    ),
  );

/** This person's own progress rows, as the database gives a mentor their mentee's. */
const ownProgressRows = () =>
  Object.entries(appState.entries).map(([id, { s, n, t }]) => ({
    user_id: state.account,
    id,
    s,
    n,
    t,
  }));

/** The mentee's progress rows: a mentor reads them as the manager page does; a mentee has them. */
async function readProgress(pair) {
  if (!pair.isMentor) return { ok: true, reply: [] }; // see ownProgressRows
  const address = `rpc/viewer_entries?select=user_id,id,s,n,t&user_id=eq.${pair.menteeId}`;
  return attempt(() => readAllRows(address, state.account));
}

/** Works out the progress cards and scenario lists from the mentee's rows. */
function showProgress(pair, rows) {
  const person = { id: pair.menteeId, name: '' };
  const [tracker] = statsFromSupabase([person], rows, []).trackers;
  Object.assign(state, {
    tracker,
    cards: progressCards(tracker, content()),
    scenarios: scenarioLists(tracker, content().scenarios),
  });
}

/** Greys, or gives back, a form's button while it is being saved. */
function showFormSaving(form, isSaving) {
  form.querySelectorAll('[type="submit"]').forEach((button) => (button.disabled = isSaving));
}

/**
 * Runs one change to the database, then reads the items again. Returns true when it worked. A
 * `form` being saved is not redrawn until it has worked, so a failure loses nothing typed.
 */
async function saveChange(work, form) {
  const pair = currentPair();
  const { account } = state;
  state.isSaving = true;
  changeCount += 1;
  if (form) showFormSaving(form, true);
  else render();
  const result = await attempt(work);
  if (state.account !== account) return false; // signed out meanwhile
  state.isSaving = false;
  changeCount += 1; // a read begun while it was being saved may have missed it
  if (!result.ok) {
    if (form && !result.signedOut) {
      showFormSaving(form, false);
      const hasGone = await hasSpaceGone(pair);
      showProblemInPlace(form, hasGone ? SPACE_GONE(pair.other.name) : result.message);
      return false;
    }
    showFailure(result);
    render();
    return false;
  }
  const items = await loadItems(pair);
  if (items.ok && currentPair()?.key === pair.key) keepItems(pair, items.reply);
  if (!form) renderUnlessTyping();
  return true;
}

/** Whether the link behind `pair` has ended since it was read, as when the other person leaves. */
async function hasSpaceGone(pair) {
  const links = await attempt(readMentorLinks);
  if (!links.ok) return false; // no signal: nothing more is known
  return !pairsFromLinks(links.reply, state.account).some(({ key }) => key === pair.key);
}

const itemAddress = (id) => `mentoring_items?id=eq.${encodeURIComponent(id)}`;
const findItem = (id) => state.items.find((item) => item.id === id);

/**
 * Adds a new item of `kind` with `body` to the open pair. The form keeps one id for it, so Save
 * pressed again after a lost reply still makes one item (T11). A pair has one set of debrief
 * headings, which the database itself sees to.
 */
function addItem(kind, body, form) {
  const { mentorId, menteeId } = currentPair();
  const row = { mentor_id: mentorId, mentee_id: menteeId, kind };
  if (kind === KIND.DEBRIEF_HEADINGS || !form) {
    const work = () =>
      changeRows('mentoring_items', 'POST', { ...row, body }, false, state.account);
    return saveChange(work, form);
  }
  form.dataset.newId = form.dataset.newId || crypto.randomUUID();
  const { newId: id } = form.dataset;
  const work = () => addRowOnce('mentoring_items', { id, ...row }, { body }, state.account);
  return saveChange(work, form);
}

/** Changes an item's fields (body, done). */
const changeItem = (id, fields, form) =>
  saveChange(() => changeRows(itemAddress(id), 'PATCH', fields, false, state.account), form);

/**
 * Saves an item's form, unless the other person changed the item since it was read (F33). The items
 * are then read again: a check-in or an answer is added to the newest version, and an edit says
 * so in the form, where a second Save replaces it. Returns true when saved.
 */
async function saveItemForm(item, kind, fields, form) {
  const isFollowUp = FOLLOW_UPS.includes(kind);
  const opened = { ...item, updated_at: (!isFollowUp && state.editingFrom) || item.updated_at };
  let isChanged = false;
  const work = (version, changes) => () =>
    changeItemIfSame(version, changes, state.account).catch((error) => {
      if (!(error instanceof ItemChangedError)) throw error;
      isChanged = true;
    });
  const saved = await saveChange(work(opened, fields), form);
  if (!saved || !isChanged) return saved;
  const newest = findItem(item.id);
  state.editingFrom = newest ? newest.updated_at : '';
  if (newest && isFollowUp) {
    const again = { ...fields, body: builtBody(kind, formFields(form), newest).body };
    isChanged = false;
    if ((await saveChange(work(newest, again), form)) && !isChanged) return true;
  }
  showFormSaving(form, false);
  showProblemInPlace(form, newest ? ITEM_CHANGED : ITEM_GONE);
  return false;
}

/** The typed fields of a form, with numbered headings and structure rows gathered into lists. */
function formFields(form) {
  const fields = {};
  for (const element of form.elements) {
    const unchosen = element.type === 'radio' && !element.checked;
    if (element.type === 'checkbox') fields[element.name] = element.checked;
    else if (element.name && !unchosen) fields[element.name] = element.value;
  }
  fields.headings = [];
  for (let index = 0; index < MAX_HEADINGS; index++) {
    const heading = fields[`heading-${index}`];
    if (heading !== undefined) fields.headings.push(heading);
  }
  // A structure's rows (MS-T): step-0, step-1, … with a sub-step box each.
  fields.steps = [];
  for (let index = 0; index < MAX_STEPS; index++) {
    const text = fields[`step-${index}`];
    if (text !== undefined) fields.steps.push({ text, sub: fields[`sub-${index}`] === true });
  }
  return fields;
}

/** A sent form: a check-in, the debrief headings, or an item added or changed. */
async function submitItemForm(form) {
  const { form: kind, id } = form.dataset;
  const fields = formFields(form);
  const existing = id ? findItem(id) : null;
  if (stoppedForNhi(fields)) return;
  const isFollowUp = FOLLOW_UPS.includes(kind);
  const problemKey = isFollowUp ? `${kind}-${id}` : id || kind;
  const built = builtBody(kind, fields, existing);
  state.problems = { [problemKey]: built.problem || '' };
  if (built.problem) {
    showProblemInPlace(form, built.problem);
    return;
  }
  // An answer ticks the item off (MS-L).
  const changes = kind === 'answer' ? { body: built.body, done: true } : { body: built.body };
  const saved = existing
    ? await saveItemForm(existing, kind, changes, form)
    : await addItem(kind, built.body, form);
  if (!saved || !form.isConnected) return; // not saved, or already left
  Object.assign(state, NO_FORMS);
  render();
}

/**
 * Shows what is wrong with a form in the form itself, without redrawing the page, so everything
 * typed stays, rows added in place included (a structure lost its rows, 11 Dec 2026).
 */
function showProblemInPlace(form, problem) {
  form.querySelector('.ms-problem')?.remove();
  form.querySelector('.ms-form__buttons').insertAdjacentHTML('beforebegin', problemHtml(problem));
}

/** The body a sent form makes: { body } or { problem }. `existing` is the item being changed. */
function builtBody(kind, fields, existing) {
  if (kind === 'checkin') return withCheckin(existing.body, fields.text, fields.date);
  if (kind === 'answer') return withAnswer(existing.body, fields.text);
  if (kind === KIND.GOAL && existing) fields.checkins = existing.body.checkins;
  return itemBody(kind, fields);
}

/**
 * Adds a debrief's guidelines to learn to Learn next (MS-P, SK-AL): `who` is 'other', 'me' or
 * 'both'. The database function adds them to that person's list; their app picks it up.
 */
async function addToLearn(debriefId, who) {
  const pair = currentPair();
  const debrief = findItem(debriefId);
  const ids = debrief ? debriefGuidelines(debrief).learn : [];
  const people = [];
  if (who !== 'me') people.push({ id: pair.other.id, whose: `${pair.other.name}’s Learn next` });
  if (who !== 'other') people.push({ id: state.account, whose: 'your Learn next' });
  const lines = [];
  for (const person of people) {
    const result = await attempt(() =>
      callDatabaseFunction(
        'add_to_learn',
        { person: person.id, guideline_ids: ids },
        state.account,
      ),
    );
    if (!result.ok) lines.push(LEARN_MESSAGES.FAILED);
    else if (result.reply > 0) lines.push(LEARN_MESSAGES.ADDED(result.reply, person.whose));
    else lines.push(LEARN_MESSAGES.NOTHING(person.whose));
  }
  state.learnMessages = { ...state.learnMessages, [debriefId]: lines.join(' ') };
  render();
  if (who !== 'other') syncNow(); // this app's own Learn next has them at once
}

/**
 * Shows the section an address names (without its #), drawn at once from what has been read; on
 * arriving from another screen the space is read again. Called by route().
 */
export function openMentoring(address) {
  matchAccount();
  const isArriving = !isMentoringShowing();
  Object.assign(state, NO_FORMS, { section: sectionOfAddress(address) });
  if (isArriving) {
    Object.assign(state, {
      message: '',
      scenarioLevel: '',
      learnMessages: {},
      start: closedStart(),
    });
    const pair = currentPair();
    // A run or a guideline marked since is already in this phone's own progress.
    if (pair && !pair.isMentor && state.cards) showProgress(pair, ownProgressRows());
  }
  draw();
  if (isArriving) readAll();
}

/** Opens a section as a screen of its own, so the phone's Back returns to the one before (NV-R). */
function openSection(sectionId) {
  if (sectionId !== sectionOfAddress(location.hash.slice(1))) {
    history.pushState(null, '', sectionHref(sectionId));
  }
  route();
}

/** Coming back to the app reads the space again if it is showing, unless a form is open (MS-Z). */
export function rereadMentoring() {
  if (isMentoringShowing() && !state.isLoading && !isTyping()) readAll();
}

/**
 * After a sync: a mentee's progress is worked out from this phone's own entries, so it is shown
 * again when they changed it. Nothing else here changes with a sync.
 */
export function refreshMentoring() {
  const pair = currentPair();
  if (!pair || pair.isMentor || !isMentoringShowing()) return;
  const shown = JSON.stringify([state.cards, state.scenarios]);
  showProgress(pair, ownProgressRows());
  if (JSON.stringify([state.cards, state.scenarios]) !== shown) renderUnlessTyping();
}

/**
 * Reads the last-open pair's space once the app is open and quiet, so the Mentoring tab opens at
 * once (MS-AH). It waits for the first screen, uses the links the app reads anyway, and says
 * nothing when it fails: opening the tab reads again.
 */
export function readMentoringAhead() {
  if (!appState.isAccount) return;
  const read = () => {
    if (!appState.isAccount || !navigator.onLine) return;
    matchAccount();
    if (!state.itemsFor && !isMentoringShowing()) readAll(latestMentorLinks);
  };
  if (window.requestIdleCallback) window.requestIdleCallback(read, { timeout: QUIET_LIMIT_MS });
  else setTimeout(read, QUIET_FALLBACK_MS); // iPhones
}

/**
 * What's new for the open pair (MS-AC): marks the open section seen on this browser, then gives
 * the ids of the sections the other person has changed since. A space first opened here starts
 * from now, so nothing old shows as new.
 */
function newsOf(pair, section) {
  if (!pair || state.itemsFor !== pair.key) return new Set();
  const me = state.account;
  const kept = readSeen(me)[pair.key];
  const record = withSectionSeen(pairRecord(kept, state.items), state.items, section);
  if (record !== kept) keepSeen(me, pair.key, record);
  return newSections(state.items, me, record);
}

/** Draws the space from the state. */
function draw() {
  const pair = currentPair();
  const section = isKnownSection(pair, state.section) ? state.section : OVERVIEW_SECTION;
  app.innerHTML = pageHtml({
    ...state,
    section,
    news: newsOf(pair, section),
    level: state.tracker
      ? scenarioLevel(state.tracker, content().scenarios, content().sets, state.scenarioLevel)
      : null,
    guidelines: content().guidelines,
    me: state.account,
    isSetUpSkipped: Boolean(pair) && isSetUpSkipped(pair.menteeId), // the set-up card (MS-AN)
    myName: appState.label, // for the summary (MS-AE)
    pair,
  });
  dropFormLayer(); // nothing is typed in a page just drawn
}

/** Draws the space again after a change, only while it is showing. */
function render() {
  if (isMentoringShowing()) draw();
}

/** Draws what was read in the background, unless a form is open: it shows once that is closed. */
function renderUnlessTyping() {
  if (!isTyping()) render();
}

/* ---------- Typing that would be lost (MS-AI) ---------- */

/** Whether a form's box, tick or choice differs from how it was drawn. */
const isChanged = (element) =>
  element.type === 'checkbox' || element.type === 'radio'
    ? element.checked !== element.defaultChecked
    : 'defaultValue' in element && element.value !== element.defaultValue;

/** Whether something has been typed in a form of the space and not saved. */
const isTypedIn = (forms) =>
  [...app.querySelectorAll(`.ms-page ${forms}`)].some((form) => [...form.elements].some(isChanged));

/** Whether an item's form holds typing worth asking about (a mentor code is not). */
const hasTyping = () => isTypedIn('form[data-form]');

/** Whether a form is open, being typed in or being saved, so the page must not be redrawn. */
const isTyping = () =>
  Boolean(state.editing || state.adding || state.answering || state.isSaving) || isTypedIn('form');

/** Lets go of the history step held for a form. Resolves once done. */
function dropFormLayer() {
  if (!isLayerOpen) return Promise.resolve();
  isLayerOpen = false;
  return closeLayer(FORM_LAYER);
}

/** Whether opening the app afresh now would lose something typed in the space (updateState.js). */
export const hasMentoringTyping = () => isMentoringShowing() && hasTyping();

/** Holds a history step from the first thing typed, so the phone's Back asks before it is lost. */
function holdFormLayer() {
  if (isLayerOpen || !hasTyping()) return;
  isLayerOpen = true;
  openLayer(FORM_LAYER, askOnBack);
}

/** The phone's Back with something typed: asks, then goes back or carries on writing. */
async function askOnBack() {
  isLayerOpen = false; // Back has taken its step
  if (state.isSaving || !hasTyping() || (await askFirst(LEAVE_CHECK))) history.back();
  else holdFormLayer();
}

/** Asks before typing is lost to a tap. Resolves true when there is none, or they chose Leave. */
async function mayLeaveForm() {
  if (!state.isSaving && hasTyping() && !(await askFirst(LEAVE_CHECK))) return false;
  await dropFormLayer();
  return true;
}

/** Makes a one-time code for a learner to type (MS-AF), which stops any earlier one working. */
async function showCode() {
  const start = state.start;
  if (start.isMakingCode) return;
  Object.assign(start, { code: '', isMakingCode: true });
  render();
  const result = await attempt(() => makeMentorCode(state.account));
  Object.assign(start, { isMakingCode: false });
  if (result.ok) start.code = result.reply;
  else showFailure(result);
  if (state.start === start && start.side !== START_SIDE.LEARNER) render(); // they may be typing there
}

/** Keeps what is typed in the learner's box, as every redraw draws it afresh. */
function keepTypedCode() {
  const box = document.getElementById('mentor-code');
  if (box) state.start.typed = box.value;
}

/** Opens a card of Start mentoring, or closes the open one (MS-AM): the code, or the box for one. */
function toggleStartSide(element) {
  keepTypedCode();
  const { start } = state;
  const { side } = element.dataset;
  start.side = start.side === side ? '' : side;
  // The same code while it lasts: a new one would stop the one already given out.
  start.code = lastingMentorCode(state.account);
  state.message = '';
  render();
  if (start.side === START_SIDE.LEARNER) document.getElementById('mentor-code').focus();
  if (start.side === START_SIDE.MENTOR && !start.code) showCode();
}

/** Start mentoring's "Add my mentor" (MS-AF): the mentor's code, then their shared space. */
async function addMentor() {
  keepTypedCode();
  const { start } = state;
  const code = start.typed.trim();
  start.problem = '';
  if (!code) {
    start.problem = MENTOR_CODE_MESSAGES.CODE_NEEDED;
    render();
    return;
  }
  state.isSaving = true;
  render();
  const result = await attempt(() => sendMentorCode(code));
  state.isSaving = false;
  if (!result.ok) showFailure(result);
  else if (result.reply === null) start.problem = MENTOR_CODE_MESSAGES.CODE_NOT_FOUND;
  else {
    await loadAll(); // the shared space opens
    return;
  }
  render();
}

/** Deletes a farewell copy early (F23), or says why it could not. */
async function removeFarewell(id) {
  const result = await attempt(() => deleteFarewell(id));
  if (!result.ok) showFailure(result);
  render();
}

const ACTIONS = {
  'farewell-save': (element) => saveFarewell(element.dataset.id),
  'farewell-delete': (element) => removeFarewell(element.dataset.id),
  refresh: () => readAll(), // the "Try again" after progress could not be loaded, and Start mentoring's
  'show-code': showCode, // Start mentoring (MS-AF)
  'start-side': toggleStartSide, // and its two cards (MS-AM)
  print: () => window.print(), // the summary (MS-AE): print it, or save it as a PDF
  section: (element) => openSection(element.dataset.section),
  home: () => goBackTo(sectionHref(OVERVIEW_SECTION), true), // "‹ Home", the Overview
  add: (element) => {
    if (element.dataset.section) openSection(element.dataset.section);
    Object.assign(state, {
      adding: element.dataset.kind,
      editing: '',
      answering: '',
      problems: {},
    });
    render();
  },
  'skip-set-up': () => {
    skipSetUp(currentPair().menteeId);
    render();
  },
  answer: (element) => {
    Object.assign(state, { answering: element.dataset.id, editing: '', adding: '', problems: {} });
    render();
  },
  'cancel-answer': () => {
    Object.assign(state, { answering: '', problems: {} });
    render();
  },
  'scenario-level': (element) => {
    state.scenarioLevel = element.dataset.value;
    render();
  },
  // Adds an empty row to a structure's form in place, so what is typed stays (MS-T).
  'add-step': (element) => {
    const rows = element.closest('form').querySelector('.ms-steps-edit');
    const count = rows.children.length;
    if (count >= MAX_STEPS) return;
    rows.insertAdjacentHTML('beforeend', stepRowHtml(count, { text: '', sub: false }));
    rows.lastElementChild.querySelector('input').focus();
    if (count + 1 >= MAX_STEPS) element.hidden = true;
  },
  'add-to-learn': (element) => addToLearn(element.dataset.id, element.dataset.who),
  'cancel-add': () => {
    Object.assign(state, { adding: '', problems: {} });
    render();
  },
  edit: (element) => {
    const { id } = element.dataset;
    const editingFrom = findItem(id)?.updated_at || '';
    Object.assign(state, { editing: id, editingFrom, adding: '', problems: {} });
    render();
  },
  'cancel-edit': () => {
    Object.assign(state, { editing: '', problems: {} });
    render();
  },
  // The mentor confirms a debrief the mentee wrote (SK-AK): saved last by the mentor, so it counts.
  'confirm-debrief': (element) => changeItem(element.dataset.id, { done: true }),
  'toggle-done': (element) => {
    const item = findItem(element.dataset.id);
    if (item) changeItem(item.id, { done: !item.done });
  },
  delete: async (element) => {
    if (await askFirst(DELETE_CHECK)) {
      saveChange(() =>
        changeRows(itemAddress(element.dataset.id), 'DELETE', undefined, false, state.account),
      );
    }
  },
};

// Actions that keep or knowingly drop what is typed, so they never ask.
const NEVER_ASK = new Set(['add-step', 'print', 'cancel-add', 'cancel-edit', 'cancel-answer']);

/* ---------- What events.js passes on. Each returns true while the space is showing. ---------- */

/** A tap: a link out of the space or an action, asking first when typing would be lost. */
export function mentoringClick(event) {
  if (!isMentoringShowing()) return false;
  const link = event.target.closest('a[href]:not([target])');
  if (link) {
    const opensElsewhere = event.ctrlKey || event.metaKey || event.shiftKey;
    if (!isLayerOpen || opensElsewhere) return true; // followed as any link
    event.preventDefault();
    mayLeaveForm().then((mayLeave) => {
      if (mayLeave) location.href = link.href;
    });
    return true;
  }
  const element = event.target.closest('[data-action]');
  const action = element && ACTIONS[element.dataset.action];
  if (!action) return true;
  if (!isLayerOpen || NEVER_ASK.has(element.dataset.action)) action(element);
  else {
    mayLeaveForm().then((mayLeave) => {
      if (mayLeave) action(element);
    });
  }
  return true;
}

/** A sent form. */
export function mentoringSubmit(event) {
  if (!isMentoringShowing()) return false;
  if (state.isSaving) return true;
  if (event.target.id === 'add-mentor-form') addMentor();
  else if (event.target.dataset.form) submitItemForm(event.target);
  return true;
}

/** Typing in a form. */
export function mentoringInput() {
  if (!isMentoringShowing()) return false;
  holdFormLayer();
  return true;
}

/** Another person picked at the top. */
export function mentoringChange(event) {
  if (!isMentoringShowing()) return false;
  if (event.target.dataset.change === 'pair') pickPair(event.target);
  return true;
}

/** Opens the space with the person picked, asking first when typing would be lost. */
async function pickPair(select) {
  const pairKey = select.value;
  if (!(await mayLeaveForm())) {
    select.value = state.pairKey;
    return;
  }
  Object.assign(state, NO_FORMS, { pairKey, items: [], itemsFor: '' });
  render();
  loadSpace();
}
