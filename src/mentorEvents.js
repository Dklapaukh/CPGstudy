/*
 * Mentors in the study app (feature 25, SB-E and SB-H, docs/supabase.md), in Settings > Account:
 * a mentee adds their mentor with the one-time code shown in the mentor's app, and either side
 * can remove the link. The pair then share a mentoring space (mentoring.html, feature 31).
 * Only for Supabase accounts. Holds its own small state, kept per account while the app is open.
 * Depends on state.js, supabaseData.js, logic.js, views/settingsGroup.js and constants.js.
 */
import { settingsGroupHtml } from './views/settingsGroup.js';
import { state } from './state.js';
import {
  callDatabaseFunction,
  readAllRows,
  changeRows,
  SignedOutError,
  DatabaseRefusedError,
} from './supabaseData.js';
import { escapeHtml } from './logic.js';
import { MESSAGES } from './constants.js';
import { todayDate } from './mentoring/items.js';
import { newSections, pairRecord, pairKeyOf, readSeen, keepSeen } from './mentoring/seen.js';

const MENTORING_PAGE = 'mentoring.html';
const MENTORING_TAB_KEY_PREFIX = 'cpg-mentoring-tab-';
const UNNAMED = 'No name yet';
export const MENTOR_MESSAGES = {
  CODE_NEEDED: 'Please type your mentor’s code.',
  REMOVE_CHECK: (name) =>
    `Remove ${name}? This also deletes your shared mentoring space (goals, Timeline, ` +
    'debriefs and notes) for both of you. To keep a record, tap Cancel, then use ' +
    '“Save a summary” on the Mentoring page first.',
  CODE_NOT_FOUND:
    'That code wasn’t recognised. Codes work once and last a day: ask your mentor for a new one.',
};

// links: null until loaded, then [{ person, name, relation }]; code: the mentor code shown.
// hasNews: whether the other person changed something in a space since it was last opened (MS-AC).
let mentors = {
  account: '',
  links: null,
  isLoading: false,
  code: '',
  message: '',
  added: '',
  hasNews: false,
};

/** The mentor state for the open account, starting afresh when the account changes. */
function current() {
  if (mentors.account !== state.passcode) {
    mentors = {
      account: state.passcode,
      links: null,
      isLoading: false,
      code: '',
      message: '',
      added: '',
      hasNews: false,
    };
  }
  return mentors;
}

/** The message for a failed request. */
const failureMessage = (error) => {
  if (error instanceof SignedOutError) return MESSAGES.SIGN_IN_AGAIN;
  return error instanceof DatabaseRefusedError ? MESSAGES.GENERIC_ERROR : MESSAGES.NO_SIGNAL;
};

/** Reads the account's mentors and mentees, then redraws. */
async function loadLinks(redraw) {
  const now = current();
  now.isLoading = true;
  try {
    now.links = await readAllRows(
      'rpc/my_mentor_links?select=person,name,relation&order=name',
      state.passcode,
    );
  } catch (error) {
    now.links = [];
    now.message = failureMessage(error);
  }
  now.isLoading = false;
  if (!now.message) rememberHasLinks(now.links.length > 0);
  redraw();
  if (now.links.length) loadNews(redraw);
}

/**
 * Reads what the other people changed in this account's mentoring spaces and redraws, so the
 * Mentoring tab shows a dot when a space has something new since it was last opened on this
 * phone (MS-AC). A space never opened here starts from now. Quiet when it fails.
 */
async function loadNews(redraw) {
  const me = state.passcode;
  const now = current();
  let rows;
  try {
    rows = await readAllRows(
      `mentoring_items?select=mentor_id,mentee_id,kind,updated_at,updated_by&updated_by=neq.${encodeURIComponent(me)}`,
      me,
    );
  } catch {
    return; // no dot this time
  }
  const seen = readSeen(me);
  const byPair = new Map();
  for (const row of rows) {
    const key = pairKeyOf(row.mentor_id, row.mentee_id);
    byPair.set(key, [...(byPair.get(key) || []), row]);
  }
  now.hasNews = [...byPair].some(([key, items]) => {
    const record = pairRecord(seen[key], items);
    if (record !== seen[key]) keepSeen(me, key, record);
    return newSections(items, me, record).size > 0;
  });
  if (now.hasNews) redraw();
}

/** True when a mentoring space has something new for this account (the Mentoring tab's dot). */
export const hasMentoringNews = () => hasMentoringLinks() && current().hasNews;

/** The storage key for whether this account had mentor links when last read. */
const hasLinksKey = () => `${MENTORING_TAB_KEY_PREFIX}${state.passcode}`;

/** Keeps whether the account has mentor links, so the Mentoring tab shows at once next time. */
function rememberHasLinks(hasLinks) {
  try {
    if (hasLinks) localStorage.setItem(hasLinksKey(), '1');
    else localStorage.removeItem(hasLinksKey());
  } catch {
    // storage blocked: the tab appears once the links are read, as the first time
  }
}

/**
 * True when the open account mentors someone or has a mentor, so the tab bar shows Mentoring
 * (feature 31): from the links once read, before that from the last time they were read.
 */
export function hasMentoringLinks() {
  if (!state.isAccount) return false;
  const { links } = current();
  if (links !== null) return links.length > 0;
  try {
    return localStorage.getItem(hasLinksKey()) === '1';
  } catch {
    return false; // storage blocked: shown once the links are read
  }
}

/** Loads the links the first time they are needed for this account (Settings, the tab bar). */
export function loadMentorsOnce(redraw) {
  const now = current();
  if (state.isAccount && now.links === null && !now.isLoading) loadLinks(redraw);
}

/**
 * The account's mentees, [{ person, name }], to save a scenario run to (MV-M); null until the
 * links are read (loadMentorsOnce).
 */
