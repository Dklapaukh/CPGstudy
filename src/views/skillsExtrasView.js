/*
 * The Skills home's folded sections and the entry form's mentor check (feature 30,
 * docs/skills-log.md): practice targets (SK-Z), your numbers (SK-AA), case-mix gaps (SK-AC),
 * the learning log card (SK-AB) and "Ask your mentor to confirm" (SK-AE). Drawn from the state.
 * Depends on state.js, logic.js, skillsLog.js, skillsLogState.js, learningLog.js,
 * learningLogState.js, guidelines.js, scenarioView.js, scenarioMarkup.js, mentorEvents.js,
 * content/skills-log.js and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import { guidelines, guidelineById } from '../guidelines.js';
import {
  targetStatus,
  entriesInRange,
  entriesPerMonth,
  skillNumbers,
  percentOf,
  metGuidelines,
  caseMixGaps,
  monthsBetween,
} from '../skillsLog.js';
import { logSettings, listedSkill } from '../skillsLogState.js';
import { apcYearOf, entriesInYear, yearTotals, hoursText } from '../learningLog.js';
import { learningEntries } from '../learningLogState.js';
import { scenarioForGuideline } from './scenarioView.js';
import { scenarioHref } from './scenarioMarkup.js';
import { mentorLinks } from '../mentorEvents.js';
import { skillsList, practiceTargets, DEFAULT_PRACTICE_TARGET } from '../../content/skills-log.js';
import {
  TARGET_MONTHS,
  STATS_RANGES,
  STATS_MONTHS_SHOWN,
  GAPS_SHOWN,
  SKILL_ROLES,
  LEARNING_HASH,
  LEARNING_NOTE,
  ENTRY_TYPE,
} from '../constants.js';

const DAY_FORMAT = { day: 'numeric', month: 'short' };

/**
 * A folded section: its heading opens it (like the form's Guidelines, SK-V). Shown as a page of
 * its own (the Tiles and Focus layouts, SK-AI), it is the body alone.
 */
function foldHtml(id, title, summary, body) {
  if (state.skillsPage === id) return `<section class="skills-extra">${body()}</section>`;
  const open = state.skillsOpen[id];
  return `<section class="skills-section skills-extra"><h2 class="skills-label skills-fold-heading"><button
    class="skills-fold" type="button" data-action="skills-fold" data-fold="${id}"
    aria-expanded="${open}" aria-controls="skills-${id}-body">${title}${summary ? ` · ${summary}` : ''}
    <span class="skills-fold__chevron" aria-hidden="true">›</span></button></h2><div
    id="skills-${id}-body"${open ? '' : ' hidden'}>${open ? body() : ''}</div></section>`;
}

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

/** Practice targets: off until the learner sets one; due ones show under Worth a refresh. */
export function targetsHtml(activity) {
  const { targets } = logSettings();
  const count = Object.keys(targets).length;
  return foldHtml('targets', 'Practice targets', count ? `${count} set` : 'optional', () => {
    const statuses = targetStatus(activity, targets, Date.now());
    return `<p class="skills-note">Choose how often you want to practise a skill (on a job, a manikin or
      supervising). When one is due it shows under Worth a refresh.</p><ul class="skills-targets">${skillsList
        .map((skill) => targetRowHtml(skill, targets, statuses))
        .join('')}</ul>`;
  });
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
  if (!rows) return '<p class="skills-note">No skills attempted in this range.</p>';
  return `<table class="skills-table"><thead><tr><th scope="col">Skill</th><th scope="col">Times</th>
    <th scope="col">Successful</th><th scope="col">First attempt</th></tr></thead><tbody>${rows}</tbody></table>`;
}

/** Your numbers: a range and a role to look at, entries per month, and each skill's success. */
export function statsHtml(entries) {
  return foldHtml('stats', 'Your numbers', '', () => {
    const range = STATS_RANGES.find((option) => option.id === state.statsRange) || STATS_RANGES[1];
    const roles = SKILL_ROLES.filter((role) => entries.some((entry) => entry.role === role.id));
    const shown = entriesInRange(entries, Date.now(), range.months, state.statsRole);
    const roleChips =
      roles.length > 1
        ? statsChipsHtml('Role', [{ id: '', name: 'All roles' }, ...roles], 'role', state.statsRole)
        : '';
    return `${statsChipsHtml('Range', STATS_RANGES, 'range', range.id)}${roleChips}
      <p class="skills-note">${shown.length} ${shown.length === 1 ? 'entry' : 'entries'} in this range.</p>
      ${monthsHtml(entriesInRange(entries, Date.now(), 0, state.statsRole))}${numbersTableHtml(shown)}`;
  });
}

