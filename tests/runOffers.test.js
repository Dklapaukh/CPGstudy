/*
 * Scenario runs sent to someone else as a request (feature 58, CS-I, docs/custom-scenarios.md) in a simulated browser
 * with a fake Supabase: finding the person, sending, with no signal and refused too, the ones waiting, and
 * answering one sent here. What the database itself allows is tested in supabase/check-schema.mjs.
 */
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import { fakeToken } from './fakeToken.js';
import { scenarios } from '../content/scenarios.js';
import { SIGNED_IN_BEFORE_KEY, SHARED_OUTBOX_KEY } from '../src/constants.js';

const ALEX = {
  email: 'a@example.test',
  password: 'river-stone',
  userId: 'user-alex',
  name: 'Alex',
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const accounts = fakeAccountDatabase([ALEX]);
const stored = accounts.rowsOf(ALEX.userId);
stored.seed = { s: 'i', n: '', t: 1 }; // an account already set up
// One Kim wrote and ran with Alex: a bank scenario under another id.
const KIMS = {
  ...scenarios.find((scenario) => scenario.id === 'netball-ankle'),
  id: 'kims-own-ab12',
  title: 'Kim’s own',
};
const RUN = {
  at: Date.parse('2026-12-28T03:00:00Z'),
  struggled: [],
  rated: 'competencies',
  ratings: [3, 0],
};
const received = (id, scenario = KIMS, name = 'Kim') => ({
  id,
  is_sent: false,
  name,
  scenario: scenario.id,
  title: scenario.title,
  run: RUN,
  sent_at: '2026-12-28T03:00:00Z',
});
let offers = []; // what my_run_offers gives
let crew = [];
let isDown = false; // out of reach, as with no signal
let refusal = 0; // what sending a run is refused with
let isReplyLost = false; // an answer reaches the database, but its reply is lost
let held = null; // while set, a read of the requests waits for this promise, then gives what was there before
const workerListeners = []; // what listens to the service worker
const calls = []; // [function, arguments]

/** The fake Supabase: Alex's account, Sam as Alex's mentee, and the functions for run requests. */
function answer(path, options) {
  const name = path.startsWith('rest/v1/rpc/')
    ? path.slice('rest/v1/rpc/'.length).split('?')[0]
    : '';
  if (isDown) throw new TypeError('Failed to fetch');
  if (!name) {
    const known = accounts.answer(path, options);
    return known.status === 404 ? reply(200, []) : known;
  }
  const args = options.body ? JSON.parse(options.body) : {};
  calls.push([name, args]);
  if (name === 'my_run_offers') {
    const rows = [...offers];
    return held ? held.then(() => reply(200, rows)) : reply(200, rows);
  }
  if (name === 'crew_for_job') return reply(200, crew);
  if (name === 'crew_person_by_email') {
    return reply(
      200,
      args.address === 'rua@example.nz' ? [{ person: 'user-rua', name: 'Rua' }] : [],
    );
  }
  if (name === 'my_mentor_links') {
    return reply(200, [{ person: 'user-sam', name: 'Sam', relation: 'mentee' }]);
  }
  if (name === 'send_run_offer') {
    if (refusal) return reply(refusal, { message: 'no' });
    offers.push({ ...received(args.offer), is_sent: true, title: args.title, run: null });
    return reply(204, null);
  }
  if (name === 'answer_run_offer' || name === 'withdraw_run_offer') {
    const offer = offers.find(({ id }) => id === args.offer);
    offers = offers.filter((each) => each !== offer);
    if (offer && args.is_accepted) {
      const n = JSON.stringify({ count: 1, runs: [offer.run] });
      stored[`scenario-run-${offer.scenario}`] = { s: 'i', n, t: Date.now() };
    }
    if (isReplyLost) throw new TypeError('Failed to fetch');
    return reply(200, Boolean(offer));
  }
  if (name === 'custom_scenarios_by_id') {
    return reply(200, args.wanted.includes(KIMS.id) ? [{ id: KIMS.id, scenario: KIMS }] : []);
  }
  return reply(200, null);
}

let $;
let click;
let dom;
let submit;
const $$ = (selector) => [...dom.window.document.querySelectorAll(selector)];
const callsOf = (name) => calls.filter(([called]) => called === name).map(([, args]) => args);
const outbox = () =>
  Object.keys(
    JSON.parse(dom.window.localStorage.getItem(SHARED_OUTBOX_KEY) || '{}')[ALEX.userId] || {},
  );
const changed = (element, type) => element.dispatchEvent(new Event(type, { bubbles: true }));
const message = () => $('#scenario-queue-message').textContent;

async function open(hash) {
  dom.window.location.hash = hash;
  await sleep(40);
}
async function tap(element) {
  assert.ok(element, 'the element to tap is on screen');
  click(element);
  await sleep(40);
}
async function choose(value) {
  $('#scenario-run-for').value = value;
  changed($('#scenario-run-for'), 'change');
  await sleep(30);
}
async function search(text) {
  $('#run-person-search').value = text;
  changed($('#run-person-search'), 'input');
  await sleep(350);
}
const person = (name) =>
  $$('[data-action="run-person-pick"]').find((card) => card.textContent.includes(name));
/** Answers the "are you sure?" box. */
async function answerAsk(value) {
  const box = $('.ask-first');
  assert.ok(box, 'it asks first');
  click(box.querySelector(`button[value="${value}"]`));
  submit(box.querySelector('form'));
  if (box.isConnected && box.open !== undefined) box.close?.(value);
  await sleep(40);
}
/** Opens the Finish form of a bank scenario with one thing rated. */
async function finishForm() {
  await open('activities');
  await open('scenario-netball-ankle');
  if (!$('#scenario-debrief-level')) await tap($('[data-action="scenario-finish"]'));
  $('input[name="rating-0"][value="3"]').checked = true;
}

before(async () => {
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: { [SIGNED_IN_BEFORE_KEY]: '1' },
    answer,
  }));
  Object.defineProperty(dom.window.navigator, 'serviceWorker', {
    configurable: true,
    value: {
      register: async () => {},
      getRegistration: async () => undefined,
      addEventListener: (type, listener) => workerListeners.push(listener),
    },
  });
  dom.window.Element.prototype.scrollIntoView = () => {}; // jsdom has none
  crew = [
    { person: 'user-kim', name: 'Kim', shift: 'green' },
    { person: 'user-sam', name: 'Sam', shift: null },
  ];
  await import('../src/main.js');
  $('#sign-in-email').value = ALEX.email;
  $('#sign-in-password').value = ALEX.password;
  submit($('#email-sign-in-form'));
  await sleep(80);
});

