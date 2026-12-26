/*
 * Manager page (manager.html): sign in with a study app account, then a team table and a
 * page per person. One state object, one way to draw: every change calls render().
 * The numbers come from Supabase rows (numbers only: no notes or comments); the
 * guideline names and totals come from the same content files as the study app.
 * Depends on staffPage.js, theme.js, constants.js, guidelines.js, guidelineQuizRounds.js,
 * quizCards.js, quizSchedule.js, scenarioEdits.js, content/scenarios.js,
 * content/scenario-edits.js and the other files of this folder.
 */
import { applyTheme } from '../theme.js';
import { listenForPasswordToggles } from '../passwordField.js';
import { sections, guidelineById } from '../guidelines.js';
import { scenarios } from '../../content/scenarios.js';
import { scenarioEdits } from '../../content/scenario-edits.js';
import { liveScenarios } from '../scenarioEdits.js';
import { quizGuidelines } from '../guidelineQuizRounds.js';
import { buildQuizCards } from '../quizCards.js';
import { dayNumber } from '../quizSchedule.js';
import { QUIZ_SECTION_NAME, MESSAGES, MAX_QUEUE_SIZE } from '../constants.js';
import {
  historyFor,
  statusCounts,
  sectionCounts,
  quizRows,
  flashcardTotals,
  teamRow,
  generalStats,
  weeklySeries,
  earliestTime,
  dateInputValue,
  parseDateInput,
  withScenarioRuns,
  scenarioRows,
  scenarioGroups,
  scenarioTotals,
  struggledGuidelines,
  competencyAverages,
} from './stats.js';
import { staffPageHtml, teamBodyHtml, personHtml, overTimeHtml } from './view.js';
import { homeCardsHtml, backLinkHtml, studyCardHtml, deleteAccountHtml } from './actionsView.js';
import { waitingRecommendations } from '../scenarioLogic.js';
import { readAllRows } from '../supabaseData.js';
import {
  startStaffGoogleSignIn,
  takeGoogleReturn,
  submitStaffSignIn,
  readStaffForm,
  isSignedIn,
  signedInUserId,
  staffSignOut,
  staffTry,
  staffCall,
} from '../staffSupabase.js';
import { statsFromSupabase, viewerRole, UNNAMED } from './supabaseStats.js';
import {
  supabaseSignInHtml,
  nobodyYetHtml,
  mentorsSectionHtml,
  shiftsSectionHtml,
  passwordResetHtml,
  rolesCardHtml,
} from './supabaseView.js';

const PERSON_HASH_PREFIX = '#person-';
// The home page's sections, each a page of its own (MV-S); '' is the home page itself.
const PAGES = {
  HOME: '',
  TEAM: '#team',
  OVERALL: '#overall',
  MENTORS: '#mentors',
  SHIFTS: '#shifts', // also where its notification opens (sw.js)
  RESET: '#reset',
};
const MAX_WAITING_SCENARIOS = 5; // as recommend_scenario keeps
const DAY_MS = 24 * 60 * 60 * 1000;
const USER_HASH_PREFIX = '#user-';
const DEFAULT_RANGE_WEEKS = 12;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
// How many struggled guidelines the Scenarios sections list.
const STRUGGLED_SHOWN = 8;

const app = document.getElementById('manager-app');
const state = {
  message: '',
  isLoading: false,
  viewer: null, // { name, role } once signed in; the screens also get the message
  trackers: [],
  history: [],
  range: recentRange(),
  shownPerson: null, // the person page last drawn, so a redraw keeps its accordions open
  emailValue: '', // refills the sign-in email box after a message
  isOwner: false,
  isManager: false,
  team: [], // who the Mentors section offers [{ id, label }]: the team, or for the owner everyone
  mentorLinks: [], // team_mentor_links() rows, or all_mentor_links() for the owner
  mentorMessage: '',
  shifts: [], // shifts_to_confirm() rows (SK-CL)
  shiftMessage: '',
  people: [], // the owner's owner_people() rows, for the Roles card on each person page
  peopleMessage: '',
  resetMessage: '',
  resetResult: null, // { email, password } just made, shown once
  studyMessage: '', // the last result of Set their study on a person page
  deleteOpen: false, // the owner's Delete account box is open
  deleteMessage: '',
};
// Letters and digits that cannot be mistaken for each other, for new passwords.
const PASSWORD_LETTERS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
const NEW_PASSWORD_LENGTH = 12;
let cachedContent = null;

