/*
 * The page someone downloads of what the app holds about them (F23): one file that opens in any
 * browser, with nothing loaded from anywhere. Also the copy of a mentoring space (farewells.js).
 * Pure: takes what was read and returns the page's text. Everything is escaped, as it may hold what
 * someone else wrote. Patient details are never in it: they stay on the phone.
 * Depends on logic.js, entryNames.js, guidelines.js and constants.js.
 */
import { escapeHtml } from './logic.js';
import { entryName } from './entryNames.js';
import { guidelineById } from './guidelines.js';
import {
  APP_NAME,
  GUIDELINE_ID_PREFIX,
  SKILL_LOG_ENTRY_PREFIX,
  STATUS,
  ENTRY_TYPE_NAMES,
} from './constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;
// Numbers this large are times in milliseconds (since 2001), and these are day numbers (since 1997).
const FIRST_TIME = 1e12;
const DAY_NUMBERS = { FIRST: 10000, LAST: 40000 };
const STATUS_WORDS = {
  [STATUS.INCOMPLETE]: '',
  [STATUS.REVIEW]: 'To revisit',
  [STATUS.COMPLETE]: 'Done',
};
// Fields kept only for the app's own use.
const HIDDEN_FIELDS = new Set(['v', 'user_id', 'created_by', 'updated_by', 'person', 'row_id']);
const FIELD_NAMES = {
  at: 'Date',
  t: 'Last changed',
  meds: 'Medicines',
  learn: 'Learn next',
  due: 'Due',
  lastAt: 'Latest on',
  last: 'Latest',
  why: 'Note',
  by: 'Done by',
  created_at: 'Written',
  updated_at: 'Last changed',
  entry_id: 'Entry',
  from_name: 'From',
  other_name: 'With',
  delta: 'To work on',
  plus: 'Went well',
  checkSent: 'Sent to a mentor',
  savedAt: 'First saved',
  addedAt: 'Added to this log',
  s: 'Mark',
  n: 'Saved',
};
export const KIND_NAMES = {
  discuss: 'To discuss',
  session: 'Timeline',
  goal: 'Goals',
  debrief: 'Debriefs',
  resource: 'Resources',
  mentor_note: 'My notes',
  debrief_headings: 'Debrief headings',
  structure: 'Structures',
  skill_check: 'Skill checks',
};

/* ---------- Values in words ---------- */

const timeText = (time) =>
  new Date(time).toLocaleString('en-NZ', { dateStyle: 'medium', timeStyle: 'short' });
const dayText = (day) =>
  new Date(day * DAY_MS).toLocaleDateString('en-NZ', { dateStyle: 'medium', timeZone: 'UTC' });
const isDayNumber = (value) => value >= DAY_NUMBERS.FIRST && value <= DAY_NUMBERS.LAST;

/** A field's name as words: "scenarioId" → "Scenario id". */
function fieldName(key) {
  if (FIELD_NAMES[key]) return FIELD_NAMES[key];
  if (/^\d+$/.test(key) && isDayNumber(Number(key))) return dayText(Number(key));
  const guideline = guidelineById(key);
  if (guideline) return `${guideline.n} ${guideline.t}`;
  const words = key
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** A single value in words: dates as dates, a guideline's id as its number and title. */
function plainText(value, key) {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') {
    if (value >= FIRST_TIME) return timeText(value);
    return ['days', 'due', 'day'].includes(key) && isDayNumber(value)
      ? dayText(value)
      : String(value);
  }
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:/.test(text)) return timeText(Date.parse(text));
  const guideline = guidelineById(text);
  return guideline ? `${guideline.n} ${guideline.t}` : text;
}

const isEmpty = (value) =>
  value === null ||
  value === undefined ||
  value === '' ||
  (typeof value === 'object' && Object.keys(value).length === 0);

