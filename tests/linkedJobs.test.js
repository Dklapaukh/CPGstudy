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
  mergeTheirs,
  codesOf,
  confirmedSkills,
} from '../src/linkedJobs.js';
import { copyFor, versionFor, recordFromShared } from '../src/sharedJobs.js';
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
const danasForKim = (record) => recordFromShared(versionFor(record, DANA, KIM));
/** And Kim's entry as Dana would keep it, once added. */
const kimsForDana = (record) => recordFromShared(versionFor(record, KIM, DANA));

test('an offer added as it is says the same both ways round', () => {
  assert.ok(isSameJob(kims(), danasForKim(danas())));
  assert.equal(differencesInWords(differences(kims(), danasForKim(danas()), nameOf)), '');
});

test('what is written is shared both ways; private notes, what to learn and the crew position are not (SK-CO)', () => {
  const own = { ...danas(), privateNotes: 'just for Dana', learn: ['cpg-1-1'], crew: 'oncare' };
  assert.doesNotMatch(JSON.stringify(versionFor(own, DANA, KIM)), /just for|cpg-1-1|crew/);
  assert.doesNotMatch(JSON.stringify(copyFor(own, DANA, KIM)), /just for/);
  assert.ok(isSameJob(kims(), danasForKim(own)));
  const changed = danasForKim({
    ...own,
    notes: 'private notes\nHe was on a beta blocker',
    quotes: [{ text: 'mind the step' }],
    lesson: '',
    guidelines: [],
  });
  assert.equal(
    differencesInWords(differences(kims(), changed, nameOf)),
    'Changed: the notes, the memorable quotes, the team lesson, the guidelines used.',
  );
});