beforeEach(async () => {
  isDown = false;
  refusal = 0;
  isReplyLost = false;
  held = null;
  offers = [];
  await open('activities');
  await open('scenarios');
  calls.length = 0;
});

test('a run for someone else is sent to them, and nothing is saved here', async () => {
  await finishForm();
  assert.ok(!$('#run-person-search'), 'no search until Someone else is picked');
  await choose('other');
  await tap($('[data-action="scenario-finish-save"]'));
  assert.match(message(), /Choose who to send it to first.*not saved yet/);
  assert.equal(callsOf('send_run_offer').length, 0);
  await search('ki');
  assert.ok(!person('Sam'));
  await tap(person('Kim'));
  assert.match($('.run-person').textContent, /Kim/);
  assert.equal($('input[name="rating-0"][value="3"]').checked, true, 'the form is as it was');
  await tap($('[data-action="scenario-finish-save"]'));
  const [sent] = callsOf('send_run_offer');
  assert.deepEqual(
    [sent.person, sent.scenario, sent.title, sent.run.ratings[0]],
    ['user-kim', 'netball-ankle', scenarios.find(({ id }) => id === 'netball-ankle').title, 3],
  );
  assert.match(message(), /^Sent to Kim\. It goes in their record once they add it/);
  assert.ok($('#scenario-what-next'));
  assert.ok(!$('[data-action="skills-from-scenario"]'), 'not offered for these Skills');
  assert.deepEqual(outbox(), [], 'the run is no longer on this phone');
  await sleep(1100); // past the sync delay
  assert.ok(!stored['scenario-run-netball-ankle'], 'nothing in the runner’s own record');
  await open('scenarios');
  assert.match($('#run-sent').textContent, /Sent, waiting for an answer \(1\).*Kim/s);
  assert.doesNotMatch($('.run-sent').textContent, /%|score/i, 'never the score (MV-T)');
  await tap($('[data-action="run-offer-withdraw"]'));
  assert.match($('.ask-first').textContent, /Withdraw this run.*Kim won’t get it/s);
  await answerAsk('keep');
  assert.equal(callsOf('withdraw_run_offer').length, 0);
  await tap($('[data-action="run-offer-withdraw"]'));
  await answerAsk('go');
  assert.deepEqual(callsOf('withdraw_run_offer'), [{ offer: sent.offer }]);
  assert.equal($('.run-sent'), null);
});

