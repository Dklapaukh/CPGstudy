/*
 * The mentoring space (mentoring.html, feature 31, docs/mentoring.md): sign in with a study app
 * account, pick the mentor or mentee, then the pair's shared space. One state object, one way to
 * draw: every change calls render(). Items are rows of mentoring_items, which only the two people
 * of a link can reach (supabase/schema.sql); progress numbers come as on the manager page.
 * Depends on items.js, overview.js, view.js, staffSupabase.js, supabaseData.js, theme.js,
 * guidelines.js, guidelineQuizRounds.js, quizCards.js, quizSchedule.js, scenarioEdits.js,
 * manager/supabaseStats.js, content/scenarios.js, content/scenario-edits.js and constants.js.
 */
import { applyTheme } from '../theme.js';
import { sections } from '../guidelines.js';
import { scenarios } from '../../content/scenarios.js';
import { scenarioEdits } from '../../content/scenario-edits.js';
import { liveScenarios } from '../scenarioEdits.js';
import { quizGuidelines } from '../guidelineQuizRounds.js';
import { buildQuizCards } from '../quizCards.js';
import { dayNumber } from '../quizSchedule.js';
import { SIGN_IN_PROVIDER, QUIZ_SECTION_NAME } from '../constants.js';
import { readAllRows, changeRows } from '../supabaseData.js';
import {
  startStaffProviderSignIn,
  takeProviderReturn,
  submitStaffSignIn,
  readStaffForm,
  isSignedIn,
  signedInUserId,
  staffSignOut,
  staffTry,
} from '../staffSupabase.js';
import { statsFromSupabase, UNNAMED } from '../manager/supabaseStats.js';
import { KIND, itemBody, withCheckin, MAX_HEADINGS } from './items.js';
import { progressCards } from './overview.js';
import { pageHtml, sectionsFor } from './view.js';

const PAIR_STORAGE_KEY = 'mentoring-pair';
const DELETE_CHECK = 'Delete this for both of you? This can’t be undone.';
const PROGRESS_FAILED = 'Progress could not be loaded. Tap Refresh to try again.';

const app = document.getElementById('mentoring-app');
const state = {
  message: '',
  isLoading: false,
  emailValue: '', // refills the sign-in email box after a message
  pairs: [], // [{ key, mentorId, menteeId, isMentor, other: { id, name } }]
  pairKey: '',
  section: sectionFromAddress(),
  items: [], // the open pair's mentoring_items rows
  cards: null, // the Overview's progress cards once loaded
  progressMessage: '',
  problems: {}, // what is wrong with a form, by item id or kind
  editing: '', // the id of the item whose form is open
  adding: '', // the kind whose add form is open
  isSaving: false,
};
let cachedContent = null;

/** The section named in the address (#goals), or the Overview. */
function sectionFromAddress() {
  const id = location.hash.slice(1);
  return id || 'overview';
}

/** What the progress cards need from the content, built once. */
function content() {
  if (cachedContent) return cachedContent;
  const studySections = sections.filter((section) => section.name !== QUIZ_SECTION_NAME);
  cachedContent = {
    studyGuidelines: studySections.flatMap((section) => section.items),
    quizzed: quizGuidelines(sections),
    totalCards: buildQuizCards(sections, QUIZ_SECTION_NAME).length,
    scenarios: liveScenarios(scenarios, scenarioEdits),
  };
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
  if (!currentPair()) state.pairKey = rememberedPairKey() || (state.pairs[0] || {}).key || '';
  render();
  if (currentPair()) await loadSpace();
}

/** Reads the open pair's items and the mentee's progress, then redraws. */
async function loadSpace() {
  const pair = currentPair();
  state.cards = null;
  state.progressMessage = '';
  const [items] = await Promise.all([loadItems(pair), loadProgress(pair)]);
  if (items.ok) state.items = items.reply;
  else showFailure(items);
  render();
}

/** The pair's items, oldest first. */
const loadItems = (pair) =>
  staffTry(() =>
    readAllRows(
      `mentoring_items?select=*&mentor_id=eq.${pair.mentorId}&mentee_id=eq.${pair.menteeId}` +
        '&order=created_at',
    ),
  );

