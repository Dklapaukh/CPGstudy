/*
 * Jobs that stay linked once added (src/linkedJobs.js, SK-BX, docs/skills-log.md): what differs
 * between two people's entries, taking the other's change, and what a supervisor confirms.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  differences,
  differencesInWords,
  isSameJob,
  factsForWriter,
  withTheirFacts,
  confirmedSkills,
} from '../src/linkedJobs.js';
import { copyFor, recordFromShared } from '../src/sharedJobs.js';
import { packPeople, peopleForForm } from '../src/skillPeople.js';

const DANA = { id: 'user-dana', name: 'Dana' };
const KIM = { id: 'user-kim', name: 'Kim' };
const AT = new Date('2026-12-25T08:00').getTime();
const doer = (who, by = '', attempts = 1, success = true) => ({ who, by, attempts, success });
const skill = (id, doers, note = '') => ({
  id,
  complication: note,
  ...packPeople({ doers, witnesses: [] }, [DANA]),
});
const med = (medicine, note) => ({
  card: '',
  medicineId: '',
  medicine,
  indication: 'Pain',
  ...(note ? { note } : {}),
});
const nameOf = (item) => item.id || item.name;

/** Kim's own entry: she cannulated, supervised by Dana. */
const kims = (changes) => ({
  v: 1,
  type: 'job',
  at: AT,
  crew: 'oncare',
  people: [DANA],
  skills: [skill('iv', [doer('me', DANA.id)], 'left arm')],
  meds: [med('Fentanyl', 'second at 5 min')],
  guidelines: [{ id: 'cpg-3-14', deviated: false, why: 'private why' }],
  learn: ['cpg-1-9'],
  notes: 'private notes',
  quotes: [{ text: 'private quote', by: 'crew' }],
  lesson: 'private lesson',
  ...changes,
});
/** Dana's entry after adding Kim's offer, and that version as Kim would keep it. */
const danas = (record = kims()) => recordFromShared(copyFor(record, KIM, DANA));
const danasForKim = (record) => recordFromShared(factsForWriter(record, DANA, KIM));

test('an offer added as it is says the same both ways round', () => {
  assert.ok(isSameJob(kims(), danasForKim(danas())));
  assert.equal(differencesInWords(differences(kims(), danasForKim(danas()), nameOf)), '');
});

test('notes, guidelines and the lesson are each person’s own: never sent back, never a change', () => {
  const own = {
    ...danas(),
    notes: 'Dana’s note',
    lesson: 'x',
    crew: 'oncare',
    learn: [],
    guidelines: [],
  };
  own.skills[0].complication = 'Dana’s own note';
  own.meds[0].note = 'hers';
  const sent = factsForWriter(own, DANA, KIM);
  assert.doesNotMatch(JSON.stringify(sent), /private|Dana’s|hers|cpg-/);
  assert.ok(isSameJob(kims(), recordFromShared(sent)));
});

test('what differs is said by name', () => {
  const changed = danas(
    kims({
      at: AT + 10 * 60 * 1000,
      skills: [skill('iv', [doer('me', DANA.id, 2)]), skill('ecg', [doer('me')])],
      meds: [med('Ketamine')],
    }),
  );
  assert.equal(
    differencesInWords(differences(kims(), danasForKim(changed), nameOf)),
    'Added: ecg, Ketamine. Taken off: Fentanyl. Changed: iv, the time.',
  );
  assert.equal(isSameJob(kims(), danasForKim(changed)), false);
  const noDana = { ...kims(), people: [], skills: [{ id: 'iv', attempts: 1, success: true }] };
  assert.match(differencesInWords(differences(kims(), noDana, nameOf)), /who was there/);
});

test('taking a change keeps your own notes on what stays', () => {
  const changed = danas(kims({ skills: [skill('iv', [doer('me', DANA.id, 3)])] }));
  changed.meds.push(med('Ketamine'));
  const mine = kims();
  const draft = { ...mine, skills: peopleForForm(mine).skills };
  const next = withTheirFacts(draft, danasForKim(changed));
  assert.equal(next.skills[0].complication, 'left arm');
  assert.equal(next.skills[0].doers[0].attempts, 3);
  assert.deepEqual(
    next.meds.map(({ medicine, note }) => [medicine, note]),
    [
      ['Fentanyl', 'second at 5 min'],
      ['Ketamine', undefined],
    ],
  );
  assert.deepEqual(next.people, [DANA], 'still Kim’s own entry, not one offered to her');
});

test('a supervisor’s own entry confirms what they supervised, while both say the same', () => {
  const confirmed = (record, theirs) => confirmedSkills(record, theirs, DANA.id).map(nameOf);
  const agreed = danasForKim(danas());
  assert.deepEqual(confirmed(kims(), agreed), ['iv']);
  assert.deepEqual(
    confirmed(kims({ skills: [skill('iv', [doer('me', DANA.id, 2)])] }), agreed),
    [],
    'changed since',
  );
  assert.deepEqual(
    confirmed(
      kims({ skills: [skill('iv', [doer('me', DANA.id)]), skill('ett', [doer('me', DANA.id)])] }),
      agreed,
    ),
    ['iv'],
    'one added since is not',
  );
  const refused = danas();
  refused.skills = [{ ...refused.skills[0], doers: [[1, -1, 1, 1]] }]; // Dana: "I did not supervise"
  assert.deepEqual(confirmed(kims(), danasForKim(refused)), []);
});
