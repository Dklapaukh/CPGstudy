/*
 * Choosing skills and medicines in the skills log's entry form (feature 30, docs/skills-log.md):
 * the skills as a full page of cards with icons, by group (SK-T), and the medicines drug first,
 * then the indication (SK-U). Drawn from state.skillDraft and the picker search text.
 * Depends on state.js, logic.js, skillsLog.js, skillsLogState.js, content/skills-log.js.
 */
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import { skillKey, recentIds } from '../skillsLog.js';
import { medicineChoices, logEntries, listedSkill } from '../skillsLogState.js';
import { RECENT_PICKS } from '../constants.js';
import { skillsList, skillGroups } from '../../content/skills-log.js';

// One icon per group (aria-hidden: the card's name says what it is).
const ICON_START = `<svg class="skills-card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`;
const GROUP_ICONS = {
  // Lungs.
  airway: `${ICON_START}<path d="M12 4v8"/><path d="M12 11c-1.5 1-3-1-5-1-2 0-3 3-3 6 0 3 1.5 4 3.5 4S12 18 12 15"/><path d="M12 11c1.5 1 3-1 5-1 2 0 3 3 3 6 0 3-1.5 4-3.5 4S12 18 12 15"/></svg>`,
  // A drop.
  circulation: `${ICON_START}<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/></svg>`,
  // A heart with a pulse.
  cardiac: `${ICON_START}<path d="M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.4 8.8 11.4 8.8 11.4s8.8-6 8.8-11.4z"/><path d="M5 12h3.5l1.5-2.5 3 5 1.5-2.5H19"/></svg>`,
  // A bandage.
  trauma: `${ICON_START}<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M10.5 12h.01M12 10.5h.01M13.5 12h.01M12 13.5h.01"/></svg>`,
  // A syringe.
  pain: `${ICON_START}<path d="M18 2l4 4M15 5l4 4M17 7l-9 9H5v-3l9-9M9.5 9.5l2 2M7 12l2 2M5 19l-3 3"/></svg>`,
  // A baby.
  birth: `${ICON_START}<circle cx="12" cy="8" r="4"/><path d="M10.5 8h.01M13.5 8h.01M5 21c0-4 3-7 7-7s7 3 7 7"/></svg>`,
};

/** One skill as a card: its group's icon and its name; pressed when chosen (tapping toggles). */
function skillCardHtml(skill, chosen) {
  const pressed = chosen.includes(skill.id);
  return `<li><button class="skills-card-button" type="button" data-action="skills-toggle-skill"
    data-skill="${skill.id}" aria-pressed="${pressed}">${GROUP_ICONS[skill.group] || ''}<span>${escapeHtml(
      skill.name,
    )}</span></button></li>`;
}

/** One group of cards under its heading, or nothing when the search leaves none. */
function groupHtml(group, skills, chosen) {
  if (!skills.length) return '';
  return `<section aria-labelledby="skills-group-${group.id}"><h2 class="skills-label"
    id="skills-group-${group.id}">${escapeHtml(group.name)}</h2><ul class="skills-cards">${skills
      .map((skill) => skillCardHtml(skill, chosen))
      .join('')}</ul></section>`;
}

/** The listed skills logged most recently, newest first (SK-AF: on this page, not the form). */
const recentSkills = () =>
  recentIds(logEntries(), 'skills', skillKey, RECENT_PICKS)
    .map((key) => listedSkill(key))
    .filter(Boolean);

/**
 * The skills page (SK-T): search, then every listed skill as a card by group; tap any number,
 * then Done. Text typed that matches nothing can be added as a skill not on the list.
 */
