/*
 * The mentoring space's items (feature 31, docs/mentoring.md): their kinds, the fields each
 * keeps, how each list is ordered, and the checks on what is typed. Pure functions, tested
 * without a browser. Items are rows of mentoring_items: { id, kind, body, done, created_by,
 * created_at, updated_by, updated_at }. No dependencies.
 */

export const KIND = {
  DISCUSS: 'discuss',
  SESSION: 'session',
  GOAL: 'goal',
  DEBRIEF: 'debrief',
  RESOURCE: 'resource',
  MENTOR_NOTE: 'mentor_note',
  DEBRIEF_HEADINGS: 'debrief_headings',
};

// The headings a pair starts its debriefs from, then edits (MS-E).
export const DEBRIEF_TEMPLATE = [
  'What happened',
  'What went well',
  'What I’d do differently',
  'CPGs to review',
];
// The database refuses a body longer than this (supabase/schema.sql); kept a little under it.
export const MAX_TEXT_LENGTH = 4000;
export const MAX_TITLE_LENGTH = 120;
export const MAX_HEADINGS = 8;

export const FORM_PROBLEMS = {
  TEXT_NEEDED: 'Please type something first.',
  TITLE_NEEDED: 'Please give it a title.',
  TOO_LONG: `That’s too long: please keep it under ${MAX_TEXT_LENGTH} characters.`,
  ADDRESS: 'Web addresses start with https:// (or leave it empty).',
  DATE: 'Please pick a date.',
  NO_NOTES: 'Please write a note under at least one heading.',
  NO_HEADINGS: 'Please keep at least one heading.',
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const clean = (text) => String(text ?? '').trim();
const isDate = (text) => ISO_DATE.test(text) && !Number.isNaN(Date.parse(text));

/** The text of a field, or '' when it is not a string. */
export const textOf = (value) => (typeof value === 'string' ? value : '');

/** True for a web address that is safe to link to: http or https only. */
export function isWebAddress(text) {
  try {
    const address = new URL(text);
    return address.protocol === 'https:' || address.protocol === 'http:';
  } catch {
    return false; // not an address at all
  }
}

/** The first problem with a piece of required text, or ''. */
function textProblem(text, needed = FORM_PROBLEMS.TEXT_NEEDED) {
  if (!text) return needed;
  return text.length > MAX_TEXT_LENGTH ? FORM_PROBLEMS.TOO_LONG : '';
}

/** A body for a to-discuss item or a mentor note: { body } or { problem }. */
const textBody = (fields) => {
  const text = clean(fields.text);
  const problem = textProblem(text);
  return problem ? { problem } : { body: { text } };
};

/** A session: a date and what was done. */
function sessionBody(fields) {
  const date = clean(fields.date);
  const text = clean(fields.text);
  const problem = isDate(date) ? textProblem(text) : FORM_PROBLEMS.DATE;
  return problem ? { problem } : { body: { date, text } };
}

/** A goal: a title, what it means, an optional target date, and check-ins kept as they were. */
function goalBody(fields) {
  const title = clean(fields.title).slice(0, MAX_TITLE_LENGTH);
  const detail = clean(fields.detail);
  const due = clean(fields.due);
  if (!title) return { problem: FORM_PROBLEMS.TITLE_NEEDED };
  if (detail.length > MAX_TEXT_LENGTH) return { problem: FORM_PROBLEMS.TOO_LONG };
  if (due && !isDate(due)) return { problem: FORM_PROBLEMS.DATE };
  const checkins = Array.isArray(fields.checkins) ? fields.checkins : [];
  return { body: { title, detail, due, checkins } };
}

/** A debrief: a date and a note under each heading; headings left empty are dropped. */
function debriefBody(fields) {
  const date = clean(fields.date);
  const notes = (Array.isArray(fields.notes) ? fields.notes : [])
    .map((note) => ({ heading: clean(note.heading), text: clean(note.text) }))
    .filter((note) => note.heading && note.text);
  if (!isDate(date)) return { problem: FORM_PROBLEMS.DATE };
  if (!notes.length) return { problem: FORM_PROBLEMS.NO_NOTES };
  const length = notes.reduce((total, note) => total + note.text.length, 0);
  return length > MAX_TEXT_LENGTH ? { problem: FORM_PROBLEMS.TOO_LONG } : { body: { date, notes } };
}

/** A resource: a title, an optional web address and an optional note. */
function resourceBody(fields) {
  const title = clean(fields.title).slice(0, MAX_TITLE_LENGTH);
  const url = clean(fields.url);
  const text = clean(fields.text);
  if (!title) return { problem: FORM_PROBLEMS.TITLE_NEEDED };
  if (url && !isWebAddress(url)) return { problem: FORM_PROBLEMS.ADDRESS };
  if (text.length > MAX_TEXT_LENGTH) return { problem: FORM_PROBLEMS.TOO_LONG };
  return { body: { title, url, text } };
}

/** The pair's debrief headings: blank ones dropped, at most MAX_HEADINGS. */
function headingsBody(fields) {
  const headings = (Array.isArray(fields.headings) ? fields.headings : [])
    .map((heading) => clean(heading).slice(0, MAX_TITLE_LENGTH))
    .filter(Boolean)
    .slice(0, MAX_HEADINGS);
  return headings.length ? { body: { headings } } : { problem: FORM_PROBLEMS.NO_HEADINGS };
}

const BODY_BUILDERS = {
  [KIND.DISCUSS]: textBody,
  [KIND.MENTOR_NOTE]: textBody,
  [KIND.SESSION]: sessionBody,
  [KIND.GOAL]: goalBody,
  [KIND.DEBRIEF]: debriefBody,
  [KIND.RESOURCE]: resourceBody,
  [KIND.DEBRIEF_HEADINGS]: headingsBody,
};

/** The body to save for an item of `kind` from typed `fields`: { body } or { problem }. */
export function itemBody(kind, fields) {
  const build = BODY_BUILDERS[kind];
  return build ? build(fields || {}) : { problem: FORM_PROBLEMS.TEXT_NEEDED };
}

/** A goal's body with a dated check-in added at the end: { body } or { problem }. */
export function withCheckin(goalBodyNow, text, date) {
  const note = clean(text);
  const problem = isDate(date) ? textProblem(note) : FORM_PROBLEMS.DATE;
  if (problem) return { problem };
  const checkins = Array.isArray(goalBodyNow.checkins) ? goalBodyNow.checkins : [];
  return { body: { ...goalBodyNow, checkins: [...checkins, { date, text: note }] } };
}

/** The pair's debrief headings, or the template when they have not set their own. */
export function debriefHeadings(items) {
  const saved = items.find((item) => item.kind === KIND.DEBRIEF_HEADINGS);
  const headings = saved && Array.isArray(saved.body.headings) ? saved.body.headings : [];
  return headings.length ? headings.map(textOf) : DEBRIEF_TEMPLATE;
}

const newestFirst = (a, b) => String(b.created_at).localeCompare(String(a.created_at));
const byDateNewestFirst = (a, b) =>
  textOf(b.body.date).localeCompare(textOf(a.body.date)) || newestFirst(a, b);
const openFirst = (a, b) => Number(a.done) - Number(b.done);
/** Goals: open ones first, the nearest target date first (none last), then the newest. */
const goalOrder = (a, b) =>
  openFirst(a, b) ||
  (textOf(a.body.due) || '9').localeCompare(textOf(b.body.due) || '9') ||
  newestFirst(a, b);

const ORDER = {
  [KIND.DISCUSS]: (a, b) => openFirst(a, b) || newestFirst(a, b),
  [KIND.SESSION]: byDateNewestFirst,
  [KIND.GOAL]: goalOrder,
  [KIND.DEBRIEF]: byDateNewestFirst,
  [KIND.RESOURCE]: (a, b) => textOf(a.body.title).localeCompare(textOf(b.body.title)),
  [KIND.MENTOR_NOTE]: newestFirst,
};

/** The items of one kind, in the order its section lists them. */
export function itemsOfKind(items, kind) {
  return items.filter((item) => item.kind === kind).sort(ORDER[kind] || newestFirst);
}

/** How many items of a kind are not done yet. */
export const openCount = (items, kind) =>
  items.filter((item) => item.kind === kind && !item.done).length;

/** Who wrote an item, as the page names them: 'You', the other person's name, or ''. */
export function authorName(item, myId, otherPerson) {
  if (item.created_by === myId) return 'You';
  return item.created_by === otherPerson.id ? otherPerson.name : '';
}

/** Today's date as yyyy-mm-dd in the phone's own time zone, for date boxes. */
export function todayDate(now = new Date()) {
  const pad = (number) => String(number).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** A yyyy-mm-dd date as "11 Dec 2026"; '' for anything else. */
export function readableDate(date) {
  if (!isDate(textOf(date))) return '';
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-NZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
