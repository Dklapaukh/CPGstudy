/*
 * Which 4 on, 4 off shift colour is working at a job's own time, and the people of the search for someone on the
 * job grouped by colour (feature 57, SK-CW, docs/skills-log.md). It is who is rostered: the app does not know of
 * leave, swaps or overtime. Pure, tested in tests/crewShift.test.js; apart from roster.js, which the reminder
 * function has its own copy of. Depends on roster.js, reminderRules.js and constants.js.
 */
import { dayFromIsoDate } from './roster.js';
import { shiftOnDay, minutesOf } from './reminderRules.js';
import { FOUR_FOUR_SHIFTS, ROSTER_PATTERN } from './constants.js';

const MINUTES_PER_DAY = 24 * 60;
const LOCAL_TIME = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/;
export const NO_SHIFT_HEADING = 'Not on a shift colour';

/** Whether `shift` ({ start, end }) is on, `minutes` after midnight of the day it began. */
function isOnAt(shift, minutes) {
  if (!shift) return false;
  const start = minutesOf(shift.start);
  const end = minutesOf(shift.end);
  return minutes >= start && minutes < (end > start ? end : end + MINUTES_PER_DAY);
}

/**
 * The colour working at `localTime`, 'YYYY-MM-DDTHH:MM' as the clock on the wall says (so a change to or from
 * daylight saving moves nothing): { id, name, isNight }, or null for no time. Before 06:00 it is the night
 * shift that began the evening before.
 */
export function shiftAt(localTime) {
  const [, date, clock] = LOCAL_TIME.exec(localTime || '') || [];
  const day = dayFromIsoDate(date);
  if (day === null) return null;
  const minutes = minutesOf(clock);
  for (const { id, name } of FOUR_FOUR_SHIFTS) {
    const roster = { pattern: ROSTER_PATTERN.FOUR_FOUR, shift: id };
    const today = shiftOnDay(roster, day);
    const lastNight = shiftOnDay(roster, day - 1);
    const shift = isOnAt(today, minutes)
      ? today
      : isOnAt(lastNight, minutes + MINUTES_PER_DAY) && lastNight;
    if (shift) return { id, name, isNight: minutesOf(shift.end) < minutesOf(shift.start) };
  }
  return null;
}

/** A shift as the search's title: "Red shift · Days". */
export const shiftTitle = ({ name, isNight }) => `${name} shift · ${isNight ? 'Nights' : 'Days'}`;

/** A colour's name by its id, or '' for none. */
export const shiftName = (id) => FOUR_FOUR_SHIFTS.find((shift) => shift.id === id)?.name || '';

/**
 * `people` ([{ person, name, shift }]) grouped by colour: { working, others }. `working` is those on the colour
 * `workingId`; `others` the rest, [{ heading, people }], your own colour `myId` first and those on none last.
 */
export function crewGroups(people, workingId, myId) {
  const on = (id) => people.filter(({ shift }) => shift === id);
  const others = FOUR_FOUR_SHIFTS.filter(({ id }) => id !== workingId)
    .sort((a, b) => (b.id === myId) - (a.id === myId))
    .map(({ id, name }) => ({
      heading: `${name} shift${id === myId ? ' (yours)' : ''}`,
      people: on(id),
    }));
  others.push({
    heading: NO_SHIFT_HEADING,
    people: people.filter(({ shift }) => !shiftName(shift)),
  });
  return {
    working: workingId ? on(workingId) : [],
    others: others.filter((group) => group.people.length),
  };
}
