// Tests for editors' changes to quiz questions: the pure logic (src/questionEdits.js), edits in
// both quizzes, the daily copy (scripts/sync-edits.js) and the editor page (editor.html).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { guidelineData } from '../content/guidelines.js';
import { relatedLinks } from '../content/related.js';
import { buildQuizCards } from '../src/quizCards.js';
import { guidelineQuestions, buildPlay, playContext } from '../src/guidelineQuizPlay.js';
import {
  applyCardEdits,
  cardQuestion,
  textToBlocks,
  blocksToText,
  snapshot,
  reviewState,
  seededRandom,
  editFromValues,
  withEdit,
  currentEdit,
  REVIEW,
} from '../src/questionEdits.js';
import {
  questionPreview,
  perfectRound,
  boxValues,
  boxText,
  shownWrong,
} from '../src/editor/questions.js';
import { cleanEdits, cleanScenarioEdits, cleanDebriefQuestions } from '../scripts/sync-edits.js';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { SCENARIO_EDITING_ENABLED } from '../src/constants.js';
import { scenarios } from '../content/scenarios.js';

// Tests of changing scenarios run only while scenario editing is on (see constants.js); while it
// is paused, the "paused" tests below check that nothing can change a scenario.
const EDITING_ONLY = { skip: !SCENARIO_EDITING_ENABLED && 'scenario editing is paused' };
const PAUSED_ONLY = { skip: SCENARIO_EDITING_ENABLED && 'scenario editing is on' };

const sections = guidelineData.sections;
const cards = buildQuizCards(sections, 'Medicines');
const context = playContext(sections, relatedLinks);
const vt = context.quizzed.find((quizzed) => quizzed.number === '3.8');
const vtQuestions = guidelineQuestions(vt, context);
const fixedRandom = () => 0.3;

/* ---------- Pure logic ---------- */

test('answers turn into editable text and back, keeping bullets and their levels', () => {
  const text = 'Adult:\n- 300 mg IV\n  - repeat once <if needed> & safe';
  const blocks = textToBlocks(text);
  assert.deepEqual(blocks, [
    ['p', 'Adult:'],
    ['b', '300 mg IV', 1],
    ['b', 'repeat once &lt;if needed> &amp; safe', 2],
  ]);
  assert.equal(blocksToText(blocks), text);
});

test('every question id is unique, and the same when built again', () => {
  const ids = context.quizzed.flatMap((quizzed) =>
    guidelineQuestions(quizzed, context).map((question) => question.id),
  );
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(
    guidelineQuestions(vt, playContext(sections, relatedLinks)).map((question) => question.id),
    vtQuestions.map((question) => question.id),
  );
});

test('a changed dose keeps its question id, so the edit is found for review', () => {
  const number = vtQuestions.find((question) => question.kind === 'number');
  const edit = { answer: '1 mg', kind: 'number', was: snapshot(number) };
  assert.equal(reviewState(number, edit), REVIEW.NONE);
  const changedLine = { ...number, line: number.line.replace(/\d+/, '999'), answer: '999 mg' };
  assert.equal(reviewState(changedLine, edit), REVIEW.CHANGED);
  assert.equal(reviewState(null, edit), REVIEW.GONE);
});

/* ---------- Edits in the quizzes ---------- */

test('medicines cards: an edit changes the prompt and answer; "off" leaves the card out', () => {
  const [first, second] = cards;
  const edits = {
    [first.id]: { prompt: 'New question', answer: '- New answer', kind: 'card', was: {} },
    [second.id]: { off: true, kind: 'card', was: {} },
  };
  const edited = applyCardEdits(cards, edits);
  assert.equal(edited.length, cards.length - 1);
  assert.equal(edited[0].prompt, 'New question');
  assert.deepEqual(edited[0].answerBlocks, [['b', 'New answer', 1]]);
  assert.equal(edited[0].id, first.id, 'the id stays, so the schedule is kept');
  assert.equal(cardQuestion(first).answer, blocksToText(first.answerBlocks));
});

test('guideline quiz: chosen wrong answers and steps are used; "off" drops a round', () => {
  const [round, secondRound] = vtQuestions.filter((question) => question.kind === 'order');
  const edits = {
    [round.id]: { steps: ['Do A', 'Do B'], wrong: ['Give aspirin'], kind: 'order', was: {} },
    [secondRound.id]: { off: true, kind: 'order', was: {} },
  };
  const steps = buildPlay(vt, context, fixedRandom, edits);
  const orders = steps.filter((step) => step.kind === 'order');
  assert.equal(orders.length, vt.rounds.length - 1);
  assert.deepEqual(
    orders[0].real.map((card) => card.text),
    ['Do A', 'Do B'],
  );
  assert.deepEqual(
    orders[0].cards.filter((card) => card.isDistractor).map((card) => card.text),
    ['Give aspirin'],
  );
});

test('guideline quiz: a situation question uses the editor’s right and wrong answers', () => {
  const situation = vtQuestions.find((question) => question.kind === 'situation');
  const edit = { answers: ['R1', 'R2'], wrong: ['W1', 'W2'], kind: 'situation' };
  const edits = { [situation.id]: edit };
  // Every situation question but this one is turned off, so this one is always asked.
  vtQuestions
    .filter((question) => question.kind === 'situation' && question !== situation)
    .forEach((question) => (edits[question.id] = { off: true, kind: 'situation' }));
  const step = buildPlay(vt, context, fixedRandom, edits).find((s) => s.type === 'situation');
  assert.deepEqual([...step.choices].sort(), ['R1', 'R2', 'W1', 'W2']);
  assert.deepEqual(step.rightIndexes.map((index) => step.choices[index]).sort(), ['R1', 'R2']);
});

