/*
 * Medicine test (medicineTest.js): question styles by topic, wrong answers and marking, on the
 * real quiz cards (counts and shapes only, no guideline text in the output).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guidelineData } from '../content/guidelines.js';
import { flattenGuidelines } from '../src/logic.js';
import { buildQuizCards, tableNames } from '../src/quizCards.js';
import {
  buildMedicineTest,
  isRightAnswer,
  TEST_KIND,
  bestScoreKey,
  parseBestScores,
  withTestScore,
  tickOptionPool,
  testLevelOptions,
} from '../src/medicineTest.js';
import { namesMedicine } from '../src/quizDoses.js';
import { QUIZ_SECTION_NAME } from '../src/constants.js';
import { seededRandom } from '../src/questionEdits.js';
import { isChecked, isWrongFor } from '../src/medicineTestChecks.js';
import { medicineTestChecks } from '../content/medicine-test-checks.js';

const allCards = buildQuizCards(guidelineData.sections, QUIZ_SECTION_NAME);
const guidelines = flattenGuidelines(guidelineData);
const medicineIds = [...new Set(allCards.map((card) => card.medicineId))];
const titleOf = (id) => guidelines.find((guideline) => guideline.id === id).t;
const namesById = Object.fromEntries(medicineIds.map((id) => [id, tableNames(titleOf(id))]));
const allNames = Object.values(namesById).flat();

/** The test of one medicine, by the start of its title. */
function testOf(titleStart, random = Math.random) {
  const id = medicineIds.find((each) => titleOf(each).startsWith(titleStart));
  const testCards = allCards.filter((card) => card.medicineId === id);
  return buildMedicineTest({ testCards, allCards, medicineName: titleOf(id), namesById }, random);
}

test('Adrenaline: indications are tick-all, doses are one of four values', () => {
  const questions = testOf('Adrenaline');
  const indications = questions.find((question) => question.prompt.startsWith('Indications'));
  assert.equal(indications.kind, TEST_KIND.TICK);
  assert.equal(indications.options.length, 5);
  assert.ok(indications.rightIndexes.length >= 1 && indications.rightIndexes.length <= 3);
  const doses = questions.filter((question) => /Dose: which is right\?$/.test(question.prompt));
  assert.ok(doses.length >= 10, `${doses.length} dose questions`);
  for (const dose of doses) {
    assert.equal(dose.kind, TEST_KIND.CHOICE);
    assert.equal(dose.options.length, 4);
    assert.equal(new Set(dose.options).size, 4, 'four different values');
    assert.ok(dose.options.includes(dose.answer));
    assert.ok(!dose.prompt.startsWith('Adrenaline'), 'the medicine is named once, at the top');
  }
});

/** A text's letters and numbers only, as a reader would compare two options (1.2 is not 12). */
const withoutPunctuation = (text) =>
  text
    .toLowerCase()
    .replace(/(?<=\d)\.(?=\d)/g, 'point')
    .replace(/[^a-z0-9%]/g, '');

test('a wrong option never matches a right one apart from punctuation (Aspirin: "STEMI." and "STEMI")', () => {
  const isAspirin = (id) => titleOf(id).startsWith('Aspirin');
  for (const id of medicineIds) {
    const rounds = isAspirin(id) ? 60 : 4;
    const testCards = allCards.filter((card) => card.medicineId === id);
    const asked = { testCards, allCards, medicineName: titleOf(id), namesById };
    for (let round = 0; round < rounds; round++) {
      for (const question of buildMedicineTest(asked, seededRandom(`${id}-${round}`))) {
        const texts = question.options.map(withoutPunctuation);
        const place = `${titleOf(id)}, ${question.prompt}`;
        assert.equal(new Set(texts).size, texts.length, `${place}: two options read the same`);
      }
    }
  }
});

test('every medicine gets a test; options are short and wrong ones name no medicine', () => {
  for (const id of medicineIds) {
    const testCards = allCards.filter((card) => card.medicineId === id);
    const questions = buildMedicineTest(
      { testCards, allCards, medicineName: titleOf(id), namesById },
      Math.random,
    );
    assert.ok(questions.length > 0, titleOf(id));
    for (const question of questions) {
      // A point kept whole with its conditions (one per line) may be up to 300 characters.
      const limit = (option) => (option.includes('\n') ? 300 : 140);
      assert.ok(question.options.every((option) => option.length <= limit(option)));
      const wrong =
        question.kind === TEST_KIND.TICK
          ? question.options.filter((_, index) => !question.rightIndexes.includes(index))
          : question.options.filter((option) => option !== question.answer);
      if (question.before === undefined) {
        assert.ok(wrong.every((option) => !namesMedicine(option, allNames)));
      }
    }
  }
});

// A point cut off from the lines under it ends in "and", "or" or a colon (6 Dec 2026: an
// Adenosine indication ended "150/minute, and"). No complete point in the cards ends that way.
const CUT_OFF_ENDING = /(:|\band|\bor)\s*$/i;

