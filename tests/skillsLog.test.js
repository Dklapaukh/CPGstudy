// Tests for the skills log's pure logic (src/skillsLog.js, feature 30) and its content list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guidelineData } from '../content/guidelines.js';
import { skillsList, skillsLogSettings } from '../content/skills-log.js';
import { flattenGuidelines } from '../src/logic.js';
import { buildQuizCards } from '../src/quizCards.js';
import {
  newEntryId,
  skillKey,
  syncedRecord,
  parseRecord,
  logEntriesFrom,
  skillActivity,
  needsAttention,
  timeAgo,
  favouriteIds,
  cardGuidelineId,
  cardIndicationLabel,
  medicineIndications,
  matchStems,
  matchingCards,
  indicationChoices,
  levelName,
  targetStatus,
  entriesInRange,
  entriesPerMonth,
  skillNumbers,
  percentOf,
  identifierReason,
  matchingEntries,
  parseLogSettings,
  logSettingsNote,
  cleanQuotes,
  quoteInWords,
  isNoteOpen,
  canCloseNote,
} from '../src/skillsLog.js';
import {
  SKILL_LOG_ENTRY_PREFIX,
  ENTRY_TYPE,
  AVERAGE_MONTH_MS,
  MAX_ENTRY_NOTE_LENGTH,
} from '../src/constants.js';

const guidelines = flattenGuidelines(guidelineData);
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 17);

/** A form draft with the given changes. */
const draftWith = (changes) => ({
  type: ENTRY_TYPE.JOB,
  at: NOW,
  supervised: false,
  crew: 'oncare',
  setting: '',
  skills: [],
  meds: [],
  guidelines: [],
  patient: { ageBand: '40-64', sex: 'f', complaint: 'Chest pain', outcome: 'ed' },
  ...changes,
});

/** One stored entry for a draft. */
const stored = (draft) => ({ s: 'i', n: JSON.stringify(syncedRecord(draft)), t: draft.at });

test('every listed skill has a unique id and links to a real guideline (SK-O)', () => {
  const ids = skillsList.map((skill) => skill.id);
  assert.equal(new Set(ids).size, ids.length);
  skillsList
    .filter((skill) => skill.guideline)
    .forEach((skill) =>
      assert.ok(
        guidelines.some((g) => g.id === skill.guideline),
        `${skill.name} links nowhere`,
      ),
    );
  assert.ok(skillsLogSettings.nudgeAfterMonths < skillsLogSettings.realUseAfterMonths);
});

test('a new entry id has the prefix and fits the database limit', () => {
  const id = newEntryId(NOW, () => 0.5);
  assert.ok(id.startsWith(SKILL_LOG_ENTRY_PREFIX));
  assert.ok(/^[A-Za-z0-9_.-]{1,40}$/.test(id));
  assert.notEqual(
    id,
    newEntryId(NOW, () => 0.25),
  );
});

test('a Job keeps its skills and medicines but never the patient (SK-K, AC-J)', () => {
  const draft = draftWith({
    skills: [{ id: 'iv', attempts: 2, success: true, complication: '' }],
    meds: [
      { card: 'x', medicine: 'Fentanyl', indication: 'Pain', dose: '50 mcg IV', note: 'IN first' },
      { card: 'y', medicine: 'Ondansetron', indication: 'Nausea', note: '' },
    ],
  });
  const record = syncedRecord(draft);
  assert.equal('role' in record, false, 'no job titles since AC-J');
  assert.equal(record.crew, 'oncare');
  assert.equal(record.skills[0].id, 'iv');
  assert.deepEqual(
    record.meds,
    [
      { card: 'x', medicineId: '', medicine: 'Fentanyl', indication: 'Pain', note: 'IN first' },
      { card: 'y', medicineId: '', medicine: 'Ondansetron', indication: 'Nausea' },
    ],
    'the medicine and indication, a note when there is one, never a dose (SK-AN)',
  );
  assert.equal(record.patient, undefined);
  assert.doesNotMatch(JSON.stringify(record), /Chest pain|40-64/);
});

test('"Assessor or mentor" is no longer kept, but an older entry never loses its answer (SK-CD)', () => {
  const simulation = (changes) =>
    syncedRecord(draftWith({ type: ENTRY_TYPE.SIMULATION, setting: 'course', ...changes }));
  assert.equal('assessor' in simulation({}), false);
  assert.equal(simulation({ assessor: true }).assessor, true);
  assert.equal(simulation({ assessor: false }).assessor, false);
});

