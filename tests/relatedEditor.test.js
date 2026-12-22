// Behaviour check of the editor page's Related lists (feature 35, RL-AY) in a simulated browser
// with a fake Supabase: batches with progress, one list reviewed item by item, saved as
// `related|<id>`, and a redrafted list listed under "Needs review".
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { fakeToken } from './fakeToken.js';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { relatedDrafts } from '../content/related-drafts/drafts.js';

const EDITOR = { email: 'eve@example.test', password: 'right-password', userId: 'user-eve' };
const tokens = {
  access_token: fakeToken({ sub: EDITOR.userId, exp: 4000000000 }),
  refresh_token: 'r1',
  expires_in: 3600,
};
const draft = relatedDrafts['cpg-3-9'];
const sheetEdits = {}; // the edits table, by id
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let dom;
let $;
let click;
let submit;
const $$ = (selector) => [...dom.window.document.querySelectorAll(selector)];

/** The fake Supabase: Eve signs in and is an editor; the edits table is sheetEdits. */
function fakeSupabase(path, options) {
  const body = options.body ? JSON.parse(options.body) : null;
  if (path.startsWith('auth/v1/token?grant_type=password')) return reply(200, tokens);
  if (path.startsWith('rest/v1/roles')) return reply(200, [{ role: 'editor' }]);
  if (path.startsWith('rest/v1/profiles')) return reply(200, [{ name: 'Eve' }]);
  if (options.method === 'POST') {
    sheetEdits[body.id] = body.edit;
    return reply(201, null);
  }
  return reply(
    200,
    Object.entries(sheetEdits).map(([id, edit]) => ({ id, edit })),
  );
}

/** Clicks an item's choice button, found again after each redraw. */
const choose = (key, choice) =>
  click($(`[data-action="related-choose"][data-key="${key}"][data-choice="${choice}"]`));

before(async () => {
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/editor.html',
    page: 'editor.html',
    answer: fakeSupabase,
  }));
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};
  await import('../src/editor/main.js');
  await sleep(20);
  $('#staff-email').value = EDITOR.email;
  $('#staff-password').value = EDITOR.password;
  submit($('#staff-sign-in-form'));
  await sleep(30);
});

test('the first screen lists the batches in order with their progress', () => {
  const section = $('[data-section="Related lists"]');
  assert.ok(section, 'a Related lists section');
  const headings = [...section.querySelectorAll('.related-batch h3')].map((h) => h.textContent);
  assert.match(
    headings[0],
    /^Batch 0: worked examples, 0 of 7 reviewed/,
    'the agreed examples first',
  );
  assert.match(headings[1], /^Batch 1: dysrhythmias, 0 of 8 reviewed/);
  assert.ok(section.querySelector('a[href="#r-cpg-3-9"]'), 'each drafted list opens');
});

test('a list is drawn as learners see it, close calls first, with quoted words under items', async () => {
  dom.window.location.hash = '#r-cpg-3-9';
  await sleep(20);
  assert.ok($('.related-panel--reviewed'), 'the learner card markup (ED-G)');
  assert.equal($$('.related-close').length, 2, 'both close calls, first');
  assert.ok(
    $('.related-close-calls').compareDocumentPosition($('.related-panel')) & 4,
    'close calls come before the card',
  );
  assert.match($('.related-words').textContent, /Determine the level/);
  assert.ok($('.related-item__link[target="_blank"]'), 'tiles open the study app');
  assert.match($('.related-left-out').textContent, /Sepsis/);
});

test('saving needs a verdict and a choice for every tile and line (no "approve all")', async () => {
  click($('[data-action="related-save"]'));
  assert.match($('.warning-message').textContent, /Choose a verdict/);
  $('input[name="related-verdict"][value="small"]').checked = true;
  $('#related-note').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  click($('[data-action="related-save"]'));
  const items = draft.tiles.length + 1 + draft.notGiven.length;
  assert.match($('.warning-message').textContent, new RegExp(`${items} still to choose`));
  assert.equal(sheetEdits['related|cpg-3-9'], undefined);
});

test('Keep, Change and Remove, a left-out guideline added as a tile, and the review saved', async () => {
  draft.tiles.forEach((tile) => choose(`tile|${tile.to}`, 'keep'));
  choose('medicines', 'keep');
  choose('not-given|0', 'remove');
  choose('tile|cpg-3-11', 'change');
  $('#related-label').value = 'similar';
  $('#related-reason').value = 'Same shocks, different rhythm';
  click($('[data-action="related-change-save"]'));
  assert.equal($('[data-key="tile|cpg-3-11"].related-choice--on').dataset.choice, 'change');
  click($('[data-action="related-add-left"][data-id="cpg-6-2"]'));
  $('#related-reason').value = 'Exclude sinus tachycardia first';
  click($('[data-action="related-change-save"]'));
  $('#related-add-number').value = '99.9';
  click($('[data-action="related-add"]'));
  assert.match($('.related-add').textContent, /No guideline numbered 99\.9/);
  click($('[data-action="related-save"]'));
  await sleep(20);
  const saved = sheetEdits['related|cpg-3-9'];
  assert.equal(saved.kind, 'related');
  assert.equal(saved.verdict, 'small');
  assert.equal(saved.reviewer, 'Eve');
  assert.deepEqual(saved.list.notGiven, [], 'the removed line is gone');
  const similar = saved.list.tiles.find((tile) => tile.to === 'cpg-3-11');
  assert.equal(similar.label, 'similar');
  const added = saved.list.tiles.find((tile) => tile.to === 'cpg-6-2');
  assert.equal(added.byReviewer, true);
  assert.deepEqual(saved.draft, draft);
  assert.match($('main').textContent, /Small changes\s*Not in the app yet/);
});

test('a redrafted list is listed under "Needs review"', async () => {
  sheetEdits['related|cpg-3-9'].draftKey = 'an older draft';
  dom.window.location.hash = '';
  await sleep(20);
  click($('[data-action="refresh"]'));
  await sleep(20);
  assert.match($('main').textContent, /Needs review \(\d+\)/);
  assert.match($('a[href="#r-cpg-3-9"]').textContent, /list redrafted/);
  assert.match($$('.related-batch h3')[1].textContent, /1 of 8 reviewed/);
});
