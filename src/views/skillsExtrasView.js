/*
 * The Skills pages beside the tracker's own (feature 30, docs/skills-log.md): your numbers (SK-AA)
 * and the guidelines used or talked through (SK-AW); the practice targets in Settings (SK-Z); and
 * the entry form's "Ask your mentor to confirm" (SK-AE). Drawn from the state.
 * Depends on state.js, logic.js, skillsLog.js, skillsLogState.js, guidelines.js, skillsView.js,
 * settingsGroup.js, mentorEvents.js, content/skills-log.js and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import { guidelines } from '../guidelines.js';
import {
  skillActivity,
  targetStatus,
  entriesInRange,
  entriesPerMonth,
  skillNumbers,
  percentOf,
  guidelineActivity,
  monthsBetween,
} from '../skillsLog.js';
import { logSettings, listedSkill, logEntries } from '../skillsLogState.js';
import { toggleHtml, whenCellHtml } from './skillsView.js';
import { settingsGroupHtml } from './settingsGroup.js';
import { mentorLinks } from '../mentorEvents.js';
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
    data-skills-target="${skill.id}" aria-label="Practice target for ${escapeHtml(skill.name)}">${options}</select></label>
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
    'Practice targets',
    `<p class="settings-hint">Choose how often you want to practise a skill or technique (on a job,
      a manikin or supervising). When one is due it shows in the Skills tab.</p>
      <ul class="skills-targets">${rows}</ul>`,
    'skills-targets-group',
    { icon: 'target', tint: 'purple', value: targetsSetText() },
  );
}

/* ---------- Your numbers (SK-AA) ---------- */

/** A row of chips that sets one of the stats' filters. */
function statsChipsHtml(label, items, field, value) {
  const chips = items
    .map(
      (item) => `<button class="skills-chip" type="button" data-action="skills-stats"
        data-field="${field}" data-value="${item.id}" aria-pressed="${item.id === value}">${escapeHtml(item.name)}</button>`,
    )
    .join('');
  return `<div class="skills-chips" role="group" aria-label="${label}">${chips}</div>`;
}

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
  return `<section class="skills-extra">${statsChipsHtml('Range', STATS_RANGES, 'range', range.id)}
    <p class="skills-note">${shown.length} ${shown.length === 1 ? 'entry' : 'entries'} in this range.</p>
    ${monthsHtml(entriesInRange(entries, Date.now(), 0))}${numbersTableHtml(shown)}</section>`;
}

/* ---------- Guidelines used and talked through (SK-AW) ---------- */

// The filter chips: each guideline is used, talked through (or simulated), both, or neither.
const GUIDELINE_FILTERS = [
  { id: '', name: 'All', keeps: () => true },
  { id: 'used', name: 'Used', keeps: (met) => met.used > 0 },
  { id: 'talked', name: 'Talked through', keeps: (met) => met.talked > 0 },
  { id: 'neither', name: 'Neither', keeps: (met) => !met.used && !met.talked },
];

/**
 * Guidelines (SK-AW): every guideline in a table, as All skills: when it was last used on a job
 * and last talked through (a verbal scenario or a Simulation), the latest first, then the rest in
 * the CPG order.
 */
export function guidelinesMetHtml(entries) {
  const NEVER = { used: 0, talked: 0 };
  const activity = guidelineActivity(entries);
  const latest = ({ met }) => Math.max(met.used, met.talked);
  const all = guidelines.map((guideline) => ({
    guideline,
    met: activity.get(guideline.id) || NEVER,
  }));
  const chips = GUIDELINE_FILTERS.map(({ id, name, keeps }) =>
    toggleHtml(
      `${name} (${all.filter(({ met }) => keeps(met)).length})`,
      state.guidelinesFilter === id,
      'skills-guidelines-filter',
      `data-filter="${id}"`,
    ),
  ).join('');
  const filter = GUIDELINE_FILTERS.find(({ id }) => id === state.guidelinesFilter);
  const rows = all
    .filter(({ met }) => filter.keeps(met))
    .sort((a, b) => latest(b) - latest(a))
    .map(
      ({ guideline, met }) =>
        `<tr><th scope="row"><a href="#${escapeHtml(guideline.id)}">${escapeHtml(
          guideline.n,
        )} ${escapeHtml(guideline.t)}</a></th>${whenCellHtml(met.used)}${whenCellHtml(met.talked)}</tr>`,
    )
    .join('');
  const table = rows
    ? `<table class="skills-table skills-table--when"><thead><tr><th scope="col">Guideline</th><th
        scope="col">Used</th><th scope="col">Talked through</th></tr></thead><tbody>${rows}</tbody></table>`
    : '<p class="skills-note">None yet.</p>';
  return `<div class="skills-chips" role="group" aria-label="Show">${chips}</div>${table}`;
}

/* ---------- Ask your mentor to confirm (SK-AE) ---------- */

/** A saved entry's check: the button, the mentor to pick when there are several, and its state. */
export function checkFooterHtml(draft) {
  if (!draft.entryId || draft.type === ENTRY_TYPE.SCENARIO || !draft.skills.length) return '';
  if (!state.isAccount) return '';
  const confirmed = state.skillChecks && state.skillChecks[draft.entryId];
  if (confirmed) return '<p class="skills-check">Confirmed by your mentor ✓</p>';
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
  return `${sent}<button class="skills-small-button" type="button" data-action="skills-check">${label}</button>${choose}`;
}