test('a Simulation keeps its setting and no medicines; a Scenario no crew', () => {
  const sim = syncedRecord(draftWith({ type: ENTRY_TYPE.SIMULATION, setting: 'course' }));
  assert.equal(sim.setting, 'course');
  assert.equal(sim.meds, undefined);
  assert.equal(sim.crew, undefined);
  const scenario = syncedRecord(draftWith({ type: ENTRY_TYPE.SCENARIO, scenarioId: 'chest' }));
  assert.equal(scenario.crew, undefined);
  assert.equal(scenario.scenarioId, 'chest');
});

test('guidelines to learn are kept apart from those used, once each, and read back (SK-AL)', () => {
  const record = syncedRecord(draftWith({ learnGuidelines: ['3.8', '3.8', '', 7, '2.1'] }));
  assert.deepEqual(record.learn, ['3.8', '2.1']);
  assert.equal('learn' in syncedRecord(draftWith({})), false);
  assert.deepEqual(parseRecord(JSON.stringify(record)).learn, ['3.8', '2.1']);
  const older = { ...record };
  delete older.learn;
  assert.deepEqual(parseRecord(JSON.stringify(older)).learn, [], 'an older entry has none');
});

test('Additional notes sync trimmed and cut, and are left out when empty (SK-AJ)', () => {
  assert.equal(syncedRecord(draftWith({ notes: '  Crew swap  ' })).notes, 'Crew swap');
  assert.equal(syncedRecord(draftWith({ notes: 'x'.repeat(1500) })).notes.length, 1000);
  assert.equal('notes' in syncedRecord(draftWith({ notes: '   ' })), false);
  assert.equal('notes' in syncedRecord(draftWith({})), false);
});

test('Memorable quotes keep only their words, at most five (SK-BW, SK-BZ)', () => {
  const quotes = [
    { text: '  I only came for the biscuits ', by: 'patient' },
    { text: ' ' },
    { text: '""' },
    { text: 'x'.repeat(300) },
    null,
  ];
  const kept = syncedRecord(draftWith({ quotes })).quotes;
  assert.deepEqual(kept[0], { text: 'I only came for the biscuits' }, 'who said it is not kept');
  assert.deepEqual(kept[1], { text: 'x'.repeat(200) });
  assert.equal(kept.length, 2, 'an empty one is left out');
  assert.equal(cleanQuotes(Array(9).fill({ text: 'Hi' })).length, 5);
  assert.equal('quotes' in syncedRecord(draftWith({ quotes: [{ text: '' }] })), false);
  assert.equal(quoteInWords({ text: '"Hello"' }), '“Hello”');
  assert.equal(quoteInWords({ text: 'He said "go"' }), '“He said "go"”', 'marks inside stay');
});

test('free text is cut, and a skill not on the list is kept by name', () => {
  const record = syncedRecord(
    draftWith({ skills: [{ name: 'Wound glue', attempts: 1, complication: 'x'.repeat(500) }] }),
  );
  assert.equal(record.skills[0].name, 'Wound glue');
  assert.equal(record.skills[0].complication.length, 200);
  assert.equal(skillKey(record.skills[0]), 'free:wound glue');
});

test('entries read back newest first; deleted or foreign notes are skipped', () => {
  const older = draftWith({ at: NOW - DAY, supervised: true });
  const newer = draftWith({ at: NOW, type: ENTRY_TYPE.SIMULATION });
  const entries = {
    'cpg-1-1': { s: 'c', n: '', t: 1 },
    [`${SKILL_LOG_ENTRY_PREFIX}a`]: stored(older),
    [`${SKILL_LOG_ENTRY_PREFIX}b`]: stored(newer),
    [`${SKILL_LOG_ENTRY_PREFIX}gone`]: { s: 'i', n: '', t: 5 },
    [`${SKILL_LOG_ENTRY_PREFIX}bad`]: { s: 'i', n: 'not json', t: 5 },
  };
  const list = logEntriesFrom(entries);
  assert.deepEqual(
    list.map((entry) => entry.entryId),
    [`${SKILL_LOG_ENTRY_PREFIX}b`, `${SKILL_LOG_ENTRY_PREFIX}a`],
  );
  assert.equal(parseRecord(''), null);
});