/* ---------- Changing one text in place ---------- */

/** A question as the editor page holds it, with no edit: built, live and its preview. */
const plainItem = (question) => ({
  question,
  live: question,
  preview: questionPreview(question.id, question),
});

test('an edit keeps only the fields that differ; none differing means no edit', () => {
  const card = cardQuestion(cards[0]);
  assert.equal(editFromValues(card, { prompt: card.prompt, answer: card.answer }, false), null);
  const edit = editFromValues(card, { prompt: 'New?', answer: card.answer }, false);
  assert.deepEqual(edit, { prompt: 'New?', kind: 'card', was: snapshot(card) });
  const off = editFromValues(card, { prompt: card.prompt, answer: card.answer }, true);
  assert.equal(off.off, true);
});

test('in place: one step changes or, emptied, goes; the other fields stay as built', () => {
  const round = vtQuestions.find((question) => question.kind === 'order');
  const item = plainItem(round);
  assert.equal(boxText(item, 'steps', 1), round.steps[1]);
  const changed = boxValues(item, 'steps', 1, '  New step ');
  assert.equal(changed.steps[1], 'New step');
  assert.equal(changed.steps.length, round.steps.length);
  assert.equal(changed.title, round.title);
  assert.deepEqual(changed.wrong, [], 'random wrong cards stay random');
  assert.equal(boxValues(item, 'steps', 1, ' ').steps.length, round.steps.length - 1);
  const edit = editFromValues(round, changed, false);
  assert.deepEqual(Object.keys(edit).sort(), ['kind', 'steps', 'was']);
});

test('in place: changing a random wrong answer keeps the others shown', () => {
  const choice = vtQuestions.find((question) => question.kind === 'number');
  const item = plainItem(choice);
  const shown = shownWrong(item.preview);
  assert.ok(shown.length > 0);
  assert.equal(boxText(item, 'wrong', 0), shown[0]);
  assert.deepEqual(boxValues(item, 'wrong', 0, 'Made up').wrong, ['Made up', ...shown.slice(1)]);
  assert.equal(boxValues(item, 'answer', 0, '').answer, choice.answer, 'a question needs one');
});

test('in place: a right situation changes, or goes and is then a wrong one', () => {
  const situation = vtQuestions.find(
    ({ kind, answers }) => kind === 'situation' && answers.length === 2,
  );
  const item = plainItem(situation);
  const { step } = item.preview;
  assert.equal(item.preview.kind, 'tick');
  const first = step.choices[step.rightIndexes[0]];
  const other = situation.answers.find((answer) => answer !== first);
  assert.equal(boxText(item, 'answers', 0), first);
  const same = boxValues(item, 'answers', 0, first);
  assert.equal(editFromValues(situation, same, false), null, 'saved unchanged: no edit');
  assert.ok(boxValues(item, 'answers', 0, 'Made up').answers.includes('Made up'));
  const without = boxValues(item, 'answers', 0, '');
  assert.deepEqual(without.answers, [other]);
  const live = withEdit(situation, editFromValues(situation, without, false));
  assert.ok(shownWrong(questionPreview(situation.id, live)).includes(first));
  const last = { ...item, live, preview: questionPreview(situation.id, live) };
  assert.deepEqual(boxValues(last, 'answers', 0, '').answers, [other], 'a question needs one');
});

test('an edit from when a situation question had one answer still works', () => {
  const [single, several] = [1, 2].map((count) =>
    vtQuestions.find(({ kind, answers }) => kind === 'situation' && answers.length === count),
  );
  const oldEdit = ({ line, answers }) => ({
    kind: 'situation',
    line: 'Reworded',
    was: { line, answer: answers[0] },
  });
  const saved = cleanEdits({ [single.id]: { ...oldEdit(single), answer: 'Mine' } })[single.id];
  assert.deepEqual(saved.answers, ['Mine'], 'the daily copy keeps it');
  assert.deepEqual(withEdit(single, { ...oldEdit(single), answer: 'Mine' }).answers, ['Mine']);
  assert.equal(reviewState(single, currentEdit(oldEdit(single))), REVIEW.NONE);
  assert.equal(reviewState(several, currentEdit(oldEdit(several))), REVIEW.CHANGED);
});

/* ---------- The daily copy ---------- */

test('a seeded random gives the same numbers for the same text, between 0 and 1', () => {
  const first = seededRandom('cpg-3-8|order|x');
  const again = seededRandom('cpg-3-8|order|x');
  const numbers = Array.from({ length: 50 }, first);
  assert.deepEqual(Array.from({ length: 50 }, again), numbers);
  assert.ok(numbers.every((number) => number >= 0 && number < 1));
  assert.notDeepEqual(Array.from({ length: 50 }, seededRandom('other')), numbers);
});