test('who it is for: found by a whole email, chosen first (CS-H), and yourself again on leaving', async () => {
  await choose('other');
  await search('nobody@example.nz');
  await tap($('[data-action="run-person-find"]'));
  assert.match($('.run-person-search').textContent, /No account has that email/);
  await search('rua@example.nz');
  await tap($('[data-action="run-person-find"]'));
  await tap(person('Rua'));
  await open('scenario-netball-ankle');
  await tap($('[data-action="scenario-finish"]'));
  assert.equal($('#scenario-run-for').value, 'other');
  assert.match($('.run-person').textContent, /Rua/, 'nothing to choose again');
  await tap($('[data-action="run-person-clear"]'));
  assert.ok($('#run-person-search'), 'Change opens the search');
  await tap(person('Rua') || person('Kim'));
  await tap($('[data-action="scenario-finish-cancel"]'));
  await open('activities');
  await open('scenarios');
  assert.equal($('#scenario-run-for').value, '', 'leaving Verbal scenarios goes back to you');
});

test('a mentee found in the search is still saved to straight away (MV-M)', async () => {
  await finishForm();
  await choose('other');
  await tap(person('Sam'));
  assert.equal($('#scenario-run-for').value, 'user-sam');
  await tap($('[data-action="scenario-finish-save"]'));
  assert.equal(callsOf('send_run_offer').length, 0);
  assert.equal(callsOf('add_mentee_run')[0].mentee, 'user-sam');
  assert.match(message(), /Run saved to Sam/);
});

test('with no signal the run is kept on the phone and goes later', async () => {
  await finishForm();
  await choose('other');
  await tap(person('Kim'));
  isDown = true;
  await tap($('[data-action="scenario-finish-save"]'));
  assert.match(message(), /Kept on this phone. It goes to Kim once there is signal/);
  assert.equal(outbox().length, 1);
  await open('scenarios');
  assert.match($('.run-sent').textContent, /Kim.*it goes once there is signal/s);
  isDown = false;
  dom.window.dispatchEvent(new dom.window.Event('online'));
  await sleep(60);
  assert.equal(callsOf('send_run_offer').length, 1);
  assert.deepEqual(outbox(), []);
  assert.match($('.run-sent').textContent, /Kim.*Sent/s);
});

test('one the database will not take is kept, with why, to try again or delete', async () => {
  await finishForm();
  await choose('other');
  await tap(person('Kim'));
  refusal = 413;
  await tap($('[data-action="scenario-finish-save"]'));
  assert.match(message(), /couldn’t be sent to Kim\. It is kept on this phone/);
  await open('skills');
  assert.ok($('.tab-bar a[href="#activities"] .tab-bar__dot'), 'the tab says so');
  await open('scenarios');
  assert.ok($('#run-sent details').open);
  assert.match($('.run-sent').textContent, /Too many runs sent/);
  assert.equal(callsOf('send_run_offer').length, 1, 'not sent again by itself');
  refusal = 0;
  await tap($('[data-action="run-offer-again"]'));
  assert.equal(callsOf('send_run_offer').length, 2);
  assert.deepEqual(callsOf('send_run_offer')[0], callsOf('send_run_offer')[1], 'the same run');
  assert.deepEqual(outbox(), []);
});

