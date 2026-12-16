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
  lastRole,
  levelForRole,
  skillActivity,
  typeTotals,
  needsAttention,
  timeAgo,
  recentIds,
  cardGuidelineId,
  cardIndicationLabel,
  adultDoseLines,
  paediatricDoseTables,
  childDoseLines,
  takesChildDoses,
} from '../src/skillsLog.js';
import {
  SKILL_LOG_ENTRY_PREFIX,
  ENTRY_TYPE,
  AVERAGE_MONTH_MS,
  PAEDIATRIC_DOSES_GUIDELINE,
  CHILD_AGE_BANDS,
} from '../src/constants.js';

const guidelines = flattenGuidelines(guidelineData);
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 17);

/** A form draft with the given changes. */
const draftWith = (changes) => ({
  type: ENTRY_TYPE.JOB,
  at: NOW,
  role: 'paramedic',
  crew: 'oncare',
  mentor: false,
  setting: '',
  assessor: false,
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

test('a Job keeps its skills, medicines and role but never the patient (SK-K)', () => {
  const draft = draftWith({
    skills: [{ id: 'iv', attempts: 2, success: true, complication: '' }],
    meds: [{ card: 'x', medicine: 'Fentanyl', indication: 'Pain', dose: '50 mcg IV' }],
  });
  const record = syncedRecord(draft);
  assert.equal(record.role, 'paramedic');
  assert.equal(record.crew, 'oncare');
  assert.equal(record.skills[0].id, 'iv');
  assert.equal(record.meds[0].dose, '50 mcg IV');
  assert.equal(record.patient, undefined);
  assert.doesNotMatch(JSON.stringify(record), /Chest pain|40-64/);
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

test('free text is cut, and a skill not on the list is kept by name', () => {
  const record = syncedRecord(
    draftWith({ skills: [{ name: 'Wound glue', attempts: 1, complication: 'x'.repeat(500) }] }),
  );
  assert.equal(record.skills[0].name, 'Wound glue');
  assert.equal(record.skills[0].complication.length, 200);
  assert.equal(skillKey(record.skills[0]), 'free:wound glue');
});

test('entries read back newest first; deleted or foreign notes are skipped', () => {
  const older = draftWith({ at: NOW - DAY, role: 'icp' });
  const newer = draftWith({ at: NOW, role: 'ccp' });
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
  assert.equal(lastRole(list), 'ccp');
  assert.equal(lastRole([]), 'paramedic');
  assert.equal(parseRecord(''), null);
});

test('roles work in their 1.1 column; graduates and ECPs in Paramedic (SK-P)', () => {
  assert.equal(levelForRole('graduate'), 'Paramedic');
  assert.equal(levelForRole('ecp'), 'Paramedic');
  assert.equal(levelForRole('icp'), 'ICP');
  assert.equal(levelForRole('nobody'), 'Paramedic');
});

/** Log entries made from [type, days ago, skill ids]. */
const logOf = (rows) =>
  rows.map(([type, daysAgo, ids]) => ({
    type,
    at: NOW - daysAgo * DAY,
    skills: ids.map((id) => ({ id })),
  }));

test('the tracker counts each type apart and keeps the last real use (SK-J)', () => {
  const log = logOf([
    [ENTRY_TYPE.JOB, 2, ['io']],
    [ENTRY_TYPE.SIMULATION, 1, ['io', 'bvm']],
    [ENTRY_TYPE.SCENARIO, 0, ['io']],
  ]);
  const activity = skillActivity(log);
  assert.deepEqual(activity.io.counts, { job: 1, scenario: 1, sim: 1 });
  assert.equal(activity.io.lastAny, NOW);
  assert.equal(activity.io.lastReal, NOW - 2 * DAY);
  assert.equal(activity.bvm.lastReal, 0);
  assert.deepEqual(typeTotals(log), { job: 1, scenario: 1, sim: 2 });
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

test('recent picks come newest first without repeats', () => {
  const log = logOf([
    [ENTRY_TYPE.JOB, 0, ['iv', 'ecg']],
    [ENTRY_TYPE.JOB, 1, ['ecg', 'bvm']],
  ]);
  assert.deepEqual(recentIds(log, 'skills', skillKey, 5), ['iv', 'ecg', 'bvm']);
  assert.deepEqual(recentIds(log, 'skills', skillKey, 2), ['iv', 'ecg']);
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

test('adult dose lines are the lines with a dose that the level may give', () => {
  const card = cardOf('cpg-14-3|dose-cpg-12-12');
  const lines = adultDoseLines(card);
  assert.ok(lines.includes('Administer 0.5 mg IM for an adult.'));
  const icpOnly = card.answerBlocks.map(() => ['ICP']);
  assert.deepEqual(adultDoseLines({ ...card, otherLevelLines: icpOnly }), []);
});

test('a child dose comes from the 7.2 table of their band; 14-15 has none', () => {
  const tables = paediatricDoseTables(guidelines.find((g) => g.id === PAEDIATRIC_DOSES_GUIDELINE));
  CHILD_AGE_BANDS.filter((band) => band.table).forEach((band) =>
    assert.ok(tables[band.table] && tables[band.table].length > 10, `table for ${band.table}`),
  );
  const oneYear = childDoseLines(tables, '1', 'Adrenaline');
  assert.ok(oneYear.includes('Adrenaline IM: 0.1 mg (0.1 ml (undiluted))'), oneYear.join('\n'));
  assert.ok(
    childDoseLines(tables, '2-5', 'Lignocaine 1%').some((line) => /lignocaine IO/.test(line)),
  );
  assert.deepEqual(childDoseLines(tables, '14-15', 'Adrenaline'), []);
  assert.ok(takesChildDoses({ ageBand: 'child', childBand: '1' }));
  assert.ok(!takesChildDoses({ ageBand: 'child', childBand: '14-15' }));
  assert.ok(!takesChildDoses({ ageBand: '25-39' }));
});
