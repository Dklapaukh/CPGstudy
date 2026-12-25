/*
 * Who you are working with today (feature 30, SK-BS, docs/skills-log.md): the first person on the
 * first Job or Simulation of a shift is filled in on the next ones, for 12 hours, as crews stay
 * together for a shift. With "Three of us today" on, both others are. Kept on this phone only,
 * by account; the demo keeps nothing. crewAfter is pure, tested in tests/crewToday.test.js.
 * Depends on state.js, phoneStorage.js, skillPeople.js and constants.js.
 */
import { state } from './state.js';
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { canHavePeople, peopleFrom } from './skillPeople.js';
import { CREW_TODAY_KEY } from './constants.js';

// A shift: a first job late in one shift is then not carried into the next.
export const CREW_LASTS_MS = 12 * 60 * 60 * 1000;
const CREW_OF_THREE = 2; // the others, besides you

/**
 * The crew to keep after an entry with `people` is saved at `now`: { people, isThree, since }, or
 * null for none. The same crew keeps its start time, so it still ends with the shift.
 */
export function crewAfter(before, { people, isThree }, now) {
  const crew = people.slice(0, isThree ? CREW_OF_THREE : 1).map(({ id, name }) => ({ id, name }));
  if (!crew.length) return null;
  const isSame = before && before.people[0].id === crew[0].id;
  return { people: crew, isThree, since: isSame ? before.since : now };
}

/** Today's crew for the open account, or null when there is none or the shift is over. */
export function crewToday(now = Date.now()) {
  const kept = state.isAccount ? keptObject(CREW_TODAY_KEY)[state.trackerKey] : null;
  const people = kept ? peopleFrom(kept.people) : [];
  const age = kept ? now - kept.since : 0;
  if (!people.length || !(age >= 0 && age < CREW_LASTS_MS)) return null;
  return { people, isThree: kept.isThree === true, since: kept.since };
}

/** Fills today's crew in on a new entry. */
export function fillInCrew(draft) {
  const crew = crewToday();
  if (!crew || !canHavePeople(draft.type)) return;
  draft.people = crew.people;
  draft.isCrewOfThree = crew.isThree;
  draft.isCrewFilledIn = true;
}

/** Keeps the crew of a new entry just saved (lastSavedEntry) for the rest of the shift. */
export function keepCrew({ record, isCrewOfThree }) {
  if (!state.isAccount || !canHavePeople(record.type)) return;
  const saved = { people: peopleFrom(record.people), isThree: isCrewOfThree };
  const crew = crewAfter(crewToday(), saved, Date.now());
  const all = keptObject(CREW_TODAY_KEY);
  if (!crew && !all[state.trackerKey]) return; // nothing kept, nothing to forget
  if (crew) all[state.trackerKey] = crew;
  else delete all[state.trackerKey];
  keepOnPhone(CREW_TODAY_KEY, JSON.stringify(all));
}