test('a full phone keeps the form open until the run has gone', async () => {
  await finishForm();
  await choose('other');
  await tap(person('Kim'));
  const { setItem } = dom.window.Storage.prototype;
  dom.window.Storage.prototype.setItem = () => {
    throw new Error('full');
  };
  try {
    refusal = 503;
    await tap($('[data-action="scenario-finish-save"]'));
    assert.match(message(), /too full to keep it.*not saved yet/);
    assert.ok($('#scenario-debrief-level'), 'the form is still there');
    refusal = 0;
    await tap($('[data-action="scenario-finish-save"]'));
    assert.match(message(), /Sent to Kim/);
    const [first, second] = callsOf('send_run_offer');
    assert.equal(first.run.at, second.run.at, 'the database knows it for the same run');
  } finally {
    dom.window.Storage.prototype.setItem = setItem;
    dom.window.localStorage.removeItem(SHARED_OUTBOX_KEY);
  }
});

test('a half-written form keeps who it is for, and one from the older app asks again', async () => {
  await finishForm();
  await choose('other');
  await tap(person('Kim'));
  changed($('#scenario-debrief-plus'), 'input');
  await sleep(20);
  const { state } = await import('../src/state.js');
  await open('guideline-quiz');
  Object.assign(state, { runForOther: false, runPerson: null });
  await open('scenario-netball-ankle');
  assert.match($('.run-person').textContent, /Kim/);
  state.scenarioDraft = { ...state.scenarioDraft, mentee: 'code', person: undefined };
  await open('guideline-quiz');
  state.scenarioDraft = { ...state.scenarioDraft, mentee: 'code', person: undefined };
  await open('scenario-netball-ankle');
  assert.equal($('#scenario-run-for').value, 'other', 'never saved to yourself by surprise');
  assert.ok($('#run-person-search'));
  await tap($('[data-action="scenario-finish-cancel"]'));
  if ($('.ask-first')) await answerAsk('go');
});

test('a run sent to you: a dot, a card, and into your record with its scenario', async () => {
  offers = [received('offer-1')];
  await open('skills');
  const { syncRunOffers } = await import('../src/runOffers.js');
  const { redrawAfterRunOffers } = await import('../src/navigation.js');
  await syncRunOffers(redrawAfterRunOffers, { isNow: true });
  assert.ok($('.tab-bar a[href="#activities"] .tab-bar__dot'));
  await open('activities');
  assert.match($('.activity-row[href="#scenarios"]').textContent, /1 run waiting for your answer/);
  await open('scenarios');
  assert.match(
    $('#run-offers').textContent,
    /Kim ran a verbal scenario\s+with\s+you.*Kim’s own.*2026 · Score 50%/s,
  );
  await tap($('[data-action="run-offer-add"]'));
  await sleep(40);
  assert.deepEqual(callsOf('answer_run_offer'), [{ offer: 'offer-1', is_accepted: true }]);
  assert.match($('#run-offers').textContent, /Kim’s own is in your record/);
  assert.equal($('[data-action="run-offer-add"]'), null);
  assert.ok(
    $(`#run-offers a[href="#scenario-${KIMS.id}"]`),
    'the scenario Kim wrote is here to open',
  );
  await open(`scenario-${KIMS.id}`);
  assert.match($('.scenario-title').textContent, /Kim’s own/);
  assert.match($('#app').textContent, /Run once/, 'with the run');
  await open('scenarios');
  assert.doesNotMatch($('#run-offers').textContent, /in your record/, 'said once');
});

test('No thanks asks first, then deletes it', async () => {
  offers = [received('offer-2')];
  await open('activities');
  await open('scenarios');
  await tap($('[data-action="run-offer-decline"]'));
  await answerAsk('keep');
  assert.equal(callsOf('answer_run_offer').length, 0);
  await tap($('[data-action="run-offer-decline"]'));
  await answerAsk('go');
  assert.deepEqual(callsOf('answer_run_offer'), [{ offer: 'offer-2', is_accepted: false }]);
  assert.equal($('.run-offer-card'), null);
});

