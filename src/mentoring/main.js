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
import { sections } from '../guidelines.js';
import { plural } from '../logic.js';
import { scenarios } from '../../content/scenarios.js';
import { scenarioEdits } from '../../content/scenario-edits.js';
import { liveScenarios } from '../scenarioEdits.js';
import { scenarioSets } from '../../content/scenario-sets.js';
import { scenarioSetEdits } from '../../content/scenario-set-edits.js';
import { liveSets, SCENARIO_SETS_EDIT_ID } from '../scenarioSets.js';
import { SIGN_IN_PROVIDER, QUIZ_SECTION_NAME } from '../constants.js';
import { readAllRows, changeRows, callDatabaseFunction } from '../supabaseData.js';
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
import {
  KIND,
  itemBody,
  withCheckin,
  withAnswer,
  pickedGuidelineIds,
  MAX_HEADINGS,
  MAX_DEBRIEF_GUIDELINES,
  MAX_STEPS,
} from './items.js';
import { progressCards, scenarioLists, scenarioLevel } from './overview.js';
import { pageHtml, sectionsFor, HEADER_COLOURS, PHONE_NAVS, HOME } from './view.js';
import { stepRowHtml } from './forms.js';

const PAIR_STORAGE_KEY = 'mentoring-pair';
// The header colour and phone navigation picked on this browser while the owner tries them (MS-X).
const HEADER_STORAGE_KEY = 'mentoring-header-colour';
const PHONE_NAV_STORAGE_KEY = 'mentoring-phone-nav';
const PHONE_WIDTH = '(max-width: 899px)'; // as styles/mentoring.css
const DELETE_CHECK = 'Delete this for both of you? This can’t be undone.';
const PROGRESS_FAILED = 'Progress could not be loaded. Tap Refresh to try again.';
// Old addresses: Sessions became the Timeline (MS-M).
const RENAMED_SECTIONS = { sessions: 'timeline' };
const LEARN_MESSAGES = {
  ADDED: (count, whose) => `${plural(count, 'guideline')} added to ${whose}.`,
  NOTHING: (whose) => `Nothing added to ${whose}: already listed, or the list is full (5).`,
  FAILED: 'That didn’t work. Check your signal and try again.',
};

const app = document.getElementById('mentoring-app');
const state = {
  message: '',
  isLoading: false,
  emailValue: '', // refills the sign-in email box after a message
  pairs: [], // [{ key, mentorId, menteeId, isMentor, other: { id, name } }]
  pairKey: '',
  headerColour: remembered(HEADER_STORAGE_KEY, HEADER_COLOURS),
  phoneNav: remembered(PHONE_NAV_STORAGE_KEY, PHONE_NAVS),
  menuOpen: false, // the Sections list of the Menu way, open on a phone (MS-X)
  section: '',
  items: [], // the open pair's mentoring_items rows
  cards: null, // the Overview's progress cards once loaded
  scenarios: null, // the Scenarios section's { run, notRun } once loaded
  tracker: null, // the mentee's tracker once loaded, for the scenario level (MS-U)
  scenarioLevel: '', // the level chip picked in Scenarios, or '' for the mentee's own
  progressMessage: '',
  answering: '', // the id of the to-discuss item whose answer form is open
  learnMessages: {}, // what adding a debrief's guidelines to a list did, by debrief id
  problems: {}, // what is wrong with a form, by item id or kind
  editing: '', // the id of the item whose form is open
  adding: '', // the kind whose add form is open
  isSaving: false,
};
let cachedContent = null;

/** The option kept on this browser under `key` (MS-X), or the first of `options`. */
function remembered(key, options) {
  try {
    const id = localStorage.getItem(key);
    return options.some((option) => option.id === id) ? id : options[0].id;
  } catch {
    return options[0].id; // storage blocked: the first
  }
}

/** Keeps a picked option on this browser; if storage is blocked it lasts until a reload. */
function remember(key, id) {
  try {
    localStorage.setItem(key, id);
  } catch {
    // storage blocked
  }
}

/** Whether the page is at phone width, where the phone navigation applies (MS-X). */
const isPhone = () => Boolean(window.matchMedia?.(PHONE_WIDTH).matches);

/**
 * The section named in the address (#goals); with none, the Home grid's home screen on a phone
 * using it (MS-X), else the Overview.
 */
function sectionFromAddress() {
  const id = location.hash.slice(1);
  if (id) return RENAMED_SECTIONS[id] || id;
  return state.phoneNav === 'grid' && isPhone() ? HOME : 'overview';
}

