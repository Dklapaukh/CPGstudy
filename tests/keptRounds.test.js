/*
 * Unfinished rounds (feature 42, docs/unfinished-rounds.md) in the simulated browser, signed in to
 * the fake Supabase: kept from the first answer, put away by Keep for later, carried on from
 * Activities, asked about before a new one, and dropped after 7 days or an update.
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { SIGNED_IN_BEFORE_KEY, ROUNDS_KEY, KEEP_ROUND_FOR_MS } from '../src/constants.js';

const ALEX = { email: 'alex@x.test', password: 'kauri-fern', userId: 'alex', name: 'Alex' };
const KIM = { email: 'kim@x.test', password: 'rimu-moss', userId: 'kim', name: 'Kim' };
const database = fakeAccountDatabase([ALEX, KIM]);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let dom;
let $;
let click;
let submit;
let state;
let navigation;
let rounds;

before(async () => {
  // An account with something in it is not asked the first sign-in's questions.
  [ALEX, KIM].forEach(({ userId }) => {
    database.rowsOf(userId).seed = { s: 'i', n: '', t: 1 };
  });
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer: database.answer,
  }));
  ({ state } = await import('../src/state.js'));
  await import('../src/main.js');
  navigation = await import('../src/navigation.js');
  rounds = await import('../src/keptRounds.js');
});

/** Signs in, signing out whoever was there. */
async function signInAs(person) {
  if (state.isAccount) {
    state.pendingChanges = {};
    await navigation.signOut();
  }
  $('#sign-in-email').value = person.email;
  $('#sign-in-password').value = person.password;
  submit($('#email-sign-in-form'));
  await sleep(60);
  assert.equal(state.trackerKey, person.userId);
}

/** Opens a screen by its address. */
async function open(hash) {
  dom.window.location.hash = hash;
  await sleep(30);
}

const keptOnPhone = (person = ALEX) =>
  (JSON.parse(dom.window.localStorage.getItem(ROUNDS_KEY)) || {})[person.userId] || {};

/** As the phone closing the app and opening it again: only what is on the phone is left. */
async function closeAndReopen() {
  rounds.keepRounds();
  ['guidelineQuiz', 'medicineTest', 'sortQuiz', 'drawUp'].forEach((field) => (state[field] = null));
  rounds.restoreRounds();
  navigation.route();
  await sleep(30);
}

/** Starts each kind on its own screen and gives its first answer. */
const KINDS = {
  'guideline-quiz': {
    field: 'guidelineQuiz',
    end: 'guideline-quiz-end',
    line: /^Carry on: step 1 of \d+$/,
    begin() {
      click($('[data-action="guideline-quiz-random"]'));
      click($('[data-action="guideline-quiz-check"], [data-action="guideline-quiz-pick"]'));
    },
    startNew: 'guideline-quiz-random',
  },
  'medicine-test': {
    field: 'medicineTest',
    end: 'test-end',
    line: /^Carry on: question 1 of \d+$/,
    begin() {
      click($('[data-action="test-start"]'));
      click($('[data-action="test-tick"], [data-action="test-pick"]'));
    },
    startNew: 'test-start',
  },
  'pick-guideline': {
    name: 'sort-quiz',
    field: 'sortQuiz',
    end: 'sort-end',
    line: /^Carry on: piece 2 of \d+$/,
    begin() {
      click($('[data-action="sort-start"]'));
      click($('[data-action="sort-place"]'));
    },
    startNew: 'sort-start',
  },
  'draw-up': {
    field: 'drawUp',
    end: 'draw-up-end',
    line: /^Carry on: dose 1 of \d+$/,
    begin() {
      $('#draw-up-choice').value = 'cpg-14-31';
      click($('[data-action="draw-up-medicine"]'));
      click($('[data-size="10"]'));
      click($('[data-ampoule="midazolam"]'));
      click($('[data-action="draw-up-more"]'));
    },
    startNew: 'draw-up-mixed',
  },
};
const rowLine = (hash) => $(`.activity-row[href="#${hash}"] small`).textContent;
const later = () => $('[data-action="round-keep-for-later"]');
/** A round as text to compare, its Sets as lists and without End's question. */
const asData = (round) =>
  JSON.stringify({ ...round, endAsked: undefined }, (key, value) =>
    value instanceof Set ? [...value] : value,
  );
/** Whether the "Start a new one instead?" box is showing, and a tap on one of its buttons. */
const box = () => $('dialog.ask-first');
async function choose(value) {
  click($(`dialog.ask-first button[value="${value}"]`));
  await sleep(40);
}

beforeEach(async () => {
  if (state.trackerKey !== ALEX.userId) await signInAs(ALEX);
  state.keptRounds = {};
  rounds.keepRounds();
  dom.window.localStorage.removeItem(ROUNDS_KEY);
  Object.values(KINDS).forEach(({ field }) => (state[field] = null));
  rounds.restoreRounds();
  await open('#activities');
});