/** The last DEFAULT_RANGE_WEEKS weeks as date-box text: { from, to }. */
function recentRange() {
  const now = Date.now();
  return {
    from: dateInputValue(now - DEFAULT_RANGE_WEEKS * WEEK_MS),
    to: dateInputValue(now),
  };
}

/** What the page needs from the guideline content, built once: lists of ids and totals. */
function content() {
  if (cachedContent) return cachedContent;
  const studySections = sections.filter((section) => section.name !== QUIZ_SECTION_NAME);
  const medicines = sections.find((section) => section.name === QUIZ_SECTION_NAME);
  cachedContent = {
    studySections,
    studyGuidelines: studySections.flatMap((section) => section.items),
    // "4.1 Title" for every guideline, for the Learn next search box (MV-S).
    guidelineLabels: new Map(
      sections.flatMap((section) => section.items).map((item) => [`${item.n} ${item.t}`, item.id]),
    ),
    medicines: medicines ? medicines.items : [],
    quizzed: quizGuidelines(sections).map(({ id, number, title }) => ({ id, number, title })),
    totalCards: buildQuizCards(sections, QUIZ_SECTION_NAME).length,
    scenarios: liveScenarios(scenarios, scenarioEdits),
  };
  return cachedContent;
}

/**
 * Everything the page shows, read in one go: the viewer's name and roles,
 * a manager's team (everyone for the owner, MV-P), those people's entries (numbers only,
 * viewer_entries) and history, and the mentor links the viewer may change: their team's, or for
 * the owner everyone's. Mentees outside a team are never shown: mentors use the mentoring space
 * (MV-N).
 */
async function readSupabaseStats() {
  const me = signedInUserId();
  const [roles, profiles, entries, historyRows] = await Promise.all([
    readAllRows('roles?select=role'),
    readAllRows('profiles?select=id,name&order=name'),
    readAllRows('rpc/viewer_entries?select=user_id,id,s,n,t&order=user_id,id'),
    readAllRows(`history?select=user_id,entry_id,value,at,source&user_id=neq.${me}&order=row_id`),
  ]);
  const viewer = viewerRole(roles);
  const own = profiles.find((profile) => profile.id === me);
  const { members, teamLinks, allLinks, ownerPeople, shifts } = await readStaffRows(viewer, me);
  const inTeam = new Set(members.map((member) => member.member_id));
  // The owner sees everyone (MV-P); a manager, their team.
  const teamPeople = profiles.filter(
    (profile) => profile.id !== me && (viewer.isOwner || inTeam.has(profile.id)),
  );
  const label = (person) => ({ id: person.id, label: person.name || UNNAMED });
  // Who the Mentors section offers: the team, or for the owner every account.
  const team = viewer.isOwner ? ownerPeople.map(label) : teamPeople.map(label);
  return {
    viewer: { ...viewer, name: (own && own.name) || UNNAMED },
    ...statsFromSupabase(teamPeople, entries, historyRows),
    team,
    mentorLinks: viewer.isOwner ? allLinks : teamLinks,
    people: ownerPeople,
    shifts,
  };
}