test('previews: each question as learners see it, the same every time', () => {
  const round = vtQuestions.find((question) => question.kind === 'order');
  const preview = questionPreview(round.id, round);
  assert.equal(preview.kind, 'order');
  assert.equal(preview.round.marked.score, preview.step.cards.length, 'marked all right');
  assert.deepEqual(questionPreview(round.id, round), preview, 'seeded by the question id');
  const choice = vtQuestions.find((question) => question.kind === 'number');
  const choicePreview = questionPreview(choice.id, { ...choice, answer: '7 mg', wrong: ['1 mg'] });
  assert.equal(choicePreview.kind, 'choice');
  assert.deepEqual([...choicePreview.step.choices].sort(), ['1 mg', '7 mg']);
  const card = cards[0];
  const edited = { ...cardQuestion(card), prompt: 'New?', answer: '- one\n- two' };
  assert.deepEqual(
    questionPreview(card.id, edited).card.answerBlocks,
    textToBlocks('- one\n- two'),
  );
  assert.deepEqual(
    questionPreview(card.id, cardQuestion(card)).card.answerBlocks,
    card.answerBlocks,
  );
});

test('a perfect round places the real cards in order and sets the distractors aside', () => {
  const real = [{ text: 'A' }, { text: 'B' }];
  const fake = { text: 'X', isDistractor: true };
  const round = perfectRound({ real, cards: [real[1], fake, real[0]] });
  assert.deepEqual(round.placed, [2, 0]);
  assert.deepEqual(round.discarded, [1]);
  assert.equal(round.marked.score, 3);
});

test('the daily copy keeps known edits only, sorted, with only the keys the app reads', () => {
  const cleaned = cleanEdits({
    'b|x': { kind: 'card', prompt: 'P', extra: 'dropped', was: { prompt: 'Q' } },
    'a|y': { kind: 'unknown', prompt: 'P' },
    'a|z': { kind: 'order', off: true, was: {} },
  });
  assert.deepEqual(Object.keys(cleaned), ['a|z', 'b|x']);
  assert.deepEqual(cleaned['b|x'], { kind: 'card', prompt: 'P', was: { prompt: 'Q' } });
});

test('the daily copy keeps scenario edits apart from question edits', () => {
  const edits = {
    'scenario|long-lie': {
      kind: 'scenario',
      extra: 'dropped',
      fields: { title: { was: 'Long lie', to: 'Longer lie', by: 'dropped' } },
    },
    'scenario|bad': { kind: 'card', prompt: 'P' },
    'a|z': { kind: 'order', off: true, was: {} },
  };
  assert.deepEqual(Object.keys(cleanEdits(edits)), ['a|z']);
  assert.deepEqual(cleanScenarioEdits(edits), {
    'scenario|long-lie': {
      kind: 'scenario',
      fields: { title: { was: 'Long lie', to: 'Longer lie' } },
    },
  });
});

test('the daily copy keeps whole new scenarios and deletions, and drops broken ones', () => {
  const added = {
    id: 'ignored',
    complexity: 1,
    load: 'single',
    title: 'New one',
    suburb: 'Petone',
    story: 'A story.',
    intention: 'An intention.',
    outcomes: ['Does one thing'],
    guidelines: ['cpg-1-17'],
    extra: 'dropped',
    patients: [
      {
        history: 'Nil',
        medications: 'Nil',
        allergies: 'None',
        social: 'Lives alone',
        vitals: {
          gcs: '15',
          rr: '16',
          spo2: '99%',
          hr: '80',
          bp: '120/80',
          temp: '37',
          bgl: '5',
          pain: '0',
        },
      },
    ],
  };
  const cleaned = cleanScenarioEdits({
    'scenario|new-one': { kind: 'scenario', added, fields: { title: { to: 'x' } } },
    'scenario|long-lie': { kind: 'scenario', deleted: true, fields: { title: { to: 'x' } } },
    'scenario|bad-guideline': { kind: 'scenario', added: { ...added, guidelines: ['cpg-99'] } },
    'scenario|Bad Id': { kind: 'scenario', added },
  });
  const { extra, ...kept } = added;
  assert.equal(extra, 'dropped');
  assert.deepEqual(cleaned, {
    'scenario|long-lie': { kind: 'scenario', deleted: true },
    'scenario|new-one': { kind: 'scenario', added: { ...kept, id: 'new-one' } },
  });
});

/* ---------- The editor page ---------- */

