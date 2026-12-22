/*
 * The Skill tracker's table (feature 30, SK-BF, docs/skills-log.md): on the Skills home, a search,
 * then medicines, skills or guidelines with how many jobs each was used on and when last; and the
 * page each row opens (#skills/<kind>/<key>). It states what is in the log and nothing more (SK-BB).
 * Depends on state.js, logic.js, guidelines.js, practiceTable.js, skillsLog.js, skillsLogState.js,
 * skillsView.js, content/skills-log.js and constants.js.
 */
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import { guidelines, guidelineById } from '../guidelines.js';
import {
  practiceRows,
  sortedRows,
  matchingRows,
  entriesWith,
  indicationCounts,
} from '../practiceTable.js';
import { skillKey, timeAgo } from '../skillsLog.js';
import {
  logEntries,
  listedSkill,
  drugChoices,
  doseLevel,
  medicineForForm,
  guidelineReviewedAt,
} from '../skillsLogState.js';
import { segmentHtml, segmentBarHtml, whenCellHtml, entryRowHtml } from './skillsView.js';
import { skillsList } from '../../content/skills-log.js';
import {
  PRACTICE_KIND,
  PRACTICE_SORT,
  PRACTICE_MONTHS,
  PRACTICE_ROWS_SHOWN,
  ENTRIES_SHOWN,
  AVERAGE_MONTH_MS,
  ALL_PRACTICE_LEVELS,
  SKILLS_HASH,
} from '../constants.js';

const SEARCH_NAME = 'skills-practice';
const byName = (a, b) => a.name.localeCompare(b.name);

// Each kind: its name, one of it, what is always listed, and its last column.
const KINDS = {
  [PRACTICE_KIND.MEDICINE]: {
    name: 'Medicines',
    one: 'Medicine',
    listed: () =>
      drugChoices(doseLevel())
        .map(({ medicineId, medicine }) => ({ key: medicineId, name: medicine }))
        .sort(byName),
    lastColumn: 'Simulated',
  },
  [PRACTICE_KIND.SKILL]: {
    name: 'Skills',
    one: 'Skill or technique',
    listed: () =>
      skillsList.map((skill) => ({ key: skillKey(skill), name: skill.name })).sort(byName),
    lastColumn: 'Simulated',
  },
  [PRACTICE_KIND.GUIDELINE]: {
    name: 'Guidelines',
    one: 'Guideline',
    listed: () => guidelines.map(({ id, n, t }) => ({ key: id, name: `${n} ${t}` })),
    lastColumn: 'Reviewed',
  },
};

const SORT_NAMES = [
  [PRACTICE_SORT.MOST, 'Most used'],
  [PRACTICE_SORT.LEAST, 'Least used'],
];

/** The start of the months jobs are counted over. */
const rangeStart = () => Date.now() - PRACTICE_MONTHS * AVERAGE_MONTH_MS;

/**
 * The entries with each medicine's guideline id: found again for one saved before ids were kept,
 * and by its name for one typed by hand, so a drug has one row.
 */
function entriesWithMedicineIds(entries) {
  const drugs = drugChoices(ALL_PRACTICE_LEVELS);
  const named = (name) =>
    drugs.find((drug) => drug.medicine.toLowerCase() === name.trim().toLowerCase());
  return entries.map((entry) => ({
    ...entry,
    meds: entry.meds.map((medicine) => {
      const { medicineId } = medicineForForm(ALL_PRACTICE_LEVELS, medicine);
      const drug = medicineId ? null : named(medicine.medicine);
      return { ...medicine, medicineId: medicineId || (drug ? drug.medicineId : '') };
    }),
  }));
}

/** Every row of a kind, in its usual order. */
const rowsOf = (kind, entries, since) =>
  practiceRows(kind, entriesWithMedicineIds(entries), KINDS[kind].listed(), since);

/** The page of an item. */
const itemHref = (kind, key) => `#${SKILLS_HASH}/${kind}/${encodeURIComponent(key)}`;