/* ---------- Case-mix gaps (SK-AC) ---------- */

/** One guideline never met: its link, a scenario that uses it, and Add to Learn next. */
function gapRowHtml(id) {
  const guideline = guidelineById(id);
  const scenario = scenarioForGuideline(id);
  const run = scenario
    ? `<a class="skills-small-button" href="${scenarioHref(scenario)}">Run a verbal scenario</a>`
    : '';
  return `<li class="skills-gap"><a href="#${escapeHtml(id)}">${escapeHtml(guideline.n)} ${escapeHtml(
    guideline.t,
  )}</a><span class="skills-chips">${run}<button class="skills-small-button" type="button"
    data-action="skills-gap-learn" data-guideline="${escapeHtml(id)}">Add to Learn next</button></span></li>`;
}

/**
 * Case-mix gaps: the guidelines never met on a job or in a scenario, those with a scenario
 * first, GAPS_SHOWN at a time ("Show others" moves on).
 */
export function gapsHtml(entries) {
  const met = metGuidelines(entries);
  const gaps = caseMixGaps(
    guidelines.map((guideline) => guideline.id),
    met,
  );
  const withScenario = gaps.filter((id) => scenarioForGuideline(id));
  const ordered = [...withScenario, ...gaps.filter((id) => !withScenario.includes(id))];
  return foldHtml('gaps', 'Not met yet', `${gaps.length} guidelines`, () => {
    if (!ordered.length) return '<p class="skills-note">You’ve met every guideline. Kia pai!</p>';
    const start = (state.gapsShown * GAPS_SHOWN) % ordered.length;
    const shown = ordered.slice(start, start + GAPS_SHOWN);
    const more =
      ordered.length > GAPS_SHOWN
        ? '<button class="skills-small-button" type="button" data-action="skills-gaps-more">Show others</button>'
        : '';
    return `<p class="skills-note">Guidelines you haven’t met on a job or in a verbal scenario yet (${met.size}
      met). A verbal scenario is a good way to meet one.</p><ul class="skills-gaps">${shown
        .map(gapRowHtml)
        .join('')}</ul>${more}`;
  });
}

/** How many guidelines are not met yet (SK-AC), for a summary line. */
export const gapCount = (entries) =>
  caseMixGaps(
    guidelines.map((guideline) => guideline.id),
    metGuidelines(entries),
  ).length;

/* ---------- The learning log card (SK-AB) ---------- */

/** The learning log on the Skills home: this APC year's totals and the way in. Optional. */
export function learningCardHtml() {
  const year = apcYearOf(Date.now());
  const totals = yearTotals(entriesInYear(learningEntries(), year));
  const { learningTarget } = logSettings();
  const target = learningTarget.hours ? ` of your ${learningTarget.hours} h target` : '';
  const line = totals.count
    ? `${hoursText(totals.minutes)}${target} · culture ${hoursText(totals.culture)}`
    : 'Nothing logged this year';
  return `<section class="skills-card skills-learning" aria-labelledby="skills-learning-title">
    <h2 class="skills-label" id="skills-learning-title">Learning log <small>optional</small></h2>
    <p><b>APC year ${year.label}:</b> ${line}</p><p class="skills-note">${LEARNING_NOTE}</p>
    <div class="skills-chips"><a class="skills-small-button" href="#${LEARNING_HASH}">Open learning log ›</a>
    <button class="skills-small-button" type="button" data-action="learning-new">+ Add</button></div></section>`;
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
      ? `<div class="skills-chips" role="group" aria-label="Which mentor">${mentors
          .map(
            (mentor) => `<button class="skills-chip" type="button" data-action="skills-check-send"
            data-mentor="${escapeHtml(mentor.person)}">${escapeHtml(mentor.name)}</button>`,
          )
          .join('')}</div>`
      : '';
  const label = draft.checkSent ? 'Ask again' : 'Ask your mentor to confirm';
  return `${sent}<button class="skills-small-button" type="button" data-action="skills-check">${label}</button>${choose}`;
}