// Checks every possible tick option once (was 20 random tests per medicine, about 10 s).
test('no tick option is a point cut off from the conditions under it', () => {
  const pool = tickOptionPool(allCards);
  assert.ok(pool.length > 300, `${pool.length} tick options`);
  assert.deepEqual(
    pool.filter((option) => CUT_OFF_ENDING.test(option)),
    [],
  );
});

test('a point with conditions under it is asked whole: Adenosine SVT with its two conditions', () => {
  for (let run = 0; run < 20; run += 1) {
    const indications = testOf('Adenosine').find((each) => each.prompt.startsWith('Indications'));
    const svt = indications.options.find((option) => option.includes('150/minute'));
    if (!svt) continue;
    assert.match(svt, /150\/minute, and\nThe patient is not severely compromised, and\n/);
    assert.match(svt, /two Valsalva manoeuvres\.$/);
    return;
  }
  assert.fail('the SVT point was never offered in 20 tests');
});

test('mechanism answers do not give the medicine away by name', () => {
  const mechanism = testOf('Adrenaline').find((question) => question.prompt.startsWith('Mech'));
  assert.ok(mechanism);
  assert.ok(mechanism.options.every((option) => !namesMedicine(option, allNames)));
});

test('isRightAnswer needs exactly the right points ticked, or the right choice', () => {
  const tick = { kind: TEST_KIND.TICK, options: ['a', 'b', 'c'], rightIndexes: [0, 2] };
  assert.equal(isRightAnswer(tick, [2, 0]), true);
  assert.equal(isRightAnswer(tick, [0]), false);
  assert.equal(isRightAnswer(tick, [0, 1, 2]), false);
  const choice = { kind: TEST_KIND.CHOICE, options: ['1 mg', '10 mg'], answer: '1 mg' };
  assert.equal(isRightAnswer(choice, 0), true);
  assert.equal(isRightAnswer(choice, 1), false);
});

test('best scores are kept per practice level and only replaced by a score as good or better', () => {
  assert.deepEqual(parseBestScores('not json'), {});
  assert.deepEqual(parseBestScores('{"levels":{"EMT":{"best":"x"}}}'), {}, 'not a number');
  const first = withTestScore({}, bestScoreKey(''), 60, 1);
  assert.deepEqual(first, { scores: { all: { best: 60, at: 1 } }, isBest: true });
  const lower = withTestScore(first.scores, 'all', 50, 2);
  assert.equal(lower.isBest, false);
  assert.equal(lower.scores.all.best, 60);
  const otherLevel = withTestScore(first.scores, bestScoreKey('EMT'), 40, 3);
  assert.deepEqual(Object.keys(otherLevel.scores).sort(), ['EMT', 'all']);
  const saved = JSON.stringify({ levels: otherLevel.scores });
  assert.deepEqual(parseBestScores(saved), otherLevel.scores);
});

test('testLevelOptions: one test per different set of cards, with the learner’s level marked (MT-J)', () => {
  const card = (id, otherLevelLines) => ({ id, otherLevelLines });
  const all = [card('a'), card('b'), card('c')];
  const cardsByLevel = {
    EMT: [],
    Paramedic: [card('a'), card('b', [null, ['ICP']])],
    ICP: all,
    CCP: all,
  };
  assert.deepEqual(testLevelOptions({ cardsByLevel, allCards: all, ownLevel: 'EMT' }), [
    { levels: ['Paramedic'], level: 'Paramedic', count: 2, isOwn: false },
    { levels: ['ICP', 'CCP'], level: 'ICP', count: 3, isOwn: false },
  ]);
  const fromParamedic = testLevelOptions({ cardsByLevel, allCards: all, ownLevel: 'Paramedic' });
  assert.deepEqual(fromParamedic[0], {
    levels: ['Paramedic'],
    level: 'Paramedic',
    count: 2,
    isOwn: true,
  });
  assert.equal(testLevelOptions({ cardsByLevel, allCards: all, ownLevel: 'ICP' }), null, 'has all');
  assert.equal(testLevelOptions({ cardsByLevel, allCards: all, ownLevel: '' }), null, 'all chosen');
  // Same count, different lines: two tests. No level has every card: all of them last.
  const split = { EMT: [card('a', [['ICP']])], ICP: [card('a')], CCP: [card('b')] };
  assert.deepEqual(
    testLevelOptions({ cardsByLevel: split, allCards: [card('a'), card('b')], ownLevel: 'ICP' }),
    [
      { levels: ['EMT'], level: 'EMT', count: 1, isOwn: false },
      { levels: ['ICP'], level: 'ICP', count: 1, isOwn: true },
      { levels: ['CCP'], level: 'CCP', count: 1, isOwn: false },
      { levels: [], level: '', count: 2, isOwn: false },
    ],
  );
});

