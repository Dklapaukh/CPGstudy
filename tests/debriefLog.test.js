// Tests for mentoring debriefs in the skills log (src/debriefLog.js, feature 30, SK-AK): the
// shared log a debrief keeps, each person's entry made from it, and keeping the logs in step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  debriefEntryId,
  sideOf,
  isConfirmed,
  debriefEntryNote,
  debriefLog,
  debriefBody,
  entryFromDebrief,
  debriefEntryWrites,
  entriesNeedingPatient,
  debriefFormFields,
  debriefGuidelines,
  noteBoxes,
  parseDebriefAddress,
  debriefAddress,
  bodiesDiffer,
} from '../src/debriefLog.js';
import { newDoer } from '../src/skillPeople.js';
import { syncedRecord, skillActivity, logEntriesFrom } from '../src/skillsLog.js';
import {
  STORABLE_ENTRY_ID,
  DEBRIEF_ENTRY_PREFIX,
  MAX_ENTRY_NOTE_LENGTH,
} from '../src/constants.js';

const MENTOR = 'user-mentor';
const MENTEE = 'user-mentee';
const ITEM_ID = '3f2c9a10-55aa-4b7e-9c1d-0123456789ab';
const AT = new Date('2026-12-17T14:30').getTime();

/** The form's draft of a Job written by the mentor, who was the offsider. */
const draft = () => ({
  type: 'job',
  at: AT,
  crew: 'offsider',
  skills: [
    {
      id: 'iv',
      complication: 'tissued',
      doers: [{ who: MENTEE, by: 'me', attempts: 2, success: true }],
      witnesses: [],
    },
    { id: 'ecg', complication: '', doers: [newDoer('me')], witnesses: [MENTEE] },
  ],
  meds: [],
  guidelines: [{ id: 'cpg-1', deviated: false, why: '' }],
  learnGuidelines: ['cpg-1', 'cpg-5'],
  notes: '',
});

/** The debrief row as the mentoring space keeps it. */
function debriefItem(overrides = {}) {
  const log = debriefLog(syncedRecord(draft()), { writerSide: 'mentor', skills: draft().skills });
  return {
    id: ITEM_ID,
    kind: 'debrief',
    mentor_id: MENTOR,
    mentee_id: MENTEE,
    body: debriefBody(log, [
      { heading: 'What happened', text: 'Chest pain' },
      { heading: 'What went well', text: ' ' },
    ]),
    done: true,
    created_by: MENTOR,
    updated_by: MENTOR,
    ...overrides,
  };
}

test('a debrief entry id fits the database and is told apart from the learner’s own', () => {
  const id = debriefEntryId(ITEM_ID);
  assert.ok(id.startsWith(DEBRIEF_ENTRY_PREFIX));
  assert.match(id, STORABLE_ENTRY_ID);
  assert.equal(id, debriefEntryId(ITEM_ID), 'the same debrief, the same entry on every phone');
  assert.equal(sideOf(debriefItem(), MENTEE), 'mentee');
  assert.equal(sideOf(debriefItem(), 'someone else'), '');
});

test('the log keeps who was on care and who did each skill, no job titles (SK-AK, AC-J)', () => {
  const { body } = debriefItem();
  assert.equal(body.date, '2026-12-17');
  assert.equal(body.log.onCare, 'mentee', 'the writer was the offsider');
  assert.equal('roles' in body.log, false);
  assert.deepEqual(
    body.log.skills.map(({ doers, witnesses }) => [doers[0].who, doers[0].by, witnesses]),
    [
      ['mentee', 'mentor', []],
      ['mentor', '', ['mentee']],
    ],
  );
  assert.deepEqual(body.guidelines, ['cpg-1'], 'the guidelines used');
  assert.deepEqual(body.log.learn, ['cpg-1', 'cpg-5'], 'the guidelines to learn (SK-AL)');
  assert.deepEqual(debriefGuidelines(debriefItem()), {
    used: ['cpg-1'],
    learn: ['cpg-1', 'cpg-5'],
  });
  assert.deepEqual(
    entryFromDebrief(debriefItem(), MENTEE).learn,
    ['cpg-1', 'cpg-5'],
    'both entries',
  );
  assert.deepEqual(body.notes, [{ heading: 'What happened', text: 'Chest pain' }]);
});