export function skillsPageHtml(draft) {
  const search = (state.pickerSearch['skills-skill'] || '').trim();
  const lower = search.toLowerCase();
  const chosen = draft.skills.map(skillKey);
  const matches = skillsList.filter((skill) => skill.name.toLowerCase().includes(lower));
  const recent = search ? '' : groupHtml({ id: 'recent', name: 'Recent' }, recentSkills(), chosen);
  const groups = skillGroups
    .map((group) =>
      groupHtml(
        group,
        matches.filter((skill) => skill.group === group.id),
        chosen,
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

/** The medicines a role may give, one row per drug, in the CPG order. */
function drugsFor(roleId) {
  const drugs = [];
  medicineChoices(roleId).forEach((choice) => {
    const drug = drugs.find((candidate) => candidate.medicineId === choice.medicineId);
    if (drug) drug.choices.push(choice);
    else
      drugs.push({ medicineId: choice.medicineId, medicine: choice.medicine, choices: [choice] });
  });
  return drugs;
}

/** Step 1: the drugs that match the search; a drug with one indication is added at once. */
function drugListHtml(drugs, search) {
  const rows = drugs
    .map((drug) => {
      const one = drug.choices.length === 1;
      const action = one
        ? `data-action="skills-add-medicine" data-card="${escapeHtml(drug.choices[0].card)}"`
        : `data-action="skills-pick-drug" data-medicine="${escapeHtml(drug.medicineId)}"`;
      const detail = one ? drug.choices[0].indication : plural(drug.choices.length, 'indication');
      return `<li><button class="picker-row" type="button" ${action}><span
        class="picker-row__title">${escapeHtml(drug.medicine)}</span><small
        class="picker-row__detail">${escapeHtml(detail)}</small></button></li>`;
    })
    .join('');
  const typed = search
    ? `<li><button class="picker-row" type="button" data-action="skills-add-other-medicine">Add
        “${escapeHtml(search)}”: a medicine outside the guidelines</button></li>`
    : '';
  return `<ul class="picker-groups">${rows}${typed}</ul>`;
}

/** Step 2: one drug's indications, then another indication outside the guidelines. */
function indicationListHtml(drug) {
  const rows = drug.choices
    .map(
      (choice) => `<li><button class="picker-row" type="button" data-action="skills-add-medicine"
        data-card="${escapeHtml(choice.card)}"><span class="picker-row__title">${escapeHtml(
          choice.indication,
        )}</span></button></li>`,
    )
    .join('');
  return `<p class="skills-picker-drug"><b>${escapeHtml(drug.medicine)}</b>: pick the indication</p>
    <ul class="picker-groups">${rows}<li><button class="picker-row" type="button"
      data-action="skills-add-other-indication" data-medicine="${escapeHtml(drug.medicineId)}">Another
      indication, outside the guidelines</button></li></ul>
    <button class="skills-chip" type="button" data-action="skills-pick-drug" data-medicine="">‹ All
      medicines</button>`;
}

/**
 * The medicine picker (SK-U): search the drug by name first, then pick its indication. `draft.pickedDrug`
 * holds the drug chosen in step 1.
 */
export function medicinePickerHtml(draft) {
  const drugs = drugsFor(draft.role);
  const picked = drugs.find((drug) => drug.medicineId === draft.pickedDrug);
  if (picked) return `<div class="skills-picker">${indicationListHtml(picked)}</div>`;
  const search = (state.pickerSearch['skills-medicine'] || '').trim();
  const matches = drugs.filter((drug) =>
    drug.medicine.toLowerCase().includes(search.toLowerCase()),
  );
  return `<div class="skills-picker"><input class="text-input picker-search" id="skills-medicine-search"
    type="search" autocomplete="off" data-picker="skills-medicine" value="${escapeHtml(search)}"
    aria-label="Search medicines" placeholder="Search medicines">${drugListHtml(matches, search)}</div>`;
}

/** The name of a drug the role may give, by its guideline id ('' if none). */
export function drugName(roleId, medicineId) {
  const drug = drugsFor(roleId).find((candidate) => candidate.medicineId === medicineId);
  return drug ? drug.medicine : '';
}
