/*
 * Jobs logged with a second person (src/sharedJobs.js, docs/skills-log.md): the copy the other
 * person is offered, and that copy checked as it comes back.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  copyFor,
  offerId,
  recordFromShared,
  isEmailAddress,
  matchingPeople,
} from '../src/sharedJobs.js';
import { ENTRY_TYPE } from '../src/constants.js';
import { packPeople, peopleForForm } from '../src/skillPeople.js';
import { newEntryId } from '../src/skillsLog.js';

const DANA = { id: 'user-dana', name: 'Dana' };
const KIM = { id: 'user-kim', name: 'Kim' };
const SAM = { id: 'user-sam', name: 'Sam' };
const job = (changes) => ({
  v: 1,
  type: ENTRY_TYPE.JOB,
  at: 1000,
  crew: 'oncare',
  skills: [],
  meds: [{ card: 'c1', medicineId: 'cpg-14-3', medicine: 'Adrenaline', indication: 'Anaphylaxis' }],
  guidelines: [{ id: 'cpg-3-14', deviated: false, why: 'Pre-drew it' }],
  ...changes,
});

test('each person’s copy: the same people, counted by what they did (SK-AW)', () => {
  const doers = [
    { who: 'me', by: KIM.id, attempts: 2, success: true },
    { who: SAM.id, by: 'me', attempts: 1, success: false },
  ];
  const people = [KIM, SAM];
  const skill = {
    id: 'iv',
    complication: 'tissued',
    ...packPeople({ doers, witnesses: [] }, people),
  };
  const writers = job({ people, skills: [skill], notes: 'Long carry', learn: ['cpg-1-9'] });
  const kims = copyFor(writers, DANA, KIM);
  assert.deepEqual(kims.people, [{ ...DANA, from: true }, SAM], 'Dana in it, Kim is “me”');
  assert.equal(kims.skills[0].level, 'supervisor', 'Kim supervised Dana');
  assert.deepEqual(peopleForForm(kims).skills[0].doers, [
    { who: DANA.id, by: 'me', attempts: 2, success: true },
    { who: SAM.id, by: DANA.id, attempts: 1, success: false },
  ]);
  const sams = copyFor(writers, DANA, SAM);
  assert.equal(sams.skills[0].level, 'supervised');
  assert.equal(sams.skills[0].success, false, 'Sam’s own attempt');
  assert.equal(sams.skills[0].by, undefined);
  assert.equal(sams.notes, 'Long carry');
  assert.deepEqual(sams.learn, ['cpg-1-9']);
  assert.equal(sams.meds[0].medicine, 'Adrenaline');
  assert.equal(JSON.stringify(sams).includes('patient'), false);
});

test('a Simulation’s supervisor gets a copy that says they supervised (SK-BI)', () => {
  const doers = [{ who: 'me', by: KIM.id, attempts: 1, success: true }];
  const skill = { id: 'iv', ...packPeople({ doers, witnesses: [] }, [KIM]) };
  const writers = job({
    type: ENTRY_TYPE.SIMULATION,
    setting: 'course',
    people: [KIM],
    skills: [skill],
  });
  const kims = recordFromShared(copyFor(writers, DANA, KIM));
  assert.equal(kims.type, ENTRY_TYPE.SIMULATION);
  assert.equal(kims.setting, 'course');
  assert.equal(kims.skills[0].level, 'supervisor');
  assert.equal(copyFor(writers, DANA, KIM).crew, undefined);
});

test('two on the job have opposite crew positions', () => {
  assert.equal(copyFor(job({ people: [KIM] }), DANA, KIM).crew, 'offsider');
  assert.equal(copyFor(job({ people: [KIM], crew: 'offsider' }), DANA, KIM).crew, 'oncare');
});

test('each person has their own offer, inside the database’s 40 letters', () => {
  const entryId = newEntryId(Date.now(), Math.random);
  const long = (n) => ({ id: `3f2c9a10-55aa-4b7e-9c1d-0123456789a${n}`, name: '' });
  assert.notEqual(offerId(entryId, long(1)), offerId(entryId, long(2)));
  assert.ok(offerId(entryId, long(1)).length <= 40);
  assert.equal(
    offerId(entryId, { ...long(1), first: true }),
    entryId,
    'offered before: the same one',
  );
});

test('a copy coming back is checked before it opens in the form', () => {
  const record = recordFromShared({
    v: 1,
    type: 'job',
    at: 5,
    crew: 'sideways',
    skills: [{ id: 'iv', doers: [[0, 1, 99, 1]], complication: 'x'.repeat(500) }],
    people: [{ id: 'user-dana', name: 'D'.repeat(90), from: true }],
  });
  assert.equal(record.crew, 'oncare');
  assert.equal(record.skills[0].attempts, 20);
  assert.equal(record.skills[0].level, 'supervised');
  assert.equal(record.skills[0].complication.length, 200);
  assert.equal(record.people[0].name.length, 60);
  assert.equal(
    recordFromShared({ type: 'scenario', skills: [] }),
    null,
    'only a Job or Simulation',
  );
  assert.equal(
    recordFromShared({ type: 'sim', at: 5, skills: [], setting: 'the moon' }).setting,
    '',
  );
  assert.equal(recordFromShared({ type: 'job', skills: [] }), null, 'a job has a time');
  assert.equal(recordFromShared(null), null);
});

test('a bad part of a shared job is left out, and the rest still opens (F5)', () => {
  const record = recordFromShared({
    v: 1,
    type: 'job',
    at: 5,
    skills: [
      null,
      'iv',
      {},
      { name: 7 },
      { id: 'iv', doers: 'all' },
      { id: '<b>', name: 'Splint' },
    ],
    meds: [null, { medicine: 9 }, { medicine: 'Adrenaline', medicineId: '"><img>', card: {} }],
    guidelines: [null, { id: 4 }, { id: 'cpg-3-14', why: 'x'.repeat(900), extra: 1 }],
    learn: ['cpg-1-9', '"><img>'],
  });
  assert.deepEqual(
    record.skills.map((skill) => skill.id || skill.name),
    ['iv', 'Splint'],
  );
  assert.deepEqual(
    record.meds.map(({ medicine, medicineId }) => [medicine, medicineId]),
    [['Adrenaline', '']],
  );
  assert.deepEqual(record.guidelines, [{ id: 'cpg-3-14', deviated: false, why: 'x'.repeat(200) }]);
  assert.deepEqual(record.learn, ['cpg-1-9']);
  assert.equal(recordFromShared({ type: 'job', at: 5, skills: 'none' }), null);
});

test('the second-person search: linked names as typed, an email looked up whole', () => {
  const people = [
    { person: 'user-dana', name: 'Dana Ngata' },
    { person: 'user-sam', name: 'Sam' },
    { person: 'user-me', name: 'Me' },
  ];
  assert.deepEqual(
    matchingPeople(people, 'dan', ['user-me']).map((person) => person.name),
    ['Dana Ngata'],
  );
  assert.equal(matchingPeople(people, '', ['user-me', 'user-sam']).length, 1, 'never those on it');
  assert.equal(isEmailAddress('kim@example.nz'), true);
  assert.equal(isEmailAddress('kim@'), false);
});

test('memorable quotes go in the copy, checked as they come back (SK-BW)', () => {
  const quotes = [{ text: 'Is that my foot?', by: 'patient' }];
  const record = { v: 1, type: 'job', at: 1, crew: 'oncare', skills: [], guidelines: [], quotes };
  const copy = copyFor({ ...record, people: [KIM] }, DANA, KIM);
  assert.deepEqual(recordFromShared(copy).quotes, quotes);
  assert.deepEqual(recordFromShared({ ...copy, quotes: 'odd' }).quotes, []);
});

test('a debrief’s notes go in the copy, checked and cut to fit as they come back (SK-AS)', () => {
  const record = { v: 1, type: 'job', at: 1, crew: 'oncare', skills: [], guidelines: [] };
  const debriefNotes = [{ heading: 'What happened', text: 'A fall' }];
  const copy = copyFor({ ...record, debriefNotes, people: [KIM] }, DANA, KIM);
  assert.deepEqual(recordFromShared(copy).debriefNotes, debriefNotes);
  const odd = [null, 'text', { heading: 'No text' }, { heading: 'Long', text: 'x'.repeat(1900) }];
  const cleaned = recordFromShared({ ...copy, debriefNotes: odd }).debriefNotes;
  assert.deepEqual(
    cleaned.map((note) => [note.heading, note.text.length]),
    [['Long', 1000]],
  );
});
