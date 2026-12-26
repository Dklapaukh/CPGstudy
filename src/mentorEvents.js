/*
 * Mentors in the study app (feature 25, SB-E and SB-H, docs/supabase.md), in Settings > Account:
 * a mentee adds their mentor with the one-time code shown in the mentor's app, and either side
 * can remove the link. The pair then share a mentoring space (mentoring/screen.js, feature 31).
 * Only for Supabase accounts. Holds its own small state, kept per account while the app is open.
 * Depends on state.js, supabaseData.js, logic.js, views/settingsGroup.js and constants.js.
 */
import { confirmedChecks } from './skillChecks.js';
import { settingsSectionHtml, settingsCardHtml } from './views/settingsGroup.js';
import { state } from './state.js';
import {
  callDatabaseFunction,
  readAllRows,
  changeRows,
  addRowOnce,
  SignedOutError,
  DatabaseRefusedError,
} from './supabaseData.js';
import { escapeHtml, plural } from './logic.js';
import { MESSAGES, MENTOR_CODE_MESSAGES, MENTORING_HASH } from './constants.js';
import { askFirst } from './askFirst.js';
import { syncDebriefs } from './debriefState.js';
import { readFarewells, hasFarewells } from './farewells.js';
import { todayDate } from './mentoring/items.js';
import { newSections, pairRecord, pairKeyOf, readSeen, keepSeen } from './mentoring/seen.js';

const UNNAMED = 'No name yet';
// A code lasts a day; one shown again has at least an hour left.
const CODE_SHOWN_FOR_MS = 23 * 60 * 60 * 1000;
export const MENTOR_MESSAGES = {
  ...MENTOR_CODE_MESSAGES,
  // Asked in the app's own box (UR-M).
  REMOVE_CHECK: (name) => ({
    question: `Remove ${name}?`,
    detail:
      'This also deletes your shared mentoring space (goals, Timeline, debriefs and notes) for ' +
      'both of you. The jobs you logged together stay in your Skills. To keep a record, tap Keep, then use “Save a summary” in Mentoring ' +
      'first.',
    keepLabel: 'Keep',
    goLabel: 'Remove',
  }),
};

// links: null until loaded, then [{ person, name, relation }]; code: the mentor code shown.
// reading: the links being read now, shared by whoever needs them; spaces: what the other people
// changed in each space, by pair key, for the tab's dot (MS-AC).
let mentors = {
  account: '',
  links: null,
  reading: null,
  code: '',
  message: '',
  added: '',
  spaces: new Map(),
};

/** The mentor state for the open account, starting afresh when the account changes. */
function current() {
  if (mentors.account !== state.trackerKey) {
    mentors = {
      account: state.trackerKey,
      links: null,
      reading: null,
      code: '',
      message: '',
      added: '',
      spaces: new Map(),
    };
  }
  return mentors;
}

/** The message for a failed request. */
export const failureMessage = (error) => {
  if (error instanceof SignedOutError) return MESSAGES.SIGN_IN_AGAIN;
  return error instanceof DatabaseRefusedError ? MESSAGES.GENERIC_ERROR : MESSAGES.NO_SIGNAL;
};

/**
 * Reads the account's mentors and mentees, [{ person, name, relation }], and keeps them for
 * Settings and the scenarios too. Rejects when it fails.
 */
export function readMentorLinks() {
  const now = current();
  const reading = readAllRows(
    'rpc/my_mentor_links?select=person,name,relation&order=name',
    state.trackerKey,
  )
    .then((links) => (now.links = links))
    .finally(() => {
      if (now.reading === reading) now.reading = null;
    });
  now.reading = reading;
  return reading;
}

/** The links being read now, else those already read, else a new read. */
export function latestMentorLinks() {
  const { reading, links } = current();
  return reading || (links && links.length ? Promise.resolve(links) : readMentorLinks());
}

/** Reads the account's mentors and mentees, then redraws. */
async function loadLinks(redraw) {
  const now = current();
  try {
    await readMentorLinks();
  } catch (error) {
    now.links = [];
    now.message = failureMessage(error);
  }
  redraw();
  readFarewells(redraw);
  if (now.links.length) loadNews(redraw);
}

