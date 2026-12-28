// Tests for which shift colour is working at a job's time, and the people grouped by colour (src/crewShift.js, SK-CW).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shiftAt, shiftTitle, crewGroups } from '../src/crewShift.js';

const at = (time) => {
  const shift = shiftAt(time);
  return shift && shiftTitle(shift);
};

test('28 Dec 2026 is Red on days and Green on nights', () => {
  assert.equal(at('2026-12-28T10:20'), 'Red shift · Days');
  assert.equal(at('2026-12-28T21:39'), 'Green shift · Nights');
});

test('every day of the cycle has one colour on days and one on nights, changing at 06:00 and 18:00', () => {
  const days = ['Green', 'Green', 'Red', 'Red', 'Brown', 'Brown', 'Blue', 'Blue'];
  const nights = ['Blue', 'Blue', 'Green', 'Green', 'Red', 'Red', 'Brown', 'Brown'];
  days.forEach((colour, index) => {
    const date = `2026-12-0${index + 1}`;
    const nightBefore = nights[(index + 7) % 8];
    assert.equal(at(`${date}T00:00`), `${nightBefore} shift · Nights`, date);
    assert.equal(at(`${date}T05:59`), `${nightBefore} shift · Nights`, date);
    assert.equal(at(`${date}T06:00`), `${colour} shift · Days`, date);
    assert.equal(at(`${date}T17:59`), `${colour} shift · Days`, date);
    assert.equal(at(`${date}T18:00`), `${nights[index]} shift · Nights`, date);
  });
});

test('the clocks changing moves nothing: New Zealand, April and September 2027', () => {
  for (const date of ['2027-04-04', '2027-09-26']) {
    const before = shiftAt(`${date}T01:30`);
    assert.ok(before.isNight);
    assert.deepEqual(shiftAt(`${date}T03:30`), before);
    assert.deepEqual(shiftAt(`${date}T05:59`), before);
    assert.equal(shiftAt(`${date}T06:00`).isNight, false);
  }
});

test('dates before the first day on count back; no time is no shift', () => {
  assert.equal(at('2026-11-23T08:00'), 'Green shift · Days', '8 days before 1 Dec');
  assert.equal(shiftAt(''), null);
  assert.equal(shiftAt(undefined), null);
});

test('people are grouped: the shift working, then your own, the rest, and those on none', () => {
  const people = [
    { person: 'a', shift: 'red' },
    { person: 'b', shift: 'green' },
    { person: 'c', shift: null },
    { person: 'd', shift: 'blue' },
  ];
  const { working, others } = crewGroups(people, 'red', 'blue');
  assert.deepEqual(working, [people[0]]);
  assert.deepEqual(
    others.map((group) => [group.heading, group.people[0].person]),
    [
      ['Blue shift (yours)', 'd'],
      ['Green shift', 'b'],
      ['Not on a shift colour', 'c'],
    ],
  );
  assert.equal(crewGroups(people, undefined, '').working.length, 0);
});
