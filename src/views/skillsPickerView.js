/*
 * Choosing skills and medicines in the skills log's entry form (feature 30, docs/skills-log.md):
 * the skills as a full page of cards, by group (SK-T), and the medicines drug first,
 * then the indication (SK-U). Drawn from state.skillDraft and the picker search text.
 * Depends on state.js, guidelines.js, logic.js, skillsLog.js, skillsLogState.js, content/skills-log.js.
 */
import { state } from '../state.js';
import { guidelineById } from '../guidelines.js';
import { escapeHtml } from '../logic.js';
import { skillKey, favouriteIds } from '../skillsLog.js';
import {
  drugChoices,
  drugById,
  loggableDrug,
  otherLevelDrugs,
  doseLevel,
  listedSkill,
  logEntries,
} from '../skillsLogState.js';
import { skillsList, skillGroups } from '../../content/skills-log.js';

/** A skill's picture (SK-AX), or '' until it has one; its alt is empty as the name is beside it. */
const skillPictureHtml = (skill) =>
  skill.picture
    ? `<img class="skills-card-picture" src="icons/skills/${skill.id}.png" alt="" width="48" height="48">`
    : '';

// Where the long words in skill names may break, so they stay inside a card (SK-AZ).
const WORD_BREAKS = [
  'crico-thyroid-otomy',
  'decom-pression',
  'laryngo-scopy',
  'supra-glottic',
  'thoraco-stomy',
  'endo-tracheal',
  'intu-bation',
  'mech-anical',
  'venti-lation',
  'tracheo-stomy',
  'cannu-lation',
  'haemor-rhage',
  'tourni-quet',
  'anterior/-posterior',
  'place-ment',
  'immobil-isation',
  'obstruc-tion',
  'oro-pharyn-geal',
  'naso-pharyn-geal',
];
const SOFT_HYPHEN = '&shy;';

/** One word of a name: a listed long word moves to its own line first, then takes a hyphen. */
function nameWordHtml(word) {
  const breaks = WORD_BREAKS.find((long) => word.toLowerCase().includes(long.replaceAll('-', '')));
  if (!breaks) return escapeHtml(word);
  const parts = breaks.split('-');
  let at = word.toLowerCase().indexOf(parts.join(''));
  const pieces = parts.slice(0, -1).map((part, index) => {
    const start = index ? at : 0;
    at += part.length;
    return word.slice(start, at);
  });
  const html = [...pieces, word.slice(at)].map(escapeHtml).join(SOFT_HYPHEN);
  return `<span class="skills-long-word">${html.replace(`/${SOFT_HYPHEN}`, '/<wbr>')}</span>`;
}

/** A skill's name as HTML, its long words able to break (SK-AZ). */
const skillNameHtml = (name) => name.split(' ').map(nameWordHtml).join(' ');

/** One skill as a card: its picture and name; pressed when chosen (tapping toggles). */
function skillCardHtml(skill, chosen) {
  const pressed = chosen.includes(skill.id);
  return `<li><button class="skills-card-button" type="button" data-action="skills-toggle-skill"
    data-skill="${skill.id}" aria-pressed="${pressed}">${skillPictureHtml(skill)}<span>${skillNameHtml(skill.name)}</span></button></li>`;
}

/** The favourites above a list (SK-AY), or '' until there are some. */
const favouritesHtml = (listHtml) =>
  listHtml
    ? `<section class="skills-favourites" aria-labelledby="skills-favourites-title"><h2
        class="skills-label" id="skills-favourites-title">Favourites</h2>${listHtml}</section>`
    : '';

/** The cards of one group. */
const cardsHtml = (skills, chosen) =>
  `<ul class="skills-cards">${skills.map((skill) => skillCardHtml(skill, chosen)).join('')}</ul>`;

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

/** The skills logged on the most jobs, as cards (SK-AY). */
function favouriteSkillsHtml(chosen) {
  const skills = favouriteIds(logEntries(), 'skills', skillKey, listedSkill).map(listedSkill);
  return favouritesHtml(skills.length ? cardsHtml(skills, chosen) : '');
}

/**
 * The skills page (SK-T): search, the favourites (SK-AY), then every listed skill as a card in
 * groups that start folded (SK-AJ); tap any number, then Done. Text typed that matches nothing
 * can be added as a skill not on the list.
 */