/**
 * Reads what the other people changed in this account's mentoring spaces and redraws, so the
 * Mentoring tab shows a dot when a space has something new since it was last opened on this
 * phone (MS-AC). A space never opened here starts from now. Quiet when it fails.
 */
async function loadNews(redraw) {
  const me = state.trackerKey;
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
  const spaces = new Map();
  for (const row of rows) {
    const key = pairKeyOf(row.mentor_id, row.mentee_id);
    spaces.set(key, [...(spaces.get(key) || []), row]);
  }
  for (const [key, items] of spaces) {
    const record = pairRecord(seen[key], items);
    if (record !== seen[key]) keepSeen(me, key, record);
  }
  now.spaces = spaces;
  if (hasMentoringNews()) redraw();
}

/** A pair's items as the mentoring space has just read them, so the tab's dot follows them. */
export const noteSpaceRead = (pairKey, items) => current().spaces.set(pairKey, items);

/**
 * True when a mentoring space has something new for this account (the Mentoring tab's dot).
 * Worked out each time, so it goes as soon as the sections have been opened.
 */
export function hasMentoringNews() {
  if (!state.isAccount) return false;
  if (hasFarewells()) return true;
  const me = state.trackerKey;
  const seen = readSeen(me);
  return [...current().spaces].some(
    ([key, items]) => newSections(items, me, pairRecord(seen[key], items)).size > 0,
  );
}

