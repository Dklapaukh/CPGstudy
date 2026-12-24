/*
 * Draw up the dose (feature 38): the hand-written doses against the guidelines they came from, the
 * syringe's marks, the practice levels, the round and the marking.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guidelineData } from '../content/guidelines.js';
import { preparations, drawUpDoses } from '../content/dose-volumes.js';
import {
  practiceLevelOverrides,
  practiceLevelLineOverrides,
} from '../content/practice-level-overrides.js';
import { flattenGuidelines } from '../src/logic.js';
import { blockText } from '../src/quizDoses.js';
import { readPracticeLevelTable, medicineGrants, rsiLevels } from '../src/practiceLevels.js';
import { ATP_GUIDELINE_ID, QUIZ_SECTION_NAME, BLOCK } from '../src/constants.js';
import { seededRandom } from '../src/questionEdits.js';
import {
  SYRINGE_SIZES,
  currentDoses,
  dosesForLevel,
  dosePatients,
  possibleScales,
  amountAt,
  volumeOf,
  drawUpQuestion,
  repeatQuestion,
  mixedDoses,
  answerMarks,
  isRightPreparation,
  preparationUsed,
  missText,
  doseText,
} from '../src/drawUp.js';

const guidelines = flattenGuidelines(guidelineData);
const byId = (id) => drawUpDoses.find((dose) => dose.id === id);
const pageOf = (number) => guidelines.find((guideline) => guideline.n === number);
const questionOf = (id, random = seededRandom('draw')) =>
  drawUpQuestion(byId(id), preparations, random);

const table = readPracticeLevelTable(guidelines.find(({ id }) => id === ATP_GUIDELINE_ID));
const access = {
  levels: table.levels,
  grantsByMedicine: medicineGrants(
    guidelines.filter((guideline) => guideline.sec === QUIZ_SECTION_NAME),
    table,
    practiceLevelOverrides,
  ),
  rsiLevels: rsiLevels(table),
  lineOverrides: practiceLevelLineOverrides,
};
const idsAt = (level) => dosesForLevel(drawUpDoses, level, access).map((dose) => dose.id);

test('every dose and preparation is still worded as in the guideline it names', () => {
  const kept = new Set(currentDoses(drawUpDoses, preparations, guidelines));
  const changed = drawUpDoses.filter((dose) => !kept.has(dose)).map((dose) => dose.id);
  assert.deepEqual(changed, [], 'check these against the guideline (docs/draw-up.md)');
});

test('a dose whose guideline line has changed is left out', () => {
  const edited = guidelines.map((guideline) =>
    guideline.n === '14.7'
      ? { ...guideline, b: [[BLOCK.BULLET, '0.5 mg for an adult.', 1]] }
      : guideline,
  );
  const ids = currentDoses(drawUpDoses, preparations, edited).map((dose) => dose.id);
  const atropine = ['atropine-bradycardia', 'atropine-organophosphate']; // one ampoule line
  assert.deepEqual(
    drawUpDoses.map((dose) => dose.id).filter((id) => !ids.includes(id)),
    atropine,
  );
});

test('ids are unique, every preparation is used and each dose is for its own medicine', () => {
  assert.equal(new Set(drawUpDoses.map((dose) => dose.id)).size, drawUpDoses.length);
  const used = new Set(drawUpDoses.map((dose) => dose.prep));
  assert.deepEqual(
    Object.keys(preparations).filter((name) => !used.has(name)),
    [],
  );
  for (const dose of drawUpDoses) {
    assert.ok(preparations[dose.prep], dose.id);
    const medicine = guidelines.find((guideline) => guideline.id === dose.medicineId);
    assert.equal(medicine.sec, QUIZ_SECTION_NAME, dose.id);
  }
});

test('a fixed amount is written in the line it came from', () => {
  // Halving is in words: "Halve the dose if the patient is frail".
  const inWords = ['fentanyl-in-frail'];
  for (const dose of drawUpDoses.filter((each) => each.amount && !inWords.includes(each.id))) {
    const amount = new RegExp(
      `(^|[^\\d.])${String(dose.amount).replace('.', '\\.')} ?${dose.unit}\\b`,
    );
    assert.match(dose.lines.join(' '), amount, dose.id);
  }
  assert.equal(byId('fentanyl-in-frail').amount, byId('fentanyl-in').amount / 2);
});

test('a strength agrees with the "x in y ml" or "x/ml" its preparation shows', () => {
  const IN_ML = {
    g: { mg: 1000, g: 1 },
    mg: { mg: 1 },
    mcg: { mcg: 1 },
    mmol: { mmol: 1 },
    units: { units: 1 },
  };
  let checked = 0;
  for (const dose of drawUpDoses) {
    const prep = preparations[dose.prep];
    const match =
      /([\d.]+) (mg|g|mcg|mmol|units)(?: \([^)]*\))? in ([\d.]+) ml/.exec(prep.shown) ||
      /([\d.]+) (mg|mcg)()\/ml/.exec(prep.shown);
    const factor = match && (IN_ML[dose.unit] || {})[match[2]];
    if (!factor) {
      if (match && dose.unit === 'mg' && match[2] === 'g') {
        assert.equal(prep.strength, (Number(match[1]) * 1000) / Number(match[3]), dose.id);
        checked++;
      }
      continue;
    }
    const strength = Number(match[1]) / Number(match[3] || 1) / factor;
    assert.ok(Math.abs(prep.strength - strength) < 1e-9, `${dose.id}: ${prep.shown}`);
    checked++;
  }
  assert.ok(checked > 45, `${checked} checked`);
});

test('a volume the guideline gives itself is the volume worked out', () => {
  const given = {
    'adrenaline-iv-bolus': 10,
    'adrenaline-epistaxis': 2,
    'enoxaparin-iv': 3,
    'fentanyl-ketamine-sedation': 5,
    'lignocaine-io': 5,
    'tranexamic-epistaxis': 2,
    cefazolin: 10,
    'ceftriaxone-iv': 10,
    'ceftriaxone-im': 5,
  };
  for (const [id, volume] of Object.entries(given)) {
    const dose = byId(id);
    assert.equal(volumeOf(dose.amount, preparations[dose.prep]), volume, id);
  }
});

/** The rows of a guideline's first table without its column headings. */
const doseRows = (number) =>
  pageOf(number)
    .b.find((block) => block[0] === BLOCK.TABLE)[1]
    .filter((row) => !row.some((cell) => cell?.h));

