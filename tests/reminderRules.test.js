// Tests for the Guideline of the day reminder rules (src/reminderRules.js, feature 33 GD-D) and
// the part-time and late-shift roster fields they use (src/roster.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  shiftOnDay,
  shiftReminderTime,
  daysOffChoices,
  parseReminderSettings,
  reminderTimeOnDay,
  reminderDue,
  rosterHasShiftTimes,
  daysOffTimeChoices,
  afterStartChoices,
} from '../src/reminderRules.js';
import { parseDaysOff, isRosteredOff, threeThreeRoster, dayFromIsoDate } from '../src/roster.js';

const GREEN_FIRST = dayFromIsoDate('2026-12-01'); // Green's first day on (4 on, 4 off)
const MONDAY = dayFromIsoDate('2026-12-14');
const fourFour = { pattern: '4:4', shift: 'green' };
const on = { on: true, daysOff: [], offTime: '10:00', afterStart: 120 };
const timeOn = (roster, day, settings = on, extraDays = []) =>
  reminderTimeOnDay({ roster, extraDays, settings, day });

test('4 on, 4 off: days 1 and 2 are day shifts, 3 and 4 nights (GD-14)', () => {
  assert.deepEqual(shiftOnDay(fourFour, GREEN_FIRST), { start: '06:00', end: '18:00' });
  assert.deepEqual(shiftOnDay(fourFour, GREEN_FIRST + 2), { start: '18:00', end: '06:00' });
  assert.equal(shiftOnDay(fourFour, GREEN_FIRST + 4), null, 'a day off');
  assert.equal(timeOn(fourFour, GREEN_FIRST + 1), '08:00');
  assert.equal(timeOn(fourFour, GREEN_FIRST + 3), '20:00');
});

test('3 on, 3 off rotates 06:00, 10:00 and 21:00 (GD-15, GD-21)', () => {
  const roster = threeThreeRoster(100, 1); // day 100 is day 1
  assert.deepEqual(
    [100, 101, 102].map((day) => timeOn(roster, day)),
    ['08:00', '12:00', '23:00'],
  );
  assert.equal(timeOn(roster, 103), null);
});

test('days of the week: 08:30 or 16:30 chosen per weekday (GD-16)', () => {
  const roster = { pattern: 'weekly', daysOff: [5, 6], lateDays: [2] };
  assert.equal(timeOn(roster, MONDAY), '10:30');
  assert.equal(timeOn(roster, MONDAY + 2), '18:30', 'Wednesday late');
  assert.equal(timeOn(roster, MONDAY + 5), null, 'Saturday off');
  assert.equal(shiftReminderTime('16:30'), '18:30');
});

test('part time on a set roster: the day not worked is a day off (GD-17)', () => {
  const roster = parseDaysOff(JSON.stringify({ roster: { ...fourFour, partTimeOff: 2 } })).roster;
  assert.equal(roster.partTimeOff, 2);
  assert.equal(isRosteredOff(roster, GREEN_FIRST + 1), true);
  assert.equal(isRosteredOff(roster, GREEN_FIRST), false);
  assert.equal(timeOn(roster, GREEN_FIRST + 1), null);
  const tooLate = parseDaysOff(JSON.stringify({ roster: { ...fourFour, partTimeOff: 5 } })).roster;
  assert.equal(tooLate.partTimeOff, undefined, 'only a day on can be the part-time day');
});

test('custom cycles have no set times, so no reminder (GD-11)', () => {
  const custom = { pattern: 'custom', anchor: 0, days: '1100' };
  assert.equal(rosterHasShiftTimes(custom), false);
  assert.equal(rosterHasShiftTimes(null), false);
  assert.equal(timeOn(custom, 0), null);
});

test('days-off reminders only on the chosen days off, at the chosen time (GD-23)', () => {
  assert.deepEqual(
    daysOffChoices(fourFour).map((choice) => choice.label),
    ['Day off 1', 'Day off 2', 'Day off 3', 'Day off 4'],
  );
  const settings = { on: true, daysOff: [6, 7], offTime: '11:00' };
  assert.equal(timeOn(fourFour, GREEN_FIRST + 4, settings), null, 'day off 1 not chosen');
  assert.equal(timeOn(fourFour, GREEN_FIRST + 5, settings), '11:00', 'day off 2');
  const weekly = { pattern: 'weekly', daysOff: [5, 6] };
  assert.deepEqual(daysOffChoices(weekly), [
    { key: 5, label: 'Saturday' },
    { key: 6, label: 'Sunday' },
  ]);
  assert.equal(timeOn(weekly, MONDAY + 6, { ...settings, daysOff: [6] }), '11:00');
});

test('no reminder on a day marked off, or when turned off', () => {
  assert.equal(timeOn(fourFour, GREEN_FIRST, on, [GREEN_FIRST]), null);
  assert.equal(timeOn(fourFour, GREEN_FIRST, { ...on, on: false }), null);
});

test('a reminder is due from its time for 3 hours, once a day, and never once done', () => {
  const due = { roster: fourFour, extraDays: [], settings: on, day: GREEN_FIRST };
  assert.equal(reminderDue({ ...due, nowTime: '07:59' }), false);
  assert.equal(reminderDue({ ...due, nowTime: '08:00' }), true);
  assert.equal(reminderDue({ ...due, nowTime: '10:59' }), true);
  assert.equal(reminderDue({ ...due, nowTime: '11:00' }), false);
  assert.equal(reminderDue({ ...due, nowTime: '08:15', lastSentDay: GREEN_FIRST }), false);
  assert.equal(reminderDue({ ...due, nowTime: '08:15', isDone: true }), false);
});

test('reminder settings survive bad notes; days-off times run 07:00 to 21:00', () => {
  assert.deepEqual(parseReminderSettings('x'), {
    on: false,
    daysOff: [],
    offTime: '10:00',
    afterStart: 120,
  });
  assert.deepEqual(parseReminderSettings('{"on":true,"daysOff":[7,5,5,"a"],"offTime":"25:00"}'), {
    on: true,
    daysOff: [5, 7],
    offTime: '10:00',
    afterStart: 120,
  });
  const times = daysOffTimeChoices();
  assert.equal(times[0], '07:00');
  assert.equal(times[times.length - 1], '21:00');
});

test('the shift reminder comes the chosen time into the shift, never after 23:30 (GD-42, GD-43)', () => {
  const choices = afterStartChoices();
  assert.deepEqual(choices, [30, 60, 90, 120, 150, 180, 210, 240]);
  assert.equal(parseReminderSettings('{"afterStart":90}').afterStart, 90);
  assert.equal(parseReminderSettings('{"afterStart":100}').afterStart, 120, 'not a choice');
  assert.equal(parseReminderSettings('{"afterStart":"60"}').afterStart, 120, 'not a number');
  assert.equal(shiftReminderTime('06:00', 30), '06:30');
  assert.equal(shiftReminderTime('16:30', 240), '20:30');
  assert.equal(shiftReminderTime('21:00', 150), '23:30');
  assert.equal(shiftReminderTime('21:00', 240), '23:30', 'capped, so it stays on the same day');
  const roster = threeThreeRoster(100, 1);
  const late = { ...on, afterStart: 240 };
  assert.deepEqual(
    [100, 101, 102].map((day) => timeOn(roster, day, late)),
    ['10:00', '14:00', '23:30'],
  );
  const offDay = { ...late, daysOff: [4] };
  assert.equal(timeOn(roster, 103, offDay), '10:00', 'days off keep their own time');
});
