/*
 * Jobs logged with a second person (src/sharedJobs.js, docs/skills-log.md): the copy the other
 * person is offered, and that copy checked as it comes back.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  partnerRecord,
  recordFromShared,
  isEmailAddress,
  matchingPeople,
  partnerOf,
} from '../src/sharedJobs.js';
import { ENTRY_TYPE } from '../src/constants.js';

const DANA = { id: 'user-dana', name: 'Dana' };
const job = (changes) => ({
  v: 1,
  type: ENTRY_TYPE.JOB,
  at: 1000,
  crew: 'oncare',
  skills: [],
  meds: [{ card: 'c1', medicineId: 'cpg-14-3', medicine: 'Adrenaline', indication: 'Anaphylaxis' }],
  guidelines: [{ id: 'cpg-3-14', deviated: false, why: 'Pre-drew it' }],
  partner: { id: 'user-kim', name: 'Kim' },
  ...changes,
});

test('on care and supervised: the other person mentored as the offsider and supervised my skills', () => {
  const copy = partnerRecord(
    job({
      supervised: true,
      skills: [
        { id: 'iv', attempts: 2, success: true, complication: 'tissued', level: 'help' },
        { id: 'ecg', attempts: 1, success: true, complication: '', level: 'observed', by: 'other' },
      ],
      notes: 'Long extrication',
      lesson: 'Pre-draw',
      learn: ['cpg-1-9'],
    }),
    DANA,
  );
  assert.equal(copy.crew, 'offsider');
  assert.equal(copy.mentoring, true);
  assert.equal(copy.supervised, undefined);
  assert.deepEqual(copy.skills, [
    {
      id: 'iv',
      attempts: 2,
      success: true,
      complication: 'tissued',
      level: 'supervisor',
      by: 'other',
    },
    { id: 'ecg', attempts: 1, success: true, complication: '' },
  ]);
  assert.deepEqual(copy.partner, { ...DANA, from: true }, 'their copy names the writer');
  assert.equal(copy.meds[0].medicine, 'Adrenaline', 'medicines and guidelines come across');
  assert.equal(copy.guidelines[0].why, 'Pre-drew it');
  assert.deepEqual(copy.learn, ['cpg-1-9']);
  assert.equal(copy.lesson, 'Pre-draw');
  assert.equal(copy.notes, 'Long extrication');
});

test('the offsider mentoring: the other person was on care, supervised, and did the skills', () => {
  const copy = partnerRecord(
    job({
      crew: 'offsider',
      mentoring: true,
      skills: [
        {
          id: 'iv',
          attempts: 1,
          success: false,
          complication: '',
          level: 'supervisor',
          by: 'other',
        },
        { id: 'bvm', attempts: 1, success: true, complication: '' },
      ],
    }),
    DANA,
  );
  assert.equal(copy.crew, 'oncare');
  assert.equal(copy.supervised, true);
  assert.equal(copy.mentoring, undefined);
  assert.deepEqual(
    copy.skills.map((skill) => [skill.id, skill.level, skill.by]),
    [
      ['iv', 'supervised', undefined],
      ['bvm', 'observed', 'other'],
    ],
    'theirs done supervised; mine witnessed by them',
  );
});

test('a copy coming back is checked before it opens in the form', () => {
  const record = recordFromShared({
    v: 1,
    type: 'job',
    at: 5,
    crew: 'sideways',
    skills: [{ id: 'iv', attempts: 99, success: 'yes', level: 'boss', by: 'other' }],
    partner: { id: 'user-dana', name: 'D'.repeat(90) },
  });
  assert.equal(record.crew, 'oncare');
  assert.deepEqual(record.skills[0], {
    id: 'iv',
    attempts: 20,
    success: true,
    complication: '',
    by: 'other',
  });
  assert.equal(record.partner.name.length, 60);
  assert.equal(recordFromShared({ type: 'sim', skills: [] }), null, 'only a Job');
  assert.equal(recordFromShared(null), null);
});

test('the second-person search: linked names as typed, an email looked up whole', () => {
  const people = [
    { person: 'user-dana', name: 'Dana Ngata' },
    { person: 'user-sam', name: 'Sam' },
    { person: 'user-me', name: 'Me' },
  ];
  assert.deepEqual(
    matchingPeople(people, 'dan', 'user-me').map((person) => person.name),
    ['Dana Ngata'],
  );
  assert.equal(matchingPeople(people, '', 'user-me').length, 2, 'never the learner');
  assert.equal(isEmailAddress('kim@example.nz'), true);
  assert.equal(isEmailAddress('kim@'), false);
  assert.equal(partnerOf({ name: 'No id' }), null);
});

test('a debrief’s notes go in the copy, checked and cut to fit as they come back (SK-AS)', () => {
  const record = { v: 1, type: 'job', at: 1, crew: 'oncare', skills: [], guidelines: [] };
  const debriefNotes = [{ heading: 'What happened', text: 'A fall' }];
  const copy = partnerRecord({ ...record, debriefNotes }, { id: 'me', name: 'Me' });
  assert.deepEqual(recordFromShared(copy).debriefNotes, debriefNotes);
  const odd = [null, 'text', { heading: 'No text' }, { heading: 'Long', text: 'x'.repeat(900) }];
  const cleaned = recordFromShared({ ...copy, debriefNotes: odd }).debriefNotes;
  assert.deepEqual(
    cleaned.map((note) => [note.heading, note.text.length]),
    [['Long', 500]],
  );
});