/** The rows as a table: the item, its jobs, when last used, and when last simulated or reviewed. */
function tableHtml(kind, rows) {
  const isGuideline = kind === PRACTICE_KIND.GUIDELINE;
  const body = rows
    .map(({ key, name, jobs, lastUsed, lastSimulated }) => {
      const last = isGuideline ? guidelineReviewedAt(key) : lastSimulated;
      return `<tr><th scope="row"><a href="${escapeHtml(itemHref(kind, key))}">${escapeHtml(
        name,
      )}</a></th><td>${jobs}</td>${whenCellHtml(lastUsed)}${whenCellHtml(last)}</tr>`;
    })
    .join('');
  const { one, lastColumn } = KINDS[kind];
  return `<table class="skills-table skills-table--when skills-table--practice"><thead><tr><th
    scope="col">${one}</th><th scope="col">Jobs</th><th scope="col">Last used</th><th
    scope="col">${lastColumn}</th></tr></thead><tbody>${body}</tbody></table>`;
}

/** What a search finds, of every kind, each under its name. */
function foundHtml(entries, text, since) {
  const found = Object.keys(KINDS)
    .map((kind) => {
      const rows = matchingRows(sortedRows(rowsOf(kind, entries, since), PRACTICE_SORT.MOST), text);
      return rows.length
        ? `<h3 class="skills-subheading">${KINDS[kind].name}</h3>${tableHtml(kind, rows)}`
        : '';
    })
    .join('');
  return found || '<p class="skills-note">Nothing by that name.</p>';
}

/** A sliding bar of the table's choices, `choices` as [value, name]; `field` is 'kind' or 'sort'. */
function choiceBarHtml(label, field, choices, current) {
  const segments = choices
    .map(([value, name]) =>
      segmentHtml(name, value === current, `skills-practice-${field}`, `data-${field}="${value}"`),
    )
    .join('');
  const chosen = choices.findIndex(([value]) => value === current);
  return segmentBarHtml(label, segments, choices.length, chosen);
}

/** The chosen kind's table, with its kind and sort buttons and "Show all". */
function chosenHtml(entries, since) {
  const { practiceKind, practiceSort, practiceShowAll } = state;
  const kindNames = Object.entries(KINDS).map(([kind, { name }]) => [kind, name]);
  const kinds = choiceBarHtml('List', 'kind', kindNames, practiceKind);
  const sorts = choiceBarHtml('Order', 'sort', SORT_NAMES, practiceSort);
  const rows = sortedRows(rowsOf(practiceKind, entries, since), practiceSort);
  // Only what is in the log at first: most medicines, skills and guidelines are almost never used.
  const logged = rows.filter((row) => row.allJobs || row.lastSimulated);
  const shown = practiceShowAll ? rows : logged.slice(0, PRACTICE_ROWS_SHOWN);
  const table = shown.length
    ? tableHtml(practiceKind, shown)
    : '<p class="skills-note">None logged yet.</p>';
  const more =
    practiceShowAll || shown.length < rows.length
      ? `<button class="skills-small-button" type="button" data-action="skills-practice-all">${
          practiceShowAll ? 'Show fewer' : `Show all ${rows.length}`
        }</button>`
      : '';
  return `${kinds}${sorts}${table}${more}`;
}

/** The table's section of the Skills home. */
export function practiceTableHtml(entries) {
  const search = state.pickerSearch[SEARCH_NAME] || '';
  const since = state.practiceAllTime ? 0 : rangeStart();
  const range = state.practiceAllTime ? 'of all time' : `in the last ${PRACTICE_MONTHS} months`;
  const other = state.practiceAllTime ? `Last ${PRACTICE_MONTHS} months` : 'All time';
  return `<section class="skills-block skills-practice" aria-labelledby="skills-practice-title"><h2
    class="skills-label" id="skills-practice-title">Your log</h2><div class="skills-box"><input
    class="text-input picker-search" id="skills-practice-search" type="search" autocomplete="off"
    data-picker="${SEARCH_NAME}" value="${escapeHtml(search)}"
    aria-label="Search medicines, skills and guidelines"
    placeholder="Search medicines, skills, guidelines">
    ${search.trim() ? foundHtml(entries, search, since) : chosenHtml(entries, since)}
    <p class="skills-note skills-practice__range"><span>Jobs ${range}</span><button
      class="skills-small-button" type="button"
      data-action="skills-practice-range">${other}</button></p></div></section>`;
}