test('an answer with no signal goes later, and what a sender wrote is only text', async () => {
  offers = [received('offer-3', { id: 'not-here', title: '<img src=x>' }, '<b>Kim</b>')];
  await open('activities');
  await open('scenarios');
  assert.equal($('#run-offers img'), null);
  assert.match($('#run-offers').textContent, /<b>Kim<\/b> ran/);
  isDown = true;
  await tap($('[data-action="run-offer-add"]'));
  assert.match($('#run-offers').textContent, /goes in your record once there is signal/);
  isDown = false;
  dom.window.dispatchEvent(new dom.window.Event('online'));
  await sleep(60);
  assert.deepEqual(callsOf('answer_run_offer'), [{ offer: 'offer-3', is_accepted: true }]);
  assert.deepEqual(outbox(), []);
});

test('the demo has no requests, and no one to send to', async () => {
  const { state } = await import('../src/state.js');
  const { syncRunOffers, sentRuns, waitingRuns } = await import('../src/runOffers.js');
  state.isAccount = false;
  try {
    await syncRunOffers(() => assert.fail('nothing to draw'), { isNow: true });
    assert.deepEqual([sentRuns(), callsOf('my_run_offers')], [[], []]);
    await open('activities');
    await open('scenarios');
    assert.equal($('#scenario-run-for'), null);
  } finally {
    state.isAccount = true;
  }
  assert.ok(Array.isArray(waitingRuns()));
});

const online = async () => {
  dom.window.dispatchEvent(new dom.window.Event('online'));
  await sleep(80);
};
const answerText = () => $('#run-offers').textContent.replace(/\s+/g, ' ');
/** Opens Verbal scenarios with one run of the bank's Netball ankle waiting. */
async function openWith(id) {
  offers = [
    received(
      id,
      scenarios.find((scenario) => scenario.id === 'netball-ankle'),
    ),
  ];
  await open('activities');
  await open('scenarios');
}

test('a run withdrawn, answered elsewhere or expired meanwhile is not said to be in the record', async () => {
  await openWith('gone-1');
  offers = [];
  await tap($('[data-action="run-offer-add"]'));
  await sleep(40);
  assert.match(answerText(), /That run is no longer waiting, so nothing was added\./);
  assert.doesNotMatch(answerText(), /in your record/);
  assert.equal($('.run-offer-card'), null);
});

test('one that was added, but whose reply was lost, is said to be in the record', async () => {
  await openWith('lost-1');
  isReplyLost = true;
  await tap($('[data-action="run-offer-add"]'));
  assert.match(answerText(), /once there is signal/);
  isReplyLost = false;
  await online();
  assert.equal(callsOf('answer_run_offer').length, 2);
  assert.match(
    answerText(),
    /Netball ankle is in your record/,
    'the second answer found nothing to add',
  );
  delete stored['scenario-run-netball-ankle'];
});

test('an answer that waited for signal says so when the run had gone', async () => {
  await openWith('late-1');
  isDown = true;
  await tap($('[data-action="run-offer-add"]'));
  offers = []; // it expired meanwhile
  isDown = false;
  await online();
  assert.match(answerText(), /no longer waiting, so nothing was added/);
});

test('a read begun before an answer or a withdrawal does not bring the card back', async () => {
  const { syncRunOffers, waitingRuns, sentRuns } = await import('../src/runOffers.js');
  const { redrawAfterRunOffers } = await import('../src/navigation.js');
  for (const [isSent, button] of [
    [false, '[data-action="run-offer-decline"]'],
    [true, '[data-action="run-offer-withdraw"]'],
  ]) {
    offers = [{ ...received(`stale-${isSent}`), is_sent: isSent, run: isSent ? null : RUN }];
    await open('activities');
    await open('scenarios');
    let release;
    held = new Promise((resolve) => (release = resolve));
    const reading = syncRunOffers(redrawAfterRunOffers, { isNow: true });
    await sleep(10);
    await tap($(button));
    await answerAsk('go');
    held = null;
    release();
    await reading;
    await sleep(40);
    assert.deepEqual([waitingRuns(), sentRuns()], [[], []], `sent: ${isSent}`);
    assert.equal($(button), null);
  }
});