/** The rows only staff read: a manager's team and its mentor links; the owner's everyone. */
async function readStaffRows(viewer, me) {
  const [members, teamLinks, allLinks, ownerPeople, shifts] = await Promise.all([
    viewer.isManager ? readAllRows(`team_members?select=member_id&manager_id=eq.${me}`) : [],
    viewer.isManager && !viewer.isOwner ? readAllRows('rpc/team_mentor_links?select=*') : [],
    viewer.isOwner ? readAllRows('rpc/all_mentor_links?select=*') : [],
    viewer.isOwner ? readAllRows('rpc/owner_people?select=*') : [],
    viewer.isManager || viewer.isOwner ? readAllRows('rpc/shifts_to_confirm?select=*') : [],
  ]);
  return { members, teamLinks, allLinks, ownerPeople, shifts };
}

/** Reads the numbers and draws them, or shows why it could not. */
async function loadStats() {
  state.isLoading = true;
  state.message = '';
  render();
  const result = await staffTry(readSupabaseStats);
  state.isLoading = false;
  if (result.ok) {
    const { viewer, trackers, history, team, mentorLinks, people, shifts } = result.reply;
    state.viewer = { name: viewer.name, role: viewer.role || 'account' };
    state.isOwner = viewer.isOwner;
    state.isManager = viewer.isManager;
    state.trackers = trackers;
    state.history = withScenarioRuns(history, trackers);
    state.team = team;
    state.mentorLinks = mentorLinks;
    state.people = people;
    state.shifts = shifts;
  } else {
    if (result.signedOut) signOut();
    state.message = result.message;
  }
  render();
}

/** The email sign-in form. */
async function submitSignIn() {
  const typed = readStaffForm(); // before render() redraws the form
  state.isLoading = true;
  state.message = '';
  render();
  const result = await submitStaffSignIn(typed);
  state.isLoading = false;
  if (result.ok) {
    loadStats();
    return;
  }
  state.message = result.message;
  state.emailValue = result.email;
  render();
}

/** A new password: NEW_PASSWORD_LENGTH letters and digits from the browser's random numbers. */
function newPassword() {
  const numbers = crypto.getRandomValues(new Uint32Array(NEW_PASSWORD_LENGTH));
  return Array.from(numbers, (number) => PASSWORD_LETTERS[number % PASSWORD_LETTERS.length]).join(
    '',
  );
}

/** The owner's password reset (SB-H): a new password for the typed email. */
async function resetPassword() {
  const email = document.getElementById('reset-email').value.trim();
  state.resetResult = null;
  if (!email) {
    state.resetMessage = MESSAGES.EMAIL_NEEDED;
    render();
    return;
  }
  const password = newPassword();
  const result = await staffCall('reset_password', {
    account_email: email,
    new_password: password,
  });
  if (!result.ok) state.resetMessage = result.message;
  else if (!result.reply) state.resetMessage = `No account has the email ${email}.`;
  else [state.resetMessage, state.resetResult] = ['', { email, password }];
  render();
}

/** A manager makes one team member the mentor of another, or ends that (SB-E); the owner, anyone. */
async function changeMentor(functionName, mentor, mentee) {
  if (!mentor || !mentee || mentor === mentee) {
    state.mentorMessage = 'Please choose two different people.';
    render();
    return;
  }
  const result = await staffCall(functionName, { mentor, mentee });
  state.mentorMessage = result.ok ? '' : result.message;
  if (result.ok) await loadStats();
  else render();
}

/**
 * The owner gives or takes away a role, or puts someone in or out of a manager's team, from a
 * Roles card box (`box`, MV-R), then reloads everything, as teams change what the page shows.
 */
async function changePeople(box) {
  const person = box.dataset.person;
  const result =
    box.dataset.change === 'set-role'
      ? await staffCall('set_role', { person, role_name: box.dataset.role, has: box.checked })
      : await staffCall('set_team_member', {
          manager: box.dataset.manager,
          member: person,
          is_member: box.checked,
        });
  state.peopleMessage = result.ok ? '' : result.message;
  if (result.ok) await loadStats();
  else render();
}

