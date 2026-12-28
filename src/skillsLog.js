/*
 * The skills log's pure logic (feature 30, docs/skills-log.md): reading and writing entries, the
 * tracker's counts and nudges, and each drug's indications matched to its CPG cards. Takes data, returns
 * results; tested in tests/skillsLog.test.js.
 * Depends on constants.js, quizDoses.js, practiceLevels.js and skillPeople.js.
 */
import { plainText } from './quizDoses.js';
import { cardIndication } from './practiceLevels.js';
import { peopleFrom, packPeople, canHavePeople } from './skillPeople.js';
import {
  SKILL_LOG_ENTRY_PREFIX,
  SKILL_LOG_VERSION,
  ENTRY_TYPE,
  AVERAGE_MONTH_MS,
  MAX_SKILL_LOG_TEXT,
  MAX_SKILL_LOG_NOTES,
  MAX_ENTRY_QUOTES,
  MAX_ENTRY_DEBRIEF_NOTES,
  SUPERVISOR_LEVEL,
  WITNESSED_LEVEL,
  TARGET_MONTHS,
  SKILL_LEVELS,
  FAVOURITES_SHOWN,
  FAVOURITES_AFTER_JOBS,
} from './constants.js';

// The first half of an emoji cut in two, which the database refuses.
const HALF_A_LETTER = /[\ud800-\udbff]$/;
const TYPES = Object.values(ENTRY_TYPE);
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_DAYS = 7;
const MONTH_DAYS = 30;
// The dose-card prompt has a middle part (the indication) only when it has this many parts.
const PROMPT_PARTS_WITH_INDICATION = 3;
const PROMPT_SEPARATOR = ' – ';
// Most guidelines to learn an entry keeps (SK-AL).
const MAX_LEARN_IDS = 30;

/** Free text cut to the most an entry keeps. */
export const shortText = (text) =>
  String(text || '')
    .slice(0, MAX_SKILL_LOG_TEXT)
    .replace(HALF_A_LETTER, '');

/** A new entry's id: the prefix, the time and four random letters, under the 40-character limit. */
export function newEntryId(now, random) {
  const letters = Math.floor(random() * 36 ** 4)
    .toString(36)
    .padStart(4, '0');
  return `${SKILL_LOG_ENTRY_PREFIX}${now.toString(36)}${letters}`;
}

/** The skill a logged item counts towards: its list id, or its typed name for one not listed. */
export const skillKey = (item) => (item.id ? item.id : `free:${item.name.trim().toLowerCase()}`);

/** Debrief notes as an entry keeps them: those written, [{ heading, text }], each cut to fit. */
export function cleanDebriefNotes(notes) {
  return (Array.isArray(notes) ? notes : [])
    .filter((note) => note && typeof note === 'object')
    .map((note) => ({
      heading: shortText(String(note.heading || '').trim()),
      text: String(note.text || '')
        .trim()
        .slice(0, MAX_SKILL_LOG_NOTES),
    }))
    .filter((note) => note.heading && note.text)
    .slice(0, MAX_ENTRY_DEBRIEF_NOTES);
}