/* ---------- One item's page ---------- */

/** The guideline an item belongs to: itself, a medicine's own page, or a skill's link; or none. */
function guidelineOf({ kind, key }) {
  if (kind === PRACTICE_KIND.SKILL) return guidelineById((listedSkill(key) || {}).guideline);
  return guidelineById(key);
}

/**
 * The item an address names ("skill/io", after #skills/): { kind, key, name }, or null when it is
 * no item in the lists or the log.
 */
export function itemOf(address) {
  const [kind, encoded = ''] = address.split('/');
  if (!KINDS[kind] || !encoded) return null;
  let key;
  try {
    key = decodeURIComponent(encoded);
  } catch {
    return null; // a broken address
  }
  const row = rowsOf(kind, logEntries()).find((candidate) => candidate.key === key);
  if (row) return { kind, key, name: row.name };
  // A medicine outside the ATP being studied to is still a medicine with a page.
  const drug =
    kind === PRACTICE_KIND.MEDICINE &&
    drugChoices(ALL_PRACTICE_LEVELS).find(({ medicineId }) => medicineId === key);
  return drug ? { kind, key, name: drug.medicine } : null;
}

/** A date in words with how long ago, or that there is none. */
const whenText = (time, none) =>
  time
    ? `${new Date(time).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })} (${timeAgo(time, Date.now())})`
    : none;

/** A titled block of the page. */
const blockHtml = (title, body) =>
  `<section class="skills-block"><h2 class="skills-label">${title}</h2>${body}</section>`;

/** What a medicine was given for, with the jobs for each. */
function indicationsHtml(key, entries) {
  const counts = indicationCounts(key, entries);
  if (!counts.length) return '';
  const rows = counts
    .map(
      ({ indication, jobs }) =>
        `<div><dt>${escapeHtml(indication || 'No indication logged')}</dt><dd>${plural(jobs, 'job')}</dd></div>`,
    )
    .join('');
  return blockHtml('Given for', `<dl class="skills-facts">${rows}</dl>`);
}

/** The entries an item is in, newest first, ENTRIES_SHOWN until "Show all". */
function itemEntriesHtml(entries) {
  if (!entries.length) return '';
  const shown = state.skillsShowAll ? entries : entries.slice(0, ENTRIES_SHOWN);
  const more =
    shown.length < entries.length
      ? `<button class="skills-small-button" type="button" data-action="skills-entries-all">Show all ${entries.length}</button>`
      : '';
  const rows = shown.map(entryRowHtml).join('');
  return blockHtml('Entries', `<ul class="skills-list">${rows}</ul>${more}`);
}

/** An item's page: its jobs and dates, what a medicine was given for, its guideline and entries. */
export function itemPageHtml(item, logged) {
  const { kind, key } = item;
  const entries = entriesWithMedicineIds(logged);
  const [row] = practiceRows(kind, entriesWith(kind, key, entries), [item], rangeStart()).filter(
    (candidate) => candidate.key === key,
  );
  const guideline = guidelineOf(item);
  const facts = [
    [`Jobs in the last ${PRACTICE_MONTHS} months`, row.jobs],
    ['Jobs of all time', row.allJobs],
    ['Last used on a job', whenText(row.lastUsed, 'None logged')],
    ['Last simulated or talked through', whenText(row.lastSimulated, 'None logged')],
  ];
  if (guideline) {
    facts.push(['Guideline last reviewed', whenText(guidelineReviewedAt(guideline.id), 'No date')]);
  }
  const factsHtml = facts
    .map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`)
    .join('');
  const link = guideline
    ? blockHtml(
        'Guideline',
        `<ul class="skills-menu"><li><a class="skills-menu-row" href="#${escapeHtml(guideline.id)}"><span><b>${escapeHtml(
          `${guideline.n} ${guideline.t}`,
        )}</b><small>Open the guideline</small></span><span aria-hidden="true">›</span></a></li></ul>`,
      )
    : '';
  return `${blockHtml('Use', `<dl class="skills-facts">${factsHtml}</dl>`)}${link}${
    kind === PRACTICE_KIND.MEDICINE ? indicationsHtml(key, entries) : ''
  }${itemEntriesHtml(entriesWith(kind, key, entries))}`;
}