/** The rows of a guideline's dose table as lists of numbers after the first cell. */
const tableNumbers = (number) =>
  doseRows(number).map((row) => row.slice(1).map((cell) => parseFloat(cell.t)));

test('the age and weight tables match the guideline: doses and volumes (14.12, 14.45)', () => {
  for (const [number, name] of [
    ['14.12', 'enoxaparin-sc'],
    ['14.45', 'tenecteplase'],
  ]) {
    const rows = tableNumbers(number);
    for (const [column, age] of [
      [0, 'under-75'],
      [2, 'over-75'],
    ]) {
      const dose = byId(`${name}-${age}`);
      const written = dosePatients(dose).map(({ amount }) => [
        amount,
        volumeOf(amount, preparations[dose.prep]),
      ]);
      assert.deepEqual(
        written,
        rows.map((row) => row.slice(column, column + 2)),
        dose.id,
      );
    }
  }
});

test('RSI doses worked out by weight match the 9.3 table', () => {
  const rows = {
    'Ketamine (1 mg/kg)': 'ketamine-rsi-shock',
    'Ketamine (2 mg/kg)': 'ketamine-rsi',
    Rocuronium: 'rocuronium-rsi',
  };
  for (const row of doseRows('9.3')) {
    const name = blockText([BLOCK.BULLET, row[0].t, 1]);
    if (name === 'Suxamethonium') continue; // retired (content/retired-medicines.js)
    if (name.startsWith('Fentanyl')) continue; // not in this activity (DU-M)
    const id = rows[name];
    const amounts = dosePatients(byId(id)).map(({ amount }) => amount);
    assert.deepEqual(
      amounts,
      row.slice(1).map((cell) => parseFloat(cell.t)),
      id,
    );
  }
});