test('each person’s entry: skills they did as written, the other’s supervised or observed', () => {
  const item = debriefItem();
  const mentee = entryFromDebrief(item, MENTEE);
  assert.equal(mentee.crew, 'oncare');
  assert.equal('role' in mentee, false, 'no job titles (AC-J)');
  assert.deepEqual(mentee.skills[0], {
    id: 'iv',
    attempts: 2,
    success: true,
    complication: 'tissued',
    level: 'supervised',
    doers: [[0, 1, 2, 1]],
  });
  assert.equal(mentee.skills[1].level, 'observed', 'the mentor did the 12-lead: watched');
  assert.deepEqual(mentee.debriefNotes, [{ heading: 'What happened', text: 'Chest pain' }]);
  assert.deepEqual(mentee.debrief, {
    id: ITEM_ID,
    mentor: MENTOR,
    mentee: MENTEE,
    writer: MENTOR,
    confirmed: true,
  });
  const mentor = entryFromDebrief(item, MENTOR);
  assert.equal(mentor.crew, 'offsider');
  assert.equal(mentor.skills[0].level, 'supervisor', 'the mentee’s IV: I supervised it');
  assert.equal(mentor.skills[0].complication, 'tissued', 'the whole job is kept (SK-BU)');
  assert.equal(mentor.skills[1].level, undefined, 'the 12-lead the mentor did, as written');
  assert.equal(mentor.debrief.confirmed, undefined, 'only a mentee’s entry is confirmed');
  const activity = skillActivity([mentor]);
  assert.equal(activity.iv.lastReal, AT, 'but it needs no refresh');
  assert.equal(entryFromDebrief({ ...item, body: { date: '2026-12-01' } }, MENTEE), null);
});

test('the roles of a debrief saved before AC-J are not a shared change; anything else is', () => {
  const { body } = debriefItem();
  const roleOnly = { ...body, log: { ...body.log, roles: { mentor: 'paramedic', mentee: 'icp' } } };
  assert.equal(bodiesDiffer(body, roleOnly), false);
  assert.equal(bodiesDiffer(body, { ...body, notes: [] }), true);
});

test('a debrief saved before SK-AW reads the same, and opening it is not a change', () => {
  const { body } = debriefItem();
  const older = {
    ...body,
    log: {
      ...body.log,
      skills: [
        { id: 'iv', attempts: 2, success: true, complication: 'tissued', by: 'mentee' },
        { id: 'ecg', attempts: 1, success: true, complication: '', by: 'mentor' },
      ],
    },
  };
  assert.equal(bodiesDiffer(older, body), false);
});

test('a debrief is confirmed only when the mentor saved it last (SK-AE, SK-AK)', () => {
  assert.equal(isConfirmed(debriefItem()), true);
  assert.equal(isConfirmed(debriefItem({ updated_by: MENTEE })), false, 'the mentee changed it');
  assert.equal(isConfirmed(debriefItem({ done: false })), false);
  const fromMentee = debriefItem({ created_by: MENTEE, updated_by: MENTEE, done: true });
  assert.equal(entryFromDebrief(fromMentee, MENTEE).debrief.confirmed, undefined);
});

test('the logs follow the debriefs: added, changed, deleted, kept when the link went', () => {
  const item = debriefItem();
  const entryId = debriefEntryId(ITEM_ID);
  const pairKeys = new Set([`${MENTOR}:${MENTEE}`]);
  const first = debriefEntryWrites({
    items: [item],
    entries: {},
    me: MENTEE,
    pairKeys,
  });
  assert.equal(first.length, 1);
  const entries = { [entryId]: { s: 'i', n: first[0].note, t: 1 } };
  const args = { entries, me: MENTEE, pairKeys };
  assert.deepEqual(debriefEntryWrites({ ...args, items: [item] }), [], 'nothing changed');
  assert.equal(logEntriesFrom(entries).length, 1);
  const changed = debriefItem({ updated_by: MENTEE });
  const [write] = debriefEntryWrites({ ...args, items: [changed] });
  assert.equal(JSON.parse(write.note).debrief.confirmed, undefined);
  assert.deepEqual(debriefEntryWrites({ ...args, items: [] }), [{ entryId, note: '' }]);
  // A removed link deletes the space; the job stays, whole, as one of the learner's own (SK-BU).
  const [onItsOwn] = debriefEntryWrites({ ...args, items: [], pairKeys: new Set() });
  const { debrief, ...before } = JSON.parse(first[0].note);
  assert.deepEqual(JSON.parse(onItsOwn.note), { ...before, confirmed: debrief.confirmed });
  const kept = { [entryId]: { s: 'i', n: onItsOwn.note, t: 2 } };
  assert.deepEqual(debriefEntryWrites({ ...args, entries: kept, items: [] }), [], 'once only');
  const own = { 'skill-log-mjabc': { s: 'i', n: '{"type":"job","skills":[]}', t: 1 } };
  assert.deepEqual(debriefEntryWrites({ ...args, entries: own, items: [] }), []);
});