test('a read for one account does not hold up the next account', async () => {
  const { state } = await import('../src/state.js');
  const { syncRunOffers } = await import('../src/runOffers.js');
  const { saveAuthSession, savedAuthSession } = await import('../src/supabaseAuth.js');
  const session = savedAuthSession();
  const me = state.trackerKey;
  let release;
  held = new Promise((resolve) => (release = resolve));
  const reading = syncRunOffers(() => {}, { isNow: true });
  await sleep(10);
  held = null;
  const before = callsOf('my_run_offers').length;
  const accessToken = fakeToken({ sub: 'user-next', exp: 4000000000 });
  saveAuthSession({ ...session, userId: 'user-next', accessToken });
  state.trackerKey = 'user-next';
  try {
    await syncRunOffers(() => {}, { isNow: true });
    assert.equal(callsOf('my_run_offers').length, before + 1, 'the next account is read at once');
  } finally {
    state.trackerKey = me;
    saveAuthSession(session);
    release();
    await reading;
  }
});

test('a run that arrives while Verbal scenarios is open appears at once', async () => {
  offers = [received('new-1')];
  workerListeners.forEach((listener) => listener({ data: 'run-sent' }));
  await sleep(40);
  assert.ok($('[data-action="run-offer-add"]'));
});

test('a phone days fast still sends, stamped by the server’s time', async () => {
  const { noteServerTime, serverNow } = await import('../src/clock.js');
  const DAYS = 3 * 24 * 60 * 60 * 1000;
  noteServerTime(Date.now() - DAYS);
  try {
    await finishForm();
    await choose('other');
    await tap(person('Kim'));
    await tap($('[data-action="scenario-finish-save"]'));
    const [{ run }] = callsOf('send_run_offer');
    assert.ok(Math.abs(run.at - serverNow()) < 5000);
  } finally {
    noteServerTime(Date.now());
  }
});

test('someone who can no longer be sent to is said plainly', async () => {
  await finishForm();
  await choose('other');
  await tap(person('Kim'));
  refusal = 403;
  await tap($('[data-action="scenario-finish-save"]'));
  await open('scenarios');
  assert.match(
    $('.run-sent').textContent,
    /You can’t send to them any more\. Find them again by their whole email\./,
  );
  await tap($('[data-action="run-offer-withdraw"]'));
  await answerAsk('go');
});

test('buttons say who and which; the focus goes to what happened, which is read out', async () => {
  const focused = () => dom.window.document.activeElement;
  const isSaid = (id) => {
    assert.equal(focused().id, id);
    assert.equal(focused().getAttribute('role'), 'status');
    assert.ok(focused().textContent.trim());
  };
  offers = [received('names-1'), { ...received('names-2'), is_sent: true, run: null }];
  await open('activities');
  await open('scenarios');
  const labelOf = (action) => $(`[data-action="${action}"]`).getAttribute('aria-label');
  assert.equal(labelOf('run-offer-add'), 'Add to my record: Kim’s own, from Kim');
  assert.equal(labelOf('run-offer-decline'), 'No thanks: Kim’s own, from Kim');
  assert.equal(labelOf('run-offer-withdraw'), 'Withdraw: Kim’s own, to Kim');
  $('[data-action="run-offer-withdraw"]').focus();
  await tap($('[data-action="run-offer-withdraw"]'));
  await answerAsk('go');
  isSaid('run-sent-message');
  $('[data-action="run-offer-decline"]').focus();
  await tap($('[data-action="run-offer-decline"]'));
  await answerAsk('go');
  isSaid('run-offer-message');
  await openWith('names-3');
  $('[data-action="run-offer-add"]').focus();
  await tap($('[data-action="run-offer-add"]'));
  await sleep(40);
  isSaid('run-offer-message');
  delete stored['scenario-run-netball-ankle'];
});