test('doses by weight stop at the maximum and round as the guideline says', () => {
  const amounts = (id) => dosePatients(byId(id)).map(({ amount }) => amount);
  assert.deepEqual(amounts('ketamine-analgesia-iv'), [10, 12, 14, 16, 18, 20]);
  assert.deepEqual(amounts('ketamine-disturbance-im'), [300, 300, 400, 400, 400]);
  assert.equal(dosePatients(byId('ketamine-rsi'))[0].who, 'Adult, 50 kg');
});

test('every amount is on a mark that real syringes have, of the smallest that show it (DU-I, F25)', () => {
  const realMarks = { 1: [0.01], 3: [0.1], 5: [0.2], 10: [0.2, 0.5], 20: [1], 50: [1] }; // ml
  for (const dose of drawUpDoses) {
    const prep = preparations[dose.prep];
    for (const { amount } of dosePatients(dose)) {
      const scales = possibleScales(amount, prep);
      const allowed = prep.syringes || SYRINGE_SIZES;
      const sizes = new Set(scales.map((scale) => scale.size));
      assert.ok(sizes.size >= 1 && sizes.size <= 2, `${dose.id} ${amount}: one or two sizes`);
      for (const scale of scales) {
        assert.ok(allowed.includes(scale.size), `${dose.id}: ${scale.size} ml`);
        const everyMl = scale.step / prep.strength;
        assert.ok(
          realMarks[scale.size].some((real) => Math.abs(real - everyMl) < 1e-6),
          `${dose.id}: a ${scale.size} ml syringe is not marked every ${everyMl} ml`,
        );
        const full = amountAt(scale, scale.count);
        assert.ok(Math.abs(full - scale.size * prep.strength) < 1e-6, 'marked to the top');
        assert.equal(scale.count % scale.labelEvery, 0, 'the top mark has a label');
        assert.equal(amountAt(scale, answerMarks({ amount, scale })), amount, dose.id);
        for (let mark = 0; mark <= scale.count; mark += scale.labelEvery) {
          const label = String(amountAt(scale, mark));
          assert.ok(label.length <= 5, `${dose.id}: the label ${label} is short`);
        }
      }
    }
  }
});

test('a 10 ml dose can fill a 10 ml syringe to the top', () => {
  const scales = possibleScales(100, preparations.rocuronium);
  assert.deepEqual([...new Set(scales.map((scale) => scale.size))], [10, 20]);
  const tenMl = scales.find((scale) => scale.size === 10);
  assert.equal(answerMarks({ amount: 100, scale: tenMl }), tenMl.count);
});

test('practice levels follow CPG 1.1', () => {
  assert.deepEqual(idsAt('EMT'), [
    'adrenaline-anaphylaxis-im',
    'adrenaline-asthma-im',
    'adrenaline-epistaxis',
    'ondansetron-im',
  ]);
  const paramedic = idsAt('Paramedic');
  for (const id of ['adrenaline-arrest', 'midazolam-eclampsia-iv', 'ketamine-analgesia-iv'])
    assert.ok(paramedic.includes(id), id);
  for (const id of [
    'adrenaline-iv-bolus',
    'midazolam-copd',
    'ketamine-dissociation-iv',
    'ketamine-disturbance-im',
    'fentanyl-ketamine-sedation',
    'atropine-bradycardia',
    'atropine-organophosphate',
    'rocuronium-post-intubation',
  ])
    assert.ok(!paramedic.includes(id), id);
  assert.ok(idsAt('ICP').includes('fentanyl-ketamine-sedation'));
  assert.deepEqual(
    idsAt('ICP').filter((id) => /rsi/.test(id)),
    [],
  );
  assert.equal(idsAt('CCP').length, drawUpDoses.length);
});

test('a mixed round takes one dose of each medicine before a second of any', () => {
  const round = mixedDoses(drawUpDoses, 10, seededRandom('mixed'));
  assert.equal(new Set(round.map((dose) => dose.medicineId)).size, 10);
  const small = drawUpDoses.filter((dose) => idsAt('EMT').includes(dose.id));
  assert.equal(mixedDoses(small, 10, Math.random).length, small.length, 'no dose twice');
});