/** Log entries made from [type, days ago, skill ids]. */
const logOf = (rows) =>
  rows.map(([type, daysAgo, ids]) => ({
    type,
    at: NOW - daysAgo * DAY,
    skills: ids.map((id) => ({ id })),
  }));

test('the tracker keeps when each skill was last logged, done and practised (SK-J)', () => {
  const log = logOf([
    [ENTRY_TYPE.JOB, 2, ['io']],
    [ENTRY_TYPE.SIMULATION, 1, ['io', 'bvm']],
    [ENTRY_TYPE.SCENARIO, 0, ['io']],
  ]);
  const activity = skillActivity(log);
  assert.equal(activity.io.lastAny, NOW);
  assert.equal(activity.io.lastReal, NOW - 2 * DAY);
  assert.equal(activity.bvm.lastReal, 0);
});

test('nudges: nothing for 3 months, or no real use for 6, longest first (SK-N)', () => {
  const month = AVERAGE_MONTH_MS / DAY;
  const log = logOf([
    [ENTRY_TYPE.JOB, 8.5 * month, ['needle']],
    [ENTRY_TYPE.SIMULATION, 10, ['bvm']],
    [ENTRY_TYPE.JOB, 6.5 * month, ['bvm']],
    [ENTRY_TYPE.SIMULATION, 7.5 * month, ['cric']],
    [ENTRY_TYPE.SIMULATION, 5, ['cric']],
    [ENTRY_TYPE.JOB, 3, ['iv']],
  ]);
  const nudges = needsAttention(skillActivity(log), NOW, skillsLogSettings);
  assert.deepEqual(
    nudges.map(({ key, kind }) => [key, kind]),
    [
      ['needle', 'refresh'],
      ['cric', 'real'],
      ['bvm', 'real'],
    ],
  );
  assert.equal(nudges[1].never, true, 'cric was never done on a patient');
  assert.equal(nudges[2].never, false);
});

test('times read as words', () => {
  assert.equal(timeAgo(0, NOW), 'never');
  assert.equal(timeAgo(NOW, NOW), 'today');
  assert.equal(timeAgo(NOW - DAY, NOW), 'yesterday');
  assert.equal(timeAgo(NOW - 5 * DAY, NOW), '5 days ago');
  assert.equal(timeAgo(NOW - 21 * DAY, NOW), '3 weeks ago');
  assert.equal(timeAgo(NOW - 100 * DAY, NOW), '3 months ago');
});

test('favourites: the three on the most jobs, once five jobs are logged (SK-AY)', () => {
  const any = () => true;
  const jobs = [
    [ENTRY_TYPE.JOB, 0, ['bvm', 'cric']],
    [ENTRY_TYPE.JOB, 1, ['ecg', 'iv']],
    [ENTRY_TYPE.JOB, 2, ['ecg', 'iv']],
    [ENTRY_TYPE.JOB, 3, ['ecg']],
  ];
  const practice = [ENTRY_TYPE.SIMULATION, 4, ['cric']];
  const four = logOf([...jobs, practice, practice]);
  assert.deepEqual(favouriteIds(four, 'skills', skillKey, any), [], 'four jobs and practice');
  const five = logOf([...jobs, [ENTRY_TYPE.JOB, 5, []], practice, practice]);
  assert.deepEqual(
    favouriteIds(five, 'skills', skillKey, any),
    ['ecg', 'iv', 'bvm'],
    'most jobs first, a tie to the newest, practice not counted',
  );
  const offered = (id) => id !== 'ecg';
  assert.deepEqual(favouriteIds(five, 'skills', skillKey, offered), ['iv', 'bvm', 'cric']);
});

const doseCards = buildQuizCards(guidelineData.sections, 'Medicines').filter((card) => card.isDose);
const cardOf = (id) => doseCards.find((card) => card.id === id);

test('a dose card names its indication and guideline (SK-G)', () => {
  const anaphylaxis = cardOf('cpg-14-3|dose-cpg-12-12');
  assert.equal(cardIndicationLabel(anaphylaxis), 'Anaphylaxis');
  assert.equal(cardGuidelineId(anaphylaxis), 'cpg-12-12');
  const adenosine = doseCards.find((card) => card.medicineId === 'cpg-14-2');
  assert.equal(cardIndicationLabel(adenosine), 'Usual dose');
  assert.equal(cardGuidelineId(adenosine), 'cpg-14-2');
});