for (const [hash, { field, end, line, begin, startNew }] of Object.entries(KINDS)) {
  test(`${hash}: Keep for later, its row in Activities, Carry on, and End throws it away`, async () => {
    await open(`#${hash}`);
    begin();
    const before = asData(state[field]);
    click($(`[data-action="${end}"]:not(.back-link)`));
    assert.match($('.end-question__text').textContent, /^Keep this (quiz|test|round) for later\?$/);
    click(later());
    await sleep(60);
    assert.equal(state[field], null, 'its screen is left');
    assert.match($('[data-action="round-carry-on"]').textContent, line);

    await open('#activities');
    assert.match(rowLine(hash), line);
    await closeAndReopen();
    assert.match(rowLine(hash), line, 'still there after the app was closed');

    await open(`#${hash}`);
    click($(`[data-action="${startNew}"]`));
    assert.ok(box(), 'a new one asks first');
    assert.equal(state[field], null);
    await choose('keep');
    assert.equal(asData(state[field]), before, 'as it was');

    click($(`[data-action="${end}"]:not(.back-link)`));
    click($(`.end-question [data-action="${end}"]`));
    await sleep(60);
    assert.equal(state[field], null);
    assert.equal($('[data-action="round-carry-on"]'), null, 'End throws it away');
    await open('#activities');
    assert.doesNotMatch(rowLine(hash), /Carry on/);
    assert.deepEqual(keptOnPhone(), {});
  });

  test(`${hash}: the phone reloading the app part way through opens it at the same question`, async () => {
    await open(`#${hash}`);
    begin();
    const before = asData(state[field]);
    await closeAndReopen();
    assert.equal(asData(state[field]), before);
    assert.equal($('[data-action="round-carry-on"]'), null, 'nothing to tap');
  });
}

test('Start new replaces the waiting round; putting the box away changes nothing', async () => {
  await open('#guideline-quiz');
  KINDS['guideline-quiz'].begin();
  rounds.putRoundAway('guideline-quiz');
  state.guidelineQuiz = null;
  await open('#cpg-3-8');
  click($('[data-action="quiz-this-guideline"]'));
  assert.match(box().textContent, /You’re on step 1 of \d+ in .+\. Start a new one instead\?/);
  dom.window.history.back(); // the phone's Back
  await sleep(60);
  assert.equal(box(), null);
  assert.equal(state.guidelineQuiz, null);
  assert.equal(dom.window.location.hash, '#cpg-3-8', 'still on the guideline');
  assert.ok(rounds.unfinishedRound('guideline-quiz'), 'and it still waits');
  click($('[data-action="quiz-this-guideline"]'));
  await choose('go');
  assert.equal(state.guidelineQuiz.guidelineId, 'cpg-3-8');
  rounds.keepRounds();
  assert.equal(rounds.unfinishedRound('guideline-quiz'), null, 'the waiting one has gone');
});

test('carried on from a guideline, a quiz kept for later returns there', async () => {
  await open('#guideline-quiz');
  KINDS['guideline-quiz'].begin();
  rounds.putRoundAway('guideline-quiz');
  state.guidelineQuiz = null;
  await open('#cpg-3-8');
  click($('[data-action="quiz-this-guideline"]'));
  await choose('keep');
  assert.equal(dom.window.location.hash, '#guideline-quiz');
  assert.ok(state.guidelineQuiz);
  click($('[data-action="guideline-quiz-end"]:not(.back-link)'));
  click(later());
  await sleep(60);
  assert.equal(dom.window.location.hash, '#cpg-3-8');
  assert.equal(state.guidelineQuiz, null);
  assert.ok(rounds.unfinishedRound('guideline-quiz'));
});

test('a finished round is forgotten', async () => {
  await open('#pick-guideline');
  click($('[data-action="sort-start"]'));
  while ($('[data-action="sort-place"]')) click($('[data-action="sort-place"]'));
  rounds.keepRounds();
  assert.ok(keptOnPhone()['sort-quiz']);
  click($('[data-action="sort-check"]'));
  await sleep(450); // kept shortly after the last tap
  assert.deepEqual(keptOnPhone(), {});
});

/** Changes what the phone holds for the waiting draw-up round, then opens the app on it. */
async function reopenWith(change) {
  rounds.dropKeptRound('draw-up');
  await open('#draw-up');
  KINDS['draw-up'].begin();
  rounds.putRoundAway('draw-up');
  state.drawUp = null;
  const all = JSON.parse(dom.window.localStorage.getItem(ROUNDS_KEY));
  change(all[ALEX.userId]['draw-up']);
  dom.window.localStorage.setItem(ROUNDS_KEY, JSON.stringify(all));
  rounds.restoreRounds();
  await open('#activities');
}

test('it waits 7 days from the last answer, then goes', async () => {
  await reopenWith((record) => (record.at = Date.now() - KEEP_ROUND_FOR_MS + 60000));
  assert.match(rowLine('draw-up'), /^Carry on/);
  await reopenWith((record) => (record.at = Date.now() - KEEP_ROUND_FOR_MS));
  assert.equal(rowLine('draw-up'), 'Pull a syringe to the right dose');
});