const EDITOR = { email: 'eve@example.test', password: 'right-password', userId: 'user-eve' };
const tokens = {
  access_token: fakeToken({ sub: EDITOR.userId, exp: 4000000000 }),
  refresh_token: 'r1',
  expires_in: 3600,
};
let dom;
let doc;
let $;
let click;
let submit;
const sheetEdits = {}; // the edits table, by id
// Two scenarios staff suggested for the bank (CS-D): bank scenarios under other ids.
const suggestedOf = (bankId, id, title) => {
  const { levels, giveIfAsked, variations, ...rest } = scenarios.find((each) => each.id === bankId); // eslint-disable-line no-unused-vars
  return { id, scenario: { ...rest, id, title } };
};
const suggestedRows = [
  suggestedOf('netball-ankle', 'kuia-fall-ab12', 'Kuia fall'),
  suggestedOf('netball-ankle', 'odd-one-cd34', 'Odd one'),
];
const decisions = {};
const $$ = (selector) => [...doc.querySelectorAll(selector)];
let isOffline = false; // when true, every request fails as if there were no signal
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The fake Supabase: sign-in for Eve, who is an editor, and the edits table. */
function fakeSupabase(path, options) {
  if (isOffline) throw new Error('no signal');
  const body = options.body ? JSON.parse(options.body) : null;
  if (path.startsWith('auth/v1/token?grant_type=password')) {
    return body.password === EDITOR.password
      ? reply(200, tokens)
      : reply(400, { error_code: 'invalid_credentials' });
  }
  if (path === 'auth/v1/logout') return reply(204, null);
  if (path.startsWith('rest/v1/roles')) return reply(200, [{ role: 'editor' }]);
  if (path.startsWith('rest/v1/profiles')) return reply(200, [{ name: 'Eve Adams' }]);
  // Scenarios staff suggested for the bank (CS-D), and the editors' decisions on them.
  if (path.startsWith('rest/v1/custom_scenarios?select')) {
    return reply(
      200,
      suggestedRows.filter((row) => !decisions[row.id]),
    );
  }
  if (path === 'rest/v1/rpc/set_custom_scenario_status') {
    decisions[body.scenario_id] = body.new_status;
    return reply(204, null);
  }
  if (options.method === 'DELETE') {
    delete sheetEdits[decodeURIComponent(path.split('id=eq.')[1])];
    return reply(204, null);
  }
  if (options.method === 'POST') {
    sheetEdits[body.id] = body.edit;
    return reply(201, null);
  }
  const rows = Object.entries(sheetEdits).map(([id, edit]) => ({ id, edit }));
  return reply(200, rows);
}

before(() => {
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/editor.html',
    page: 'editor.html',
    answer: fakeSupabase,
  }));
  doc = dom.window.document;
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};
});

test('page: sign in, find a guideline, edit a card, and undo the edit', async () => {
  await import('../src/editor/main.js');
  await sleep(20);
  assert.ok($('.top-bar a[href="./"]'), 'Study app link on the sign-in screen');
  $('#staff-email').value = EDITOR.email;
  $('#staff-password').value = 'nope';
  submit($('#staff-sign-in-form'));
  await sleep(20);
  assert.match($('.warning-message').textContent, /don’t match an account/);
  $('#staff-email').value = EDITOR.email;
  $('#staff-password').value = EDITOR.password;
  submit($('#staff-sign-in-form'));
  await sleep(30);
  assert.ok($('.top-bar a[href="./"]'), 'Study app link once signed in');
  const search = $('#editor-search');
  search.value = 'amiodarone';
  search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  const links = doc.querySelectorAll('#editor-rows a');
  assert.equal(links.length, 1);
  dom.window.location.hash = links[0].getAttribute('href');
  await sleep(20);
  const card = cards.find((candidate) => candidate.medicineId === 'cpg-14-4');
  click($(`[data-action="open"][data-id="${card.id}"]`));
  $('[data-field="prompt"]').value = 'Amiodarone in arrest: dose?';
  click($('[data-action="save"]'));
  await sleep(20);
  assert.deepEqual(sheetEdits[card.id], {
    prompt: 'Amiodarone in arrest: dose?',
    kind: 'card',
    was: snapshot(cardQuestion(card)),
  });
  assert.match($('.editor-question').textContent, /Edited\s*Not in the app yet/);
  const preview = doc.getElementById(`q-${card.id}`).querySelector('.editor-preview');
  assert.equal(preview.querySelector('.quiz-prompt').textContent, 'Amiodarone in arrest: dose?');
  assert.ok(preview.querySelector('.quiz-answer'), 'the card is shown turned over');
  click($(`[data-action="remove"][data-id="${card.id}"]`));
  await sleep(20);
  assert.deepEqual(sheetEdits, {});
});

test('page: an edit whose question changed is listed, and "Keep the edit" accepts the change', async () => {
  const round = vtQuestions.find((question) => question.kind === 'order');
  sheetEdits[round.id] = { wrong: ['W'], kind: 'order', was: { ...snapshot(round), title: 'Old' } };
  dom.window.location.hash = '';
  click($('[data-action="refresh"]'));
  await sleep(20);
  // Not counted: a guideline update can leave drafted lists waiting here too.
  assert.match($('main').textContent, /Needs review \(\d+\)[\s\S]*question changed/);
  dom.window.location.hash = '#g-cpg-3-8';
  await sleep(20);
  assert.match(
    $('.editor-review').textContent,
    /When edited.*Learners see now.*Now in the guideline/s,
  );
  click($('[data-action="keep"]'));
  await sleep(20);
  assert.deepEqual(sheetEdits[round.id].was, snapshot(round));
  assert.equal($('.editor-review'), null);
});

test('page: tapping a text opens a box in its place; saving edits only that text', async () => {
  const card = cards.find((candidate) => candidate.medicineId === 'cpg-14-4');
  dom.window.location.hash = '#g-cpg-14-4';
  await sleep(20);
  const question = () => doc.getElementById(`q-${card.id}`);
  click(question().querySelector('[data-edit-field="answer"]'));
  assert.equal($('#box-text').value, cardQuestion(card).answer);
  assert.equal(question().querySelector('.quiz-answer'), null, 'the box replaces the answer');
  click($('.editor-inline [data-action="close"]'));
  assert.equal($('#box-text'), null);
  click(question().querySelector('[data-edit-field="prompt"]'));
  $('#box-text').value = 'Changed in place?';
  click($('[data-action="box-save"]'));
  await sleep(20);
  assert.deepEqual(sheetEdits[card.id], {
    prompt: 'Changed in place?',
    kind: 'card',
    was: snapshot(cardQuestion(card)),
  });
  assert.equal(question().querySelector('.quiz-prompt').textContent, 'Changed in place?');
  delete sheetEdits[card.id];
});