/** Whether the section can be shown to this person: one of theirs, or the home screen. */
const isKnownSection = (pair, sectionId) =>
  Boolean(pair) &&
  (sectionId === HOME || sectionsFor(pair.isMentor).some((section) => section.id === sectionId));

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
  state.scenarios = null;
  state.tracker = null;
  state.scenarioLevel = '';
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
  state.tracker = tracker;
  state.cards = progressCards(tracker, content());
  state.scenarios = scenarioLists(tracker, content().scenarios);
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
  for (const element of form.elements) {
    const unchosen = element.type === 'radio' && !element.checked;
    if (element.type === 'checkbox') fields[element.name] = element.checked;
    else if (element.name && !unchosen) fields[element.name] = element.value;
  }
  fields.headings = [];
  fields.notes = [];
  // A debrief can show the saved debrief's headings and the pair's, so up to twice as many.
  for (let index = 0; index < MAX_HEADINGS * 2; index++) {
    const heading = fields[`heading-${index}`];
    if (heading === undefined) continue;
    fields.headings.push(heading);
    fields.notes.push({ heading, text: fields[`note-${index}`] || '' });
  }
  // A structure's rows (MS-T): step-0, step-1, … with a sub-step box each.
  fields.steps = [];
  for (let index = 0; index < MAX_STEPS; index++) {
    const text = fields[`step-${index}`];
    if (text !== undefined) fields.steps.push({ text, sub: fields[`sub-${index}`] === true });
  }
  fields.typedGuidelines = Array.from(
    { length: MAX_DEBRIEF_GUIDELINES },
    (_, index) => fields[`guideline-${index}`] || '',
  );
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
    render();
    return;
  }
  // An answer ticks the item off (MS-L).
  const changes = kind === 'answer' ? { body: built.body, done: true } : { body: built.body };
  const saved = existing ? await changeItem(id, changes) : await addItem(kind, built.body);
  if (saved) Object.assign(state, { editing: '', adding: '', answering: '', problems: {} });
  render();
}

/** The body a sent form makes: { body } or { problem }. `existing` is the item being changed. */
function builtBody(kind, fields, existing) {
  if (kind === 'checkin') return withCheckin(existing.body, fields.text, fields.date);
  if (kind === 'answer') return withAnswer(existing.body, fields.text);
  if (kind === KIND.GOAL && existing) fields.checkins = existing.body.checkins;
  if (kind === KIND.DEBRIEF) {
    const picked = pickedGuidelineIds(fields.typedGuidelines, content().guidelines);
    if (picked.problem) return picked;
    fields.guidelines = picked.ids;
  }
  return itemBody(kind, fields);
}

/**
 * Adds a debrief's guidelines to "Guidelines to learn" (MS-P): `who` is 'other', 'me' or
 * 'both'. The database function adds them to that person's list; their app picks it up.
 */
async function addToLearn(debriefId, who) {
  const pair = currentPair();
  const debrief = findItem(debriefId);
  const ids = debrief && Array.isArray(debrief.body.guidelines) ? debrief.body.guidelines : [];
  const people = [];
  if (who !== 'me') people.push({ id: pair.other.id, whose: `${pair.other.name}’s list` });
  if (who !== 'other') people.push({ id: signedInUserId(), whose: 'your list' });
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

/** Opens a section and keeps it in the address, so Back and reloading return to it. */
function openSection(sectionId) {
  state.section = isKnownSection(currentPair(), sectionId) ? sectionId : 'overview';
  Object.assign(state, { editing: '', adding: '', answering: '', problems: {}, menuOpen: false });
  history.replaceState(null, '', `#${state.section}`);
  render();
  window.scrollTo(0, 0);
}

/** Draws the page from the state. */
function render() {
  const pair = currentPair();
  // The header colour and phone navigation being tried pick their styles (MS-X).
  app.dataset.header = state.headerColour;
  app.dataset.phoneNav = state.phoneNav;
  app.innerHTML = pageHtml({
    ...state,
    section: isKnownSection(pair, state.section) ? state.section : 'overview',
    level: state.tracker
      ? scenarioLevel(state.tracker, content().scenarios, content().sets, state.scenarioLevel)
      : null,
    guidelines: content().guidelines,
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
    // The Overview's "Add a debrief" opens the Debriefs section first.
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
  'header-colour': (element) => {
    state.headerColour = element.dataset.value;
    remember(HEADER_STORAGE_KEY, state.headerColour);
    render();
  },
  'phone-nav': (element) => {
    Object.assign(state, { phoneNav: element.dataset.value, menuOpen: false });
    remember(PHONE_NAV_STORAGE_KEY, state.phoneNav);
    render();
  },
  menu: () => {
    state.menuOpen = !state.menuOpen;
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

state.section = sectionFromAddress(); // after the phone navigation is known
applyTheme();
takeProviderReturn().then((message) => {
  state.message = message;
  render();
  if (isSignedIn()) loadAll();
});
