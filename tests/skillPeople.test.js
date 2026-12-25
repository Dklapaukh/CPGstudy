// Tests for who did, supervised and witnessed each skill on a Job (src/skillPeople.js, SK-AW).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ME,
  PART,
  newDoer,
  namedPerson,
  hasAccount,
  partOf,
  setPart,
  dropPerson,
  yourView,
  packPeople,
  peopleFrom,
  peopleForForm,
  partsInWords,
} from '../src/skillPeople.js';

const KIM = { id: 'user-kim', name: 'Kim' };
const SAM = { id: 'user-sam', name: 'Sam' };
const skillOf = (doers, witnesses = []) => ({ id: 'iv', doers, witnesses });

test('several people can do a skill, each with one supervisor of their own', () => {
  const item = skillOf([newDoer(ME)]);
  setPart(item, KIM.id, PART.DID);
  setPart(item, ME, `${PART.DID}:${SAM.id}`);
  setPart(item, KIM.id, `${PART.DID}:${ME}`);
  assert.deepEqual(
    item.doers.map(({ who, by }) => [who, by]),
    [
      [ME, SAM.id],
      [KIM.id, ME],
    ],
  );
  setPart(item, ME, `${PART.DID}:${KIM.id}`);
  assert.equal(partOf(item, ME), `did:${KIM.id}`, 'choosing another supervisor replaces the first');
  assert.equal(partOf(item, SAM.id), PART.NONE);
});

test('naming a supervisor makes them just that, and never both ways round (SK-BN)', () => {
  const item = skillOf([newDoer(ME)]);
  setPart(item, KIM.id, `${PART.DID}:${ME}`);
  assert.equal(partOf(item, ME), PART.NONE, 'you supervised, so you are no longer “Did it”');
  assert.deepEqual(yourView(item).level, 'supervisor');
  setPart(item, ME, `${PART.DID}:${KIM.id}`);
  assert.deepEqual(item.doers, [newDoer(ME, KIM.id)], 'the other way round replaces it');
  setPart(item, KIM.id, PART.DID);
  assert.equal(item.doers.length, 2, 'both can still have done it, chosen by hand');
});

test('witnessing and doing replace each other; attempts stay while they still did it', () => {
  const item = skillOf([{ ...newDoer(ME), attempts: 3 }]);
  setPart(item, ME, `${PART.DID}:${KIM.id}`);
  assert.equal(item.doers[0].attempts, 3);
  setPart(item, KIM.id, PART.WITNESSED);
  assert.deepEqual(item.witnesses, [KIM.id]);
  assert.equal(item.doers[0].by, '', 'a witness is not the supervisor as well');
  setPart(item, ME, `${PART.DID}:${KIM.id}`);
  assert.deepEqual(item.witnesses, [], 'nor a supervisor a witness');
  setPart(item, KIM.id, PART.DID);
  assert.equal(partOf(item, KIM.id), PART.DID);
});

test('how a skill counts for you: done, supervised, witnessed, or not yours at all', () => {
  const view = (item) => [yourView(item).by, yourView(item).level];
  assert.deepEqual(view(skillOf([newDoer(ME)])), ['me', '']);
  assert.deepEqual(view(skillOf([newDoer(KIM.id, ME), newDoer(ME, SAM.id)])), ['me', 'supervised']);
  assert.deepEqual(view(skillOf([newDoer(KIM.id, ME)])), ['other', 'supervisor']);
  assert.deepEqual(view(skillOf([newDoer(KIM.id)], [ME])), ['other', 'observed']);
  assert.deepEqual(view(skillOf([newDoer(KIM.id, SAM.id)])), ['other', '']);
});

test('taking a person off clears what they did and supervised', () => {
  const item = skillOf([newDoer(ME, KIM.id)]);
  dropPerson(item, KIM.id);
  assert.equal(item.doers[0].by, '');
  const theirs = skillOf([newDoer(KIM.id)]);
  dropPerson(theirs, KIM.id);
  assert.deepEqual(theirs.doers, [newDoer(ME)], 'a skill left to nobody is yours');
});

test('people are kept as places in the entry’s list, and read back the same', () => {
  const item = skillOf([newDoer(ME, SAM.id), { ...newDoer(KIM.id), success: false }], [SAM.id]);
  const people = [KIM, SAM];
  const kept = packPeople(item, people);
  assert.deepEqual(kept, {
    doers: [
      [0, 2, 1, 1],
      [1, -1, 1, 0],
    ],
    witnesses: [2],
  });
  const back = peopleForForm({ people, skills: [{ id: 'iv', ...kept }] });
  assert.deepEqual(back.skills[0], item);
});

test('a copy written by another app is checked: unknown places and self-supervision go', () => {
  const { skills } = peopleForForm({
    people: [KIM, { id: 5 }, null],
    skills: [{ id: 'iv', doers: [[0, 0, 99, 1], [7, 0, 1, 1], 'x'], witnesses: [0, 1, 9] }],
  });
  assert.deepEqual(skills[0].doers, [{ who: ME, by: '', attempts: 20, success: true }]);
  assert.deepEqual(skills[0].witnesses, [KIM.id]);
});

test('an entry saved before reads with its one other person, or a Crewmate', () => {
  const older = (skill, partner) => peopleForForm({ partner, skills: [{ id: 'iv', ...skill }] });
  const supervised = older({ level: 'supervised', attempts: 2, success: true }, KIM);
  assert.deepEqual(supervised.people, [{ ...KIM, first: true }]);
  assert.deepEqual(supervised.skills[0].doers, [
    { who: ME, by: KIM.id, attempts: 2, success: true },
  ]);
  const watched = older({ level: 'observed', by: 'other' });
  assert.equal(watched.people[0].name, 'Crewmate');
  assert.deepEqual(watched.skills[0].witnesses, [ME]);
  assert.deepEqual(older({ level: 'own' }).people, [], 'nobody else needed');
});

test('someone without an account is kept by name only', () => {
  const priya = namedPerson('  Priya ');
  assert.deepEqual(priya, { id: 'name:priya', name: 'Priya' });
  assert.equal(hasAccount(priya), false);
  assert.equal(hasAccount(KIM), true);
  assert.equal(peopleFrom([priya, priya, KIM]).length, 2, 'each person once');
});

test('who did a skill in words, for "Entry saved" (SK-BV)', () => {
  const nameOf = (id) => ({ dana: 'Dana', sam: 'Sam' })[id];
  const item = {
    doers: [
      { who: ME, by: 'dana', attempts: 1, success: true },
      { who: 'sam', by: ME, attempts: 2, success: false },
    ],
    witnesses: ['dana'],
  };
  assert.equal(
    partsInWords(item, nameOf),
    'You did it, supervised by Dana. Sam did it, supervised by you (2 attempts, not successful). Dana witnessed it',
  );
});
