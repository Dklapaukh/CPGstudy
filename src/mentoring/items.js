/*
 * The mentoring space's items (feature 31, docs/mentoring.md): their kinds, the fields each
 * keeps, how each list is ordered, and the checks on what is typed. Pure functions, tested
 * without a browser. Items are rows of mentoring_items: { id, kind, body, done, created_by,
 * created_at, updated_by, updated_at }. Also the default debrief questions and the editors' change to
 * them (MS-AO). Depends on content/debrief-question-edits.js.
 */
import { debriefQuestionEdits } from '../../content/debrief-question-edits.js';

export const KIND = {
  DISCUSS: 'discuss',
  SESSION: 'session',
  GOAL: 'goal',
  DEBRIEF: 'debrief',
  RESOURCE: 'resource',
  MENTOR_NOTE: 'mentor_note',
  DEBRIEF_HEADINGS: 'debrief_headings',
  STRUCTURE: 'structure',
  // A skills-log entry the mentee asked their mentor to confirm (SK-AE); sent from the study app.
  SKILL_CHECK: 'skill_check',
};

export const GOAL_TYPE = { BROAD: 'broad', SMART: 'smart' };
// A SMART goal's parts; its target date is the T (time-bound).
export const SMART_PARTS = [
  { name: 'specific', label: 'Specific: what exactly?' },
  { name: 'measurable', label: 'Measurable: how will we know?' },
  { name: 'achievable', label: 'Achievable: what makes it doable?' },
  { name: 'relevant', label: 'Relevant: why does it matter?' },
];
// The default debrief questions as first written. Editors can change them (MS-AO): DEBRIEF_TEMPLATE,
// below, is what the app uses.
export const STANDARD_DEBRIEF_QUESTIONS = [
  'What happened',
  'What went well',
  'What I’d do differently',
];
// The database refuses a body longer than this (supabase/schema.sql); kept a little under it.
export const MAX_TEXT_LENGTH = 4000;
export const MAX_TITLE_LENGTH = 120;
export const MAX_HEADINGS = 8;
// The most rows a structure keeps (MS-T), and how many empty rows a new one starts with.
export const MAX_STEPS = 30;
export const NEW_STRUCTURE_ROWS = 5;