/** The mentee's progress cards: a mentor reads them as the manager page does; a mentee their own. */
async function loadProgress(pair) {
  const columns = 'select=user_id,id,s,n,t';
  const address = pair.isMentor
    ? `rpc/viewer_entries?${columns}&user_id=eq.${pair.menteeId}`
    : `entries?${columns}`;
  const result = await staffTry(() => readAllRows(address));
  if (!result.ok) {
    state.progressMessage = PROGRESS_FAILED;
    return;
  }
  const person = { id: pair.menteeId, name: '' };
  const [tracker] = statsFromSupabase([person], result.reply, []).trackers;
  const today = dayNumber(Date.now(), new Date().getTimezoneOffset());
  state.cards = progressCards(tracker, content(), today);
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
  const items = await loadItems(currentPair());
  if (items.ok) state.items = items.reply;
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

/** The typed fields of a form, with numbered headings and notes gathered into lists. */
function formFields(form) {
  const fields = {};
  for (const element of form.elements) if (element.name) fields[element.name] = element.value;
  fields.headings = [];
  fields.notes = [];
  // A debrief can show the saved debrief's headings and the pair's, so up to twice as many.
  for (let index = 0; index < MAX_HEADINGS * 2; index++) {
    const heading = fields[`heading-${index}`];
    if (heading === undefined) continue;
    fields.headings.push(heading);
    fields.notes.push({ heading, text: fields[`note-${index}`] || '' });
  }
  return fields;
}

/** A sent form: a check-in, the debrief headings, or an item added or changed. */
async function submitItemForm(form) {
  const { form: kind, id } = form.dataset;
  const fields = formFields(form);
  const existing = id ? findItem(id) : null;
  const problemKey = kind === 'checkin' ? `checkin-${id}` : id || kind;
  let built;
  if (kind === 'checkin') built = withCheckin(existing.body, fields.text, fields.date);
  else {
    if (kind === KIND.GOAL && existing) fields.checkins = existing.body.checkins;
    built = itemBody(kind, fields);
  }
  state.problems = { [problemKey]: built.problem || '' };
  if (built.problem) {
    render();
    return;
  }
  const saved = existing
    ? await changeItem(id, { body: built.body })
    : await addItem(kind, built.body);
  if (saved) Object.assign(state, { editing: '', adding: '', problems: {} });
  render();
}

/** Opens a section and keeps it in the address, so Back and reloading return to it. */
function openSection(sectionId) {
  const pair = currentPair();
  const known = pair && sectionsFor(pair.isMentor).some((section) => section.id === sectionId);
  state.section = known ? sectionId : 'overview';
  Object.assign(state, { editing: '', adding: '', problems: {} });
  history.replaceState(null, '', `#${state.section}`);
  render();
  window.scrollTo(0, 0);
}

/** Draws the page from the state. */
function render() {
  const pair = currentPair();
  const known = pair && sectionsFor(pair.isMentor).some((section) => section.id === state.section);
  app.innerHTML = pageHtml({
    ...state,
    section: known ? state.section : 'overview',
    signedIn: isSignedIn(),
    me: signedInUserId(),
    pair,
  });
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
  'sign-out': () => {
    staffSignOut();
    Object.assign(state, { pairs: [], items: [], pairKey: '', cards: null, message: '' });
    render();
  },
  refresh: loadAll,
  'staff-google': () => startStaffProviderSignIn(SIGN_IN_PROVIDER.GOOGLE),
  'staff-microsoft': () => startStaffProviderSignIn(SIGN_IN_PROVIDER.MICROSOFT),
  section: (element) => openSection(element.dataset.section),
  add: (element) => {
    Object.assign(state, { adding: element.dataset.kind, editing: '', problems: {} });
    render();
  },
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
  'toggle-done': (element) => {
    const item = findItem(element.dataset.id);
    if (item) changeItem(item.id, { done: !item.done });
  },
  delete: (element) => {
    if (confirm(DELETE_CHECK)) {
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
  else if (event.target.dataset.form && !state.isSaving) submitItemForm(event.target);
});
app.addEventListener('change', (event) => {
  if (event.target.dataset.change !== 'pair') return;
  Object.assign(state, { pairKey: event.target.value, items: [], editing: '', adding: '' });
  rememberPair();
  render();
  loadSpace();
});
window.addEventListener('hashchange', () => openSection(sectionFromAddress()));

applyTheme();
takeProviderReturn().then((message) => {
  state.message = message;
  render();
  if (isSignedIn()) loadAll();
});
