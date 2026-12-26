/*
 * Manager page markup used only with Supabase sign-in (feature 25, docs/supabase.md): the sign-in
 * screen, the note when an account sees nobody yet, the Mentors section (SB-E, MV-N) and the
 * owner's password reset (SB-H). Names come from people's accounts, so they are escaped.
 * Depends on staffSupabase.js, staffPage.js, logic.js, constants.js and view.js.
 */
import { staffSignInHtml } from '../staffSupabase.js';
import { warningHtml } from '../staffPage.js';
import { escapeHtml } from '../logic.js';
import { MESSAGES, FOUR_FOUR_SHIFTS } from '../constants.js';
import { coverHtml } from './view.js';

/** The sign-in screen. */
export function supabaseSignInHtml(message, isLoading, emailValue) {
  return `${coverHtml('Study progress of your team')}
    <main class="page-padding manager-narrow">
    ${staffSignInHtml(message, isLoading, emailValue)}
    <p class="ai-notice">${escapeHtml(MESSAGES.AI_NOTICE)}</p></main>`;
}

/**
 * What a signed-in account with nobody to see is told: the owner (who sees everyone, MV-P), a
 * manager with an empty team, or anyone else, who is sent to the mentoring space (MV-N).
 */
export function nobodyYetHtml(name, isManager, isOwner) {
  const who = escapeHtml(name);
  if (isOwner) {
    return `<p class="subtitle">${who}, nobody else has an account yet.</p>`;
  }
  if (isManager) {
    return `<p class="subtitle">${who}, nobody is in your team yet. The app’s owner adds people
      to your team.</p>`;
  }
  return `<p class="subtitle">${who}, this page is for managers. To see a mentee’s progress,
    open the <a href="./#mentoring">mentoring space</a>. To see a team, ask the app’s owner to
    make you a manager.</p>`;
}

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
 * The Mentors section: who mentors whom, with Remove, and a form to make one person the mentor
 * of another. A manager sees and picks from their team; the owner, everyone (MV-N). `team` is
 * [{ id, label }]; `links` the rows of team_mentor_links() or all_mentor_links(); `message` the
 * last result.
 */
export function mentorsSectionHtml(team, links, message, isOwner = false) {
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
    : `<p class="subtitle">${isOwner ? 'Nobody has a mentor yet.' : 'Nobody in your team has a mentor from your team yet.'}</p>`;
  const form =
    team.length < 2
      ? ''
      : `<div class="mentor-form"><div>${personSelectHtml('assign-mentor', 'Mentor', team)}</div>
    <div>${personSelectHtml('assign-mentee', 'Mentee', team)}</div>
    <button class="button" type="button" data-action="assign-mentor">Make them their mentor</button></div>`;
  return `<section class="manager-section" aria-label="Mentors"><h2 class="section-title">Mentors</h2>
    <p class="subtitle">A mentor and their mentee share a space in the Mentoring tab, where the
      mentor sees the mentee’s progress.</p>
    ${warningHtml(message)}${list}${form}</section>`;
}

const shiftName = (id) => FOUR_FOUR_SHIFTS.find((shift) => shift.id === id)?.name || id;

/** One person's shift colour: its buttons say it is right, or not; once answered, the other answer. */
function shiftRowHtml({ person, name, email, shift, status, confirmed_by: by }) {
  const button = (isRight, label) =>
    `<button class="switch-button" type="button" data-action="confirm-shift" data-right="${isRight}"
      data-person="${escapeHtml(person)}" data-colour="${escapeHtml(shift)}">${label}</button>`;
  const answers = {
    waiting: button(true, 'Confirm') + button(false, 'Not right'),
    confirmed: `Confirmed${by ? ` by ${escapeHtml(by)}` : ''} ${button(false, 'Take back')}`,
    declined: `Not right ${button(true, 'Confirm')}`,
  };
  return `<li class="mentor-link shift-colour"><b>${escapeHtml(name || email || 'No name yet')}</b>
    ${escapeHtml(shiftName(shift))} ${answers[status] || ''}
    ${email ? `<br><small class="people-email">${escapeHtml(email)}</small>` : ''}</li>`;
}

/**
 * The Shift colours section (SK-CL): each person's 4 on, 4 off colour for the owner or their manager to
 * confirm. `rows` are shifts_to_confirm()'s; `message` the last result.
 */
export function shiftsSectionHtml(rows, message) {
  const list = rows.length
    ? `<ul class="mentor-links">${rows.map(shiftRowHtml).join('')}</ul>`
    : '<p class="subtitle">Nobody has chosen a shift colour yet.</p>';
  return `<section class="manager-section" aria-label="Shift colours"><h2 class="section-title">Shift colours</h2>
    <p class="subtitle">People confirmed on the same colour can find each other by name to log a job
      together. Confirm only someone you know is on that shift. Anyone confirmed can also confirm a
      colleague on the same colour, by typing their email: you see who did. After Not right, only you or their
      manager can confirm that person, and anyone they had confirmed waits again.</p>
    ${warningHtml(message)}${list}</section>`;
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

/** The Roles card's "In the team of" boxes: one per manager other than the person. */
function teamBoxesHtml(account, people) {
  const managers = people.filter(
    (person) => person.roles.includes('manager') && person.id !== account.id,
  );
  if (!managers.length) {
    return '<p class="subtitle">Nobody is a manager yet: tick Manager for someone to give them a team.</p>';
  }
  const boxes = managers.map((manager) =>
    toggleHtml(
      escapeHtml(manager.name || manager.email || 'No name yet'),
      account.managers.includes(manager.id),
      `data-change="set-team-member" data-person="${escapeHtml(account.id)}" data-manager="${escapeHtml(manager.id)}"`,
    ),
  );
  return `<div class="people-toggles people-toggles--wrap">${boxes.join('')}</div>`;
}

/**
 * The owner's Roles card at the top of a person page (MV-R, replacing People and roles): their
 * email, Manager and Editor boxes, and an "In the team of" box for each manager. `account` is
 * their owner_people() row; `people` every row, to list the managers. Ticks save at once.
 */
export function rolesCardHtml(account, people, message, deleteHtml = '') {
  const id = escapeHtml(account.id);
  const roleBox = (role, label) =>
    toggleHtml(
      label,
      account.roles.includes(role),
      `data-change="set-role" data-person="${id}" data-role="${role}"`,
    );
  const owner = account.roles.includes('owner') ? '<span class="people-tag">Owner</span>' : '';
  return `<section class="manager-section roles-card" aria-label="Roles">
    <h2 class="section-title">Roles ${owner}</h2>
    <p class="people-email">${escapeHtml(account.email || '')}</p>
    ${warningHtml(message)}
    <div class="people-toggles">${roleBox('manager', 'Manager')}${roleBox('editor', 'Editor')}</div>
    <h3 class="people-subtitle">In the team of</h3>${teamBoxesHtml(account, people)}
    <p class="stats-note">Only you, as the app’s owner, see this. Ticks save at once.</p>
    ${deleteHtml}</section>`;
}