export const FORM_PROBLEMS = {
  TEXT_NEEDED: 'Please type something first.',
  TITLE_NEEDED: 'Please give it a title.',
  TOO_LONG: `That’s too long: please keep it under ${MAX_TEXT_LENGTH} characters.`,
  TITLE_TOO_LONG: `That’s too long: please keep each title or row under ${MAX_TITLE_LENGTH} characters.`,
  ADDRESS: 'Web addresses start with https:// (or leave it empty).',
  DATE: 'Please pick a date.',
  NO_HEADINGS: 'Please keep at least one heading.',
  NO_STEPS: 'Please write at least one step.',
  DATE_NEEDED: 'A SMART goal needs a target date (the T).',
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

/** The problem with a title, or '': it is needed, and never cut short unseen (F39). */
function titleProblem(title) {
  if (!title) return FORM_PROBLEMS.TITLE_NEEDED;
  return title.length > MAX_TITLE_LENGTH ? FORM_PROBLEMS.TITLE_TOO_LONG : '';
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

/**
 * A goal, broad or SMART (MS-N): a title, what it means (broad) or its SMART parts, a target
 * date (needed for SMART), and check-ins kept as they were.
 */
function goalBody(fields) {
  const type = fields.type === GOAL_TYPE.SMART ? GOAL_TYPE.SMART : GOAL_TYPE.BROAD;
  const title = clean(fields.title);
  const due = clean(fields.due);
  const texts = type === GOAL_TYPE.SMART ? SMART_PARTS.map((part) => part.name) : ['detail'];
  const parts = Object.fromEntries(texts.map((name) => [name, clean(fields[name])]));
  if (titleProblem(title)) return { problem: titleProblem(title) };
  if (Object.values(parts).join('').length > MAX_TEXT_LENGTH) {
    return { problem: FORM_PROBLEMS.TOO_LONG };
  }
  if (due && !isDate(due)) return { problem: FORM_PROBLEMS.DATE };
  if (type === GOAL_TYPE.SMART && !due) return { problem: FORM_PROBLEMS.DATE_NEEDED };
  const checkins = Array.isArray(fields.checkins) ? fields.checkins : [];
  return { body: { type, title, ...parts, due, checkins } };
}

/** How a guideline reads in a debrief: "12.3 Anaphylaxis". */
export const guidelineLabel = (guideline) => `${guideline.number} ${guideline.title}`;

/** A resource: a title, an optional web address and an optional note. */
function resourceBody(fields) {
  const title = clean(fields.title);
  const url = clean(fields.url);
  const text = clean(fields.text);
  if (titleProblem(title)) return { problem: titleProblem(title) };
  if (url && !isWebAddress(url)) return { problem: FORM_PROBLEMS.ADDRESS };
  if (text.length > MAX_TEXT_LENGTH) return { problem: FORM_PROBLEMS.TOO_LONG };
  return { body: { title, url, text } };
}

/**
 * A structure's steps as [{ text, sub }]: `sub` marks a sub-step under the step above (MS-T).
 * Structures saved before MS-T kept their steps as lines of `text`; those read as steps.
 */
export function structureSteps(body) {
  if (Array.isArray(body.steps)) {
    return body.steps
      .map((step) => ({ text: textOf(step?.text).trim(), sub: step?.sub === true }))
      .filter((step) => step.text);
  }
  return textOf(body.text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((text) => ({ text, sub: false }));
}

/**
 * A structure (MS-O, rows MS-T): a title and its steps, each a row that may be a sub-step.
 * Empty rows are dropped; a sub-step with no step above it becomes a step.
 */
function structureBody(fields) {
  const title = clean(fields.title);
  const steps = (Array.isArray(fields.steps) ? fields.steps : [])
    .map((step) => ({ text: clean(step.text), sub: !!step.sub }))
    .filter((step) => step.text)
    .slice(0, MAX_STEPS)
    .map((step, index) => ({ ...step, sub: index > 0 && step.sub }));
  if (titleProblem(title)) return { problem: titleProblem(title) };
  if (!steps.length) return { problem: FORM_PROBLEMS.NO_STEPS };
  if (steps.reduce((total, step) => total + step.text.length, 0) > MAX_TEXT_LENGTH) {
    return { problem: FORM_PROBLEMS.TOO_LONG };
  }
  return { body: { title, steps } };
}

/** A to-discuss item's answer: what was decided, which also ticks it off (MS-L). */
export function withAnswer(discussBody, answer) {
  const text = clean(answer);
  const problem = textProblem(text);
  return problem ? { problem } : { body: { ...discussBody, answer: text } };
}

/** The pair's debrief headings: blank ones dropped, at most MAX_HEADINGS. */
function headingsBody(fields) {
  const headings = (Array.isArray(fields.headings) ? fields.headings : [])
    .map(clean)
    .filter(Boolean)
    .slice(0, MAX_HEADINGS);
  if (headings.some((heading) => heading.length > MAX_TITLE_LENGTH)) {
    return { problem: FORM_PROBLEMS.TITLE_TOO_LONG };
  }
  return headings.length ? { body: { headings } } : { problem: FORM_PROBLEMS.NO_HEADINGS };
}

// The editors' change to the default debrief questions, one row of the edits table (MS-AO):
// { kind, headings: [text] }.
export const DEBRIEF_QUESTIONS_EDIT_ID = 'debrief-questions';

/** The edit for new default questions: { edit } (null when they are the standard ones) or { problem }. */
export function debriefQuestionsEdit(questions) {
  const { body, problem } = headingsBody({ headings: [...new Set(questions.map(clean))] });
  if (problem) return { problem };
  const isStandard = JSON.stringify(body.headings) === JSON.stringify(STANDARD_DEBRIEF_QUESTIONS);
  return { edit: isStandard ? null : { kind: DEBRIEF_QUESTIONS_EDIT_ID, ...body } };
}

/** The saved edit with only what the app knows, or null when it is not one; for the daily copy. */
export function cleanDebriefQuestionsEdit(edit) {
  if (edit?.kind !== DEBRIEF_QUESTIONS_EDIT_ID || !Array.isArray(edit.headings)) return null;
  return debriefQuestionsEdit(edit.headings.map(textOf)).edit || null;
}

/** The default debrief questions under `edit`: the editors' own, else the standard ones. */
export const defaultDebriefQuestions = (edit) =>
  cleanDebriefQuestionsEdit(edit)?.headings || STANDARD_DEBRIEF_QUESTIONS;

// The questions every debrief starts from, and a pair's own structure too, until they change it
// (MS-E). A debrief is written on the skills log form (SK-AK).
export const DEBRIEF_TEMPLATE = defaultDebriefQuestions(
  debriefQuestionEdits[DEBRIEF_QUESTIONS_EDIT_ID],
);

const BODY_BUILDERS = {
  [KIND.DISCUSS]: textBody,
  [KIND.MENTOR_NOTE]: textBody,
  [KIND.SESSION]: sessionBody,
  [KIND.GOAL]: goalBody,
  [KIND.RESOURCE]: resourceBody,
  [KIND.DEBRIEF_HEADINGS]: headingsBody,
  [KIND.STRUCTURE]: structureBody,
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
  [KIND.STRUCTURE]: (a, b) => textOf(a.body.title).localeCompare(textOf(b.body.title)),
  [KIND.SKILL_CHECK]: (a, b) => openFirst(a, b) || byDateNewestFirst(a, b),
};

/**
 * The Timeline (MS-M): what the pair did together, newest first. Its own entries (kind
 * session), each debrief, and each goal achieved, as { date, text, kind, item }.
 */
export function timelineEvents(items) {
  const events = [];
  for (const item of items) {
    if (item.kind === KIND.SESSION) {
      events.push({
        date: textOf(item.body.date),
        text: textOf(item.body.text),
        kind: item.kind,
        item,
      });
    } else if (item.kind === KIND.DEBRIEF) {
      events.push({ date: textOf(item.body.date), text: 'Debriefed a job', kind: item.kind, item });
    } else if (item.kind === KIND.GOAL && item.done) {
      const date = item.updated_at ? todayDate(new Date(item.updated_at)) : '';
      const text = `Goal achieved: ${textOf(item.body.title)}`;
      events.push({ date, text, kind: item.kind, item });
    }
  }
  return events.sort((a, b) => b.date.localeCompare(a.date));
}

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