/** The owner or a manager says whether someone's shift colour is right (SK-CL). */
async function confirmShift({ person, colour, right }) {
  const result = await staffCall('confirm_shift', { person, colour, is_right: right === 'true' });
  if (!result.ok) state.shiftMessage = result.message;
  else
    state.shiftMessage = result.reply ? '' : 'They have changed since: this is their colour now.';
  if (result.ok) await loadStats();
  else render();
}

/**
 * The extra sections of the team screen: Mentors for a manager or the owner (under the team
 * table) and, at the end, the password reset for the owner. Roles are on each person page.
 */
function supabaseExtrasHtml() {
  const mentors =
    state.isManager || state.isOwner
      ? mentorsSectionHtml(state.team, state.mentorLinks, state.mentorMessage, state.isOwner)
      : '';
  if (!state.isOwner) return { mentors, owner: '' };
  return { mentors, owner: passwordResetHtml(state.resetMessage, state.resetResult) };
}

/** Forgets every number, ready for the sign-in screen. */
function signOut() {
  state.viewer = null;
  state.trackers = [];
  state.history = [];
  state.message = '';
  Object.assign(state, { isOwner: false, isManager: false, team: [], mentorLinks: [] });
  Object.assign(state, { people: [], peopleMessage: '', shifts: [], shiftMessage: '' });
  Object.assign(state, { mentorMessage: '', resetMessage: '', resetResult: null });
}

/** The tracker number in the address ("#person-2"), or null on the team screen. */
function personIndex() {
  // A person by account (#user-<id>), as the list order can change.
  if (location.hash.startsWith(USER_HASH_PREFIX)) {
    const userId = location.hash.slice(USER_HASH_PREFIX.length);
    const index = state.trackers.findIndex((tracker) => tracker.userId === userId);
    return index === -1 ? null : index;
  }
  if (!location.hash.startsWith(PERSON_HASH_PREFIX)) return null;
  const index = Number(location.hash.slice(PERSON_HASH_PREFIX.length));
  return Number.isInteger(index) && state.trackers[index] ? index : null;
}

/** The charts for one tracker, or for everyone when `trackerIndex` is null. */
function overTime(trackerIndex, subject) {
  const rows = historyFor(state.history, trackerIndex);
  const from = parseDateInput(state.range.from);
  const to = parseDateInput(state.range.to, true);
  const weeks = from === null || to === null ? [] : weeklySeries(rows, from, to);
  return overTimeHtml(state.range, weeks, subject);
}

/** A guideline's number and title, or its id when it is no longer in the guidelines. */
function guidelineName(id) {
  const guideline = guidelineById(id);
  return guideline ? `${guideline.n} ${guideline.t}` : id;
}

/** The scenario rows of one tracker. */
const trackerScenarios = (index) =>
  scenarioRows(content().scenarios, state.trackers[index], historyFor(state.history, index));

/** The guidelines most often struggled with by these trackers, with their names. */
const struggledList = (trackers) =>
  struggledGuidelines(trackers, STRUGGLED_SHOWN).map((item) => ({
    ...item,
    name: guidelineName(item.id),
  }));

/** Everything the person screen shows for one tracker. */
function personSummary(index) {
  const tracker = state.trackers[index];
  const { studySections, studyGuidelines, medicines, quizzed, totalCards } = content();
  const rows = historyFor(state.history, index);
  const today = dayNumber(Date.now(), new Date().getTimezoneOffset());
  return {
    label: tracker.label,
    overall: statusCounts(studyGuidelines, tracker.statuses),
    sections: sectionCounts(studySections, tracker.statuses),
    quizRows: quizRows(quizzed, tracker.quizzes, rows),
    quizzesTotal: quizzed.length,
    medicines: statusCounts(medicines, tracker.statuses),
    flashcards: flashcardTotals(tracker.flashcards, totalCards, today),
    scenarios: personScenarios(index),
    general: generalStats(tracker, rows, Date.now()),
  };
}