test('length gives the right answer away rarely: wrong answers are of similar length (UR-J)', () => {
  const random = seededRandom('ur-j');
  let questions = 0;
  let longestRight = 0;
  for (let run = 0; run < 5; run++) {
    for (const id of medicineIds) {
      const testCards = allCards.filter((card) => card.medicineId === id);
      const made = buildMedicineTest(
        { testCards, allCards, medicineName: titleOf(id), namesById },
        random,
      );
      for (const question of made.filter((each) => each.kind === TEST_KIND.TICK)) {
        questions++;
        const lengths = question.options.map((option) => option.length);
        const [longest, next] = [...lengths].sort((a, b) => b - a);
        const isClearlyLongest = longest >= 1.5 * next; // stands out on the screen
        if (isClearlyLongest && question.rightIndexes.includes(lengths.indexOf(longest))) {
          longestRight++;
        }
      }
    }
  }
  // Before UR-J about 14% of tick questions had one clearly longest option that was right.
  assert.ok(longestRight / questions < 0.06, `${longestRight} of ${questions}`);
});

/* ---------- Wrong answers checked by hand (F1, MT-L) ---------- */

/** Every wrong option the test of one medicine gives over many plays, by topic question. */
function wrongOptionsOf(titleStart, promptStart) {
  const wrong = new Set();
  const random = seededRandom(`wrong options ${titleStart} ${promptStart}`);
  for (let play = 0; play < 200; play++) {
    const question = testOf(titleStart, random).find((each) => each.prompt.startsWith(promptStart));
    if (question.kind === TEST_KIND.CHOICE) {
      question.options.filter((option) => option !== question.answer).forEach((o) => wrong.add(o));
    } else {
      question.options.forEach((option, index) => {
        if (!question.rightIndexes.includes(index)) wrong.add(option);
      });
    }
  }
  return [...wrong];
}

test('a point that is true of the medicine is never a wrong answer (F1)', () => {
  // Tramadol is not given under 12, so "under one year" is true of it.
  const tramadol = wrongOptionsOf('Tramadol', 'Contraindications');
  assert.ok(tramadol.length >= 9, `${tramadol.length} wrong answers to choose from`);
  assert.deepEqual(
    tramadol.filter((option) => /age|pregnan|serotonin/i.test(option)),
    [],
  );
  // The fibrinolytic therapy checklist is one of Clopidogrel's cautions.
  assert.deepEqual(
    wrongOptionsOf('Clopidogrel', 'Cautions').filter((option) => /TIA|stroke|CPR/.test(option)),
    [],
  );
  assert.deepEqual(
    wrongOptionsOf('Clopidogrel', 'Mechanism').filter((option) => /antiplatelet/.test(option)),
    [],
  );
});

test('every medicine on the checked list is a medicine guideline', () => {
  const titles = new Set(medicineIds.map(titleOf));
  const named = Object.values(medicineTestChecks)
    .flat()
    .flatMap((entry) => (entry.notFor || []).flatMap(({ medicines }) => medicines));
  assert.deepEqual(
    [...new Set(named)].filter((name) => !titles.has(name)),
    [],
  );
});

test('a point nobody has checked is never borrowed; the new ones are named', (t) => {
  assert.equal(isWrongFor('cautions', 'A new caution nobody has read.', 'Tramadol'), false);
  const topics = ['indications', 'contraindications', 'cautions', 'adverse'];
  const waiting = topics.flatMap((topic) =>
    tickOptionPool(allCards.filter((card) => card.key === topic))
      .filter((point) => !namesMedicine(point, allNames) && !isChecked(topic, point))
      .map((point) => `${topic}: ${point}`),
  );
  // Not a failure: a guideline update must still publish. The point is simply not borrowed.
  waiting.forEach((point) => t.diagnostic(`Not checked yet, so never a wrong answer: ${point}`));
});

test('a dose question shows its situation and never marks the card’s other doses wrong', () => {
  const askedOf = (medicine, cardId, line) => {
    const testCards = allCards.filter((card) => card.id === cardId);
    const namesById = Object.fromEntries(
      flattenGuidelines(guidelineData).map((guideline) => [guideline.id, tableNames(guideline.t)]),
    );
    return Array.from({ length: 60 }, (_, seed) =>
      buildMedicineTest(
        { testCards, allCards, medicineName: medicine, namesById },
        seededRandom(seed),
      ),
    )
      .flat()
      .filter((question) => question.page.lines.some((each) => each.includes(line)));
  };
  const escalations = askedOf('Adrenaline', 'cpg-14-3|dose-cpg-3-14', 'second dose to 3 mg');
  assert.ok(escalations.length > 0);
  escalations.forEach(({ context }) => assert.match(context, /secondary to anaphylaxis › .*PEA/));
  const first = askedOf('Adenosine', 'cpg-14-2|dose-1', '6 mg');
  assert.ok(first.length > 0);
  first.forEach(({ options }) => assert.ok(!options.includes('12 mg'), '12 mg is the second dose'));
});
