/*
 * Choosing skills and medicines in the skills log's entry form (feature 30, docs/skills-log.md):
 * the skills as a full page of cards with icons, by group (SK-T), and the medicines drug first,
 * then the indication (SK-U). Drawn from state.skillDraft and the picker search text.
 * Depends on state.js, logic.js, skillsLog.js, skillsLogState.js, content/skills-log.js.
 */
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import { skillKey, recentIds } from '../skillsLog.js';
import { drugChoices, drugById, logEntries, listedSkill, doseLevel } from '../skillsLogState.js';
import { RECENT_PICKS } from '../constants.js';
import { skillsList, skillGroups } from '../../content/skills-log.js';
import { skillIconHtml } from './skillIcons.js';

/** One skill as a card: its own icon (SK-AJ) and its name; pressed when chosen (tapping toggles). */
function skillCardHtml(skill, chosen) {
  const pressed = chosen.includes(skill.id);
  return `<li><button class="skills-card-button" type="button" data-action="skills-toggle-skill"
    data-skill="${skill.id}" aria-pressed="${pressed}">${skillIconHtml(skill)}<span>${escapeHtml(
      skill.name,
    )}</span></button></li>`;
}

/** The cards of one group. */
const cardsHtml = (skills, chosen) =>
  `<ul class="skills-cards">${skills.map((skill) => skillCardHtml(skill, chosen)).join('')}</ul>`;

/** Recent, open above the groups, or nothing when there is none. */
function recentHtml(skills, chosen) {
  if (!skills.length) return '';
  return `<section aria-labelledby="skills-group-recent"><h2 class="skills-label"
    id="skills-group-recent">Recent</h2>${cardsHtml(skills, chosen)}</section>`;
}

/**
 * One group, folded to its name and how many are chosen (SK-AJ); open while searching or once
 * opened by hand. Nothing when the search leaves none.
 */
function groupHtml(group, skills, chosen, searching) {
  if (!skills.length) return '';
  const key = `skills-skill:${group.id}`;
  const open = searching || Boolean(state.openPickerGroups[key]);
  const picked = skills.filter((skill) => chosen.includes(skill.id)).length;
  const count = picked ? `${picked} of ${skills.length}` : `${skills.length}`;
  return `<details class="picker-group skills-group" data-picker-group="${key}"${
    open ? ' open' : ''
  }><summary class="picker-group__name">${escapeHtml(group.name)}<span
    class="picker-group__count">${count}</span></summary>${cardsHtml(skills, chosen)}</details>`;
}

/** The listed skills logged most recently, newest first (SK-AF: on this page, not the form). */
const recentSkills = () =>
  recentIds(logEntries(), 'skills', skillKey, RECENT_PICKS)
    .map((key) => listedSkill(key))
    .filter(Boolean);

/**
 * The skills page (SK-T): search, Recent, then every listed skill as a card in groups that start
 * folded (SK-AJ); tap any number, then Done. Text typed that matches nothing can be added as a skill not on the list.
 */
export function skillsPageHtml(draft) {
  const search = (state.pickerSearch['skills-skill'] || '').trim();
  const lower = search.toLowerCase();
  const chosen = draft.skills.map(skillKey);
  const matches = skillsList.filter((skill) => skill.name.toLowerCase().includes(lower));
  const recent = search ? '' : recentHtml(recentSkills(), chosen);
  const groups = skillGroups
    .map((group) =>
      groupHtml(
        group,
        matches.filter((skill) => skill.group === group.id),
        chosen,
        Boolean(search),
      ),
    )
    .join('');
  const typed = search
    ? `<button class="skills-chip" type="button" data-action="skills-add-free-skill">+ Add
        “${escapeHtml(search)}” as a skill not on the list</button>`
    : '';
  const count = draft.skills.length;
  return `<button class="back-link back-link--button" type="button" data-action="skills-picker"
    data-picker="skill">‹ Back to the entry</button><main class="page-padding skills-screen skills-skill-page">
    <h1 class="skills-form__title">Choose skills</h1>
    <input class="text-input picker-search" id="skills-skill-search" type="search"
      autocomplete="off" data-picker="skills-skill" value="${escapeHtml(search)}"
      aria-label="Search skills" placeholder="Search skills">
    ${recent}${groups || '<p class="skills-note">No listed skill matches.</p>'}${typed}
    <div class="skills-done-bar"><button class="skills-save" type="button" data-action="skills-picker"
      data-picker="skill">Done${count ? ` · ${plural(count, 'skill')} chosen` : ''}</button></div>
    </main>`;
}

/** Step 1: the drugs that match the search, by name only (SK-AG). */
function drugListHtml(drugs, search) {
  const rows = drugs
    .map(
      (
        drug,
      ) => `<li><button class="picker-row picker-row--plain" type="button" data-action="skills-pick-drug"
        data-medicine="${escapeHtml(drug.medicineId)}"><span class="picker-row__title">${escapeHtml(
          drug.medicine,
        )}</span></button></li>`,
    )
    .join('');
  const typed = search
    ? `<li><button class="picker-row picker-row--plain" type="button" data-action="skills-add-other-medicine">Add
        “${escapeHtml(search)}”: a medicine outside the guidelines</button></li>`
    : '';
  return `<ul class="picker-groups">${rows}${typed}</ul>`;
}

/** Step 2: one drug's indications from its guideline, then one outside the guidelines (SK-AG). */
function indicationListHtml(drug) {
  const rows = drug.indications
    .map(
      (choice, index) => `<li><button class="picker-row picker-row--plain" type="button"
        data-action="skills-add-medicine" data-medicine="${escapeHtml(drug.medicineId)}"
        data-indication="${index}"><span class="picker-row__title">${escapeHtml(
          choice.indication,
        )}</span></button></li>`,
    )
    .join('');
  return `<button class="skills-chip" type="button" data-action="skills-pick-drug"
      data-medicine="">‹ All medicines</button>
    <p class="skills-picker-drug"><b>${escapeHtml(drug.medicine)}</b>: pick the indication</p>
    <ul class="picker-groups">${rows}<li><button class="picker-row picker-row--plain" type="button"
      data-action="skills-add-other-indication" data-medicine="${escapeHtml(drug.medicineId)}">Another
      indication, outside the guidelines</button></li></ul>`;
}

/**
 * The medicine picker (SK-U, SK-AG): search the drug by name first, then pick its indication.
 * `draft.pickedDrug` holds the drug chosen in step 1.
 */
export function medicinePickerHtml(draft) {
  const picked = drugById(doseLevel(), draft.pickedDrug);
  if (picked) return `<div class="skills-picker">${indicationListHtml(picked)}</div>`;
  const search = (state.pickerSearch['skills-medicine'] || '').trim();
  const matches = drugChoices(doseLevel()).filter((drug) =>
    drug.medicine.toLowerCase().includes(search.toLowerCase()),
  );
  return `<div class="skills-picker"><input class="text-input picker-search" id="skills-medicine-search"
    type="search" autocomplete="off" data-picker="skills-medicine" value="${escapeHtml(search)}"
    aria-label="Search medicines" placeholder="Search medicines">${drugListHtml(matches, search)}</div>`;
}

/** The name of a drug the level may give, by its guideline id ('' if none). */
export function drugName(level, medicineId) {
  const drug = drugById(level, medicineId);
  return drug ? drug.medicine : '';
}
