/*
 * The mentoring space (mentoring.html, feature 31, docs/mentoring.md): sign in with a study app
 * account, pick the mentor or mentee, then the pair's shared space. One state object, one way to
 * draw: every change calls render(). Items are rows of mentoring_items, which only the two people
 * of a link can reach (supabase/schema.sql); progress numbers come as on the manager page.
 * Depends on items.js, overview.js, view.js, staffSupabase.js, supabaseData.js, theme.js,
 * guidelines.js, logic.js, scenarioEdits.js, scenarioSets.js, manager/supabaseStats.js,
 * content/scenarios.js, content/scenario-edits.js, content/scenario-sets.js,
 * content/scenario-set-edits.js and constants.js.
 */
import { applyTheme } from '../theme.js';
import { listenForPasswordToggles } from '../passwordField.js';
import { sections } from '../guidelines.js';
import { plural } from '../logic.js';
import { scenarios } from '../../content/scenarios.js';
import { scenarioEdits } from '../../content/scenario-edits.js';
import { liveScenarios } from '../scenarioEdits.js';
import { scenarioSets } from '../../content/scenario-sets.js';
import { scenarioSetEdits } from '../../content/scenario-set-edits.js';
import { liveSets, SCENARIO_SETS_EDIT_ID } from '../scenarioSets.js';
import { QUIZ_SECTION_NAME, MENTOR_CODE_MESSAGES, MAX_QUEUE_SIZE } from '../constants.js';
import { debriefGuidelines } from '../debriefLog.js';
import { askFirst } from '../askFirst.js';
import { noteScreen, goBackTo } from '../screenTrail.js';
import { readAllRows, changeRows, callDatabaseFunction, loadProfileName } from '../supabaseData.js';
import {
  startStaffGoogleSignIn,
  takeGoogleReturn,
  submitStaffSignIn,
  readStaffForm,
  isSignedIn,
  signedInUserId,
  staffTry,
} from '../staffSupabase.js';
import { statsFromSupabase, UNNAMED } from '../manager/supabaseStats.js';
import { KIND, itemBody, withCheckin, withAnswer, MAX_HEADINGS, MAX_STEPS } from './items.js';
import { progressCards, scenarioLists, scenarioLevel } from './overview.js';
import { pageHtml, sectionsFor, SUMMARY_SECTION } from './view.js';
import { stepRowHtml } from './forms.js';
import { problemHtml } from './markup.js';
import { readKept, keepSpace } from './kept.js';
import { newSections, pairRecord, withSectionSeen, readSeen, keepSeen } from './seen.js';

const PAIR_STORAGE_KEY = 'mentoring-pair';
// Asked in the app's own box (UR-M).
const DELETE_CHECK = {
  question: 'Delete this for both of you?',
  detail: 'This can’t be undone.',
  keepLabel: 'Keep',
  goLabel: 'Delete',
};
const PROGRESS_FAILED = 'Progress could not be loaded.';
// Old addresses: Sessions became the Timeline (MS-M).
const RENAMED_SECTIONS = { sessions: 'timeline' };
const LEARN_MESSAGES = {
  ADDED: (count, whose) => `${plural(count, 'guideline')} added to ${whose}.`,
  NOTHING: (whose) =>
    `Nothing added to ${whose}: already there, or Learn next is full (${MAX_QUEUE_SIZE}).`,
  FAILED: 'That didn’t work. Check your signal and try again.',
};

const app = document.getElementById('mentoring-app');
const state = {
  message: '',
  isLoading: false,
  emailValue: '', // refills the sign-in email box after a message
  pairs: [], // [{ key, mentorId, menteeId, isMentor, other: { id, name } }]
  myName: '', // this person's name, for the summary (MS-AE)
  pairKey: '',
  section: '',
  items: [], // the open pair's mentoring_items rows
  itemsFor: '', // the key of the pair whose items those are
  cards: null, // the Overview's progress cards once loaded
  scenarios: null, // the Scenarios section's { run, notRun } once loaded
  progressRows: [], // the rows the progress is worked out from, kept with the space
  tracker: null, // the mentee's tracker once loaded, for the scenario level (MS-U)
  scenarioLevel: '', // the level chip picked in Scenarios, or '' for the mentee's own
  progressMessage: '',
  answering: '', // the id of the to-discuss item whose answer form is open
  learnMessages: {}, // what adding a debrief's guidelines to a list did, by debrief id
  problems: {}, // what is wrong with a form, by item id or kind
  editing: '', // the id of the item whose form is open
  adding: '', // the kind whose add form is open
  isSaving: false,
  start: { code: '', problem: '' }, // Start mentoring, with nobody linked (MS-AF)
};
let cachedContent = null;

