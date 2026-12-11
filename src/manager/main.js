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
import { sections, guidelineById } from '../guidelines.js';
import { scenarios } from '../../content/scenarios.js';
import { scenarioEdits } from '../../content/scenario-edits.js';
import { liveScenarios } from '../scenarioEdits.js';
import { quizGuidelines } from '../guidelineQuizRounds.js';
import { buildQuizCards } from '../quizCards.js';
import { dayNumber } from '../quizSchedule.js';
import { QUIZ_SECTION_NAME, MESSAGES } from '../constants.js';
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
import { teamHtml, personHtml, overTimeHtml } from './view.js';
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
  passwordResetHtml,
  rolesCardHtml,
} from './supabaseView.js';

const PERSON_HASH_PREFIX = '#person-';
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
  people: [], // the owner's owner_people() rows, for the Roles card on each person page
  peopleMessage: '',
  resetMessage: '',
  resetResult: null, // { email, password } just made, shown once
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
  const { members, teamLinks, allLinks, ownerPeople } = await readStaffRows(viewer, me);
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
  };
}

/** The rows only staff read: a manager's team and its mentor links; the owner's everyone. */
async function readStaffRows(viewer, me) {
  const [members, teamLinks, allLinks, ownerPeople] = await Promise.all([
    viewer.isManager ? readAllRows(`team_members?select=member_id&manager_id=eq.${me}`) : [],
    viewer.isManager && !viewer.isOwner ? readAllRows('rpc/team_mentor_links?select=*') : [],
    viewer.isOwner ? readAllRows('rpc/all_mentor_links?select=*') : [],
    viewer.isOwner ? readAllRows('rpc/owner_people?select=*') : [],
  ]);
  return { members, teamLinks, allLinks, ownerPeople };
}

/** Reads the numbers and draws them, or shows why it could not. */
async function loadStats() {
  state.isLoading = true;
  state.message = '';
  render();
  const result = await staffTry(readSupabaseStats);
  state.isLoading = false;
  if (result.ok) {
    const { viewer, trackers, history, team, mentorLinks, people } = result.reply;
    state.viewer = { name: viewer.name, role: viewer.role || 'account' };
    state.isOwner = viewer.isOwner;
    state.isManager = viewer.isManager;
    state.trackers = trackers;
    state.history = withScenarioRuns(history, trackers);
    state.team = team;
    state.mentorLinks = mentorLinks;
    state.people = people;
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
  Object.assign(state, { people: [], peopleMessage: '' });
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
  return guideline ? `${guideline.number} ${guideline.title}` : id;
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
  const account = state.people.find((person) => person.id === state.trackers[index].userId);
  return account ? rolesCardHtml(account, state.people, state.peopleMessage) : '';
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
    app.innerHTML = personHtml(viewer, person, overTime(index, person.label), personRoles(index));
    for (const id of openIds) document.getElementById(id)?.setAttribute('open', '');
    return;
  }
  state.shownPerson = null;
  const rows = state.trackers
    .map((tracker, trackerIndex) => ({
      ...teamRow(tracker, content(), trackerScenarios(trackerIndex)),
      index: trackerIndex,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
  app.innerHTML = teamHtml(viewer, rows, overTime(null, 'whole team'), supabaseExtrasHtml());
}

const ACTIONS = {
  'sign-out': () => {
    staffSignOut();
    signOut();
    render();
  },
  refresh: loadStats,
  'staff-google': startStaffGoogleSignIn,
  'reset-password': resetPassword,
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
  render();
  window.scrollTo(0, 0);
});

applyTheme();
takeGoogleReturn().then((message) => {
  state.message = message;
  render();
  if (isSignedIn()) loadStats();
});