export function menteeLinks() {
  const { links } = current();
  return links === null
    ? null
    : links
        .filter((link) => link.relation === 'mentee')
        .map((link) => ({ person: link.person, name: link.name || UNNAMED }));
}

/**
 * Saves a scenario run to a mentee's own progress (MV-M): `run` is as saved (runForSaving).
 * Rejects with the database's error when it fails, for the caller to say why.
 */
export function saveRunForMentee(mentee, scenarioId, run) {
  return callDatabaseFunction(
    'add_mentee_run',
    { mentee, scenario: scenarioId, run },
    state.passcode,
  );
}

/** The Timeline line for a run done with a mentee: "Ran Netball ankle together, 80%". */
export const runTimelineText = (title, score) =>
  `Ran ${title} together${score === null ? '' : `, ${score}%`}`;

/**
 * Adds a line to the pair's Timeline in the mentoring space (feature 31, MS-AD) for a run saved
 * to a mentee; this account is the mentor. Rejects when it fails.
 */
export function addRunToTimeline(mentee, text) {
  const me = state.passcode;
  return changeRows(
    'mentoring_items',
    'POST',
    { mentor_id: me, mentee_id: mentee, kind: 'session', body: { date: todayDate(), text } },
    false,
    me,
  );
}

/** Why saving for a mentee failed, in words. */
export const menteeRunFailure = failureMessage;

/** One mentor or mentee with a Remove button. */
function linkRowHtml(link) {
  const role = link.relation === 'mentor' ? 'Your mentor' : 'Your mentee';
  return `<div class="settings-row"><span>${role}: ${escapeHtml(link.name || UNNAMED)}</span>
    <button class="settings-switch-button" type="button" data-action="mentor-remove"
      data-person="${escapeHtml(link.person)}" data-relation="${escapeHtml(link.relation)}"
      data-name="${escapeHtml(link.name || UNNAMED)}">
      Remove</button></div>`;
}

/** The Mentors group of Settings > General, for a Supabase account. */
export function mentorsGroupHtml() {
  if (!state.isAccount) return '';
  const now = current();
  const links = now.links || [];
  const codeBox = now.code
    ? `<div class="success-box"><b>Your mentor code</b>
      <div class="passcode-display">${escapeHtml(now.code)}</div>
      <p class="settings-hint">Your mentee types it in Settings, “Add a mentor”. It works once,
        for a day.</p></div>`
    : '';
  const added = now.added
    ? `<p class="settings-hint" role="status">${escapeHtml(now.added)} is now your mentor.</p>`
    : '';
  const warning = now.message
    ? `<div class="warning-message" role="alert">${escapeHtml(now.message)}</div>`
    : '';
  const openSpace = links.length
    ? `<p class="settings-hint">Goals, sessions, debriefs and notes with your
      ${links.length === 1 ? 'mentor or mentee' : 'mentors and mentees'} are in the
      <a href="${MENTORING_PAGE}">mentoring space</a>.</p>`
    : '';
  return settingsGroupHtml(
    'Mentors',
    `${now.links === null ? '<p class="settings-hint">Loading…</p>' : links.map(linkRowHtml).join('')}
    ${warning}${added}
    <form class="sign-in-form" id="add-mentor-form" novalidate>
      <label class="signup-field" for="mentor-code">Add a mentor: type the code from their app</label>
      <input class="text-input" id="mentor-code" type="text" autocapitalize="characters"
        autocomplete="off" spellcheck="false" maxlength="12">
      <button class="settings-switch-button" type="submit">Add a mentor</button>
    </form>
    <div class="settings-row"><span>Mentoring someone?</span>
    <button class="settings-switch-button" type="button" data-action="mentor-show-code">Show my
    code</button></div>${codeBox}${openSpace}
    <p class="settings-hint">A mentor sees your progress (marks, quiz scores, scenario ratings),
      never your notes. You can remove them at any time.</p>`,
  );
}

/** Runs one mentor change, then reloads the links and redraws. */
async function change(redraw, work) {
  const now = current();
  now.message = '';
  now.added = '';
  try {
    await work(now);
  } catch (error) {
    now.message = failureMessage(error);
  }
  await loadLinks(redraw);
}

/** Show my code: a new one-time code for a mentee to type. */
export const showMentorCode = (redraw) =>
  change(redraw, async (now) => {
    now.code = await callDatabaseFunction('new_mentor_code', {}, state.passcode);
  });

/** The Add a mentor form. */
export function addMentor(redraw) {
  const code = document.getElementById('mentor-code').value.trim();
  if (!code) {
    current().message = MENTOR_MESSAGES.CODE_NEEDED;
    redraw();
    return Promise.resolve();
  }
  return change(redraw, async (now) => {
    const name = await callDatabaseFunction('add_mentor', { mentor_code: code }, state.passcode);
    if (name === null) now.message = MENTOR_MESSAGES.CODE_NOT_FOUND;
    else now.added = name || UNNAMED;
  });
}

/**
 * Removes a mentor or mentee, once the person has said yes: it deletes the pair's shared space
 * too (MS-G). `element` is the Remove button.
 */
export function removeMentorLink(element, redraw) {
  const { person, relation, name } = element.dataset;
  if (!confirm(MENTOR_MESSAGES.REMOVE_CHECK(name || UNNAMED))) return Promise.resolve();
  const me = state.passcode;
  const [mentor, mentee] = relation === 'mentor' ? [person, me] : [me, person];
  return change(redraw, () =>
    changeRows(
      `mentor_links?mentor_id=eq.${encodeURIComponent(mentor)}&mentee_id=eq.${encodeURIComponent(mentee)}`,
      'DELETE',
      undefined,
      false,
      me,
    ),
  );
}