/** The section named in the address (#goals), else the Overview (on a phone, the home, MS-X). */
function sectionFromAddress() {
  const id = location.hash.slice(1);
  return id ? RENAMED_SECTIONS[id] || id : 'overview';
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
      key: `${mentorId}:${menteeId}`,
      mentorId,
      menteeId,
      isMentor,
      other: { id: link.person, name: String(link.name || '').trim() || UNNAMED },
    };
  });
}

/** The pair kept from last time on this browser, if it still exists. */
function rememberedPairKey() {
  try {
    const key = localStorage.getItem(PAIR_STORAGE_KEY) || '';
    return state.pairs.some((pair) => pair.key === key) ? key : '';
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

/** Handles a failed request: back to the sign-in form when signed out, else the message. */
function showFailure(result) {
  state.message = result.message;
  if (result.signedOut) state.pairs = [];
}

/** Reads the links, then the open pair's space. */
async function loadAll() {
  state.isLoading = true;
  state.message = '';
  render();
  // The pair open last time is read together with the links, not after them (MS-AG).
  const expected = currentPair();
  const early = expected && { key: expected.key, reading: readSpace(expected) };
  const result = await staffTry(() =>
    readAllRows('rpc/my_mentor_links?select=person,name,relation&order=name'),
  );
  state.isLoading = false;
  if (!result.ok) {
    showFailure(result);
    render();
    return;
  }
  state.pairs = pairsFromLinks(result.reply, signedInUserId());
  // The summary names both people (MS-AE); quiet when it fails, as it then says "you".
  staffTry(() => loadProfileName(signedInUserId())).then((name) => {
    if (name.ok) state.myName = String(name.reply || '').trim();
  });
  if (!currentPair()) state.pairKey = rememberedPairKey() || (state.pairs[0] || {}).key || '';
  render();
  if (currentPair()) await loadSpace(early);
}

/** Reads a pair's items and the mentee's progress rows together: [items, progress], see staffTry. */
const readSpace = (pair) => Promise.all([loadItems(pair), readProgress(pair)]);

/**
 * Shows the open pair's space once read, and keeps it for coming back (MS-AG). `early` is a read
 * already under way, { key, reading }, used when it is for this pair. What is shown stays until
 * the new arrives, unless it was another pair's.
 */
async function loadSpace(early) {
  const pair = currentPair();
  if (state.itemsFor !== pair.key) {
    Object.assign(state, { cards: null, scenarios: null, tracker: null, scenarioLevel: '' });
  }
  const isEarly = Boolean(early) && early.key === pair.key;
  const [items, progress] = await (isEarly ? early.reading : readSpace(pair));
  if (currentPair()?.key !== pair.key) return; // another person was picked meanwhile
  state.progressMessage = progress.ok ? '' : PROGRESS_FAILED;
  if (progress.ok) showProgress(pair, progress.reply);
  if (items.ok) Object.assign(state, { items: items.reply, itemsFor: pair.key });
  else showFailure(items);
  if (items.ok && progress.ok) keepOpenSpace();
  render();
}

/** Keeps the links and the open pair's space for coming back to the page. */
const keepOpenSpace = () =>
  keepSpace(signedInUserId(), {
    pairs: state.pairs,
    itemsFor: state.itemsFor,
    items: state.items,
    rows: state.progressRows,
  });

/** Shows the space kept from the last visit in this tab, if there is one for this account. */
function showKeptSpace() {
  const kept = isSignedIn() ? readKept(signedInUserId()) : null;
  if (!kept) return;
  state.pairs = kept.pairs;
  state.pairKey = rememberedPairKey() || (state.pairs[0] || {}).key || '';
  const pair = currentPair();
  if (!pair || kept.itemsFor !== pair.key) return;
  Object.assign(state, { items: kept.items, itemsFor: kept.itemsFor });
  showProgress(pair, kept.rows);
}

/** The pair's items, oldest first. */
const loadItems = (pair) =>
  staffTry(() =>
    readAllRows(
      `mentoring_items?select=*&mentor_id=eq.${pair.mentorId}&mentee_id=eq.${pair.menteeId}` +
        '&order=created_at',
    ),
  );

/** The mentee's progress rows: a mentor reads them as the manager page does; a mentee their own. */
function readProgress(pair) {
  const columns = 'select=user_id,id,s,n,t';
  const address = pair.isMentor
    ? `rpc/viewer_entries?${columns}&user_id=eq.${pair.menteeId}`
    : `entries?${columns}`;
  return staffTry(() => readAllRows(address));
}

/** Works out the progress cards and scenario lists from the mentee's rows. */
function showProgress(pair, rows) {
  const person = { id: pair.menteeId, name: '' };
  const [tracker] = statsFromSupabase([person], rows, []).trackers;
  Object.assign(state, {
    progressRows: rows,
    tracker,
    cards: progressCards(tracker, content()),
    scenarios: scenarioLists(tracker, content().scenarios),
  });
}

/** Runs one change to the database, then reloads the items. Returns true when it worked. */
async function saveChange(work) {
  state.isSaving = true;
  render();
  const result = await staffTry(work);
  state.isSaving = false;
  if (!result.ok) {
    showFailure(result);
    render();
    return false;
  }
  const pair = currentPair();
  const items = await loadItems(pair);
  if (items.ok) Object.assign(state, { items: items.reply, itemsFor: pair.key });
  if (items.ok) keepOpenSpace();
  render();
  return true;
}

const itemAddress = (id) => `mentoring_items?id=eq.${encodeURIComponent(id)}`;
const findItem = (id) => state.items.find((item) => item.id === id);

/** Adds a new item of `kind` with `body` to the open pair. */
function addItem(kind, body) {
  const pair = currentPair();
  return saveChange(() =>
    changeRows('mentoring_items', 'POST', {
      mentor_id: pair.mentorId,
      mentee_id: pair.menteeId,
      kind,
      body,
    }),
  );
}

/** Changes an item's fields (body, done). */
const changeItem = (id, fields) => saveChange(() => changeRows(itemAddress(id), 'PATCH', fields));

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
  const isFollowUp = kind === 'checkin' || kind === 'answer';
  const problemKey = isFollowUp ? `${kind}-${id}` : id || kind;
  const built = builtBody(kind, fields, existing);
  state.problems = { [problemKey]: built.problem || '' };
  if (built.problem) {
    showProblemInPlace(form, built.problem);
    return;
  }
  // An answer ticks the item off (MS-L).
  const changes = kind === 'answer' ? { body: built.body, done: true } : { body: built.body };
  const saved = existing ? await changeItem(id, changes) : await addItem(kind, built.body);
  if (saved) Object.assign(state, { editing: '', adding: '', answering: '', problems: {} });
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
  if (who !== 'other') people.push({ id: signedInUserId(), whose: 'your Learn next' });
  const lines = [];
  for (const person of people) {
    const result = await staffTry(() =>
      callDatabaseFunction('add_to_learn', { person: person.id, guideline_ids: ids }),
    );
    if (!result.ok) lines.push(LEARN_MESSAGES.FAILED);
    else if (result.reply > 0) lines.push(LEARN_MESSAGES.ADDED(result.reply, person.whose));
    else lines.push(LEARN_MESSAGES.NOTHING(person.whose));
  }
  state.learnMessages = { ...state.learnMessages, [debriefId]: lines.join(' ') };
  render();
}

/** Shows the section named in the address. */
function showSection() {
  const section = sectionFromAddress();
  // Before the pairs are read nothing is known: kept, and checked when it is drawn.
  state.section = !currentPair() || isKnownSection(currentPair(), section) ? section : 'overview';
  Object.assign(state, { editing: '', adding: '', answering: '', problems: {} });
  noteScreen();
  render();
  window.scrollTo(0, 0);
}

/** Opens a section as a screen of its own, so the phone's Back returns to the one before (NV-R). */
function openSection(sectionId) {
  if (sectionId !== sectionFromAddress()) history.pushState(null, '', `#${sectionId}`);
  showSection();
}

/**
 * What's new for the open pair (MS-AC): marks the open section seen on this browser, then gives
 * the ids of the sections the other person has changed since. A space first opened here starts
 * from now, so nothing old shows as new.
 */
function newsOf(pair, section) {
  if (!pair || state.itemsFor !== pair.key) return new Set();
  const me = signedInUserId();
  const kept = readSeen(me)[pair.key];
  const record = withSectionSeen(pairRecord(kept, state.items), state.items, section);
  if (record !== kept) keepSeen(me, pair.key, record);
  return newSections(state.items, me, record);
}

/** Draws the page from the state. */
function render() {
  const pair = currentPair();
  const section = isKnownSection(pair, state.section) ? state.section : 'overview';
  app.innerHTML = pageHtml({
    ...state,
    section,
    news: newsOf(pair, section),
    level: state.tracker
      ? scenarioLevel(state.tracker, content().scenarios, content().sets, state.scenarioLevel)
      : null,
    guidelines: content().guidelines,
    signedIn: isSignedIn(),
    me: signedInUserId(),
    pair,
  });
}

/** Start mentoring's "Show my code" (MS-AF): a new one-time code for a mentee to type. */
async function showCode() {
  state.start = { code: '', problem: '' };
  const result = await staffTry(() => callDatabaseFunction('new_mentor_code', {}));
  if (result.ok) state.start.code = String(result.reply || '');
  else showFailure(result);
  render();
}

/** Start mentoring's "Add my mentor" (MS-AF): the mentor's code, then their shared space. */
async function addMentor() {
  const code = document.getElementById('mentor-code').value.trim();
  state.start = { ...state.start, problem: '' };
  if (!code) {
    state.start.problem = MENTOR_CODE_MESSAGES.CODE_NEEDED;
    render();
    return;
  }
  state.isSaving = true;
  render();
  const result = await staffTry(() => callDatabaseFunction('add_mentor', { mentor_code: code }));
  state.isSaving = false;
  if (!result.ok) showFailure(result);
  else if (result.reply === null) state.start.problem = MENTOR_CODE_MESSAGES.CODE_NOT_FOUND;
  else {
    await loadAll(); // the shared space opens
    return;
  }
  render();
}

/** The email sign-in form. */
async function submitSignIn() {
  const typed = readStaffForm();
  state.isLoading = true;
  render();
  const result = await submitStaffSignIn(typed);
  state.isLoading = false;
  state.message = result.ok ? '' : result.message;
  state.emailValue = result.ok ? '' : result.email;
  if (result.ok) await loadAll();
  else render();
}

const ACTIONS = {
  refresh: loadAll, // the "Try again" after progress could not be loaded, and Start mentoring's
  'show-code': showCode, // Start mentoring (MS-AF)
  print: () => window.print(), // the summary (MS-AE): print it, or save it as a PDF
  'staff-google': startStaffGoogleSignIn,
  section: (element) => openSection(element.dataset.section),
  home: () => goBackTo('mentoring.html'), // "‹ Home", back to the Overview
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
    Object.assign(state, { editing: element.dataset.id, adding: '', problems: {} });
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
      saveChange(() => changeRows(itemAddress(element.dataset.id), 'DELETE'));
    }
  },
};

