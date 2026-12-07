/*
 * Manager page markup used only with Supabase sign-in (feature 25, docs/supabase.md): the sign-in
 * screen, the note when an account sees nobody yet, a manager's Mentors section (SB-E) and the
 * owner's password reset (SB-H). Names come from people's accounts, so they are escaped.
 * Depends on staffSupabase.js, staffPage.js, logic.js, constants.js and view.js.
 */
import { staffSignInHtml } from '../staffSupabase.js';
import { warningHtml } from '../staffPage.js';
import { escapeHtml } from '../logic.js';
import { MESSAGES } from '../constants.js';
import { coverHtml } from './view.js';

/** The sign-in screen. */
export function supabaseSignInHtml(message, isLoading, emailValue) {
  return `${coverHtml('Study progress of your team or mentees')}
    <main class="page-padding manager-narrow">
    ${staffSignInHtml(message, isLoading, emailValue)}
    <p class="ai-notice">${escapeHtml(MESSAGES.AI_NOTICE)}</p></main>`;
}

/** What a signed-in account with nobody to see is told. */
export const nobodyYetHtml = (name) => `<p class="subtitle">${escapeHtml(name)}, nobody’s
  progress is shared with you yet. A mentee adds you in the study app (Settings, Account,
  “Add a mentor”) with a code from your app. To see a team, ask the app’s owner to make you a
  manager.</p>`;

/** A drop-down of people: [{ id, label }]. */
function personSelectHtml(id, label, people) {
  const options = people
    .map(
      (person) => `<option value="${escapeHtml(person.id)}">${escapeHtml(person.label)}</option>`,
    )
    .join('');
  return `<label class="signup-field" for="${id}">${label}</label>
    <select class="text-input" id="${id}"><option value="">Choose</option>${options}</select>`;
}

/**
 * A manager's Mentors section: who mentors whom in their team, with Remove, and a form to make
 * one person the mentor of another. `team` is [{ id, label }]; `links` the rows of
 * team_mentor_links(); `message` the last result.
 */
export function mentorsSectionHtml(team, links, message) {
  const rows = links
    .map(
      (link) => `<li class="mentor-link">${escapeHtml(link.mentor_name || 'No name yet')} mentors
        ${escapeHtml(link.mentee_name || 'No name yet')}
        <button class="switch-button" type="button" data-action="unassign-mentor"
          data-mentor="${escapeHtml(link.mentor_id)}" data-mentee="${escapeHtml(link.mentee_id)}">
          Remove</button></li>`,
    )
    .join('');
  const list = rows
    ? `<ul class="mentor-links">${rows}</ul>`
    : '<p class="subtitle">Nobody in your team has a mentor from your team yet.</p>';
  const form =
    team.length < 2
      ? ''
      : `${personSelectHtml('assign-mentor', 'Mentor', team)}
    ${personSelectHtml('assign-mentee', 'Mentee', team)}
    <button class="button" type="button" data-action="assign-mentor">Make them their mentor</button>`;
  return `<section class="manager-section" aria-label="Mentors"><h2 class="section-title">Mentors</h2>
    <p class="subtitle">A mentor sees their mentee’s progress, read only, on this page.</p>
    ${warningHtml(message)}${list}${form}</section>`;
}

/**
 * The owner's password reset: an email box and a button. `result` is { email, password } after a
 * reset, shown once so the owner can pass it on.
 */
export function passwordResetHtml(message, result) {
  const done = result
    ? `<div class="success-box"><b>New password for ${escapeHtml(result.email)}</b>
      <div class="passcode-display">${escapeHtml(result.password)}</div>
      <p class="subtitle">Send it to them privately. They’ve been signed out everywhere and can
        sign in with it now.</p></div>`
    : '';
  return `<section class="manager-section" aria-label="Reset a password"><h2 class="section-title">Reset a password</h2>
    <p class="subtitle">For someone who has forgotten their email account’s password. Only you,
      as the app’s owner, see this. It makes a new password for you to send them.</p>
    ${warningHtml(message)}${done}
    <label class="signup-field" for="reset-email">Their email</label>
    <input class="text-input" id="reset-email" type="email" autocapitalize="off"
      spellcheck="false" autocomplete="off">
    <button class="button" type="button" data-action="reset-password">Make a new password</button>
    </section>`;
}

/** A checkbox that gives or takes away something when changed; `data` is its data attributes. */
const toggleHtml = (label, isOn, data) =>
  `<label class="people-toggle"><input type="checkbox"${isOn ? ' checked' : ''} ${data}>
    ${label}</label>`;

/** One account in People and roles: name, email and its Manager and Editor boxes. */
function personRolesHtml(person) {
  const roleBox = (role, label) =>
    toggleHtml(
      label,
      person.roles.includes(role),
      `data-change="set-role" data-person="${escapeHtml(person.id)}" data-role="${role}"`,
    );
  const owner = person.roles.includes('owner') ? ' <span class="people-tag">Owner</span>' : '';
  return `<li class="people-row"><div class="people-name"><b>${escapeHtml(person.name || 'No name yet')}</b>${owner}
    <span class="people-email">${escapeHtml(person.email || '')}</span></div>
    <div class="people-toggles">${roleBox('manager', 'Manager')}${roleBox('editor', 'Editor')}</div></li>`;
}

/** One account in a manager's team list, with its "In team" box. */
const teamMemberHtml = (person, manager) => `<li class="people-row"><div class="people-name">
    <b>${escapeHtml(person.name || 'No name yet')}</b>
    <span class="people-email">${escapeHtml(person.email || '')}</span></div>
    ${toggleHtml(
      'In team',
      person.managers.includes(manager),
      `data-change="set-team-member" data-person="${escapeHtml(person.id)}"`,
    )}</li>`;

/** The Teams part: a drop-down of managers, then a box per account for "in their team". */
function teamsHtml(people, chosenManager) {
  const managers = people.filter((person) => person.roles.includes('manager'));
  if (!managers.length) {
    return '<p class="subtitle">Tick Manager for someone above to give them a team.</p>';
  }
  const options = managers
    .map(
      (person) =>
        `<option value="${escapeHtml(person.id)}"${person.id === chosenManager ? ' selected' : ''}>
        ${escapeHtml(person.name || person.email)}</option>`,
    )
    .join('');
  const members = people
    .filter((person) => chosenManager && person.id !== chosenManager)
    .map((person) => teamMemberHtml(person, chosenManager))
    .join('');
  return `<label class="signup-field" for="team-manager">Manager</label>
    <select class="text-input" id="team-manager" data-change="choose-team-manager">
    <option value="">Choose</option>${options}</select>
    ${members ? `<ul class="people-list">${members}</ul>` : ''}`;
}

/**
 * The owner's People and roles section: every account with Manager and Editor boxes, and each
 * manager's team. `people` is owner_people() rows; `chosenManager` the team being shown.
 */
export function peopleSectionHtml(people, chosenManager, message) {
  return `<section class="manager-section" aria-label="People and roles">
    <h2 class="section-title">People and roles</h2>
    <p class="subtitle">Only you, as the app’s owner, see this. A manager sees their team’s
      progress here and can make one team member another’s mentor. An editor can change
      questions and scenarios on the editor page. Changes save as soon as you tick.</p>
    ${warningHtml(message)}
    <ul class="people-list">${people.map(personRolesHtml).join('')}</ul>
    <h3 class="people-subtitle">Teams</h3>
    ${teamsHtml(people, chosenManager)}</section>`;
}