// A quote typed inside its own quote marks: the words between them.
const IN_QUOTE_MARKS = /^["“”]([^"“”]*)["“”]$/;

/** Memorable quotes as an entry keeps them (SK-BW): those with words, [{ text }], cut to fit. */
export function cleanQuotes(quotes) {
  return (Array.isArray(quotes) ? quotes : [])
    .filter((quote) => quote && typeof quote === 'object')
    .map(({ text }) => ({ text: shortText(String(text || '').trim()) }))
    .filter((quote) => /[^"“”\s]/.test(quote.text))
    .slice(0, MAX_ENTRY_QUOTES);
}

/** A quote to show: its words in one pair of quote marks, even if typed inside some. */
export const quoteInWords = ({ text }) => `“${text.replace(IN_QUOTE_MARKS, '$1')}”`;

const EARLIEST_ENTRY_YEAR = 1980;
const DATE_LEEWAY_MS = 60 * 60 * 1000; // a clock a little behind the one the entry was started on

/** Why an entry's date can't be right (missing, ahead or decades back), or '' when it can (F39). */
export function entryDateProblem(at, now = Date.now()) {
  if (!Number.isFinite(at)) return 'Please choose the date and time.';
  if (at > now + DATE_LEEWAY_MS) return 'That date hasn’t happened yet. Please check it.';
  return new Date(at).getFullYear() < EARLIEST_ENTRY_YEAR
    ? 'That date is too long ago. Please check the year.'
    : '';
}

/**
 * What a Job, Scenario or Simulation entry keeps in the database (SK-K): never the patient.
 * `draft` is the form's state (see skillsLogState.js); returns a plain object.
 */
export function syncedRecord(draft) {
  const people = canHavePeople(draft.type) ? peopleFrom(draft.people) : [];
  const record = {
    v: SKILL_LOG_VERSION,
    type: draft.type,
    at: draft.at,
    skills: draft.skills.map((skill) => ({
      ...(skill.id ? { id: skill.id } : { name: shortText(skill.name) }),
      attempts: skill.attempts,
      success: skill.success,
      complication: shortText(skill.complication),
      ...(skill.level ? { level: skill.level } : {}),
      // Who did it (owner, 21 Dec 2026): kept only when someone else did.
      ...(canHavePeople(draft.type) && skill.by === 'other' ? { by: 'other' } : {}),
      // Everyone who did, supervised or witnessed it, when others were there (SK-AW, SK-BI).
      ...(people.length && skill.doers ? packPeople(skill, people) : {}),
    })),
    guidelines: draft.guidelines.map(({ id, deviated, why }) => ({
      id,
      deviated,
      why: shortText(why),
    })),
  };
  // The others there (SK-AW): their ids and names, so the entry and its search show them.
  if (people.length) record.people = people;
  // Guidelines to learn (SK-AL): any guideline, used or not; kept only when there are some.
  const learn = learnIds(draft.learnGuidelines);
  if (learn.length) record.learn = learn;
  if (draft.type !== ENTRY_TYPE.SIMULATION) record.meds = draft.meds.map(syncedMedicine);
  if (draft.type === ENTRY_TYPE.JOB) record.crew = draft.crew;
  if (draft.type === ENTRY_TYPE.SIMULATION) {
    record.setting = draft.setting;
    // Asked until SK-CD: only an entry from before then has it, and keeps it.
    if (draft.assessor !== undefined) record.assessor = draft.assessor;
  }
  if (draft.scenarioId) record.scenarioId = draft.scenarioId;
  if (draft.checkSent) record.checkSent = draft.checkSent;
  // The shared job it was added from, so a change can be offered to its writer (SK-BX).
  if (draft.offerId) record.offerId = draft.offerId;
  // When it was first saved, and reached this log if someone else saved it first (feature 51).
  if (draft.savedAt) record.savedAt = draft.savedAt;
  if (draft.addedAt) record.addedAt = draft.addedAt;
  const notes = String(draft.notes || '')
    .trim()
    .slice(0, MAX_SKILL_LOG_NOTES);
  if (notes) record.notes = notes;
  // Never shared (SK-CO): copyFor and debriefLog leave them out, and the database drops them.
  const privateNotes = String(draft.privateNotes || '')
    .trim()
    .slice(0, MAX_SKILL_LOG_NOTES);
  if (privateNotes) record.privateNotes = privateNotes;
  const lesson = String(draft.lesson || '')
    .trim()
    .slice(0, MAX_SKILL_LOG_NOTES);
  if (lesson) record.lesson = lesson;
  const quotes = cleanQuotes(draft.quotes);
  if (quotes.length) record.quotes = quotes;
  // A Job's debrief (SK-AS, SK-AT), kept in the entry itself; with a second person it goes with
  // the job they are offered only when shared.
  const debriefNotes = draft.type === ENTRY_TYPE.JOB ? cleanDebriefNotes(draft.debriefNotes) : [];
  if (debriefNotes.length) {
    record.debriefNotes = debriefNotes;
    if (people.length && !draft.debriefing && !wasOffered(people)) record.debriefPrivate = true;
  }
  return record;
}

/** A list of guidelines to learn as kept (SK-AL): text ids only, each once, at most MAX_LEARN_IDS. */
export const learnIds = (ids) =>
  [...new Set((Array.isArray(ids) ? ids : []).filter((id) => typeof id === 'string' && id))].slice(
    0,
    MAX_LEARN_IDS,
  );

/** One medicine as an entry keeps it. */
const syncedMedicine = (medicine) => ({
  card: medicine.card,
  medicineId: medicine.medicineId || '',
  medicine: shortText(medicine.medicine),
  indication: shortText(medicine.indication),
  ...(medicine.note ? { note: shortText(medicine.note) } : {}),
});

// An entry may hold what someone else's app wrote (a shared job, a debrief), so each part is
// checked and a bad one left out: it must never stop the Skills tab opening (F5).
const partsOf = (list) =>
  (Array.isArray(list) ? list : []).filter((part) => part && typeof part === 'object');
const isSkill = (skill) =>
  Boolean(skill) && [skill.id, skill.name].some((text) => typeof text === 'string' && text.trim());

/** An entry's note read back, or null when it is empty (deleted) or not a skills-log entry. */
export function parseRecord(note) {
  if (!note) return null;
  try {
    const record = JSON.parse(note);
    if (!record || !TYPES.includes(record.type) || !Array.isArray(record.skills)) return null;
    return {
      ...record,
      at: Number.isFinite(record.at) ? record.at : 0,
      skills: record.skills.filter(isSkill),
      meds: partsOf(record.meds).filter((medicine) => typeof medicine.medicine === 'string'),
      guidelines: partsOf(record.guidelines).filter(({ id }) => typeof id === 'string'),
      learn: learnIds(record.learn),
      people: peopleFrom(record.people, record.partner),
    };
  } catch {
    return null; // a note that is not JSON is not a skills-log entry; it is left alone
  }
}

/** Every skills-log entry in a tracker's entries, newest first: [{ entryId, ...record }]. */
export function logEntriesFrom(entries) {
  return Object.entries(entries)
    .filter(([id]) => id.startsWith(SKILL_LOG_ENTRY_PREFIX))
    .map(([entryId, entry]) => ({ entryId, record: parseRecord(entry.n) }))
    .filter(({ record }) => record)
    .map(({ entryId, record }) => ({ entryId, ...record }))
    .sort((a, b) => b.at - a.at);
}

/** True for a Job someone else logged and offered, so this copy is never offered on. */
export const wasOffered = (people) => people.some((person) => person.from);

/** True when a logged skill was someone else's alone: they did it, and you had no part in it. */
export const isNotYours = (item) => item.by === 'other' && !item.level;

/** True when you only supervised or witnessed a logged skill. */
export const isWatchedSkill = (item) =>
  item.level === SUPERVISOR_LEVEL || item.level === WITNESSED_LEVEL;

/**
 * The type a logged skill counts as: a Job skill witnessed counts as practice, like a Simulation
 * (SK-Y); one the learner supervised counts as done on a patient (owner, 21 Dec 2026, replacing
 * SK-X's practice); anything else counts as its entry's type.
 */
export function countedType(entry, item) {
  if (entry.type === ENTRY_TYPE.JOB && item.level === WITNESSED_LEVEL) {
    return ENTRY_TYPE.SIMULATION;
  }
  return entry.type;
}

/**
 * Each skill's history for the nudges: key -> { name?, lastAny, firstAny, lastReal (done or supervised on a Job) and lastPractice (anything but talked through,
 * for targets, SK-Z) }. Times are 0 for never.
 */
export function skillActivity(logEntries) {
  const activity = {};
  logEntries.forEach((entry) => {
    entry.skills.forEach((item) => {
      if (isNotYours(item)) return;
      const key = skillKey(item);
      const record = activity[key] || newActivity(item);
      const type = countedType(entry, item);
      record.lastAny = Math.max(record.lastAny, entry.at);
      record.firstAny = Math.min(record.firstAny, entry.at);
      if (type === ENTRY_TYPE.JOB) record.lastReal = Math.max(record.lastReal, entry.at);
      if (type !== ENTRY_TYPE.SCENARIO) {
        record.lastPractice = Math.max(record.lastPractice, entry.at);
      }
      activity[key] = record;
    });
  });
  return activity;
}

/** An empty history for one skill. */
function newActivity(item) {
  return {
    name: item.id ? '' : item.name,
    lastAny: 0,
    lastReal: 0,
    lastPractice: 0,
    firstAny: Infinity,
  };
}

/** A level's words, or '' for none. */
export const levelName = (levelId) =>
  (SKILL_LEVELS.find((level) => level.id === levelId) || { name: '' }).name;

/** Whole months between two times. */
export const monthsBetween = (earlier, later) => Math.floor((later - earlier) / AVERAGE_MONTH_MS);

/**
 * The skills worth a refresh (SK-J, SK-N, SK-Z): [{ key, kind, months, never?, target? }],
 * practice targets first, then longest first. Only skills logged at least once are nudged,
 * except a target, which is due from the start. kind 'target': a practice target due (nothing
 * but talking it through for `targets[key]` months); 'refresh': nothing of any type for
 * nudgeAfterMonths; 'real': logged lately but not done on a patient for realUseAfterMonths (or
 * never, once the first log is that old).
 */
export function needsAttention(activity, now, settings, targets = {}) {
  const due = targetStatus(activity, targets, now)
    .filter((status) => status.due)
    .map(({ key, months, never, target }) => ({ key, kind: 'target', months, never, target }));
  const dueKeys = due.map((nudge) => nudge.key);
  const others = Object.entries(activity)
    .filter(([key]) => !dueKeys.includes(key))
    .map(([key, record]) => attentionOf(key, record, now, settings))
    .filter(Boolean)
    .sort((a, b) => b.months - a.months);
  return [...due.sort((a, b) => b.months - a.months), ...others];
}

/** One skill's nudge, or null. */
function attentionOf(key, record, now, { nudgeAfterMonths, realUseAfterMonths }) {
  const sinceAny = monthsBetween(record.lastAny, now);
  if (sinceAny >= nudgeAfterMonths) return { key, kind: 'refresh', months: sinceAny };
  const sinceReal = monthsBetween(record.lastReal || record.firstAny, now);
  if (sinceReal >= realUseAfterMonths) {
    return { key, kind: 'real', months: sinceReal, never: !record.lastReal };
  }
  return null;
}

/**
 * Each practice target's state (SK-Z): [{ key, target, last, dueAt, due, months, never }] in
 * the order of `targets`. Practice is anything but talking it through; a skill never practised
 * is due at once.
 */
export function targetStatus(activity, targets, now) {
  return Object.entries(targets || {})
    .filter(([, target]) => target > 0)
    .map(([key, target]) => {
      const last = (activity[key] || {}).lastPractice || 0;
      const dueAt = last ? last + target * AVERAGE_MONTH_MS : now;
      return {
        key,
        target,
        last,
        dueAt,
        due: dueAt <= now,
        months: last ? monthsBetween(last, now) : Infinity,
        never: !last,
      };
    });
}

/* ---------- Stats (SK-AA) ---------- */

/** "2026-12" for a time, in the phone's own time zone. */
export function monthKey(time) {
  const date = new Date(time);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** The entries in the stats' range: since `months` before now (0 for all). */
export function entriesInRange(logEntries, now, months) {
  const since = months ? now - months * AVERAGE_MONTH_MS : 0;
  return logEntries.filter((entry) => entry.at >= since);
}

/** Entries per month for the last `count` months, oldest first: [{ month, count }]. */
export function entriesPerMonth(logEntries, now, count) {
  const months = [];
  const date = new Date(now);
  for (let back = count - 1; back >= 0; back -= 1) {
    months.push(monthKey(new Date(date.getFullYear(), date.getMonth() - back, 1).getTime()));
  }
  return months.map((month) => ({
    month,
    count: logEntries.filter((entry) => monthKey(entry.at) === month).length,
  }));
}

/**
 * Each skill's numbers where it was attempted (a Job or a Simulation, not talked through or only
 * watched): [{ key, name?, times, attempts, successes, firstTime }], most times first. A success
 * at the first attempt is firstTime.
 */
export function skillNumbers(logEntries) {
  const numbers = {};
  logEntries
    .filter((entry) => entry.type !== ENTRY_TYPE.SCENARIO)
    .forEach((entry) => {
      entry.skills
        .filter((item) => item.attempts > 0 && item.level !== WITNESSED_LEVEL && !isNotYours(item))
        .forEach((item) => {
          const key = skillKey(item);
          const row = numbers[key] || {
            key,
            name: item.id ? '' : item.name,
            times: 0,
            attempts: 0,
            successes: 0,
            firstTime: 0,
          };
          row.times += 1;
          row.attempts += item.attempts;
          if (item.success) row.successes += 1;
          if (item.success && item.attempts === 1) row.firstTime += 1;
          numbers[key] = row;
        });
    });
  return Object.values(numbers).sort((a, b) => b.times - a.times);
}

/** A share as a whole percent, or '–' when there is nothing to share. */
export const percentOf = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : '–');

/* ---------- Finding entries (SK-AW) ---------- */

/**
 * The entries that match every word of `text`: in the names `namesOf(entry)` gives (its skills,
 * medicines and the people on it). All of them when nothing is typed.
 */
export function matchingEntries(logEntries, text, namesOf) {
  const words = String(text).trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return logEntries;
  return logEntries.filter((entry) => {
    const names = namesOf(entry).join(' ').toLowerCase();
    return words.every((word) => names.includes(word));
  });
}

/* ---------- The learner's own settings for the log (SK-Z) ---------- */

/** The settings entry read back: { targets: { skillKey: months } } and anything else it holds. */
export function parseLogSettings(note) {
  try {
    const saved = JSON.parse(note || '{}') || {};
    const targets = Object.fromEntries(
      Object.entries(saved.targets || {}).filter(([, months]) => TARGET_MONTHS.includes(months)),
    );
    return { ...saved, targets };
  } catch {
    return { targets: {} }; // unreadable: no targets, which the learner can set again
  }
}

/** The settings entry's note. */
export const logSettingsNote = (settings) => JSON.stringify({ ...settings, v: SKILL_LOG_VERSION });

/* ---------- Text that may identify someone (SK-AD) ---------- */

const IDENTIFIER_CHECKS = [
  // An NHI written with a space or dash, in capitals (ABC 1234) or after the word NHI. One written
  // together is not asked about but stopped (nhiCheck.js); a month, a dose and its unit are neither.
  {
    pattern:
      /\b(?!(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|DEC) (?:19|20)\d{2}\b)(?!(?:TXA|GTN)\b)[A-HJ-NP-Z]{3}[ -](?:\d{4}|\d{2}[A-HJ-NP-Z]{2})\b(?! ?(?:mg|mcg|mL|ml|g|kg|units?|J)\b)/,
    reason: 'It looks like it has an NHI number.',
  },
  {
    pattern: /\bnhi\b[^a-z0-9]*[a-hj-np-z]{3}[ -](?:\d{4}|\d{2}[a-hj-np-z]{2})\b/i,
    reason: 'It looks like it has an NHI number.',
  },
  { pattern: /\b\d{1,2}[/.-]\d{1,2}[/.-](19|20)?\d{2}\b/, reason: 'It looks like it has a date.' },
  { pattern: /\b(dob|d\.o\.b|born)\b/i, reason: 'It mentions a date of birth.' },
  { pattern: /(\d[\s-]?){7,}/, reason: 'It looks like it has a phone number.' },
  {
    pattern: /\b(?:[Mm]rs?|[Mm]s|[Mm]iss|[Dd]r)\.?\s+[A-Z][a-z]/,
    reason: 'It looks like it has someone’s name.',
  },
  {
    pattern:
      /\b\d+[a-z]?\s+[A-Z][a-z]+\s+(st|street|rd|road|ave|avenue|place|pl|cres|crescent|drive|dr|lane|ln|terrace|tce|way)\b/i,
    reason: 'It looks like it has an address.',
  },
];

/** Why a piece of text may identify someone, or '' when nothing looks like it does. */
export function identifierReason(text) {
  const found = IDENTIFIER_CHECKS.find((check) => check.pattern.test(String(text || '')));
  return found ? found.reason : '';
}

/** "today", "yesterday", "3 days ago", "2 weeks ago", "4 months ago", or "never" for 0. */
export function timeAgo(time, now) {
  if (!time) return 'never';
  const days = Math.floor((now - time) / DAY_MS);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < WEEK_DAYS * 2) return `${days} days ago`;
  if (days < MONTH_DAYS * 2) return `${Math.floor(days / WEEK_DAYS)} weeks ago`;
  return `${monthsBetween(time, now)} months ago`;
}

/**
 * The favourites (SK-AY): the ids logged on the most jobs, once enough jobs are logged. Each job
 * counts an id once; a tie goes to the one logged most recently (`logEntries` is newest first).
 * Only ids that `isOffered` allows, so one no longer listed does not take a place.
 */
export function favouriteIds(logEntries, listName, idOf, isOffered) {
  const jobs = logEntries.filter((entry) => entry.type === ENTRY_TYPE.JOB);
  if (jobs.length < FAVOURITES_AFTER_JOBS) return [];
  const counts = new Map();
  jobs.forEach((job) => {
    new Set((job[listName] || []).map(idOf)).forEach((id) => {
      if (id && isOffered(id)) counts.set(id, (counts.get(id) || 0) + 1);
    });
  });
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, FAVOURITES_SHOWN)
    .map(([id]) => id);
}

/* ---------- Medicines (SK-G) ---------- */

/** The guideline a dose card's indication comes from: its own, or the medicine's. */
export function cardGuidelineId(card) {
  const match = /^dose-(cpg-\d+-\d+)/.exec(card.key);
  return match ? match[1] : card.medicineId;
}

/** A dose card's indication as a short label; a card with no indication is the usual dose. */
export function cardIndicationLabel(card) {
  const hasMiddle = card.prompt.split(PROMPT_SEPARATOR).length >= PROMPT_PARTS_WITH_INDICATION;
  return hasMiddle ? cardIndication(card) : 'Usual dose';
}

/**
 * A medicine guideline's indications (SK-AG): the top-level points under its "Indications"
 * heading, as plain text without the closing full stop. Sub-points (conditions) are left out.
 */
export function medicineIndications(guideline) {
  const indications = [];
  let inside = false;
  (guideline ? guideline.b : []).forEach((block) => {
    if (block[0] === 'h') inside = /^indications$/i.test(plainText(block[1]).trim());
    else if (inside && block[0] === 'b' && block[2] === 1) {
      indications.push(
        plainText(block[1])
          .trim()
          .replace(/[.:,]$/, '')
          .replace(/,?\s+(and|or)$/i, ''),
      );
    }
  });
  return indications.filter(Boolean);
}

// Words that say nothing about which dose card an indication is (routes, severity, joining words).
const MATCH_STOP_WORDS = new Set(
  (
    'for of with the and a an to in on or by from following during after prior usual dose iv im ' +
    'in sc io po sl infusion bolus patient patients aged adult adults child children severe ' +
    'moderate mild significant clinically suspected acute arrest immediately life threatening ' +
    'greater than equal years control associated conjunction usually when where'
  ).split(' '),
);
// Words the indications and the dose cards write differently for the same thing.
const MATCH_SAME = {
  pain: 'analg',
  analgesia: 'analg',
  analgesic: 'analg',
  vt: 'tachy',
  atrial: 'tachy',
  tachydysrhythmia: 'tachy',
  tachycardia: 'tachy',
};
const STEM_LETTERS = 6;
// A dose card named by its route alone ("IV bolus for analgesia", "Subcutaneous").
const ROUTE_LABEL = /^(iv|in|im|sc|io|po|subcutaneous|intraosseous|nebulised)\b/i;
// RSI is not logged by dose card (its cards are left out), so neither is its indication.
const RSI_INDICATION = /^rapid sequence intubation/i;

/** The words of a text that can tell dose cards apart, cut to their first letters. */
export function matchStems(text) {
  const words =
    String(text)
      .toLowerCase()
      .match(/[a-z]+/g) || [];
  return words
    .filter((word) => (word.length > 2 || MATCH_SAME[word]) && !MATCH_STOP_WORDS.has(word))
    .map((word) => MATCH_SAME[word] || word.slice(0, STEM_LETTERS));
}

/** The dose cards that share the most words with an indication; [] when none share any. */
export function matchingCards(indication, cards) {
  const wanted = new Set(matchStems(indication));
  const scored = cards.map((card) => ({
    card,
    score: new Set(matchStems(cardIndicationLabel(card)).filter((stem) => wanted.has(stem))).size,
  }));
  const best = Math.max(0, ...scored.map((item) => item.score));
  return best ? scored.filter((item) => item.score === best).map((item) => item.card) : [];
}

/**
 * The role's cards for an indication that names no card: the usual dose, or else the cards
 * named by route (which then differ by route only); none when every card names an indication.
 */
function unnamedCards(roleCards) {
  const usual = roleCards.filter((card) => cardIndicationLabel(card) === 'Usual dose');
  return usual.length
    ? usual
    : roleCards.filter((card) => ROUTE_LABEL.test(cardIndicationLabel(card)));
}

/**
 * One drug's indications for a role (SK-AG), each with the dose cards it offers:
 * [{ indication, cards }]. An indication is matched to the dose cards that share most words with
 * it at any level; one whose cards are another level's only is left out. One that matches no
 * card takes the usual dose or the route cards (see unnamedCards), or is left out.
 */
export function indicationChoices(indications, roleCards, allCards) {
  const roleIds = roleCards.map((card) => card.id);
  const wanted = indications.filter((indication) => !RSI_INDICATION.test(indication));
  // A drug whose cards no indication names (they are named by how to give it) offers them all.
  const named = wanted.some((indication) => matchingCards(indication, allCards).length);
  const unnamed = named ? unnamedCards(roleCards) : roleCards;
  return wanted
    .map((indication) => {
      const best = matchingCards(indication, allCards);
      const cards = best.length ? best.filter((card) => roleIds.includes(card.id)) : unnamed;
      return { indication, cards };
    })
    .filter((choice) => choice.cards.length);
}

/** Whether each of the form's notes ('debrief', 'quotes', 'notes', 'lesson', 'privateNotes') has words in it. */
const HAS_WORDS = {
  debrief: (draft) => draft.debriefNotes.some((note) => note.text.trim()),
  quotes: (draft) => cleanQuotes(draft.quotes).length > 0,
  notes: (draft) => Boolean((draft.notes || '').trim()),
  lesson: (draft) => Boolean((draft.lesson || '').trim()),
  privateNotes: (draft) => Boolean((draft.privateNotes || '').trim()),
};

/** True when a note may be put away again: nothing is written, and a debrief is not shared (SK-CB). */
export const canCloseNote = (draft, field) =>
  !HAS_WORDS[field](draft) && !(field === 'debrief' && (draft.debriefing || draft.debrief));

/** Whether a note's boxes show in place of its button: once opened, or when it may not be put away. */
export const isNoteOpen = (draft, field) =>
  Boolean(draft[`${field}Open`]) || !canCloseNote(draft, field);