/* ---------- Supervision levels, targets, stats, gaps (SK-W to SK-AD) ---------- */

const entryOf = (type, at, skills, extra = {}) => ({
  type,
  at,
  skills,
  meds: [],
  guidelines: [],
  ...extra,
});

test('a level is kept; supervised on a Job counts as done, witnessed as practice (owner, 21 Dec 2026)', () => {
  const draft = draftWith({ skills: [{ id: 'iv', attempts: 1, success: true, level: 'help' }] });
  assert.equal(syncedRecord(draft).skills[0].level, 'help');
  assert.equal(
    'level' in syncedRecord(draftWith({ skills: [{ id: 'iv', attempts: 1 }] })).skills[0],
    false,
  );
  const entries = [
    entryOf(ENTRY_TYPE.JOB, NOW - DAY, [
      { id: 'iv', attempts: 1, success: true, level: 'supervisor' },
    ]),
    entryOf(ENTRY_TYPE.JOB, NOW - 2 * DAY, [
      { id: 'iv', attempts: 1, success: true, level: 'observed' },
    ]),
    entryOf(ENTRY_TYPE.JOB, NOW - 3 * DAY, [
      { id: 'iv', attempts: 1, success: true, level: 'own' },
    ]),
  ];
  const iv = skillActivity(entries).iv;
  assert.equal(iv.lastReal, NOW - DAY, 'supervising it counts as doing it on a patient');
  assert.equal(iv.lastPractice, NOW - DAY);
  assert.equal(levelName('supervisor'), 'I supervised it');
  assert.equal(levelName('observed'), 'Witnessed');
  const witnessedOnly = skillActivity([entries[1]]).iv;
  assert.equal(witnessedOnly.lastReal, 0, 'witnessing is not done on a patient');
  assert.equal(witnessedOnly.lastAny, NOW - 2 * DAY, 'but it counts for recency');
});

test('others on a Job are kept with who did each skill; one not yours does not count (SK-AW)', () => {
  const people = [{ id: 'user-kim', name: 'Kim' }];
  const doers = [{ who: 'user-kim', by: '', attempts: 1, success: true }];
  const skill = {
    id: 'iv',
    attempts: 1,
    success: true,
    level: '',
    by: 'other',
    doers,
    witnesses: [],
  };
  const record = syncedRecord(draftWith({ people, skills: [skill] }));
  assert.deepEqual(record.people, people);
  assert.deepEqual(record.skills[0].doers, [[1, -1, 1, 1]]);
  assert.deepEqual(skillActivity([record]), {}, 'Kim’s alone');
  assert.deepEqual(skillNumbers([record]), []);
  const alone = syncedRecord(draftWith({ skills: [{ ...skill, by: 'me' }] }));
  assert.equal('people' in alone, false);
  assert.equal('doers' in alone.skills[0], false, 'on your own, as short as before');
  const older = parseRecord(JSON.stringify({ type: 'job', skills: [], partner: people[0] }));
  assert.equal(older.people[0].name, 'Kim', 'an older entry’s second person');
});

test('a long Job with several people stays inside an entry (SK-AW)', () => {
  const people = [1, 2, 3].map((n) => ({
    id: `3f2c9a10-55aa-4b7e-9c1d-00000000000${n}`,
    name: `Person ${n}`,
  }));
  const doers = people.map(({ id }) => ({ who: id, by: 'me', attempts: 1, success: true }));
  const skills = skillsList.slice(0, 20).map(({ id }) => ({
    id,
    attempts: 1,
    success: true,
    level: 'supervisor',
    by: 'other',
    doers,
    witnesses: [],
  }));
  const note = JSON.stringify(syncedRecord(draftWith({ people, skills })));
  assert.ok(note.length < MAX_ENTRY_NOTE_LENGTH, `${note.length} characters`);
});

test('entries are found by every word typed, in their skills and people (SK-AW)', () => {
  const entries = [{ names: ['IV cannulation', 'Kim Ngata'] }, { names: ['12-lead ECG', 'Kim'] }];
  const found = (text) => matchingEntries(entries, text, (entry) => entry.names).length;
  assert.equal(found(''), 2);
  assert.equal(found('kim'), 2);
  assert.equal(found('KIM cannul'), 1);
  assert.equal(found('kim splint'), 0);
});

