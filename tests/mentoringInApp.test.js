// Tests for Mentoring as a screen of the app (feature 31, MS-AH and MS-AI, docs/mentoring.md):
// read ahead after the first screen, its addresses and Back, its taps and reading only while it
// shows, typing never lost without asking, and the old page's redirect. As the mentee.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { SUPABASE_SESSION_KEY, STORAGE_KEY, MESSAGES } from '../src/constants.js';
import { isMentoringAddress, sectionOfAddress, sectionHref } from '../src/mentoring/address.js';

const ME = 'user-mentee';
const MENTOR = 'user-mentor';
const FAR_FUTURE = 4000000000000;
const SPACE_READ = 'rest/v1/mentoring_items?select=*';
const goal = {
  id: 'item-goal',
  mentor_id: MENTOR,
  mentee_id: ME,
  kind: 'goal',
  body: { title: 'Lead an RSI', type: 'broad', detail: '', checkins: [] },
  done: false,
  created_by: MENTOR,
  updated_by: MENTOR,
  created_at: '2026-12-01T00:00:00+00:00',
  updated_at: '2026-12-01T00:00:00+00:00',
};
const stored = [goal];
const links = [{ person: MENTOR, name: 'Dana', relation: 'mentor' }];
const requests = [];
let isOffline = true; // no signal while the app opens, to begin with

/** The fake Supabase: one mentor and one goal; no answer at all while offline. */
function fakeSupabase(path, options) {
  if (isOffline) throw new TypeError('Failed to fetch');
  requests.push({ path, method: options.method || 'GET' });
  if (path.startsWith('rest/v1/rpc/my_mentor_links')) {
    return reply(200, links);
  }
  if (!path.startsWith('rest/v1/mentoring_items')) return reply(200, []);
  if (options.method === 'POST') {
    const row = { ...goal, ...JSON.parse(options.body), id: `item-${stored.length}` };
    stored.push({ ...row, updated_by: ME, created_by: ME });
    return reply(201, null);
  }
  const kind = new URLSearchParams(path.split('?')[1]).get('kind');
  return reply(200, kind ? stored.filter((row) => kind.includes(row.kind)) : stored);
}

let dom;
let $;
let click;
let submit;
let readMentoringAhead;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const spaceReads = () => requests.filter(({ path }) => path.startsWith(SPACE_READ)).length;
const go = async (hash) => {
  dom.window.location.hash = hash;
  await sleep(50);
};
/** Types in the To discuss form, opening it first. */
const typeInForm = async (text) => {
  await go('#mentoring/discuss');
  click($('[data-action="add"]'));
  const box = $('form[data-form="discuss"] [name="text"]');
  box.value = text;
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(20);
};

before(() => {
  const accessToken = fakeToken({ sub: ME, exp: FAR_FUTURE / 1000 });
  const session = { accessToken, refreshToken: 'r', userId: ME, expiresAt: FAR_FUTURE };
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    storage: {
      [SUPABASE_SESSION_KEY]: JSON.stringify(session),
      [STORAGE_KEY]: JSON.stringify({ c: ME, l: 'Kim', a: 1, s: {}, p: {} }),
      'mentoring-pair': `${MENTOR}:${ME}`,
    },
    answer: fakeSupabase,
  }));
  // The quiet moment comes at once here; phones without this wait a second instead.
  dom.window.requestIdleCallback = (work) => setTimeout(work, 0);
});

test('addresses: #mentoring is the Overview, #mentoring/<section> a section', () => {
  assert.ok(isMentoringAddress('mentoring') && isMentoringAddress('mentoring/goals'));
  assert.ok(!isMentoringAddress('mentoring-old') && !isMentoringAddress(''));
  assert.equal(sectionOfAddress('mentoring'), 'overview');
  assert.equal(sectionOfAddress('mentoring/'), 'overview');
  assert.equal(sectionOfAddress('mentoring/goals'), 'goals');
  assert.equal(sectionOfAddress('mentoring/sessions'), 'timeline', 'the old name (MS-M)');
  assert.equal(sectionHref('overview'), '#mentoring');
  assert.equal(sectionHref('goals'), '#mentoring/goals');
});

test('the old page sends its links and sections on to the app', async () => {
  const realLocation = globalThis.location;
  const opened = [];
  const fakeLocation = { search: '', hash: '#goals', replace: (address) => opened.push(address) };
  Object.defineProperty(globalThis, 'location', {
    value: fakeLocation,
    configurable: true,
    writable: true,
  });
  const { appAddress } = await import('../src/mentoring/redirect.js');
  Object.defineProperty(globalThis, 'location', {
    value: realLocation,
    configurable: true,
    writable: true,
  });
  assert.deepEqual(opened, ['./#mentoring/goals'], 'in place, so Back does not return to it');
  assert.equal(appAddress('', ''), './#mentoring');
  assert.equal(appAddress('', '#overview'), './#mentoring');
  assert.equal(appAddress('?code=abc', ''), './?code=abc#mentoring', 'a Google return finishes');
});