test('page: a marked choice can be tapped to change it on the editor page', async () => {
  dom.window.location.hash = '#g-cpg-3-8';
  await sleep(20);
  const choice = $('.choice-button[data-edit-field="wrong"]');
  assert.equal(choice.disabled, false);
  click(choice);
  assert.ok($('.editor-inline #box-text'));
});

test(
  'page: a scenario is shown as learners see it, and tapping a value changes it',
  EDITING_ONLY,
  async () => {
    dom.window.location.hash = '';
    await sleep(20);
    const row = $('[data-section="Scenarios"] a[href="#s-long-lie"]');
    assert.ok(row, 'the Scenarios section lists every scenario');
    dom.window.location.hash = '#s-long-lie';
    await sleep(20);
    assert.equal($('.editor-preview .scenario-title').textContent, 'Long lie');
    click($('[data-path="patients.0.vitals.hr"]'));
    $('#box-text').value = '130';
    click($('[data-action="scenario-box-save"]'));
    await sleep(20);
    assert.deepEqual(sheetEdits['scenario|long-lie'].fields['patients.0.vitals.hr'].to, '130');
    assert.equal($$('.scenario-vitals tbody td')[3].textContent, '130');
    assert.match($('main').textContent, /Edited.*Not in the app yet/s);
    click($('[data-path="guidelines"]'));
    $('#box-text').value = '13.3, 99.9';
    click($('[data-action="scenario-box-save"]'));
    assert.match($('.editor-inline').textContent, /No guideline numbered 99\.9/);
    $('#box-text').value = '13.3, 1.18';
    click($('[data-action="scenario-box-save"]'));
    await sleep(20);
    assert.deepEqual(sheetEdits['scenario|long-lie'].fields.guidelines.to, [
      'cpg-13-3',
      'cpg-1-18',
    ]);
    assert.equal($$('.scenario-guideline').length, 2);
    click($('[data-action="scenario-off"]'));
    await sleep(20);
    assert.equal(sheetEdits['scenario|long-lie'].off, true);
    click($('[data-action="scenario-undo"]'));
    await sleep(20);
    assert.equal(sheetEdits['scenario|long-lie'], undefined);
  },
);

test(
  'page: a scenario edit whose value changed in the file is listed for review',
  EDITING_ONLY,
  async () => {
    sheetEdits['scenario|long-lie'] = {
      kind: 'scenario',
      fields: { title: { was: 'An older title', to: 'Edited title' } },
    };
    dom.window.location.hash = '';
    click($('[data-action="refresh"]'));
    await sleep(20);
    assert.match($('main').textContent, /Needs review \(\d+\)[\s\S]*scenario changed/);
    dom.window.location.hash = '#s-long-lie';
    await sleep(20);
    assert.match(
      $('.editor-review').textContent,
      /When edited.*Learners see now.*Now in the scenario file/s,
    );
    click($('[data-action="scenario-keep"]'));
    await sleep(20);
    assert.equal(sheetEdits['scenario|long-lie'].fields.title.was, 'Long lie');
    assert.equal($('.editor-review'), null);
    delete sheetEdits['scenario|long-lie'];
  },
);

test(
  'page: a new scenario is written in one form, saved, then changed in place',
  EDITING_ONLY,
  async () => {
    dom.window.location.hash = '';
    await sleep(20);
    assert.ok($('[data-section="Scenarios"] a[href="#new-scenario"]'));
    dom.window.location.hash = '#new-scenario';
    await sleep(20);
    const type = (path, value) => {
      const box = $(`[data-draft="${path}"]`);
      box.value = value;
      box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    };
    type('title', 'Fall at the marae');
    type('suburb', 'Ōtaki');
    click($('[data-action="draft-add-patient"]'));
    await sleep(20);
    assert.equal($('[data-draft="title"]').value, 'Fall at the marae', 'typing survives a redraw');
    assert.equal($$('.scenario-form-patient').length, 2);
    click($('[data-action="draft-remove-patient"][data-index="1"]'));
    await sleep(20);
    assert.equal($$('.scenario-form-patient').length, 1);
    click($('[data-action="draft-save"]'));
    await sleep(20);
    assert.match($('.warning-message').textContent, /Story: This can’t be empty/);
    type('story', 'A kuia slipped on wet steps.');
    type('intention', 'Falls in the elderly.');
    type('outcomes', 'Checks for a head injury\nAsks why she fell');
    type('guidelines', '1.17, 12.9');
    ['history', 'medications', 'allergies', 'social'].forEach((field) =>
      type(`patients.0.${field}`, 'Nil'),
    );
    ['gcs', 'rr', 'spo2', 'hr', 'bp', 'temp', 'bgl', 'pain'].forEach((key) =>
      type(`patients.0.vitals.${key}`, '–'),
    );
    click($('[data-action="draft-save"]'));
    await sleep(20);
    const saved = sheetEdits['scenario|fall-at-the-marae'];
    assert.equal(saved.added.title, 'Fall at the marae');
    assert.deepEqual(saved.added.guidelines, ['cpg-1-17', 'cpg-12-9']);
    assert.equal(dom.window.location.hash, '#s-fall-at-the-marae');
    assert.match($('main').textContent, /New.*Not in the app yet/s);
    assert.equal($('[data-action="scenario-undo"]'), null, 'a new scenario is deleted, not undone');
    click($('[data-path="patients.0.vitals.hr"]'));
    $('#box-text').value = '96';
    click($('[data-action="scenario-box-save"]'));
    await sleep(20);
    assert.equal(sheetEdits['scenario|fall-at-the-marae'].added.patients[0].vitals.hr, '96');
    dom.window.location.hash = '';
    await sleep(20);
    assert.ok($('[data-section="Scenarios"] a[href="#s-fall-at-the-marae"]'));
  },
);