/** Any saved value as markup: lists inside lists, each field named. Empty ones are left out. */
export function valueHtml(value, key = '') {
  if (isEmpty(value)) return '';
  if (typeof value !== 'object') return escapeHtml(plainText(value, key));
  if (Array.isArray(value)) {
    const parts = value.filter((part) => !isEmpty(part));
    if (parts.every((part) => typeof part !== 'object')) {
      return parts.map((part) => valueHtml(part, key)).join(', ');
    }
    return `<ul>${parts.map((part) => `<li>${valueHtml(part, key)}</li>`).join('')}</ul>`;
  }
  const rows = Object.entries(value)
    .filter(([name, part]) => !HIDDEN_FIELDS.has(name) && !isEmpty(part))
    .map(
      ([name, part]) => `<li><b>${escapeHtml(fieldName(name))}:</b> ${valueHtml(part, name)}</li>`,
    );
  return `<ul>${rows.join('')}</ul>`;
}

/** An entry's note: its saved fields when it holds some, else the text as typed. */
function noteValue(note) {
  try {
    const value = JSON.parse(note);
    return value && typeof value === 'object' ? value : note;
  } catch {
    return note; // typed text
  }
}

/* ---------- The sections ---------- */

const sectionHtml = (title, content, none = 'Nothing saved.') =>
  `<section><h2>${escapeHtml(title)}</h2>${content || `<p>${none}</p>`}</section>`;

/** The guidelines with a mark or a note, as a table. */
function guidelinesHtml(entries) {
  const rows = Object.entries(entries)
    .filter(
      ([id, entry]) => id.startsWith(GUIDELINE_ID_PREFIX) && (STATUS_WORDS[entry.s] || entry.n),
    )
    .map(
      ([
        id,
        entry,
      ]) => `<tr><td>${escapeHtml(plainText(id))}</td><td>${STATUS_WORDS[entry.s] || ''}</td>
      <td class="typed">${escapeHtml(entry.n || '')}</td><td>${entry.t ? timeText(entry.t) : ''}</td></tr>`,
    );
  return rows.length
    ? `<table><thead><tr><th>Guideline</th><th>Mark</th><th>Your notes</th><th>Last changed</th></tr></thead>
      <tbody>${rows.join('')}</tbody></table>`
    : '';
}

/** The Skill tracker's entries, newest first, each skill by its name. */
function skillEntriesHtml(entries, skillNameOf) {
  return Object.entries(entries)
    .filter(([id, entry]) => id.startsWith(SKILL_LOG_ENTRY_PREFIX) && entry.n)
    .map(([, entry]) => noteValue(entry.n))
    .filter((record) => typeof record === 'object' && record.type)
    .sort((first, second) => (second.at || 0) - (first.at || 0))
    .map((record) => {
      const { type, at, skills = [], ...rest } = record;
      const named = skills.map(({ id, name, ...skill }) => ({
        skill: name || skillNameOf(id),
        ...skill,
      }));
      return `<article><h3>${escapeHtml(ENTRY_TYPE_NAMES[type]?.tab || type)}, ${
        at ? timeText(at) : 'no date'
      }</h3>${valueHtml({ skills: named, ...rest })}</article>`;
    })
    .join('');
}

/** Every other saved entry (scores, settings, lists), folded, by name. */
function otherEntriesHtml(entries) {
  return Object.entries(entries)
    .filter(
      ([id, entry]) =>
        entry.n && !id.startsWith(GUIDELINE_ID_PREFIX) && !id.startsWith(SKILL_LOG_ENTRY_PREFIX),
    )
    .map(([id, entry]) => {
      const name = entryName(id);
      const value = noteValue(/^\d{13}$/.test(entry.n) ? Number(entry.n) : entry.n);
      return `<details><summary>${escapeHtml(name.charAt(0).toUpperCase() + name.slice(1))}</summary>
        ${valueHtml(value)}</details>`;
    })
    .join('');
}