/** The person screen's Scenarios section numbers. */
function personScenarios(index) {
  const rows = trackerScenarios(index).map((row) => ({
    ...row,
    struggledNames: row.struggled.map(guidelineName),
  }));
  return {
    totals: scenarioTotals(rows),
    groups: scenarioGroups(content().scenarios, rows),
    rows,
    // The live scenarios they have not run, in the app's order, so the mentor can pick one.
    notRun: content().scenarios.filter((scenario) => !rows.some((row) => row.id === scenario.id)),
    struggled: struggledList([state.trackers[index]]),
    competencies: competencyAverages([state.trackers[index]]),
    total: content().scenarios.length,
    userId: state.trackers[index].userId,
  };
}

/**
 * The owner's Roles card on a person page (MV-R): their Manager and Editor boxes and the teams
 * they are in. Nothing for anyone else, or for an account owner_people() does not list.
 */
function personRoles(index) {
  if (!state.isOwner) return '';
  const account = ownerAccount(index);
  if (!account) return '';
  const deleteHtml = deleteAccountHtml(account.email || '', state.deleteOpen, state.deleteMessage);
  return rolesCardHtml(account, state.people, state.peopleMessage, deleteHtml);
}

/** The owner_people() row of a tracker, or undefined. */
const ownerAccount = (index) =>
  state.people.find((person) => person.id === state.trackers[index].userId);

/** A tracker's recommended scenarios still waiting, as live scenarios (MV-S). */
function waitingScenarios(index) {
  const tracker = state.trackers[index];
  const ids = waitingRecommendations(tracker.recommendedNote, (id) => {
    const runs = tracker.scenarios[id]?.runs || [];
    return runs.reduce((newest, run) => Math.max(newest, Number(run.at) || 0), 0);
  });
  return ids
    .map((id) => content().scenarios.find((scenario) => scenario.id === id))
    .filter(Boolean);
}

/** The Set their study card of a person page (MV-S), for their manager or the owner. */
function personStudy(index) {
  if (!state.isManager && !state.isOwner) return '';
  const tracker = state.trackers[index];
  const waiting = waitingScenarios(index);
  return studyCardHtml({
    toLearn: tracker.toLearn.map((item) => ({ name: guidelineName(item.id), done: item.done })),
    guidelineLabels: [...content().guidelineLabels.keys()],
    maxLearn: MAX_QUEUE_SIZE,
    waiting,
    scenarioOptions: content().scenarios.filter((scenario) => !waiting.includes(scenario)),
    maxWaiting: MAX_WAITING_SCENARIOS,
    message: state.studyMessage,
  });
}

/** Adds the guideline typed in the Learn next box to the shown person's list (MV-S). */
async function addToLearn() {
  const index = personIndex();
  const id = content().guidelineLabels.get(document.getElementById('learn-search').value.trim());
  if (index === null || !id) {
    state.studyMessage = 'Choose a guideline from the list as you type.';
    render();
    return;
  }
  const person = state.trackers[index].userId;
  const result = await staffCall('add_to_learn', { person, guideline_ids: [id] });
  if (!result.ok) state.studyMessage = result.message;
  else if (result.reply === 0) {
    state.studyMessage = `It is already on their list, or the list is full (${MAX_QUEUE_SIZE}).`;
  } else state.studyMessage = '';
  await loadStats();
}

/** Recommends a scenario to the shown person, or takes one off (`keep` false) (MV-S). */
async function recommend(scenario, keep) {
  const index = personIndex();
  if (index === null || !scenario) {
    state.studyMessage = 'Choose a scenario first.';
    render();
    return;
  }
  const person = state.trackers[index].userId;
  const result = await staffCall('recommend_scenario', { person, scenario, keep });
  if (!result.ok) state.studyMessage = result.message;
  else if (result.reply === -1) {
    state.studyMessage = `${MAX_WAITING_SCENARIOS} are already waiting: remove one first.`;
  } else state.studyMessage = '';
  await loadStats();
}