export function skillsPageHtml(draft) {
  const search = (state.pickerSearch['skills-skill'] || '').trim();
  const lower = search.toLowerCase();
  const chosen = draft.skills.map(skillKey);
  const matches = skillsList.filter((skill) => skill.name.toLowerCase().includes(lower));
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
        “${escapeHtml(search)}” as a skill or technique not on the list</button>`
    : '';
  const count = draft.skills.length;
  return `<button class="back-link back-link--button" type="button" data-action="skills-picker"
    data-picker="skill">‹ Back to the entry</button><main class="page-padding skills-screen skills-skill-page">
    <h1 class="skills-form__title">Choose skills and techniques</h1>
    <input class="text-input picker-search" id="skills-skill-search" type="search"
      autocomplete="off" data-picker="skills-skill" value="${escapeHtml(search)}"
      aria-label="Search skills and techniques" placeholder="Search skills and techniques">
    ${search ? '' : favouriteSkillsHtml(chosen)}${groups || '<p class="skills-note">Nothing on the list matches.</p>'}${typed}
    <div class="skills-done-bar"><button class="skills-save" type="button" data-action="skills-picker"
      data-picker="skill">Done${count ? ` · ${count} chosen` : ''}</button></div>
    </main>`;
}

/**
 * A medicine's indication as the guidelines show a point: the "›" arrow in its guideline's colour,
 * then the text, on a line of its own under the name.
 */
export function indicationHtml(text, guidelineId) {
  const guideline = guidelineById(guidelineId);
  const colour = guideline && guideline.hc ? guideline.hc : 'var(--colour-accent-text)';
  return `<span class="skills-indication" style="--block-colour:${escapeHtml(colour)}"><i
    class="bullet-marker" aria-hidden="true">›</i><span><span class="visually-hidden">for </span>${escapeHtml(
      text,
    )}</span></span>`;
}

/** One drug as a row, by name only (SK-AG); tapping it lists its indications. */
const drugRowHtml = (drug) =>
  `<li><button class="picker-row picker-row--plain" type="button" data-action="skills-pick-drug"
    data-medicine="${escapeHtml(drug.medicineId)}"><span class="picker-row__title">${escapeHtml(
      drug.medicine,
    )}</span></button></li>`;

/** The medicines logged on the most jobs that the level may give (SK-AY). */
function favouriteDrugsHtml() {
  const drugOf = (id) => drugById(doseLevel(), id);
  const drugs = favouriteIds(logEntries(), 'meds', (medicine) => medicine.medicineId, drugOf);
  const rows = drugs.map((id) => drugRowHtml(drugOf(id))).join('');
  if (!rows) return '';
  return `${favouritesHtml(`<ul class="picker-groups">${rows}</ul>`)}<h2
    class="skills-label">All medicines</h2>`;
}

// The fold of the medicines above the level being studied to, kept open or shut like a group.
const OTHER_DRUGS_KEY = 'skills-medicine:other-levels';

/** The medicines other levels give, folded under the level's own; open while searching (SK-BP). */
function otherDrugsHtml(drugs, search) {
  if (!drugs.length) return '';
  const open = search || state.openPickerGroups[OTHER_DRUGS_KEY] ? ' open' : '';
  return `<details class="picker-group" data-picker-group="${OTHER_DRUGS_KEY}"${open}><summary
    class="picker-group__name">Other medicines, given under supervision<span
    class="picker-group__count">${drugs.length}</span></summary><ul class="picker-groups">${drugs
      .map(drugRowHtml)
      .join('')}</ul></details>`;
}

/** Step 1: the drugs that match the search, then those of `others` (above the level) that do. */
function drugListHtml(drugs, others, search) {
  const rows = drugs.map(drugRowHtml).join('');
  const typed = search
    ? `<li><button class="picker-row picker-row--plain" type="button" data-action="skills-add-other-medicine">Add
        “${escapeHtml(search)}”: a medicine outside the guidelines</button></li>`
    : '';
  return `<ul class="picker-groups">${rows}</ul>${otherDrugsHtml(others, search)}<ul
    class="picker-groups">${typed}</ul>`;
}

/** Step 2: one drug's indications from its guideline, then one outside the guidelines (SK-AG). */
function indicationListHtml(drug) {
  const rows = drug.indications
    .map(
      (choice, index) => `<li><button class="picker-row picker-row--plain" type="button"
        data-action="skills-add-medicine" data-medicine="${escapeHtml(drug.medicineId)}"
        data-indication="${index}">${indicationHtml(choice.indication, drug.medicineId)}</button></li>`,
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
 * The medicine picker (SK-U, SK-AG): search the drug by name or tap a favourite (SK-AY), then
 * pick its indication.
 * `draft.pickedDrug` holds the drug chosen in step 1.
 */
export function medicinePickerHtml(draft) {
  const picked = loggableDrug(draft.pickedDrug);
  if (picked) return `<div class="skills-picker">${indicationListHtml(picked)}</div>`;
  const search = (state.pickerSearch['skills-medicine'] || '').trim();
  const isMatch = (drug) => drug.medicine.toLowerCase().includes(search.toLowerCase());
  const matches = drugChoices(doseLevel()).filter(isMatch);
  const others = otherLevelDrugs().filter(isMatch);
  return `<div class="skills-picker"><input class="text-input picker-search" id="skills-medicine-search"
    type="search" autocomplete="off" data-picker="skills-medicine" value="${escapeHtml(search)}"
    aria-label="Search medicines" placeholder="Search medicines">${
      search ? '' : favouriteDrugsHtml()
    }${drugListHtml(matches, others, search)}</div>`;
}

/** The name of a drug by its guideline id ('' if none). */
export function drugName(medicineId) {
  const drug = loggableDrug(medicineId);
  return drug ? drug.medicine : '';
}
