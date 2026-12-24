/*
 * The Skills pages beside the tracker's own (feature 30, docs/skills-log.md): your numbers (SK-AA);
 * the practice targets in Settings (SK-Z); and
 * the entry form's "Ask your mentor to confirm" (SK-AE). Drawn from the state.
 * Depends on state.js, logic.js, skillsLog.js, skillsLogState.js,
 * skillsView.js, settingsGroup.js, mentorEvents.js, sharedJobsState.js, content/skills-log.js and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import {
  skillActivity,
  targetStatus,
  entriesInRange,
  entriesPerMonth,
  skillNumbers,
  percentOf,
  monthsBetween,
} from '../skillsLog.js';
import { ME } from '../skillPeople.js';
import { isCheckConfirmed } from '../skillChecks.js';
import { logSettings, listedSkill, logEntries, skillName } from '../skillsLogState.js';
import { segmentHtml, segmentBarHtml } from './skillsView.js';
import { settingsGroupHtml } from './settingsGroup.js';
import { mentorLinks } from '../mentorEvents.js';
import { confirmedBySupervisors } from '../sharedJobsState.js';
import { skillsList, practiceTargets, DEFAULT_PRACTICE_TARGET } from '../../content/skills-log.js';
import { TARGET_MONTHS, STATS_RANGES, STATS_MONTHS_SHOWN, ENTRY_TYPE } from '../constants.js';

const DAY_FORMAT = { day: 'numeric', month: 'short' };

/** A skill's name by key, for listed skills and typed ones. */
const nameOf = (key, name) => (listedSkill(key) || { name: name || key }).name;

/* ---------- Practice targets (SK-Z) ---------- */

/** The suggested target for a skill, in months. */
const suggested = (id) => practiceTargets[id] || DEFAULT_PRACTICE_TARGET;

/** When a target is next due, in words. */
function dueText(status) {
  if (!status) return '';
  if (status.never) return 'Due now: not practised yet';
  if (status.due) return `Due now: last ${monthsBetween(status.last, Date.now())} months ago`;
  return `Next by ${new Date(status.dueAt).toLocaleDateString('en-NZ', DAY_FORMAT)}`;
}

/** One listed skill's target: a choice of Off or a period (its suggestion marked), and when due. */
function targetRowHtml(skill, targets, statuses) {
  const chosen = targets[skill.id] || 0;
  const options = [0, ...TARGET_MONTHS]
    .map((months) => {
      const label = months ? `Every ${plural(months, 'month')}` : 'Off';
      const hint = months && months === suggested(skill.id) ? ' (suggested)' : '';
      return `<option value="${months}"${months === chosen ? ' selected' : ''}>${label}${hint}</option>`;
    })
    .join('');
  const status = statuses.find((candidate) => candidate.key === skill.id);
  return `<li class="skills-target"><label><b>${escapeHtml(skill.name)}</b><select class="text-input"
    data-skills-target="${skill.id}" aria-label="How often to practise ${escapeHtml(skill.name)}">${options}</select></label>
    ${status ? `<small class="skills-note">${dueText(status)}</small>` : ''}</li>`;
}

/** How many targets are set, for the group's row. */
export const targetsSetText = () => {
  const count = Object.keys(logSettings().targets).length;
  return count ? `${count} set` : 'Off';
};

/**
 * Practice targets, a group of Settings › Study (SK-AW): off until the learner sets one; due ones
 * show under Worth a refresh in the Skills tab.
 */
export function targetsGroupHtml() {
  const { targets } = logSettings();
  const statuses = targetStatus(skillActivity(logEntries()), targets, Date.now());
  const rows = skillsList.map((skill) => targetRowHtml(skill, targets, statuses)).join('');
  return settingsGroupHtml(
    'Skills to keep up',
    `<p class="settings-hint">For hands-on skills, such as IO or a 12-lead ECG, not the quizzes and
      activities. Choose how often you want to use or practise each one (on a job, a manikin or
      supervising). When one is due it shows first in the Skills tab.</p>
      <ul class="skills-targets">${rows}</ul>`,
    'skills-targets-group',
    { icon: 'target', tint: 'purple', value: targetsSetText() },
  );
}

/* ---------- Your numbers (SK-AA) ---------- */

/** The range the stats look at, as a sliding bar. */
const statsRangeHtml = (current) =>
  segmentBarHtml(
    'Range',
    STATS_RANGES.map(({ id, name }) =>
      segmentHtml(escapeHtml(name), id === current, 'skills-stats', `data-value="${id}"`),
    ).join(''),
    STATS_RANGES.length,
    STATS_RANGES.findIndex(({ id }) => id === current),
  );