test('the log settings keep what a hidden feature saved (the learning log’s target)', () => {
  const settings = parseLogSettings('{"targets":{"iv":3,"io":5},"learningTarget":{"hours":20}}');
  assert.deepEqual(settings.targets, { iv: 3 }, 'only periods on offer');
  assert.deepEqual(JSON.parse(logSettingsNote(settings)).learningTarget, { hours: 20 });
  assert.deepEqual(parseLogSettings('not json').targets, {});
});

test('a practice target is due after its months, and at once when never practised (SK-Z)', () => {
  const month = AVERAGE_MONTH_MS;
  const entries = [
    entryOf(ENTRY_TYPE.SIMULATION, NOW - 4 * month, [{ id: 'ett', attempts: 1, success: true }]),
    entryOf(ENTRY_TYPE.SCENARIO, NOW - DAY, [{ id: 'ett', attempts: 0, success: false }]),
    entryOf(ENTRY_TYPE.JOB, NOW - DAY, [{ id: 'cpr', attempts: 1, success: true }]),
  ];
  const activity = skillActivity(entries);
  const status = targetStatus(activity, { ett: 3, cpr: 3, cric: 6 }, NOW);
  assert.deepEqual(
    status.map(({ key, due, never }) => [key, due, never]),
    [
      ['ett', true, false],
      ['cpr', false, false],
      ['cric', true, true],
    ],
    'talking it through is not practice',
  );
  const nudges = needsAttention(activity, NOW, skillsLogSettings, { ett: 3, cric: 6 });
  assert.deepEqual(
    nudges.map(({ key, kind }) => [key, kind]),
    [
      ['cric', 'target'],
      ['ett', 'target'],
    ],
    'targets first, and a skill with a target due is not nudged twice',
  );
});

test('stats: entries in range, per month, success and first-attempt success (SK-AA)', () => {
  const entries = [
    entryOf(ENTRY_TYPE.JOB, NOW - DAY, [{ id: 'iv', attempts: 1, success: true }]),
    entryOf(ENTRY_TYPE.JOB, NOW - 40 * DAY, [{ id: 'iv', attempts: 3, success: true }]),
    entryOf(ENTRY_TYPE.SIMULATION, NOW - 400 * DAY, [{ id: 'iv', attempts: 2, success: false }]),
    entryOf(ENTRY_TYPE.SCENARIO, NOW - DAY, [{ id: 'iv', attempts: 0, success: false }]),
  ];
  assert.equal(entriesInRange(entries, NOW, 3).length, 3);
  assert.equal(entriesInRange(entries, NOW, 0).length, 4);
  assert.equal(entriesInRange(entries, NOW, 12).length, 3);
  const months = entriesPerMonth(entries, NOW, 3);
  assert.deepEqual(
    months.map((month) => month.month),
    ['2026-10', '2026-11', '2026-12'],
  );
  assert.equal(months[2].count, 2);
  const [iv] = skillNumbers(entries);
  assert.deepEqual(
    { times: iv.times, attempts: iv.attempts, successes: iv.successes, firstTime: iv.firstTime },
    { times: 3, attempts: 6, successes: 2, firstTime: 1 },
  );
  assert.equal(percentOf(2, 3), '67%');
  assert.equal(percentOf(0, 0), '–');
});

test('text that may identify someone is caught; clinical text is not (SK-AD)', () => {
  [
    'ABC 1234', // written together it is stopped, not asked about (nhiCheck.test.js)
    'ABC-1234',
    'ABC 12DE',
    'nhi: abc 1234',
    'born 12/03/1980',
    'DOB given',
    'called 021 123 4567',
    'Mrs Smith',
    '14 Queen Street',
  ].forEach((text) => assert.ok(identifierReason(text), text));
  [
    'Chest pain, STEMI',
    'GCS 14, BGL 5.6',
    '2 attempts at IO',
    'ETCO2 35',
    'Dr on scene',
    'Lt radius',
    'Dec2026',
    'DEC 2026',
    'TXA10mg',
    'TXA 1000',
    'ASA 3000 mg',
    'and 1000 mL',
  ].forEach((text) => assert.equal(identifierReason(text), '', text));
});

