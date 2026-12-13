// Tests for the study streak (src/streakState.js): reading the saved days, the current and
// longest streak, the rank and the activity grid; and its days off (src/daysOffState.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseStreakDays,
  currentStreak,
  longestStreak,
  ratRank,
  activityWeeks,
  isDemoLabel,
} from '../src/streakState.js';
import {
  dayFromIsoDate,
  isoDateFromDay,
  parseDaysOff,
  cycleDay,
  isRosteredOff,
  threeThreeRoster,
  dayOffChecker,
  rangeProblem,
  dayRanges,
  rosterFromChoice,
  customRoster,
  weekday,
  rosterSummaryText,
} from '../src/daysOffState.js';

test('parseStreakDays sorts, removes repeats and survives bad notes', () => {
  assert.deepEqual(parseStreakDays('{"days":[5,3,5,"x",4.5]}'), [3, 5]);
  assert.deepEqual(parseStreakDays('not json'), []);
  assert.deepEqual(parseStreakDays(''), []);
});

test('the streak is active only once a quiz is done today, and survives until tomorrow', () => {
  const streak = (days, today) => {
    const { count, isActive } = currentStreak(days, today);
    return { count, isActive };
  };
  assert.deepEqual(streak([8, 9, 10], 10), { count: 3, isActive: true });
  assert.deepEqual(streak([8, 9], 10), { count: 2, isActive: false }, 'can be kept today');
  assert.deepEqual(streak([7, 8], 10), { count: 0, isActive: false }, 'a missed day ends it');
  assert.deepEqual(streak([], 10), { count: 0, isActive: false });
});

test('longestStreak finds the longest run of days in a row', () => {
  assert.equal(longestStreak([]), 0);
  assert.equal(longestStreak([1, 2, 3, 7, 8, 20]), 3);
});

test('ratRank names the rank and how far the next one is', () => {
  assert.deepEqual(ratRank(0), { name: 'Lab rat', next: 'Maze runner', toNext: 3 });
  assert.deepEqual(ratRank(12), { name: 'Street rat', next: 'Sewer sergeant', toNext: 13 });
  assert.equal(ratRank(500).next, '');
});

test('activityWeeks ends on today, oldest week first', () => {
  const weeks = activityWeeks([100, 86], 100, 2);
  assert.equal(weeks.length, 2);
  assert.deepEqual(weeks[1][6], { day: 100, done: true, off: false });
  assert.deepEqual(weeks[0][0], { day: 87, done: false, off: false });
  const withOff = activityWeeks([100], 100, 1, (day) => day === 99);
  assert.equal(withOff[0][5].off, true, 'days off are flagged');
});

test('isDemoLabel matches the demo label in any case and ignores spaces', () => {
  assert.equal(isDemoLabel(' DEMO '), true);
  assert.equal(isDemoLabel('Demo - 2026'), false);
  assert.equal(isDemoLabel(''), false);
});

/* ---------- Days off ---------- */

const offOn =
  (...offDays) =>
  (day) =>
    offDays.includes(day);

test('days off neither add to the streak nor break it', () => {
  // Quizzes on 1, 2 and 6; 3 to 5 are days off.
  const result = currentStreak([1, 2, 6], 6, offOn(3, 4, 5));
  assert.deepEqual(result, { count: 3, isActive: true, isDayOff: false });
  assert.equal(currentStreak([1, 2], 6, offOn(3, 4, 5)).count, 2, 'kept until a day on is missed');
  assert.equal(currentStreak([1, 2], 7, offOn(3, 4, 5)).count, 0, 'a missed day on ends it');
  assert.equal(currentStreak([1, 2], 5, offOn(3, 4, 5)).isDayOff, true, 'today is a day off');
  assert.equal(currentStreak([1, 2, 4], 4, offOn(3, 4, 5)).count, 3, 'a quiz on a day off counts');
});

test('longestStreak joins quiz days with only days off between them', () => {
  assert.equal(longestStreak([1, 2, 6, 7], offOn(3, 4, 5)), 4);
  assert.equal(longestStreak([1, 2, 6, 7], offOn(3, 4)), 2, 'day 5 was a missed day on');
});

test('dates and day numbers convert both ways', () => {
  const day = dayFromIsoDate('2026-12-01');
  assert.equal(isoDateFromDay(day), '2026-12-01');
  assert.equal(dayFromIsoDate('1 Dec'), null);
});

test('4 on, 4 off: Green is on 1 to 4 December, off 5 to 8, on again from the 9th', () => {
  const green = { pattern: '4:4', shift: 'green' };
  const day = (date) => dayFromIsoDate(`2026-12-${date}`);
  assert.equal(cycleDay(green, day('01')), 1);
  assert.equal(isRosteredOff(green, day('04')), false);
  assert.equal(isRosteredOff(green, day('05')), true);
  assert.equal(isRosteredOff(green, day('08')), true);
  assert.equal(isRosteredOff(green, day('09')), false);
  assert.equal(cycleDay(green, dayFromIsoDate('2026-11-30')), 8, 'works before the start date');
  const red = { pattern: '4:4', shift: 'red' };
  assert.equal(isRosteredOff(red, day('02')), true, 'Red is off on the 2nd, on from the 3rd');
  assert.equal(isRosteredOff(red, day('03')), false);
});