test('an update drops it, and says so until its start screen has', async () => {
  await reopenWith((record) => (record.version = 'an older build|01.01.2026'));
  assert.equal(rowLine('draw-up'), 'An update ended your unfinished round');
  await closeAndReopen();
  assert.equal(rowLine('draw-up'), 'An update ended your unfinished round');
  await open('#draw-up');
  assert.match($('.draw-up-screen').textContent, /The app was updated/);
  assert.equal($('[data-action="round-carry-on"]'), null);
  await open('#activities');
  assert.equal(rowLine('draw-up'), 'Pull a syringe to the right dose');
});

test('it is the account’s own: another person on the phone never sees it', async () => {
  await open('#draw-up');
  KINDS['draw-up'].begin();
  await signInAs(KIM);
  await open('#activities');
  assert.equal(rowLine('draw-up'), 'Pull a syringe to the right dose');
  await signInAs(ALEX);
  await open('#activities');
  assert.match(rowLine('draw-up'), /^Carry on/, 'and waits for them');
});

/** The guideline quiz of asthma at its question on magnesium, made by the app. */
async function openMagnesiumQuestion() {
  const { guidelineData } = await import('../content/guidelines.js');
  const { guidelineQuestions, playContext, questionStep } =
    await import('../src/guidelineQuizPlay.js');
  const context = playContext(guidelineData.sections, {});
  const asthma = context.quizzed.find(({ number }) => number === '2.1');
  const magnesium = guidelineQuestions(asthma, context).find(
    ({ kind, line }) => kind === 'situation' && line === 'Administer magnesium IV:',
  );
  const { startGuidelineQuiz } = await import('../src/guidelineQuizState.js');
  await open('#guideline-quiz');
  startGuidelineQuiz(asthma.id);
  const step = questionStep(magnesium, asthma, context, () => 0.5);
  Object.assign(state.guidelineQuiz, { steps: [step, step], total: 2 });
  navigation.route();
  return step;
}
const option = (index) => $(`.choice-buttons [data-choice="${index}"]`);
const optionTexts = () =>
  [...$('.choice-buttons').children].map((each) => each.textContent.replace(/\s+/g, ' ').trim());

test('guideline quiz: ticks are kept, and missing one situation is not right', async () => {
  const step = await openMagnesiumQuestion();
  assert.match(
    $('.quiz-prompt').textContent,
    /^Under which headings does this guideline give this instruction\?/,
  );
  assert.equal($('[data-push]'), null, 'nothing to push up');
  const severe = step.choices.indexOf('Severe asthma');
  click(option(severe));
  assert.equal(option(severe).getAttribute('aria-pressed'), 'true');
  assert.equal(state.guidelineQuiz.score, 0, 'nothing is marked before Check');
  await closeAndReopen();
  assert.deepEqual(state.guidelineQuiz.ticked, [severe], 'the phone reloaded the app');
  assert.equal(option(severe).getAttribute('aria-pressed'), 'true');

  click($('[data-action="guideline-quiz-check"]'));
  assert.equal(state.guidelineQuiz.score, 0, 'one of the two is not a mark');
  assert.match($('.round-bar__verdict').textContent, /Not quite/);
  const texts = optionTexts();
  assert.ok(texts.includes('✓ Severe asthma'));
  assert.ok(texts.includes('Missed: Immediately life-threatening asthma'));
  assert.ok(texts.includes('Mild to moderate asthma'));
  assert.ok($('.line-sheet'), 'the guideline’s line');
  await closeAndReopen();
  assert.deepEqual(optionTexts(), texts, 'the marks come back too');

  click($('[data-action="guideline-quiz-next"]'));
  assert.deepEqual(state.guidelineQuiz.ticked, [], 'the next question starts empty');
  step.rightIndexes.forEach((index) => click(option(index)));
  click($('[data-action="guideline-quiz-check"]'));
  assert.equal(state.guidelineQuiz.score, 1, 'both, and no other');
  click($('[data-action="guideline-quiz-next"]'));
  assert.ok(state.guidelineQuiz.finished);
});

test('guideline quiz: a tick too many is not right', async () => {
  const step = await openMagnesiumQuestion();
  step.choices.forEach((_, index) => click(option(index)));
  click($('[data-action="guideline-quiz-check"]'));
  assert.equal(state.guidelineQuiz.score, 0);
  assert.ok(optionTexts().includes('✗ Not this one: Mild to moderate asthma'));
});

test('guideline quiz: a round with the old one-answer situation question still plays', async () => {
  const step = await openMagnesiumQuestion();
  const { rightIndexes, ...rest } = step;
  const old = { ...rest, kind: 'choice', answer: step.choices[rightIndexes[0]] };
  Object.assign(state.guidelineQuiz, { steps: [old, step] });
  // As the version before this one kept it.
  delete state.guidelineQuiz.ticked;
  delete state.guidelineQuiz.checked;
  navigation.route();
  click(option(rightIndexes[0]));
  await closeAndReopen();
  assert.equal(state.guidelineQuiz.score, 1);
  click($('[data-action="guideline-quiz-next"]'));
  click(option(rightIndexes[0]));
  assert.deepEqual(state.guidelineQuiz.ticked, [rightIndexes[0]]);
});