test('offline: the app opens and reads ahead without a word; the tab then says why', async () => {
  await import('../src/main.js');
  ({ readMentoringAhead } = await import('../src/mentoring/screen.js'));
  await sleep(80);
  assert.ok($('.guideline-row'), 'the first screen is the list');
  assert.equal($('.warning-message'), null, 'nothing is said');
  await go('#mentoring/goals');
  assert.equal($('.ms-page .warning-message').textContent, MESSAGES.NO_SIGNAL);
  assert.equal($('.ms-start'), null, 'not “Start mentoring”: who is linked is not known');
  isOffline = false;
  click($('[data-action="refresh"]'));
  await sleep(60);
  assert.match($('.ms-list').textContent, /Lead an RSI/, 'Try again opens the section asked for');
});

test('read ahead: the space is there the moment the tab is tapped', async () => {
  const { forgetMentoring } = await import('../src/mentoring/screen.js');
  await go('#activities');
  forgetMentoring();
  const before = spaceReads();
  readMentoringAhead();
  await sleep(60);
  assert.equal(spaceReads(), before + 1);
  assert.ok($('.activities-screen, .activity-row'), 'the screen showing is left alone');
  dom.window.location.hash = '#mentoring';
  await sleep(1); // no time for a request to be answered and drawn
  assert.equal($('.ms-pair').textContent, 'Mentor: Dana');
  assert.match($('.ms-section-card[data-section="goals"]').textContent, /1 open/);
  await sleep(60);
  assert.equal(spaceReads(), before + 2, 'and it is read again on opening');
});

test('a mentee has no My notes, by its address either', async () => {
  await go('#mentoring/notes');
  assert.ok($('.ms-overview'), 'My notes is not a section of theirs');
  assert.equal($('.ms-tab[data-section="notes"]'), null);
});

test('its reading runs only while it is showing; a sync does not redraw it', async () => {
  const { refreshScreen } = await import('../src/navigation.js');
  await go('#mentoring/goals');
  const page = $('.ms-page');
  refreshScreen();
  assert.equal($('.ms-page'), page, 'the same page after a sync');
  const showing = spaceReads();
  document.dispatchEvent(new dom.window.Event('visibilitychange'));
  await sleep(50);
  assert.equal(spaceReads(), showing + 1, 'read again on coming back to the app');
  await go('#activities');
  document.dispatchEvent(new dom.window.Event('visibilitychange'));
  await sleep(50);
  assert.equal(spaceReads(), showing + 1, 'not from another tab');
  assert.equal($('.ms-page'), null);
});

test('Back: a section returns to the Overview, then to the screen before', async () => {
  await go('#activities');
  await go('#mentoring');
  click($('.ms-section-card[data-section="goals"]'));
  assert.equal(location.hash, '#mentoring/goals');
  click($('.ms-tab[data-section="timeline"]'));
  click($('.ms-home-link'));
  await sleep(60);
  assert.equal(location.hash, '#mentoring', '“‹ Home” is the Overview, not the section before');
  history.back();
  await sleep(60);
  assert.equal(location.hash, '#activities');
});

test('typing is never lost without asking: a tab, then the phone’s Back (MS-AI)', async () => {
  await typeInForm('Sepsis fluids');
  click($('.tab-bar a[href="#activities"]'));
  assert.match($('dialog.ask-first').textContent, /Leave without saving\?/);
  click($('.ask-first__keep'));
  await sleep(30);
  assert.equal($('form[data-form="discuss"] [name="text"]').value, 'Sepsis fluids');
  history.back();
  await sleep(40);
  assert.match($('dialog.ask-first').textContent, /Leave without saving\?/, 'Back asks too');
  click($('.ask-first__keep'));
  await sleep(40);
  assert.equal($('form[data-form="discuss"] [name="text"]').value, 'Sepsis fluids');
  assert.equal(location.hash, '#mentoring/discuss');
  history.back();
  await sleep(40);
  click($('.ask-first__go'));
  await sleep(80);
  assert.notEqual(location.hash, '#mentoring/discuss', 'Leave goes back');
  assert.equal($('dialog.ask-first'), null);
});