test('a copy from an app before SK-CO says nothing of what is written', () => {
  const { shared, ...old } = versionFor(danas(), DANA, KIM);
  assert.equal(shared, 2);
  const theirs = recordFromShared({ ...old, notes: '', quotes: undefined, lesson: '' });
  assert.ok(isSameJob(kims(), theirs));
  assert.equal(mergeTheirs(kims(), theirs).record.notes, 'private notes');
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

/** Kim's entry with Dana's version taken in, when Kim last took in `before`. */
const taken = (mine, theirs, before) => mergeTheirs(mine, theirs, before && codesOf(before)).record;
const names = (record) => ({
  skills: record.skills.map(({ id }) => id),
  meds: record.meds.map(({ medicine }) => medicine),
  notes: record.notes,
});

test('both remember something later: each keeps their own and gets the other’s (SK-CO)', () => {
  const agreed = danasForKim(danas());
  const kimAdds = kims({
    skills: [...kims().skills, skill('ecg', [doer('me')])],
    notes: 'private notes\nKim: allergic to latex',
  });
  const danaAdds = danas();
  danaAdds.meds.push(med('Ketamine', 'slow push'));
  danaAdds.notes += '\nDana: wife called us';
  danaAdds.quotes = [{ text: 'private quote' }, { text: 'mind the cat' }];
  const theirs = danasForKim(danaAdds);
  const next = taken(kimAdds, theirs, agreed);
  assert.deepEqual(names(next), {
    skills: ['iv', 'ecg'],
    meds: ['Fentanyl', 'Ketamine'],
    notes: 'private notes\nKim: allergic to latex\nDana: wife called us',
  });
  assert.equal(next.quotes.length, 2);
  // Dana is then offered only what Kim added, and after that they say the same.
  const forDana = kimsForDana(next);
  const words = differencesInWords(
    differences(danaAdds, taken(danaAdds, forDana, kimsForDana(kims())), nameOf, true),
  );
  assert.equal(words, 'Added: ecg. Changed: the notes.');
  const danaNext = taken(danaAdds, forDana, kimsForDana(kims()));
  assert.ok(isSameJob(next, danasForKim(danaNext)));
});

test('what the other took off goes, and what you took off does not come back', () => {
  const agreed = danasForKim(danas());
  const without = danas();
  without.meds = [];
  without.notes = '';
  assert.deepEqual(names(taken(kims(), danasForKim(without), agreed)).meds, []);
  assert.equal(taken(kims(), danasForKim(without), agreed).notes, '');
  const mine = kims({ meds: [], notes: '' });
  assert.deepEqual(names(taken(mine, agreed, agreed)).meds, []);
  assert.equal(taken(mine, agreed, agreed).notes, '');
  // Not known what was agreed, as on another phone: nothing anyone wrote goes.
  assert.deepEqual(names(taken(kims(), danasForKim(without))).meds, ['Fentanyl']);
});

test('one skill: how it went and its note, whoever changed them', () => {
  const agreed = danasForKim(danas());
  const attempts = (record) => peopleForForm(record).skills[0].doers[0].attempts;
  const three = danas(kims({ skills: [skill('iv', [doer('me', DANA.id, 3)], 'left arm')] }));
  assert.equal(attempts(taken(kims(), danasForKim(three), agreed)), 3);
  const mine = kims({ skills: [skill('iv', [doer('me', DANA.id, 2)], 'left arm, 20 g')] });
  assert.equal(attempts(taken(mine, agreed, agreed)), 2, 'mine stays when theirs is as it was');
  const noted = danas(kims({ skills: [skill('iv', [doer('me', DANA.id)], 'left arm, tissued')] }));
  const both = taken(mine, danasForKim(noted), agreed).skills[0].complication;
  assert.equal(both, 'left arm, 20 g; left arm, tissued');
  const back = kims({ skills: [skill('iv', [doer('me', DANA.id)], both)] });
  assert.equal(taken(back, danasForKim(noted)).skills[0].complication, both, 'never twice over');
});

test('what does not fit is said, and mine is kept whole', () => {
  const mine = kims({ notes: 'm'.repeat(900) });
  const long = { ...danas(), notes: 'd'.repeat(900) };
  const { record, isCut } = mergeTheirs(mine, danasForKim(long));
  assert.equal(isCut, true);
  assert.equal(record.notes, mine.notes);
});

test('a debrief kept to its writer is neither compared nor taken off anyone', () => {
  const notes = [{ heading: 'What went well', text: 'teamwork' }];
  const withDebrief = kims({ debriefNotes: notes });
  const secret = { ...danas(), debriefNotes: notes, debriefPrivate: true };
  assert.equal(danasForKim(secret).debriefNotes.length, 0);
  assert.ok(isSameJob(withDebrief, danasForKim(secret)));
  assert.deepEqual(taken(withDebrief, danasForKim(secret)).debriefNotes, notes);
  const more = { ...danas(), debriefNotes: [{ ...notes[0], text: 'teamwork\ncalm' }] };
  assert.equal(taken(withDebrief, danasForKim(more)).debriefNotes[0].text, 'teamwork\ncalm');
});

test('whoever adds what, in any order, both end up with everything added', () => {
  const random = (() => {
    let seed = 7;
    return (most) => (seed = (seed * 16807) % 2147483647) % most;
  })();
  for (let run = 0; run < 200; run += 1) {
    const all = [];
    let [kim, dana] = [kims({ notes: '', meds: [] }), danas(kims({ notes: '', meds: [] }))];
    let [kimTook, danaTook] = [danasForKim(dana), kimsForDana(kim)];
    const takeKim = () => {
      const theirs = danasForKim(dana);
      kim = { ...taken(kim, theirs, kimTook) };
      kimTook = theirs;
    };
    const takeDana = () => {
      const theirs = kimsForDana(kim);
      dana = { ...taken(dana, theirs, danaTook) };
      danaTook = theirs;
    };
    for (let step = 0; step < 8; step += 1) {
      const thing = `thing ${run}.${step}`;
      const add = (record) => ({
        ...record,
        ...(random(2)
          ? { meds: [...record.meds, med(thing)] }
          : { notes: [record.notes, thing].filter(Boolean).join('\n') }),
      });
      const choice = random(4);
      if (choice === 0) takeKim();
      else if (choice === 1) takeDana();
      else {
        all.push(thing);
        if (choice === 2) kim = add(kim);
        else dana = add(dana);
      }
    }
    takeKim();
    takeDana();
    takeKim();
    for (const record of [kim, dana]) {
      const text = JSON.stringify([record.meds, record.notes]);
      assert.deepEqual(
        all.filter((thing) => !text.includes(thing)),
        [],
        `run ${run}`,
      );
    }
    assert.ok(isSameJob(kim, danasForKim(dana)), `run ${run}`);
  }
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