app.addEventListener('click', (event) => {
  const element = event.target.closest('[data-action]');
  if (element && ACTIONS[element.dataset.action]) ACTIONS[element.dataset.action](element);
});
// Forms are sent with their button or Enter, so password managers fill in the sign-in form.
app.addEventListener('submit', (event) => {
  event.preventDefault();
  if (event.target.id === 'staff-sign-in-form') submitSignIn();
  else if (event.target.id === 'add-mentor-form' && !state.isSaving) addMentor();
  else if (event.target.dataset.form && !state.isSaving) submitItemForm(event.target);
});
app.addEventListener('change', (event) => {
  if (event.target.dataset.change !== 'pair') return;
  Object.assign(state, { pairKey: event.target.value, items: [], editing: '', adding: '' });
  rememberPair();
  render();
  loadSpace();
});
window.addEventListener('hashchange', showSection);
// Coming back to the page (from the study app or another app) reads the space again, so the
// other person's changes show without a Refresh button; not while a form is open (MS-I).
document.addEventListener('visibilitychange', () => {
  const typing = state.editing || state.adding || state.answering || state.isSaving;
  if (document.visibilityState === 'visible' && isSignedIn() && !state.isLoading && !typing)
    loadAll();
});

state.section = sectionFromAddress();
noteScreen();
applyTheme();
listenForPasswordToggles();
takeGoogleReturn().then((message) => {
  state.message = message;
  showKeptSpace();
  render();
  if (isSignedIn()) loadAll();
});