test('3 on, 3 off: today as day 2 of the cycle sets the roster', () => {
  const roster = threeThreeRoster(100, 2);
  assert.equal(cycleDay(roster, 100), 2);
  assert.equal(isRosteredOff(roster, 101), false, 'day 3 is on');
  assert.equal(isRosteredOff(roster, 102), true, 'day 4 is off');
  assert.equal(isRosteredOff(roster, 105), false, 'day 1 again');
});

test('parseDaysOff keeps only a known roster and whole days', () => {
  assert.deepEqual(
    parseDaysOff('{"roster":{"pattern":"4:4","shift":"pink"},"extraDays":[3,1,1]}'),
    {
      roster: null,
      extraDays: [1, 3],
    },
  );
  assert.deepEqual(parseDaysOff('bad').extraDays, []);
  const saved = parseDaysOff('{"roster":{"pattern":"3:3","anchor":40}}');
  assert.deepEqual(saved.roster, { pattern: '3:3', anchor: 40 });
});

test('a day is off when rostered off or marked off', () => {
  const isOff = dayOffChecker({ roster: { pattern: '3:3', anchor: 0 }, extraDays: [1] });
  assert.equal(isOff(1), true, 'marked');
  assert.equal(isOff(3), true, 'rostered');
  assert.equal(isOff(0), false);
  assert.equal(dayOffChecker({ roster: null, extraDays: [] })(5), false);
});

test('rangeProblem allows a week back to a year ahead, 25 days at a time', () => {
  assert.equal(rangeProblem(95, 100, 100), '');
  assert.match(rangeProblem(null, 100, 100), /Choose/);
  assert.match(rangeProblem(101, 100, 100), /before/);
  assert.match(rangeProblem(90, 92, 100), /7 days ago/);
  assert.match(rangeProblem(460, 466, 100), /year/);
  assert.equal(rangeProblem(100, 124, 100), '', '25 days is allowed');
  assert.match(rangeProblem(100, 125, 100), /25 days/);
});

test('dayRanges groups days in a row', () => {
  assert.deepEqual(dayRanges([1, 2, 3, 7]), [
    { from: 1, to: 3 },
    { from: 7, to: 7 },
  ]);
});

test('rosterFromChoice reads the sign-up shift choice', () => {
  assert.deepEqual(rosterFromChoice('none', 100), { roster: null });
  assert.deepEqual(rosterFromChoice('4:4:blue', 100), {
    roster: { pattern: '4:4', shift: 'blue' },
  });
  assert.deepEqual(rosterFromChoice('3:3:4', 100), { roster: { pattern: '3:3', anchor: 97 } });
  assert.deepEqual(rosterFromChoice('', 100), { roster: null }, 'skipped (UR-O)');
  assert.equal(rosterFromChoice('3:3:9', 100), null);
  assert.equal(rosterFromChoice('4:4:pink', 100), null);
});

test('custom cycle: today as day 3 of "1101100" sets the roster', () => {
  const roster = customRoster(100, '1101100', 3);
  assert.deepEqual(roster, { pattern: 'custom', anchor: 98, days: '1101100' });
  assert.equal(cycleDay(roster, 100), 3);
  assert.equal(isRosteredOff(roster, 100), true, 'day 3 is off');
  assert.equal(isRosteredOff(roster, 101), false, 'day 4 is on');
  assert.equal(isRosteredOff(roster, 105), false, 'day 1 again after 7 days');
  assert.equal(isRosteredOff(roster, 97), true, 'works before the anchor (day 7)');
});

test('weekdays off: Saturday and Sunday off', () => {
  const roster = { pattern: 'weekly', daysOff: [5, 6] };
  const day = (date) => dayFromIsoDate(`2026-12-${date}`);
  assert.equal(weekday(day('07')), 0, '7 Dec 2026 is a Monday');
  assert.equal(isRosteredOff(roster, day('11')), false, 'Friday is on');
  assert.equal(isRosteredOff(roster, day('12')), true, 'Saturday is off');
  assert.equal(isRosteredOff(roster, day('13')), true, 'Sunday is off');
  assert.match(rosterSummaryText(roster, day('12')), /Saturday: a day off/);
});

test('parseDaysOff checks custom and weekly rosters', () => {
  const read = (roster) => parseDaysOff(JSON.stringify({ roster })).roster;
  assert.deepEqual(read({ pattern: 'custom', anchor: 5, days: '1100' }), {
    pattern: 'custom',
    anchor: 5,
    days: '1100',
  });
  assert.equal(read({ pattern: 'custom', anchor: 5, days: '1' }), null, 'too short');
  assert.equal(read({ pattern: 'custom', anchor: 5, days: '1'.repeat(17) }), null, 'too long');
  assert.equal(read({ pattern: 'custom', anchor: 5, days: '12' }), null);
  assert.deepEqual(read({ pattern: 'weekly', daysOff: [6, 5, 5, 9] }), {
    pattern: 'weekly',
    daysOff: [5, 6],
  });
});

test('rosterSummaryText says where today falls in a cycle', () => {
  assert.equal(rosterSummaryText(threeThreeRoster(100, 2), 100), 'Today is day 2 of 6: on shift.');
  assert.equal(rosterSummaryText(null, 100), '');
});

test('a custom roster at sign-up is set up later, so nothing is saved yet', () => {
  assert.deepEqual(rosterFromChoice('custom', 100), { roster: null });
});