/** The owner deletes the shown person's account once their email is typed exactly (MV-S). */
async function deleteAccount() {
  const index = personIndex();
  const account = index === null ? undefined : ownerAccount(index);
  const typed = document.getElementById('delete-email').value.trim().toLowerCase();
  if (!account || !typed || typed !== String(account.email || '').toLowerCase()) {
    state.deleteMessage = 'That is not their email. Nothing was deleted.';
    render();
    return;
  }
  const result = await staffCall('delete_account', { person: account.id });
  if (!result.ok) {
    state.deleteMessage = result.message;
    render();
    return;
  }
  Object.assign(state, { deleteOpen: false, deleteMessage: '' });
  location.hash = PAGES.TEAM;
  await loadStats();
}

/** The ids of the accordions open on the page now. */
const openAccordionIds = () =>
  [...app.querySelectorAll('details.accordion[open]')].map((details) => details.id);

/** Draws the screen for the current state and address. */
function render() {
  if (!state.viewer) {
    app.innerHTML = supabaseSignInHtml(state.message, state.isLoading, state.emailValue);
    return;
  }
  const viewer = { ...state.viewer, message: state.message };
  viewer.nobodyHtml = nobodyYetHtml(state.viewer.name, state.isManager, state.isOwner);
  const index = personIndex();
  if (index !== null) {
    const person = personSummary(index);
    // A redraw (a new date range, Refresh) keeps the same person's open sections open.
    const openIds = index === state.shownPerson ? openAccordionIds() : [];
    state.shownPerson = index;
    const staffHtml = personStudy(index) + personRoles(index);
    app.innerHTML = personHtml(viewer, person, overTime(index, person.label), staffHtml);
    for (const id of openIds) document.getElementById(id)?.setAttribute('open', '');
    return;
  }
  state.shownPerson = null;
  app.innerHTML = staffPageHtml(viewer, sectionPageHtml(viewer.nobodyHtml));
}