/** Loads the links the first time they are needed for this account (Settings, the tab bar). */
export function loadMentorsOnce(redraw) {
  const now = current();
  if (state.isAccount && now.links === null && !now.reading) loadLinks(redraw);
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

/** The account's mentors, [{ person, name }], to send a skill check to (SK-AE); null until read. */
export function mentorLinks() {
  const { links } = current();
  return links === null
    ? null
    : links
        .filter((link) => link.relation === 'mentor')
        .map((link) => ({ person: link.person, name: link.name || UNNAMED }));
}

/**
 * Sends a skills-log entry to a mentor to confirm (SK-AE): a skill_check item in the pair's
 * mentoring space holding only what `body` gives (the date, type, role and each skill's name
 * and level; never the patient). `id` is the request's own, so one sent twice is still one.
 * Rejects when it fails.
 */
export function sendSkillCheck(mentor, body, id) {
  const me = state.trackerKey;
  const row = { id, mentor_id: mentor, mentee_id: me, kind: 'skill_check' };
  return addRowOnce('mentoring_items', row, { body }, me);
}

/**
 * What the account's mentors confirmed, { entryId: what was confirmed } (SK-AE, F19). Resolves
 * null when they can't be read: what was read before then stands.
 */
export async function readSkillChecks() {
  const me = state.trackerKey;
  try {
    const rows = await readAllRows(
      `mentoring_items?select=body,done,mentor_id,updated_by,updated_at&kind=eq.skill_check&mentee_id=eq.${encodeURIComponent(me)}&order=updated_at`,
      me,
    );
    return confirmedChecks(rows);
  } catch {
    return null;
  }
}

/** Why sending a skill check failed, in words. */
export const skillCheckFailure = failureMessage;

/**
 * Saves a scenario run to a mentee's own progress (MV-M): `run` is as saved (runForSaving).
 * Rejects with the database's error when it fails, for the caller to say why.
 */
export function saveRunForMentee(mentee, scenarioId, run) {
  return callDatabaseFunction(
    'add_mentee_run',
    { mentee, scenario: scenarioId, run },
    state.trackerKey,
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
  const me = state.trackerKey;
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

/** Settings' value for People: "1 mentor", "2 mentees", "3 linked" for both, '' until they are read. */
export function mentorsValue() {
  const { links } = current();
  if (!state.isAccount || !links) return '';
  if (!links.length) return 'None';
  const relations = new Set(links.map(({ relation }) => relation));
  if (relations.size > 1) return `${links.length} linked`;
  return plural(links.length, links[0].relation);
}

/** The Mentors part of Settings, People, for a Supabase account. */
export function mentorsGroupHtml() {
  if (!state.isAccount) return '';
  const now = current();
  const links = now.links || [];
  const codeBox = now.code
    ? `<div class="success-box"><b>Your mentor code</b>
      <div class="passcode-display">${escapeHtml(now.code)}</div>
      <p class="settings-hint">Your mentee types it in Settings, People, “Add a mentor”. It works once,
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
      <a href="#${MENTORING_HASH}">mentoring space</a>.</p>`
    : '';
  return settingsSectionHtml(
    'mentors',
    'Mentors',
    settingsCardHtml(`<div class="settings-body">${now.links === null ? '<p class="settings-hint">Loading…</p>' : links.map(linkRowHtml).join('')}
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
    <p class="settings-hint">A mentor sees your progress (marks, quiz scores, verbal scenario ratings),
      never your notes. You can remove them at any time.</p></div>`),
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

// The newest code made here, { account, code, at }: a newer one stops it working (MS-AM).
let newestCode = null;

/** Makes a one-time code for a mentee to type, which stops any earlier one working. */
export async function makeMentorCode(account) {
  const code = String((await callDatabaseFunction('new_mentor_code', {}, account)) || '');
  newestCode = { account, code, at: Date.now() };
  return code;
}

/** The newest code `account` made here while it still lasts, or ''. */
export const lastingMentorCode = (account) =>
  newestCode && newestCode.account === account && Date.now() - newestCode.at < CODE_SHOWN_FOR_MS
    ? newestCode.code
    : '';

/** Forgets the newest code, which may have been used now that someone is linked. */
export const forgetMentorCode = () => {
  newestCode = null;
};

/** Show my code: a new one-time code for a mentee to type. */
export const showMentorCode = (redraw) =>
  change(redraw, async (now) => {
    now.code = await makeMentorCode(state.trackerKey);
  });

// The code last sent whose reply never came, with who the mentors were before it: { code, before }.
let unanswered = null;

/**
 * Sends a mentor's code. Returns their name, or null when it is not recognised. Codes work once, so
 * when the reply was lost and the same code is sent again, the links are read to see whether the
 * first try worked (F39). Rejects when offline or refused.
 */
export async function sendMentorCode(code) {
  const mentorsNow = () => (mentorLinks() || []).map((link) => link.person);
  if (unanswered?.code !== code) unanswered = { code, before: mentorsNow() };
  const { before } = unanswered;
  const isSecondTry = unanswered.wasLost;
  let name;
  try {
    name = await callDatabaseFunction('add_mentor', { mentor_code: code }, state.trackerKey);
  } catch (error) {
    unanswered.wasLost = !(error instanceof DatabaseRefusedError);
    throw error;
  }
  if (name !== null) {
    unanswered = null;
    return name || UNNAMED;
  }
  if (!isSecondTry) return null;
  await readMentorLinks();
  const added = mentorLinks().find((link) => !before.includes(link.person));
  return added ? added.name : null;
}

/** The Add a mentor form. */
export function addMentor(redraw) {
  const code = document.getElementById('mentor-code').value.trim();
  if (!code) {
    current().message = MENTOR_MESSAGES.CODE_NEEDED;
    redraw();
    return Promise.resolve();
  }
  return change(redraw, async (now) => {
    const name = await sendMentorCode(code);
    if (name === null) now.message = MENTOR_MESSAGES.CODE_NOT_FOUND;
    else now.added = name;
  });
}

/**
 * Removes a mentor or mentee, once the person has said yes: it deletes the pair's shared space
 * too (MS-G). `element` is the Remove button.
 */
export async function removeMentorLink(element, redraw) {
  const { person, relation, name } = element.dataset;
  if (!(await askFirst(MENTOR_MESSAGES.REMOVE_CHECK(name || UNNAMED)))) return undefined;
  const me = state.trackerKey;
  const [mentor, mentee] = relation === 'mentor' ? [person, me] : [me, person];
  return change(redraw, async () => {
    await syncDebriefs(redraw, true); // the newest of each debrief is in this log first (SK-BU)
    await changeRows(
      `mentor_links?mentor_id=eq.${encodeURIComponent(mentor)}&mentee_id=eq.${encodeURIComponent(mentee)}`,
      'DELETE',
      undefined,
      false,
      me,
    );
    await syncDebriefs(redraw, true); // and they become Jobs of their own
  });
}
