/* Custom verbal scenarios (CS-A): their ids, the runs of unknown ones, and the form's buttons. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { customScenarioId, randomIdSuffix, unknownRunIds } from '../src/customScenarios.js';
import { changedDraft } from '../src/scenarioDraft.js';
import { emptyScenarioDraft, MAX_PATIENTS, MAX_LATER_VITALS } from '../src/scenarioEdits.js';

test('a custom scenario’s id is its title and a random suffix, 27 characters at most', () => {
  assert.equal(customScenarioId('Fall at the marae', 'k3x9'), 'fall-at-the-marae-k3x9');
  assert.equal(customScenarioId('Kāpiti café collapse', 'ab12'), 'kapiti-cafe-collapse-ab12');
  const long = customScenarioId('A very long title about a crash on State Highway 2', 'zz99');
  assert.ok(long.length <= 27, long);
  assert.match(long, /^[a-z0-9-]+-zz99$/);
  assert.ok(!long.includes('--'));
  assert.equal(customScenarioId('!!!', 'ab12'), 'scenario-ab12');
});

test('the random suffix is four letters or digits that can’t be mistaken', () => {
  for (let count = 0; count < 50; count += 1) assert.match(randomIdSuffix(), /^[a-km-z2-9]{4}$/);
});

test('runs of scenarios not in the bank or written here are found by their entry ids', () => {
  const entries = ['1.1', 'scenario-run-netball-ankle', 'scenario-run-fall-k3x9', 'recommended'];
  assert.deepEqual(unknownRunIds(entries, ['netball-ankle']), ['fall-k3x9']);
  assert.deepEqual(unknownRunIds(entries, ['netball-ankle', 'fall-k3x9']), []);
});

test('the form’s buttons add and remove patients and later vitals, keeping the rest', () => {
  const draft = { ...emptyScenarioDraft(), title: 'Typed' };
  const two = changedDraft(draft, 'draft-add-patient', NaN, NaN);
  assert.equal(two.patients.length, 2);
  assert.equal(two.title, 'Typed');
  assert.equal(changedDraft(two, 'draft-remove-patient', 1, NaN).patients.length, 1);
  assert.equal(changedDraft(draft, 'draft-remove-patient', 0, NaN), null, 'one patient stays');
  const withVitals = changedDraft(draft, 'draft-add-vitals', 0, NaN);
  assert.equal(withVitals.patients[0].laterVitals.length, 1);
  assert.equal(
    changedDraft(withVitals, 'draft-remove-vitals', 0, 0).patients[0].laterVitals.length,
    0,
  );
  assert.equal(changedDraft(draft, 'draft-add-vitals', 5, NaN), null, 'no such patient');
  assert.equal(changedDraft(draft, 'draft-save', 0, NaN), null);
  let full = draft;
  for (let count = 1; count < MAX_PATIENTS; count += 1) {
    full = changedDraft(full, 'draft-add-patient');
  }
  assert.equal(changedDraft(full, 'draft-add-patient'), null, `at most ${MAX_PATIENTS}`);
  let vitals = draft;
  for (let count = 0; count < MAX_LATER_VITALS; count += 1) {
    vitals = changedDraft(vitals, 'draft-add-vitals', 0);
  }
  assert.equal(changedDraft(vitals, 'draft-add-vitals', 0), null);
});

test('a scenario put back into the form reads back the same (CS-D)', async () => {
  const { draftOfScenario } = await import('../src/scenarioDraft.js');
  const { readNewScenario, cleanAddedScenario } = await import('../src/scenarioEdits.js');
  const { scenarios } = await import('../content/scenarios.js');
  const { guidelines, guidelineById } = await import('../src/guidelines.js');
  const idOfNumber = (number) => guidelines.find((guideline) => guideline.n === number)?.id;
  const numberOf = (id) => guidelineById(id)?.n || id;
  const isGuidelineId = (id) => Boolean(guidelineById(id));
  for (const bank of scenarios.slice(0, 15)) {
    const { levels, giveIfAsked, variations, ...rest } = bank; // eslint-disable-line no-unused-vars
    const written = cleanAddedScenario(rest, 'written-ab12', isGuidelineId);
    assert.ok(written, bank.id);
    const read = readNewScenario(draftOfScenario(written, numberOf), [], idOfNumber);
    assert.ok(read.value, `${bank.id}: ${read.error}`);
    assert.deepEqual({ ...read.value, id: written.id }, written, bank.id);
  }
});
