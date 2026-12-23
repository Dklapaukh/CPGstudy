/*
 * Guideline of the day (feature 33, docs/guideline-of-the-day.md): the pure rules. Every phone
 * picks the same guideline each New Zealand day (the day turns over at 06:00), working through
 * the list in a shuffled order so no guideline repeats until the whole list has had its turn;
 * then a new shuffle starts the next run. Someone who reviewed today's guideline in the last
 * 14 days is asked to do it anyway or have another one; reviewing it today makes it done. Nothing here reads the page or the saved state,
 * so the Edge Function that sends reminders can use it too.
 * Depends on constants.js only.
 */
import {
  GUIDELINE_OF_DAY_DAYS_KEPT,
  GUIDELINE_OF_DAY_TIME_ZONE,
  GUIDELINE_OF_DAY_START_HOUR,
  GUIDELINE_OF_DAY_REVIEWED_DAYS,
  GUIDELINE_OF_DAY_FIRST_DAY,
} from './constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;
// Mixes the run number into a seed, so each run gets a different shuffle (any large odd number).
const RUN_SEED_STEP = 2654435761;
const ANOTHER_SEED_STEP = 40503;

// What the card shows: today's guideline offered to someone who reviewed it lately, ready to
// do, or done.
export const GUIDELINE_OF_DAY_STATE = { OFFER: 'offer', READY: 'ready', DONE: 'done' };

/** The day number (days since 1 Jan 1970) of a 'YYYY-MM-DD' calendar date. */
const dayOfDate = (isoDate) => Date.parse(`${isoDate}T00:00:00Z`) / DAY_MS;

const FIRST_DAY = dayOfDate(GUIDELINE_OF_DAY_FIRST_DAY);
const dateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: GUIDELINE_OF_DAY_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
});

/**
 * The guideline-of-the-day day number of a moment (milliseconds): its New Zealand calendar day,
 * counting the hours before 06:00 as the day before (GD-18). Read from the clock on the wall, so it
 * is right on the mornings the clocks change too (F39).
 */
export function guidelineOfDayNumber(milliseconds) {
  const parts = {};
  for (const { type, value } of dateFormat.formatToParts(new Date(milliseconds))) {
    parts[type] = value;
  }
  const today = dayOfDate(`${parts.year}-${parts.month}-${parts.day}`);
  return Number(parts.hour) < GUIDELINE_OF_DAY_START_HOUR ? today - 1 : today;
}

/** A random number generator (mulberry32) giving the same numbers from the same seed. */
export function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(value ^ (value >>> 15), 1 | value);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** `ids` shuffled (Fisher–Yates) by the generator `random`; the list itself is left alone. */
function shuffled(ids, random) {
  const order = [...ids];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  return order;
}

const baseRunOrder = (ids, run) => shuffled(ids, seededRandom(run * RUN_SEED_STEP + 1));

/**
 * The order of run number `run` through the list. A run never starts with the guideline the run
 * before ended on, so no guideline comes up two days in a row (with 3 or more guidelines).
 */
export function runOrder(ids, run) {
  const order = baseRunOrder(ids, run);
  const previous = baseRunOrder(ids, run - 1);
  if (order.length >= 3 && order[0] === previous[previous.length - 1]) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return order;
}

/** The guideline of the day for day number `day`, the same on every phone; null for no list. */
export function guidelineForDay(ids, day) {
  if (ids.length === 0) return null;
  const sinceFirst = day - FIRST_DAY;
  const run = Math.floor(sinceFirst / ids.length);
  const position = sinceFirst - run * ids.length;
  return runOrder(ids, run)[position];
}

/** True when `reviewedAt` (milliseconds, 0 for never) is within the last 14 days of `now`. */
export const reviewedLately = (reviewedAt, now) =>
  reviewedAt > 0 && now - reviewedAt < GUIDELINE_OF_DAY_REVIEWED_DAYS * DAY_MS;

/**
 * "Give me another" (GD-7, GD-13): a guideline from the list not reviewed in the last 14 days
 * and not `todayId`, or any other one when every guideline was reviewed lately. The choice comes
 * from the day, so pressing it twice on one day gives the same one. null when there is none.
 */
export function anotherGuideline({ ids, day, now, reviewedAt, todayId }) {
  const others = ids.filter((id) => id !== todayId);
  const notLately = others.filter((id) => !reviewedLately(reviewedAt(id), now));
  const choices = notLately.length ? notLately : others;
  if (choices.length === 0) return null;
  return choices[Math.floor(seededRandom(day * ANOTHER_SEED_STEP + 7)() * choices.length)];
}

/** True when `reviewedAt` (milliseconds, 0 for never) falls on guideline-of-the-day day `day`. */
const reviewedOnDay = (reviewedAt, day) =>
  reviewedAt > 0 && guidelineOfDayNumber(reviewedAt) === day;

/**
 * What the card shows on `day`: { state (GUIDELINE_OF_DAY_STATE), id, isOther, reviewedAt }.
 * `saved` is that day's saved record ({ id, other, done, score }) or undefined. It is done once
 * saved as done or reviewed (marked Review or Complete, or its quiz played) that day. A saved
 * record keeps the day's guideline; otherwise someone who reviewed today's guideline in the last
 * 14 days is asked first. null when the list is empty.
 */
export function guidelineOfDayCard({ ids, day, now, reviewedAt, saved }) {
  const id = saved ? saved.id : guidelineForDay(ids, day);
  if (id === null) return null;
  const lastReviewed = reviewedAt(id);
  const card = { id, isOther: Boolean(saved && saved.other), reviewedAt: lastReviewed };
  if ((saved && saved.done) || reviewedOnDay(lastReviewed, day)) {
    return { ...card, state: GUIDELINE_OF_DAY_STATE.DONE };
  }
  const isOffer = !saved && reviewedLately(lastReviewed, now);
  return { ...card, state: isOffer ? GUIDELINE_OF_DAY_STATE.OFFER : GUIDELINE_OF_DAY_STATE.READY };
}

/** One saved day's record cleaned, or null when it is unreadable. */
function cleanRecord(record) {
  if (!record || typeof record.id !== 'string') return null;
  const clean = { id: record.id };
  if (record.other === true) clean.other = true;
  if (record.done === true) clean.done = true;
  if (Number.isFinite(record.score)) clean.score = record.score;
  return clean;
}

/** The saved days from the entry's note: { day number: record }; anything unreadable is left out. */
export function parseGuidelineOfDay(note) {
  try {
    const days = JSON.parse(note || '{}').days;
    const clean = {};
    Object.entries(days && typeof days === 'object' ? days : {}).forEach(([day, record]) => {
      const kept = cleanRecord(record);
      if (Number.isInteger(Number(day)) && kept) clean[day] = kept;
    });
    return clean;
  } catch {
    return {};
  }
}

/** `days` with `record` saved for `day`, keeping only the newest 90 days. */
export function withDayRecord(days, day, record) {
  const all = { ...days, [day]: cleanRecord(record) };
  const kept = Object.keys(all)
    .map(Number)
    .sort((a, b) => b - a)
    .slice(0, GUIDELINE_OF_DAY_DAYS_KEPT);
  return Object.fromEntries(kept.map((keptDay) => [keptDay, all[keptDay]]));
}

/** True when the saved days say the guideline of the day was done on `day` (for reminders). */
export const doneOnDay = (days, day) => Boolean(days[day] && days[day].done);