test('the preparation is asked for every dose, diluted or not (DU-J)', () => {
  for (const { id } of drawUpDoses) {
    const question = questionOf(id);
    assert.equal(new Set(question.options).size, 3, id);
    const { shown, alsoRight, wrong } = question.prep;
    question.options.forEach((option, index) => {
      const expected = option === shown || option === alsoRight;
      assert.equal(isRightPreparation(question, index), expected, `${id}: ${option}`);
      assert.equal(wrong.includes(option), !expected, `${id}: ${option}`);
    });
  }
});

test('magnesium for asthma is right diluted or given as it is, and the syringe says which (DU-L)', () => {
  const question = questionOf('magnesium-asthma');
  const { shown, alsoRight, wrong, lines } = question.prep;
  const indexOf = (option) => question.options.indexOf(option);
  assert.match(lines[0], /\(if required\)$/);
  assert.ok(isRightPreparation(question, indexOf(shown)));
  assert.ok(isRightPreparation(question, indexOf(alsoRight)));
  assert.equal(preparationUsed(question, indexOf(alsoRight)), alsoRight);
  assert.equal(preparationUsed(question, indexOf(wrong[0])), shown);
});

test('fentanyl for RSI is not asked, atropine for organophosphate poisoning is (DU-M, DU-N)', () => {
  assert.equal(byId('fentanyl-rsi'), undefined);
  const atropine = byId('atropine-organophosphate');
  assert.equal(volumeOf(atropine.amount, preparations[atropine.prep]), 2);
});

test('a repeat keeps the patient and the amount', () => {
  const question = questionOf('ketamine-rsi');
  const again = repeatQuestion(question, Math.random);
  assert.equal(again.who, question.who);
  assert.equal(again.amount, question.amount);
  assert.ok(again.isRepeat && !question.isRepeat);
  assert.deepEqual([...again.options].sort(), [...question.options].sort());
});

test('a miss is described in words', () => {
  const question = {
    dose: byId('adrenaline-anaphylaxis-im'),
    prep: preparations.adrenaline,
    amount: 0.5,
    scale: { step: 0.05, count: 24, labelEvery: 2 },
  };
  assert.equal(missText(question, 1), 'a tenth of the dose');
  assert.equal(missText(question, 5), 'half the dose');
  assert.equal(missText(question, 20), 'double the dose');
  assert.equal(missText(question, 12), '0.1 mg too much');
  assert.equal(doseText(0.5, question), '0.5 mg (0.5 ml)');
  assert.equal(doseText(20, questionOf('ropivacaine-block')), '20 ml');
});

// Titles that say where a line is, not when its dose is given.
const PLACE_TITLES = [
  'Dosage',
  'Subsequent actions',
  'RSI procedure',
  'Additional information',
  'Choice and dosing of medicines',
];

test('a dose only for one situation says which, as its guideline does (T2, 23 Dec 2026)', () => {
  // The guideline's title above a line: a heading or an unindented line of a few words.
  const titleAbove = (page, line) => {
    let title = '';
    for (const block of pageOf(page).b) {
      const text = blockText(block);
      const isTitle = block[0] === BLOCK.HEADING || (block[0] === BLOCK.PARAGRAPH && !block[2]);
      if (isTitle && !text.includes(line)) title = text.length > 90 ? '' : text;
      if (text.includes(line)) return title;
    }
    return '';
  };
  drawUpDoses.forEach((dose) => {
    const titles = dose.lines.map((line) => titleAbove(dose.page, line));
    const situations = titles.filter((title) => title && !PLACE_TITLES.includes(title));
    assert.deepEqual([...new Set(situations)], dose.situation ? [dose.situation] : [], dose.id);
  });
  assert.match(byId('adrenaline-pea-second').indication, /anaphylaxis/);
  assert.match(byId('adrenaline-pea-third').indication, /anaphylaxis/);
});