/** Everyone's team-table rows, by name. */
const teamRows = () =>
  state.trackers
    .map((tracker, trackerIndex) => ({
      ...teamRow(tracker, content(), trackerScenarios(trackerIndex)),
      index: trackerIndex,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

/** The body of the page the address names (MV-S): home, or one of its sections. */
function sectionPageHtml(nobodyHtml) {
  const back = backLinkHtml('#', 'Home');
  const canManage = state.isManager || state.isOwner;
  switch (location.hash) {
    case PAGES.TEAM:
      return back + teamBodyHtml(teamRows(), nobodyHtml);
    case PAGES.OVERALL:
      return `${back}<section class="stats-section"><h2 class="section-title">Overall</h2>
        <p class="subtitle">Everyone you can see, taken together.</p>
        ${overTime(null, 'everyone you can see')}</section>`;
    case PAGES.MENTORS:
      if (canManage) return back + supabaseExtrasHtml().mentors;
      break;
    case PAGES.SHIFTS:
      if (canManage) return back + shiftsSectionHtml(state.shifts, state.shiftMessage);
      break;
    case PAGES.RESET:
      if (state.isOwner) return back + supabaseExtrasHtml().owner;
      break;
  }
  return homeHtml(nobodyHtml);
}

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/** The home page's cards (MV-S): Team and Overall for all; Mentors for staff; Reset for the owner. */
function homeCards() {
  const now = Date.now();
  const active = state.trackers.filter((tracker) => tracker.lastActive > now - 7 * DAY_MS);
  const completions = state.trackers.reduce(
    (sum, tracker, index) =>
      sum + generalStats(tracker, historyFor(state.history, index), now).completionsLast7Days,
    0,
  );
  const cards = [
    { href: PAGES.TEAM, title: 'Team', value: plural(state.trackers.length, 'person', 'people') },
    { href: PAGES.OVERALL, title: 'Overall', value: `${completions} guidelines` },
  ];
  cards[0].note = `${active.length} active in the last 7 days`;
  cards[1].note = 'marked complete in the last 7 days, by everyone';
  if (state.isManager || state.isOwner) {
    const value = plural(state.mentorLinks.length, 'link', 'links');
    cards.push({ href: PAGES.MENTORS, title: 'Mentors', value, note: 'who mentors whom' });
    const waiting = state.shifts.filter(({ status }) => status === 'waiting').length;
    cards.push({
      href: PAGES.SHIFTS,
      title: 'Shift colours',
      value: `${waiting} to confirm`,
      note: 'who can find each other by name',
    });
  }
  if (state.isOwner) {
    const note = 'a new password for someone';
    cards.push({ href: PAGES.RESET, title: 'Reset a password', value: 'Owner only', note });
  }
  return cards;
}

/** The home page (MV-S): a card for each section, after the note when nobody is shown. */
const homeHtml = (nobodyHtml) =>
  (state.trackers.length ? '' : nobodyHtml) + homeCardsHtml(homeCards());

const ACTIONS = {
  'sign-out': () => {
    staffSignOut();
    signOut();
    render();
  },
  refresh: loadStats,
  'staff-google': startStaffGoogleSignIn,
  'reset-password': resetPassword,
  'add-to-learn': addToLearn,
  recommend: () => recommend(document.getElementById('recommend-scenario').value, true),
  'delete-open': () => {
    Object.assign(state, { deleteOpen: true, deleteMessage: '' });
    render();
  },
  'delete-cancel': () => {
    Object.assign(state, { deleteOpen: false, deleteMessage: '' });
    render();
  },
  'delete-account': deleteAccount,
  'assign-mentor': () =>
    changeMentor(
      'assign_mentor',
      document.getElementById('assign-mentor').value,
      document.getElementById('assign-mentee').value,
    ),
  'range-recent': () => {
    state.range = recentRange();
    render();
  },
  'range-all': () => {
    const rows = historyFor(state.history, personIndex());
    state.range = {
      from: dateInputValue(earliestTime(rows, Date.now())),
      to: dateInputValue(Date.now()),
    };
    render();
  },
};

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (button && button.dataset.action === 'unassign-mentor') {
    changeMentor('unassign_mentor', button.dataset.mentor, button.dataset.mentee);
  } else if (button && button.dataset.action === 'confirm-shift') {
    confirmShift(button.dataset);
  } else if (button && button.dataset.action === 'unrecommend') {
    recommend(button.dataset.scenario, false);
  } else if (button && ACTIONS[button.dataset.action]) ACTIONS[button.dataset.action]();
});
// The sign-in form is sent with its button or Enter, so password managers fill it in.
app.addEventListener('submit', (event) => {
  event.preventDefault();
  if (event.target.id === 'staff-sign-in-form') submitSignIn();
});
app.addEventListener('change', (event) => {
  const change = event.target.dataset.change;
  if (change === 'set-role' || change === 'set-team-member') {
    changePeople(event.target);
    return;
  }
  if (event.target.id !== 'range-from' && event.target.id !== 'range-to') return;
  state.range = {
    from: document.getElementById('range-from').value,
    to: document.getElementById('range-to').value,
  };
  render();
});
window.addEventListener('hashchange', () => {
  // A new page starts without the last page's messages or open Delete box.
  Object.assign(state, {
    studyMessage: '',
    shiftMessage: '',
    deleteOpen: false,
    deleteMessage: '',
  });
  render();
  window.scrollTo(0, 0);
});

applyTheme();
listenForPasswordToggles();
takeGoogleReturn().then((message) => {
  state.message = message;
  render();
  if (isSignedIn()) loadStats();
});