/** Entries per month as small bars with their counts (the count is always written). */
function monthsHtml(entries) {
  const months = entriesPerMonth(entries, Date.now(), STATS_MONTHS_SHOWN);
  const most = Math.max(1, ...months.map((month) => month.count));
  const bars = months
    .map(({ month, count }) => {
      const [year, number] = month.split('-').map(Number);
      const name = new Date(year, number - 1, 1).toLocaleDateString('en-NZ', { month: 'short' });
      return `<li><span class="skills-bar" style="--share:${count / most}"></span><b>${count}</b><small>${name}</small></li>`;
    })
    .join('');
  return `<h3 class="skills-subheading">Entries per month</h3><ul class="skills-bars">${bars}</ul>`;
}

/** Each skill's success and first-attempt success, as a table. */
function numbersTableHtml(entries) {
  const rows = skillNumbers(entries)
    .map(
      (
        row,
      ) => `<tr><th scope="row">${escapeHtml(nameOf(row.key, row.name))}</th><td>${row.times}</td>
        <td>${percentOf(row.successes, row.times)}</td><td>${percentOf(row.firstTime, row.times)}</td></tr>`,
    )
    .join('');
  if (!rows) return '<p class="skills-note">Nothing attempted in this range.</p>';
  return `<table class="skills-table"><thead><tr><th scope="col">Skill or technique</th><th scope="col">Times</th>
    <th scope="col">Successful</th><th scope="col">First attempt</th></tr></thead><tbody>${rows}</tbody></table>`;
}

/** Your numbers: a range to look at, entries per month, and each skill's success. */
export function statsHtml(entries) {
  const range = STATS_RANGES.find((option) => option.id === state.statsRange) || STATS_RANGES[1];
  const shown = entriesInRange(entries, Date.now(), range.months);
  return `<section class="skills-block"><h2 class="skills-label">Attempts and success</h2><div class="skills-box">${statsRangeHtml(range.id)}
    <p class="skills-note">${shown.length} ${shown.length === 1 ? 'entry' : 'entries'} in this range.</p>
    ${monthsHtml(entriesInRange(entries, Date.now(), 0))}${numbersTableHtml(shown)}</div></section>`;
}

/* ---------- Ask your mentor to confirm (SK-AE) ---------- */

/** A saved entry's check: the button, the mentor to pick when there are several, and its state. */
export function checkFooterHtml(draft) {
  if (!draft.entryId || draft.type === ENTRY_TYPE.SCENARIO || !draft.skills.length) return '';
  if (!state.isAccount) return '';
  // Nothing to confirm when you did none of it, as when you were the one supervising (SK-BT).
  if (!draft.skills.some((item) => item.doers.some((doer) => doer.who === ME))) return '';
  const entry = logEntries().find((candidate) => candidate.entryId === draft.entryId);
  if (entry && isCheckConfirmed(state.skillChecks, entry, skillName))
    return '<p class="skills-check">Confirmed by your mentor ✓</p>';
  // Adding the job is a supervisor confirming what they supervised (SK-BW).
  const supervisors = entry ? confirmedBySupervisors(entry) : [];
  const confirmed = supervisors
    .map(
      ({ name, skills }) =>
        `<p class="skills-check">${escapeHtml(skills.join(', '))}: confirmed by ${escapeHtml(name)} ✓</p>`,
    )
    .join('');
  const mine = draft.skills.filter((item) => item.doers.some((doer) => doer.who === ME));
  const confirmedCount = supervisors.reduce((count, { skills }) => count + skills.length, 0);
  if (confirmedCount >= mine.length) return confirmed;
  const sent = draft.checkSent
    ? `<p class="skills-check">Sent to your mentor on ${new Date(
        draft.checkSent,
      ).toLocaleDateString('en-NZ', DAY_FORMAT)}. They confirm it in the Mentoring tab.</p>`
    : '';
  const mentors = mentorLinks();
  const choose =
    draft.choosingMentor && mentors && mentors.length > 1
      ? `<div class="skills-options skills-options--boxed" role="group" aria-label="Which mentor">${mentors
          .map(
            (mentor) => `<button class="skills-option" type="button" data-action="skills-check-send"
            data-mentor="${escapeHtml(mentor.person)}">${escapeHtml(mentor.name)}</button>`,
          )
          .join('')}</div>`
      : '';
  const label = draft.checkSent ? 'Ask again' : 'Ask your mentor to confirm';
  return `${confirmed}${sent}<button class="skills-small-button" type="button" data-action="skills-check">${label}</button>${choose}`;
}