/* ---------- Indications from the drug's own guideline (SK-AG) ---------- */

const guidelineOf = (id) => guidelines.find((guideline) => guideline.id === id);
const cardsOf = (medicineId) => doseCards.filter((card) => card.medicineId === medicineId);
const choiceTexts = (choices) =>
  choices.map((choice) => [choice.indication, choice.cards.map(cardIndicationLabel)]);

test('a drug’s indications are the top points of its Indications heading, tidied', () => {
  assert.deepEqual(medicineIndications(guidelineOf('cpg-14-6')), ['Myocardial ischaemia', 'STEMI']);
  const [adenosine] = medicineIndications(guidelineOf('cpg-14-2'));
  assert.doesNotMatch(adenosine, /, and$/, 'no dangling "and"');
  assert.deepEqual(medicineIndications(null), []);
});

test('indication words: routes and severity left out, pain is analgesia', () => {
  assert.deepEqual(matchStems('IV bolus for analgesia'), ['analg']);
  assert.deepEqual(matchStems('Moderate to severe pain'), ['analg']);
  assert.deepEqual(matchStems('Adults with sustained VT'), ['sustai', 'tachy']);
});

test('an indication matches the dose cards sharing most words, or none', () => {
  const adrenaline = cardsOf('cpg-14-3');
  assert.deepEqual(matchingCards('Severe asthma', adrenaline).map(cardIndicationLabel), [
    'Exacerbation of Asthma',
  ]);
  assert.deepEqual(matchingCards('Myocardial ischaemia', cardsOf('cpg-14-6')), []);
});

test('each indication offers its cards; another level’s only is left out (SK-AG)', () => {
  const all = cardsOf('cpg-14-3');
  const paramedic = all.filter((card) => !/Bradycardia|Shock|COPD/.test(cardIndicationLabel(card)));
  const choices = indicationChoices(medicineIndications(guidelineOf('cpg-14-3')), paramedic, all);
  const texts = choices.map((choice) => choice.indication);
  assert.ok(texts.includes('Anaphylaxis'));
  assert.ok(!texts.some((text) => /Bradycardia/.test(text)), 'bradycardia is another level’s');
  assert.deepEqual(choiceTexts(choices).find(([text]) => text === 'Anaphylaxis')[1], [
    'Anaphylaxis',
  ]);
});

test('a drug with one usual dose offers it for every indication; RSI is left out', () => {
  const aspirin = cardsOf('cpg-14-6');
  assert.deepEqual(
    choiceTexts(indicationChoices(['Myocardial ischaemia', 'STEMI'], aspirin, aspirin)),
    [
      ['Myocardial ischaemia', ['Usual dose']],
      ['STEMI', ['Usual dose']],
    ],
  );
  const fentanyl = cardsOf('cpg-14-13');
  const fentanylChoices = indicationChoices(
    medicineIndications(guidelineOf('cpg-14-13')),
    fentanyl,
    fentanyl,
  );
  assert.ok(!fentanylChoices.some((choice) => /^Rapid sequence/.test(choice.indication)));
  const pain = fentanylChoices.find((choice) => choice.indication === 'Moderate to severe pain');
  assert.ok(pain.cards.length > 1, 'pain offers each route');
  assert.ok(pain.cards.every((card) => /analgesia/.test(cardIndicationLabel(card))));
});

test('a note is open once opened or written in, and only an empty one can be put away (SK-CB)', () => {
  const draft = { debriefNotes: [{ heading: 'What happened', text: '' }], quotes: [], notes: '' };
  ['debrief', 'quotes', 'notes', 'lesson'].forEach((field) => {
    assert.equal(isNoteOpen(draft, field), false, field);
    assert.equal(isNoteOpen({ ...draft, [`${field}Open`]: true }, field), true, field);
  });
  assert.equal(isNoteOpen({ ...draft, notes: 'Long carry', notesOpen: false }, 'notes'), true);
  assert.equal(canCloseNote({ ...draft, notes: 'Long carry' }, 'notes'), false);
  assert.equal(canCloseNote({ ...draft, quotes: [{ text: 'Ouch' }] }, 'quotes'), false);
  assert.equal(canCloseNote({ ...draft, debriefing: true }, 'debrief'), false, 'shared');
});