test(
  'page: a suggested scenario opens filled in, needs a level, and is added to the bank (CS-D)',
  EDITING_ONLY,
  async () => {
    dom.window.location.hash = '';
    await sleep(30);
    const section = $('[data-section="Suggested by staff"]');
    assert.match(section.querySelector('.section-count').textContent, /^2$/);
    assert.ok(section.querySelector('a[href="#cs-kuia-fall-ab12"]'));
    dom.window.location.hash = '#cs-kuia-fall-ab12';
    await sleep(20);
    assert.equal($('[data-draft="title"]').value, 'Kuia fall', 'filled in from the suggestion');
    const title = $('[data-draft="title"]');
    title.value = 'Kuia fall at the marae';
    title.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    click($('[data-action="suggested-add"]'));
    await sleep(20);
    assert.match($('.warning-message').textContent, /at least one level/);
    assert.equal($('[data-draft="title"]').value, 'Kuia fall at the marae', 'typing kept');
    ['paramedic', 'student'].forEach((level) => {
      const tick = $(`input[name="suggested-level"][value="${level}"]`);
      tick.checked = true;
      tick.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
    click($('[data-action="suggested-add"]'));
    await sleep(40);
    const saved = sheetEdits['scenario|kuia-fall-ab12'];
    assert.equal(saved.added.id, 'kuia-fall-ab12', 'the same id, so runs saved with it count');
    assert.equal(saved.added.title, 'Kuia fall at the marae');
    assert.deepEqual(saved.added.levels, ['student', 'paramedic']);
    assert.equal(decisions['kuia-fall-ab12'], 'added');
    assert.equal(dom.window.location.hash, '#s-kuia-fall-ab12', 'opens it as a bank scenario');
    delete sheetEdits['scenario|kuia-fall-ab12'];
  },
);

test('page: a suggested scenario can be kept out of the bank, after asking (CS-D)', async () => {
  dom.window.location.hash = '#cs-odd-one-cd34';
  await sleep(20);
  click($('[data-action="suggested-decline"]'));
  await sleep(10);
  click($('.ask-first__go'));
  await sleep(30);
  assert.equal(decisions['odd-one-cd34'], 'declined');
  assert.equal(dom.window.location.hash, '');
  await sleep(20);
  assert.match(
    $('[data-section="Suggested by staff"]').textContent,
    /None waiting/,
    'both decided',
  );
  dom.window.location.hash = '#cs-odd-one-cd34';
  await sleep(20);
  assert.match($('main').textContent, /isn’t waiting any more/);
  dom.window.location.hash = '';
  await sleep(20);
});

test(
  'page: deleting asks first; a new scenario goes, a written one is deleted for good',
  EDITING_ONLY,
  async () => {
    dom.window.location.hash = '#s-fall-at-the-marae';
    await sleep(20);
    click($('[data-action="scenario-delete"]'));
    await sleep(20);
    assert.match($('.editor-confirm').textContent, /can’t be put back/);
    click($('[data-action="scenario-delete-no"]'));
    await sleep(20);
    assert.equal($('.editor-confirm'), null);
    assert.ok(sheetEdits['scenario|fall-at-the-marae']);
    click($('[data-action="scenario-delete"]'));
    click($('[data-action="scenario-delete-yes"]'));
    await sleep(20);
    assert.equal(sheetEdits['scenario|fall-at-the-marae'], undefined);
    assert.equal(dom.window.location.hash, '');
    dom.window.location.hash = '#s-long-lie';
    await sleep(20);
    click($('[data-action="scenario-delete"]'));
    click($('[data-action="scenario-delete-yes"]'));
    await sleep(20);
    assert.deepEqual(sheetEdits['scenario|long-lie'], { kind: 'scenario', deleted: true });
    assert.equal($('[data-section="Scenarios"] a[href="#s-long-lie"]'), null);
    dom.window.location.hash = '#s-long-lie';
    await sleep(20);
    assert.match($('main').textContent, /Verbal scenario deleted/);
    assert.equal($('[data-action="scenario-undo"]'), null);
    delete sheetEdits['scenario|long-lie'];
  },
);

test(
  'page: a benchmark set is changed as a list of ids, with notes, and goes back to the draft',
  EDITING_ONLY,
  async () => {
    dom.window.location.hash = '';
    await sleep(20);
    const section = () => $('[data-section="Benchmark sets"]');
    assert.equal(section().querySelectorAll('.editor-set').length, 5);
    assert.ok(section().querySelector('a[href="#s-netball-ankle"]'), 'the student set is listed');
    click(section().querySelector('[data-action="set-open"][data-id="student"]'));
    assert.match($('#set-text').value, /^netball-ankle\nchest-pain-lawns/);
    $('#set-text').value = 'croup-2am\nno-such';
    click($('[data-action="set-save"]'));
    assert.match($('.editor-inline').textContent, /No scenario has the id “no-such”/);
    $('#set-text').value = 'croup-2am, in-the-cells';
    click($('[data-action="set-save"]'));
    await sleep(20);
    assert.deepEqual(sheetEdits['scenario-sets'].sets.student, ['croup-2am', 'in-the-cells']);
    assert.match(section().textContent, /Aims for 5 Common; this set has 1 Common, 1 Undiff/);
    assert.match(section().textContent, /Not ticked for Student: Croup at 2 am, In the cells/);
    click(section().querySelector('[data-action="set-reset"][data-id="student"]'));
    await sleep(20);
    assert.equal(sheetEdits['scenario-sets'], undefined);
  },
);

test('page: the default debrief questions are changed, checked, and go back to the standard ones', async () => {
  dom.window.location.hash = '';
  await sleep(20);
  const id = 'debrief-questions';
  const section = () => $('[data-section="Debrief questions"]');
  const listed = () => [...section().querySelectorAll('li')].map((item) => item.textContent);
  const type = (text) => {
    $('#debrief-questions-text').value = text;
    $('#debrief-questions-text').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  };
  const standard = listed();
  click($('[data-action="debrief-questions-open"]'));
  assert.equal($('#debrief-questions-text').value, standard.join('\n'));
  type('Q\n'.repeat(9));
  click($('[data-action="debrief-questions-save"]'));
  assert.match(section().textContent, /at most/);
  assert.equal(sheetEdits[id], undefined, 'nothing is saved');
  type('What went <well>?\n\n What next? ');
  click($('[data-action="debrief-questions-save"]'));
  await sleep(20);
  const edit = { kind: id, headings: ['What went <well>?', 'What next?'] };
  assert.deepEqual(sheetEdits[id], edit);
  assert.deepEqual(listed(), edit.headings);
  assert.match(section().textContent, /Not in the app yet/);
  assert.equal($(`a[href*="${id}"]`), null, 'never listed as a question to review');
  assert.deepEqual(cleanDebriefQuestions({ ...sheetEdits, [id]: { ...edit, extra: 1 } }), {
    [id]: edit,
  });
  assert.equal(cleanEdits(sheetEdits)[id], undefined, 'not a quiz question');
  click($('[data-action="debrief-questions-reset"]'));
  await sleep(20);
  assert.equal(sheetEdits[id], undefined);
  assert.deepEqual(listed(), standard);
});

test('page: a scenario is reviewed, its levels set, and "Save and next" opens the next one', async () => {
  dom.window.location.hash = '';
  await sleep(20);
  assert.match($('.review-progress').textContent, /reviewed 0 of/);
  dom.window.location.hash = '#s-netball-ankle';
  await sleep(20);
  const tick = (name, value) => {
    const input = $(`#review-form input[name="${name}"][value="${value}"]`);
    input.checked = true;
    input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  };
  // Netball ankle already suits Student to Supervised (content/scenarios.js); the review adds ICP.
  const suits = ['student', 'grad', 'supervised', 'icp'];
  tick('levels', 'icp');
  tick('score-realism', '3');
  click($('[data-action="review-save"]'));
  await sleep(20);
  assert.match($('#review-form').textContent, /Choose an overall call/);
  assert.ok($('#review-form input[name="levels"][value="icp"]').checked, 'ticks are kept');
  tick('verdict', 'keep');
  const otherLevels = $('#review-other-levels');
  otherLevels.value = 'ICP: add a second patient';
  otherLevels.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  click($('[data-action="review-save-next"]'));
  await sleep(40);
  const review = sheetEdits['scenario-review|netball-ankle|eve'];
  if (SCENARIO_EDITING_ENABLED)
    assert.deepEqual(sheetEdits['scenario|netball-ankle'].fields.levels.to, suits);
  else assert.equal(sheetEdits['scenario|netball-ankle'], undefined, 'levels kept in the review');
  assert.deepEqual(review.levels, suits);
  assert.equal(review.verdict, 'keep');
  assert.deepEqual(review.scores, { realism: 3 });
  assert.equal(review.otherLevels, 'ICP: add a second patient');
  assert.deepEqual(review.levelNotes, {});
  assert.notEqual(dom.window.location.hash, '#s-netball-ankle');
  assert.match($('#review-form').textContent, /Not reviewed by you yet/);
  dom.window.location.hash = '#s-netball-ankle';
  await sleep(20);
  if (SCENARIO_EDITING_ENABLED) assert.match($('.scenario-tags').textContent, /Suits Student/);
  assert.match($('#review-form').textContent, /saved on/);
});

test('page: a failed review save says why by the buttons; a save that works says so', async () => {
  dom.window.location.hash = '#s-long-lie';
  await sleep(20);
  const verdict = $('#review-form input[name="verdict"][value="keep"]');
  verdict.checked = true;
  verdict.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  isOffline = true;
  click($('[data-action="review-save"]'));
  await sleep(20);
  isOffline = false;
  assert.ok($('#review-form .warning-message'), 'the error is in the Review card');
  assert.ok($('#review-form input[name="verdict"][value="keep"]').checked, 'ticks are kept');
  assert.equal(sheetEdits['scenario-review|long-lie|eve'], undefined);
  click($('[data-action="review-save"]'));
  await sleep(20);
  assert.match($('#review-form .success-box').textContent, /Review saved/);
  assert.equal($('#review-form .warning-message'), null);
  delete sheetEdits['scenario-review|long-lie|eve'];
});

test('page: each part has a Comment button with its questions; comments are saved by editor', async () => {
  dom.window.location.hash = '#s-long-lie';
  await sleep(20);
  assert.match($('main').textContent, /Reviewed by \d of 3 editors/);
  assert.match($('.editor-preview').textContent, /Intention and debrief points/);
  assert.ok($('[data-action="comment-open"][data-part="patients.0.vitals"]'));
  click($('[data-action="comment-open"][data-part="outcomes"]'));
  assert.match($('#comment-box').textContent, /Can a mentor see each one happen/);
  const box = $('#comment-text');
  box.value = 'As for ZZZ0016';
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  click($('[data-action="comment-save"]'));
  await sleep(20);
  assert.match($('.ask-first').textContent, /looks like an NHI number/, 'never published (NH-A)');
  assert.equal(sheetEdits['scenario-notes|long-lie|eve'], undefined);
  click($('.ask-first button'));
  await sleep(40);
  assert.equal($('#comment-text').value, 'As for ZZZ0016', 'the comment stays to change');
  box.value = 'Add a handover point';
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  click($('[data-action="comment-save"]'));
  await sleep(20);
  const id = 'scenario-notes|long-lie|eve';
  assert.deepEqual(sheetEdits[id].comments, { outcomes: 'Add a handover point' });
  assert.equal(sheetEdits[id].reviewer, 'Eve');
  assert.match($('.editor-preview').textContent, /Your comment: Add a handover point/);
  click($('[data-action="comment-open"][data-part="guidelines"]'));
  const add = $('#comment-guidelines');
  add.value = '1.17, 99.9';
  add.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  click($('[data-action="comment-save"]'));
  await sleep(20);
  assert.match($('#comment-box').textContent, /No guideline numbered 99\.9/);
  const again = $('#comment-guidelines');
  assert.equal(again.value, '1.17, 99.9', 'the typed numbers are kept after the error');
  again.value = '1.17';
  again.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  click($('[data-action="comment-save"]'));
  await sleep(20);
  assert.deepEqual(sheetEdits[id].addGuidelines, ['cpg-1-17']);
  assert.deepEqual(sheetEdits[id].comments, { outcomes: 'Add a handover point' });
  assert.match($('.editor-preview').textContent, /You suggest adding/);
});

test(
  'paused: a scenario is shown and can be reviewed, but has no way to change it',
  PAUSED_ONLY,
  async () => {
    dom.window.location.hash = '';
    await sleep(20);
    assert.ok($('[data-section="Scenarios"] a[href="#s-long-lie"]'), 'scenarios are still listed');
    assert.equal($('a[href="#new-scenario"]'), null);
    dom.window.location.hash = '#s-long-lie';
    await sleep(20);
    assert.equal($('.editor-preview .scenario-title').textContent, 'Long lie');
    assert.match($('main').textContent, /Scenario editing is paused/);
    ['edit-box', 'scenario-off', 'scenario-undo', 'scenario-delete'].forEach((action) =>
      assert.equal($(`[data-action="${action}"]`), null, `no ${action} button`),
    );
    assert.ok($('[data-action="comment-open"]'), 'comments stay');
    assert.ok($('#review-form'), 'the Review card stays');
    dom.window.location.hash = '#new-scenario';
    await sleep(20);
    assert.match($('main').textContent, /Scenario editing is paused/);
    assert.equal($('[data-action="draft-save"]'), null);
  },
);

test('paused: any scenario save that still reaches the page is refused', PAUSED_ONLY, async () => {
  dom.window.location.hash = '#s-long-lie';
  await sleep(20);
  // A stray button (an old page, a script) is blocked where the page talks to the backend.
  const stray = doc.createElement('button');
  stray.dataset.action = 'scenario-off';
  $('main').append(stray);
  click(stray);
  await sleep(20);
  assert.equal(sheetEdits['scenario|long-lie'], undefined);
  assert.match($('.warning-message').textContent, /Scenario editing is paused/);
});

test('page: no jobs are kept here (AJ-L): no job sections, and old job addresses show the list', async () => {
  dom.window.location.hash = '';
  click($('[data-action="refresh"]'));
  await sleep(20);
  assert.doesNotMatch($('main').textContent, /Submitted jobs|Anonymised jobs/);
  for (const hash of ['#j-job-mabc123-x1y2', '#aj-job-mabc123-x1y2', '#approve-job-mabc123-x1y2']) {
    dom.window.location.hash = hash;
    await sleep(20);
    assert.ok($('#editor-search'), `${hash} shows the first screen`);
  }
  dom.window.location.hash = '';
  await sleep(20);
});
