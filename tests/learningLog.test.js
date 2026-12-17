// Tests for the learning log's pure logic (src/learningLog.js, feature 30, SK-AB).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  roundedMinutes,
  hoursText,
  learningProblem,
  learningRecord,
  parseLearning,
  learningEntriesFrom,
  apcYearOf,
  apcYearShifted,
  entriesInYear,
  yearTotals,
  learningCsv,
  CSV_HEADINGS,
  parseLogSettings,
  logSettingsNote,
  LEARNING_PROBLEMS,
} from '../src/learningLog.js';
import { logEntriesFrom } from '../src/skillsLog.js';
import { SKILL_LOG_SETTINGS_ID } from '../src/constants.js';

const draft = (changes = {}) => ({
  at: new Date(2026, 11, 17).getTime(),
  title: 'Airway course',
  provider: 'Hato Hone St John',
  minutes: 130,
  domains: ['clinical'],
  culture: false,
  certificate: true,
  description: 'Difficult airway refresher',
  reflection: { learned: 'Plan B early', change: 'Call for help sooner', further: 'Read 9.2' },
  guidelines: ['cpg-9-2'],
  ...changes,
});

test('time is kept in 15-minute steps and read as hours', () => {
  assert.equal(roundedMinutes(130), 135);
  assert.equal(roundedMinutes(-5), 0);
  assert.equal(roundedMinutes('x'), 0);
  assert.equal(roundedMinutes(99999), 2400);
  assert.equal(hoursText(135), '2 h 15 min');
  assert.equal(hoursText(45), '45 min');
  assert.equal(hoursText(120), '2 h');
});

test('a learning entry needs a title, a time and one or more domains (SK-AH)', () => {
  assert.equal(learningProblem(draft()), '');
  assert.equal(learningProblem(draft({ title: '  ' })), LEARNING_PROBLEMS.TITLE);
  assert.equal(learningProblem(draft({ minutes: 5 })), LEARNING_PROBLEMS.TIME);
  assert.equal(learningProblem(draft({ domains: [] })), LEARNING_PROBLEMS.DOMAIN);
  assert.equal(learningProblem(draft({ domains: ['made-up'] })), LEARNING_PROBLEMS.DOMAIN);
  assert.equal(learningProblem(draft({ domains: ['clinical', 'safety'] })), '');
});

test('several domains are kept in the template order; one saved before SK-AH reads back', () => {
  const record = learningRecord(draft({ domains: ['clinical', 'made-up', 'safety'] }));
  assert.deepEqual(record.domains, ['safety', 'clinical']);
  const old = parseLearning(JSON.stringify({ ...record, domains: undefined, domain: 'safety' }));
  assert.deepEqual(old.domains, ['safety']);
  assert.equal('domain' in old, false);
});

test('a learning entry keeps the template fields and reads back; skills entries skip it', () => {
  const record = learningRecord(draft({ from: { kind: 'skills', id: 'skill-log-abc' } }));
  assert.equal(record.minutes, 135);
  assert.equal(record.reflection.change, 'Call for help sooner');
  assert.deepEqual(record.from, { kind: 'skills', id: 'skill-log-abc' });
  const entries = {
    'skill-log-a': { s: 'i', n: JSON.stringify(record), t: 1 },
    'skill-log-b': { s: 'i', n: '', t: 2 },
    [SKILL_LOG_SETTINGS_ID]: { s: 'i', n: '{"targets":{}}', t: 3 },
    other: { s: 'i', n: JSON.stringify(record), t: 4 },
  };
  assert.deepEqual(
    learningEntriesFrom(entries).map((entry) => entry.entryId),
    ['skill-log-a'],
  );
  assert.deepEqual(logEntriesFrom(entries), [], 'not a skills entry');
  assert.equal(parseLearning('not json'), null);
});

test('the APC year runs 1 April to 31 March', () => {
  const march = apcYearOf(new Date(2027, 2, 31, 23).getTime());
  const april = apcYearOf(new Date(2027, 3, 1).getTime());
  assert.equal(march.label, '2026–27');
  assert.equal(april.label, '2027–28');
  assert.equal(apcYearShifted(new Date(2027, 2, 1).getTime(), -1).label, '2025–26');
  const learning = [
    { at: new Date(2026, 3, 1).getTime(), minutes: 60, culture: true },
    { at: new Date(2027, 2, 31).getTime(), minutes: 90, culture: false },
    { at: new Date(2027, 3, 1).getTime(), minutes: 30, culture: true },
  ];
  assert.deepEqual(yearTotals(entriesInYear(learning, march)), {
    minutes: 150,
    culture: 60,
    count: 2,
  });
});

test('the CSV has the template columns, oldest first, quoting where needed', () => {
  const older = { ...learningRecord(draft({ title: 'Older, first' })), at: 1 };
  const csv = learningCsv([learningRecord(draft()), older]).split('\r\n');
  assert.equal(csv[0], CSV_HEADINGS.join(','));
  assert.match(csv[1], /^"Older, first",/);
  assert.match(csv[2], /Paramedic clinical practice,No,Yes,2\.25,/);
});

test('the log settings keep only allowed targets and whole hours', () => {
  const note = logSettingsNote({
    targets: { ett: 3, cpr: 5 },
    learningTarget: { hours: 25.4, culture: -1 },
  });
  assert.deepEqual(parseLogSettings(note), {
    targets: { ett: 3 },
    learningTarget: { hours: 25, culture: 0 },
  });
  assert.deepEqual(parseLogSettings(''), {
    targets: {},
    learningTarget: { hours: 0, culture: 0 },
  });
});