test('private notes stay in their writer’s own entry, never in the debrief (SK-CO)', () => {
  const written = { ...draft(), privateNotes: 'just for me' };
  const log = debriefLog(syncedRecord(written), { writerSide: 'mentor', skills: written.skills });
  assert.equal(syncedRecord(written).privateNotes, 'just for me');
  assert.doesNotMatch(JSON.stringify(debriefBody(log, [])), /just for me/);
  const entryId = debriefEntryId(ITEM_ID);
  const note = debriefEntryNote(debriefItem(), MENTEE, '', { privateNotes: 'p'.repeat(1000) });
  const args = {
    entries: { [entryId]: { s: 'i', n: note, t: 1 } },
    me: MENTEE,
    pairKeys: new Set([`${MENTOR}:${MENTEE}`]),
  };
  assert.deepEqual(debriefEntryWrites({ ...args, items: [debriefItem()] }), [], 'left alone');
  const changed = debriefItem();
  changed.body.notes = Array.from({ length: 8 }, (_, index) => ({
    heading: `Heading ${index}`,
    text: 'word '.repeat(190),
  }));
  const [write] = debriefEntryWrites({ ...args, items: [changed] });
  assert.equal(JSON.parse(write.note).privateNotes.length, 1000, 'kept as the debrief changes');
  assert.ok(write.note.length <= MAX_ENTRY_NOTE_LENGTH);
  const [alone] = debriefEntryWrites({ ...args, items: [], pairKeys: new Set() });
  assert.equal(JSON.parse(alone.note).privateNotes.length, 1000, 'and once the link goes');
});

test('a very long debrief is cut to fit an entry, never left unsaved (SK-BU)', () => {
  const item = debriefItem();
  item.body.notes = Array.from({ length: 8 }, (_, index) => ({
    heading: `Heading ${index}`,
    text: 'word '.repeat(190),
  }));
  const note = debriefEntryNote(item, MENTEE, 'Dana');
  assert.ok(note.length <= MAX_ENTRY_NOTE_LENGTH, String(note.length));
  assert.equal(JSON.parse(note).debriefNotes.length, 8);
  assert.equal(JSON.parse(note).people[0].name, 'Dana');
});

test('the second person is asked for patient details until added or skipped (SK-AK)', () => {
  const entries = [
    { entryId: 'a', debrief: { writer: MENTOR } },
    { entryId: 'b', debrief: { writer: MENTEE } },
    { entryId: 'c' },
    { entryId: 'd', debrief: { writer: MENTOR } },
  ];
  const patients = { d: {} };
  const needing = entriesNeedingPatient(entries, MENTEE, (id) => patients[id] || null);
  assert.deepEqual(
    needing.map((entry) => entry.entryId),
    ['a'],
  );
  // The mentor has confirmed it in Mentoring: not asked a second time in Skills (SK-BQ).
  const written = (confirmed) => [
    { entryId: 'x', debrief: { writer: MENTEE, mentor: MENTOR, mentee: MENTEE, confirmed } },
  ];
  assert.equal(entriesNeedingPatient(written(true), MENTOR, () => null).length, 0);
  assert.equal(entriesNeedingPatient(written(false), MENTOR, () => null).length, 1);
});

test('the form opens a debrief from its writer’s or the other side; older ones too', () => {
  const fields = debriefFormFields(debriefItem(), MENTEE);
  assert.equal(fields.crew, 'oncare');
  assert.deepEqual(
    fields.skills.map((skill) => [skill.doers[0].who, skill.doers[0].by]),
    [
      ['me', MENTOR],
      [MENTOR, ''],
    ],
  );
  assert.equal(fields.at, AT);
  const older = {
    id: 'old',
    kind: 'debrief',
    mentor_id: MENTOR,
    mentee_id: MENTEE,
    body: { date: '2026-12-11', notes: [{ heading: 'Plan', text: 'x' }], guidelines: ['cpg-2'] },
  };
  const olderFields = debriefFormFields(older, MENTOR);
  assert.deepEqual(olderFields.guidelines, [], 'an older debrief’s guidelines were to review…');
  assert.deepEqual(olderFields.learn, ['cpg-2'], '…so they are guidelines to learn (SK-AL)');
  assert.deepEqual(debriefGuidelines(older), { used: [], learn: ['cpg-2'] });
  assert.equal(olderFields.crew, 'oncare');
  assert.equal(new Date(olderFields.at).getDate(), 11);
  assert.deepEqual(noteBoxes(olderFields.notes, ['What happened', 'Plan']), [
    { heading: 'Plan', text: 'x' },
    { heading: 'What happened', text: '' },
  ]);
});

test('the debrief form’s address names the debrief and the pair, both ways', () => {
  const address = debriefAddress(ITEM_ID, MENTOR, MENTEE);
  assert.deepEqual(parseDebriefAddress(address), {
    itemId: ITEM_ID,
    mentorId: MENTOR,
    menteeId: MENTEE,
  });
  assert.deepEqual(parseDebriefAddress(debriefAddress('', MENTOR, MENTEE)).itemId, '');
  assert.equal(parseDebriefAddress('skills-debrief/new'), null);
  assert.equal(parseDebriefAddress('skills'), null);
});