test('an untouched form, or Cancel, closes without asking', async () => {
  await go('#mentoring/discuss');
  click($('[data-action="add"]'));
  click($('.ms-tab[data-section="goals"]'));
  assert.equal($('dialog.ask-first'), null);
  assert.equal(location.hash, '#mentoring/goals');
  await typeInForm('Not this');
  click($('[data-action="cancel-add"]'));
  await sleep(40);
  assert.equal($('dialog.ask-first'), null);
  assert.equal($('form[data-form="discuss"]'), null);
  assert.equal(location.hash, '#mentoring/discuss');
});

test('coming back to the app does not redraw a form being typed in', async () => {
  await typeInForm('Half a thought');
  document.dispatchEvent(new dom.window.Event('visibilitychange'));
  await sleep(50);
  assert.equal($('form[data-form="discuss"] [name="text"]').value, 'Half a thought');
});

test('a save with no signal keeps what was typed; the next try works and Back is as before', async () => {
  isOffline = true;
  submit($('form[data-form="discuss"]'));
  await sleep(40);
  assert.equal($('.ms-problem').textContent, MESSAGES.NO_SIGNAL);
  assert.equal($('form[data-form="discuss"] [name="text"]').value, 'Half a thought');
  isOffline = false;
  submit($('form[data-form="discuss"]'));
  await sleep(80);
  assert.equal($('form[data-form="discuss"]'), null, 'the form closes');
  assert.match($('.ms-list').textContent, /Half a thought/);
  assert.ok(!(history.state && history.state.layer), 'no step is left behind');
});

test('an NHI number is never sent to the space; the form stays to take it out (NH-A)', async () => {
  const before = stored.length;
  await typeInForm('Talk about ZZZ0016');
  submit($('form[data-form="discuss"]'));
  await sleep(40);
  assert.match($('.ask-first').textContent, /looks like an NHI number/);
  assert.equal($('.ask-first').querySelectorAll('button').length, 1, 'no "Save anyway"');
  click($('.ask-first button'));
  await sleep(60);
  assert.equal(stored.length, before, 'nothing was sent');
  const box = $('form[data-form="discuss"] [name="text"]');
  assert.equal(box.value, 'Talk about ZZZ0016');
  box.value = 'Talk about the job';
  box.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  submit($('form[data-form="discuss"]'));
  await sleep(80);
  assert.equal(stored.length, before + 1, 'saved once it is out');
});

test('the report link names the section, never the pair (MS-AI)', async () => {
  const { reportContext } = await import('../src/report.js');
  await go('#mentoring/goals');
  assert.equal($('#report-footer').hidden, false);
  assert.deepEqual(reportContext().lines, ['Screen: Mentoring, Goals']);
  await go('#mentoring');
  assert.deepEqual(reportContext().lines, ['Screen: Mentoring']);
});

test('a mentee’s progress follows a sync while the space shows', async () => {
  const { state } = await import('../src/state.js');
  const { refreshScreen } = await import('../src/navigation.js');
  assert.match($('.ms-list-row--stat').textContent, /0 of \d+/);
  state.entries = { ...state.entries, 'cpg-1-1': { s: 'c', n: '', t: Date.now() } };
  refreshScreen();
  assert.match($('.ms-list-row--stat').textContent, /1 of \d+/);
});

test('picking another person asks when typing would be lost, then opens their space', async () => {
  links.push({ person: 'user-other', name: 'Eli', relation: 'mentee' });
  await go('#activities');
  await go('#mentoring');
  await typeInForm('For Dana');
  const pick = () => {
    const select = $('[data-change="pair"]');
    select.value = `${ME}:user-other`;
    select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  };
  pick();
  click($('.ask-first__keep'));
  await sleep(30);
  assert.equal($('[data-change="pair"]').value, `${MENTOR}:${ME}`, 'still with Dana');
  pick();
  click($('.ask-first__go'));
  await sleep(80);
  assert.equal($('[data-change="pair"]').value, `${ME}:user-other`);
  assert.ok($('.ms-tab[data-section="notes"]'), 'their mentor here, so My notes shows');
  assert.equal(localStorage.getItem('mentoring-pair'), `${ME}:user-other`, 'opened next time');
});

test('signing out forgets the space', async () => {
  const { signOut } = await import('../src/navigation.js');
  await signOut(MESSAGES.SIGN_IN_AGAIN);
  assert.equal($('.ms-page'), null);
  dom.window.location.hash = '#mentoring/goals';
  await sleep(40);
  assert.equal($('.ms-page'), null, 'the sign-in screen stays');
  assert.doesNotMatch(document.body.textContent, /Lead an RSI/);
});