/** A mentoring space's items, by kind. `items` are { kind, body, done, created_at }. */
export function mentoringItemsHtml(items) {
  return Object.entries(KIND_NAMES)
    .map(([kind, name]) => {
      const found = items.filter((item) => item.kind === kind);
      if (!found.length) return '';
      const list = found.map(
        ({ body, done, created_at: written }) =>
          `<li>${valueHtml({ ...body, ...(done ? { done } : {}), created_at: written })}</li>`,
      );
      return `<h3>${name}</h3><ul>${list.join('')}</ul>`;
    })
    .join('');
}

const PAGE_STYLE = `body{font:16px/1.5 system-ui,sans-serif;max-width:52rem;margin:0 auto;padding:1rem;color:#111;background:#fff}
h2{margin-top:2rem;border-top:2px solid #0b7a5a;padding-top:.6rem}table{border-collapse:collapse;width:100%}
td,th{border:1px solid #bbb;padding:.35rem .5rem;text-align:left;vertical-align:top}
.typed{white-space:pre-wrap}article{break-inside:avoid}ul{padding-left:1.2rem;margin:.3rem 0}`;

/** A whole page: a title, an intro line and its sections' markup. */
export const pageHtml = (title, intro, content) => `<!doctype html><html lang="en-NZ"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title><style>${PAGE_STYLE}</style></head><body>
<h1>${escapeHtml(title)}</h1><p>${escapeHtml(intro)}</p>${content}</body></html>`;

/**
 * Everything the app holds about one person. `data` is { account: { name, email }, entries, spaces:
 * [{ name, isMentor, items }], links, scenarios, sharedJobs, runOffers (my_run_offers), history, roles, phones, noticePhones, shift,
 * foundPeople }; `skillNameOf`
 * gives a listed skill's name from its id.
 */
export function myDataHtml(data, skillNameOf, now = Date.now()) {
  const { account, entries } = data;
  const spaces = data.spaces
    .map(
      ({ name, isMentor, items }) =>
        `<h3>With ${escapeHtml(name)} (${isMentor ? 'your mentee' : 'your mentor'})</h3>${
          mentoringItemsHtml(items) || '<p>Nothing written yet.</p>'
        }`,
    )
    .join('');
  const about = {
    name: account.name,
    email: account.email,
    roles: data.roles,
    shiftColour: data.shift,
    peopleYouFoundByEmail: data.foundPeople,
    phonesWithReminders: data.phones.length,
    phonesWithNotifications: data.noticePhones.length,
  };
  const runOffers = (data.runOffers || []).map(
    ({ is_sent: isSent, name, title, run, sent_at: sent }) => ({
      [isSent ? 'sentTo' : 'from']: name || 'Someone',
      scenario: title,
      sent,
      run, // only whoever it is for can read it
    }),
  );
  const history = data.history.map(({ entry_id: id, value, at }) => ({
    what: entryName(id),
    value: STATUS_WORDS[value] ?? value,
    at,
  }));
  return pageHtml(
    `${APP_NAME}: my data`,
    `Everything the app holds about you, made ${timeText(now)}. Patient details are not in this file: they are only on the phone you entered them on.`,
    [
      sectionHtml('Your account', valueHtml(about)),
      sectionHtml('Guidelines', guidelinesHtml(entries)),
      sectionHtml('Skill tracker', skillEntriesHtml(entries, skillNameOf)),
      sectionHtml('Mentoring', spaces),
      sectionHtml('Verbal scenarios you wrote', valueHtml(data.scenarios)),
      sectionHtml('Jobs shared with you or by you', valueHtml(data.sharedJobs)),
      sectionHtml('Verbal scenario runs waiting for an answer', valueHtml(runOffers)),
      sectionHtml('Scores, lists and settings', otherEntriesHtml(entries)),
      sectionHtml(
        'History of your marks and scores',
        history.length ? `<details><summary>Show all</summary>${valueHtml(history)}</details>` : '',
      ),
    ].join(''),
  );
}
