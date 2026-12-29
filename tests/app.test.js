/*
 * Behaviour check of the whole app in a simulated browser (jsdom) with a fake Supabase.
 * Mirrors the behaviour checklist in docs/behaviour-checklist.md.
 */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { documentInfo } from '../content/guidelines.js';
import { startFakeBrowser, fakeAccountDatabase, reply } from './fakeSupabaseBrowser.js';
import {
  MAX_ENTRY_NOTE_LENGTH,
  SEARCH_PAUSE_MS,
  SYNC_DELAY_AFTER_EDIT_MS,
  DOUBLE_TAP_MS,
  ANONYMISED_JOBS_URL,
  ADD_JOB_FORM_URL,
  SIGNED_IN_BEFORE_KEY,
  ANSWER_BY_STORAGE_KEY,
} from '../src/constants.js';

// Sam has one saved entry so that signing in opens the list at once (an account with no
// entries is first asked its name and shift). It is not a guideline, so 0 of 180 are complete.
const SAM = {
  email: 'sam@example.test',
  password: 'maple-oak-reef',
  userId: 'user-sam',
  name: 'Sam - 2026',
};
const KIM = {
  email: 'kim@example.test',
  password: 'other-account',
  userId: 'user-kim',
  name: 'Kim',
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const database = fakeAccountDatabase([SAM, KIM]);
const stored = database.rowsOf(SAM.userId); // Sam's saved entries, as the database holds them
const requests = database.requests;
database.rowsOf(KIM.userId).seed = { s: 'i', n: '', t: 1 };
stored.seed = { s: 'i', n: '', t: 1 };
// Static files (feature 7): what version.json says, and every other file that was fetched.
const published = JSON.parse(readFileSync('version.json', 'utf8'));
const fileRequests = [];
let fileDownloadsWork = true;
let dom;
let doc;
let $;
let click;
let submit;
const $$ = (selector) => [...doc.querySelectorAll(selector)];

/** Answers what is not Supabase: version.json, and the files "Update now" downloads. */
function otherRequests(address, options) {
  if (address.startsWith('version.json')) return reply(200, { ...published });
  if (options.cache === 'reload') {
    fileRequests.push(address);
    return { ok: fileDownloadsWork };
  }
  return undefined;
}

before(() => {
  // Signed in before, so the first screen is the sign-in screen rather than the demo.
  ({ dom, $, click, submit } = startFakeBrowser({
    url: 'https://example.test/',
    // Answers by tapping; answering by moving is in pushAnswerApp.test.js.
    storage: { [SIGNED_IN_BEFORE_KEY]: '1', [ANSWER_BY_STORAGE_KEY]: 'tapping' },
    answer: database.answer,
    other: otherRequests,
  }));
  doc = dom.window.document;
});

/** Types an email and password into the sign-in screen and sends them. */
async function signIn(account, password = account.password) {
  $('#sign-in-email').value = account.email;
  $('#sign-in-password').value = password;
  submit($('#email-sign-in-form'));
  await sleep(50);
}

test('start-up shows the sign-in screen and a wrong password shows the message', async () => {
  await import('../src/main.js');
  assert.ok($('#email-sign-in-form'));
  assert.ok($('[data-action="open-demo"]'), 'the demo is offered to take a look');
  await signIn(SAM, 'wrong-password');
  assert.match($('.warning-message').textContent, /don’t match an account/);
  assert.equal($('#sign-in-email').value, SAM.email, 'the email is kept');
});

test('an email with no account is not recognised and the sign-in screen stays', async () => {
  await signIn({ email: 'old-mentor@example.test' }, 'mentor-secret');
  assert.match($('.warning-message').textContent, /don’t match an account/);
  assert.ok($('#email-sign-in-form'));
});

test('an account with progress shows 14 sections and 180 guidelines with counts', async () => {
  await signIn(SAM);
  assert.equal($$('.section-list > details.section-group').length, 14, 'one list (DD-V)');
  assert.equal($$('.guideline-row').length, 180);
  // Guideline of the day in place of the ring and Random guideline until it is done (GD-38).
  assert.ok($('.home-card .guideline-of-day'));
  assert.equal($('.progress-legend'), null);
  assert.equal($('#random-guideline-button'), null);
  await guidelineOfDayDone();
  dom.window.location.hash = '#activities';
  await sleep(30);
  dom.window.location.hash = '';
  await sleep(30);
  assert.equal($('.guideline-of-day'), null, 'done: the ring is back');
  assert.match($('.progress-legend').textContent, /0 of 180 done/);
  assert.match($('.app-title').textContent, /^Up to Scratch/);
  assert.equal($('.tab-bar [aria-current="page"]').textContent, 'Guidelines');
});

test('the Activities tab lists each quiz on its own, and the jobs links stay hidden (NV-B, NV-C)', async () => {
  click($('.tab-bar a[href="#activities"]'));
  dom.window.location.hash = '#activities';
  await sleep(30);
  const names = $$('.activity-row b').map((name) => name.textContent);
  assert.deepEqual(names, [
    'Medicines quiz',
    'Medicine test',
    'Draw up the dose',
    'Guideline quiz',
    'Pick the guideline',
    'Verbal scenarios',
  ]);
  const families = $$('.activity-row').map((row) => row.className.match(/family--(\w+)/)[1]);
  assert.deepEqual(
    families,
    ['medicines', 'medicines', 'medicines', 'guidelines', 'guidelines', 'scenarios'],
    'each row in its family colour, grouped (NV-Q)',
  );
  assert.equal($('.tab-bar [aria-current="page"]').textContent, 'Activities');
  assert.equal($(`a[href="${ANONYMISED_JOBS_URL}"]`), null, 'placeholder addresses are hidden');
  assert.equal($(`a[href="${ADD_JOB_FORM_URL}"]`), null);
  dom.window.location.hash = '#settings';
  await sleep(30);
  assert.equal(
    $('.back-link').getAttribute('href'),
    '#activities',
    'Settings leads back to its tab',
  );
  dom.window.location.hash = '';
  await sleep(30);
});

test('the Random guideline button opens a guideline', async () => {
  click($('#random-guideline-button'));
  assert.match(dom.window.location.hash, /^#.+/);
  dom.window.location.hash = '';
  await sleep(30);
});

test('filters and search narrow the list', async () => {
  click($$('.filter-chip')[3]);
  assert.match($('.empty-message').textContent, /Nothing matches/);
  click($$('.filter-chip')[0]);
  const search = $('#search-input');
  search.focus();
  search.value = 'Adrenaline ';
  search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  assert.equal($$('.guideline-row').length, 180, 'the list waits until typing has paused');
  await sleep(SEARCH_PAUSE_MS + 50);
  const found = $$('.guideline-row').length;
  assert.ok(found > 0 && found < 180);
  assert.equal(doc.activeElement.id, 'search-input');
  assert.equal($('#search-input').value, 'Adrenaline ', 'the text stays as typed');
  const best = $$('.best-matches .guideline-row').map((row) => row.getAttribute('href'));
  assert.deepEqual(best, ['#cpg-14-3'], 'the Adrenaline page comes first, under Best matches');
  assert.equal($$('.guideline-row[href="#cpg-14-3"]').length, 1, 'and is not repeated below');
  $('#search-input').value = '';
  $('#search-input').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(SEARCH_PAUSE_MS + 50);
  assert.equal($$('.guideline-row').length, 180);
});

test('a row found by its text shows the line and opens the guideline at it (UR-K, UR-L)', async () => {
  const search = $('#search-input');
  search.value = 'SpO2';
  search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(SEARCH_PAUSE_MS + 50);
  const row = $('.guideline-row[data-action="jump-to-match"]');
  assert.ok(row, 'rows found by their text can jump to the line');
  assert.equal(row.querySelector('.search-snippet mark').textContent, 'SpO₂');
  assert.ok(row.querySelector('.search-snippet').textContent.length <= 95, 'about one line');
  const id = row.getAttribute('href');
  click(row);
  dom.window.location.hash = id; // jsdom does not follow the link itself
  await sleep(30);
  const hit = $('.guideline-body .search-hit');
  assert.ok(hit, 'the line is highlighted');
  assert.match(hit.textContent, /SpO₂/);
  assert.ok(!hit.closest('.heading-section[hidden]'), 'its fold is open');
  await sleep(2100);
  assert.ok(!$('.search-hit') && $('.search-hit-line'), 'the highlight fades after 2 s');
  dom.window.location.hash = '';
  await sleep(30);
  dom.window.location.hash = id; // opened again, not from the search: no highlight
  await sleep(30);
  assert.ok(!$('.search-hit'), 'only the opening the row was tapped for');
  dom.window.location.hash = '';
  await sleep(30);
  $('#search-input').value = '';
  $('#search-input').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(SEARCH_PAUSE_MS + 50);
  const titleRow = $('.guideline-row[href="#cpg-14-3"]');
  assert.ok(!titleRow.querySelector('.search-snippet'), 'no line without a search');
});

test('opening a guideline shows it, folds headings and handles previous / next', async () => {
  dom.window.location.hash = '#cpg-1-2';
  await sleep(30);
  assert.ok($('.guideline-body'));
  assert.equal($('.neighbour-nav__next') !== null, true);
  assert.ok($('.guideline-meta').textContent.includes(`exported ${documentInfo.exportedOn}`));
  const sections = $$('.heading-section');
  assert.ok(sections.length > 1);
  assert.equal(sections[0].hidden, false);
  assert.equal(sections[1].hidden, true);
  const second = sections[1].previousElementSibling;
  click(second);
  assert.equal(sections[1].hidden, false);
  assert.equal(second.getAttribute('aria-expanded'), 'true');
});

test('headings fold again by tap or keyboard; previous and next open the neighbours', async () => {
  const { guidelines } = await import('../src/guidelines.js');
  const second = $$('.heading-section')[1].previousElementSibling;
  click(second);
  assert.equal($$('.heading-section')[1].hidden, true, 'a second tap folds it');
  assert.equal(second.getAttribute('aria-expanded'), 'false');
  const press = (key) =>
    second.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true }));
  press('Enter');
  assert.equal($$('.heading-section')[1].hidden, false, 'Enter unfolds it');
  press(' ');
  assert.equal($$('.heading-section')[1].hidden, true, 'Space folds it');
  // Previous and Next lead to the guidelines either side, in list order.
  const index = guidelines.findIndex((guideline) => guideline.id === 'cpg-1-2');
  const [previous, next] = $$('.neighbour-nav a');
  assert.match(previous.textContent, /‹ Previous/);
  assert.equal(previous.getAttribute('href'), `#${guidelines[index - 1].id}`);
  assert.equal(next.getAttribute('href'), `#${guidelines[index + 1].id}`);
  dom.window.location.hash = next.getAttribute('href');
  await sleep(30);
  assert.ok(
    $$('h1').some((title) => title.textContent === guidelines[index + 1].t),
    'Next opens it',
  );
  assert.equal($('.neighbour-nav a').getAttribute('href'), '#cpg-1-2', 'its Previous comes back');
  // The first guideline has no Previous and the last no Next.
  dom.window.location.hash = `#${guidelines[0].id}`;
  await sleep(30);
  assert.ok($('.neighbour-nav .neighbour-nav__spacer:first-child'));
  assert.equal($$('.neighbour-nav a').length, 1);
  assert.ok($('.neighbour-nav a.neighbour-nav__next'));
  dom.window.location.hash = `#${guidelines.at(-1).id}`;
  await sleep(30);
  assert.equal($$('.neighbour-nav a').length, 1);
  assert.equal($('.neighbour-nav a.neighbour-nav__next'), null);
  dom.window.location.hash = '#cpg-1-2'; // the next tests carry on from this guideline
  await sleep(30);
});

test('the status buttons and notes come after the guideline text, before related guidelines', () => {
  const order = ['.guideline-body', '.status-buttons--bottom', '#notes-input', '.related-panel'];
  const elements = order.map((selector) => $(selector));
  elements.forEach((element, i) => assert.ok(element, order[i]));
  for (let i = 1; i < elements.length; i++) {
    const follows = elements[i - 1].compareDocumentPosition(elements[i]);
    assert.ok(
      follows & dom.window.Node.DOCUMENT_POSITION_FOLLOWING,
      `${order[i]} after ${order[i - 1]}`,
    );
  }
});

test('there is no Incomplete button and no line under the buttons until marked', () => {
  assert.equal($$('.status-buttons--bottom [data-action="set-status"]').length, 2);
  assert.equal($$('.status-buttons').length, 1, 'none under the title (UR-U)');
  assert.deepEqual(
    $$('.status-buttons--bottom button').map((button) => button.textContent.trim()),
    ['To revisit', 'Done'],
  );
  assert.equal($('[data-status="i"]'), null);
  assert.equal($('#marked-line').textContent, '');
  assert.ok($('.save-hint .sync-status').hidden, 'no "Saved" before anything is changed');
  assert.equal($('#notes-area').hidden, true, 'with no note the box is closed (UR-E)');
  assert.equal($('#note-prompt').hidden, false, '"Add a note" shows instead');
  assert.match($('.ai-notice').textContent, /made with AI.*official NZCPG app/);
  assert.equal(
    $('.ai-notice').previousElementSibling.id,
    'review-panels',
    'once, at the bottom of the guideline (UR-R)',
  );
});

test('changing status and notes saves, then shows Saved', async () => {
  click($('.status-button--complete'));
  assert.match($('#marked-line').textContent, /^Marked done \d{1,2} \w{3} \d{4}$/);
  assert.equal($('.save-hint').hidden, true, 'no "Updated" or "Saved" under an empty note (UR-F)');
  assert.equal($('.status-button--complete').getAttribute('aria-pressed'), 'true');
  assert.ok($('.status-button--complete .status-button__tick'), 'Done carries a drawn tick');
  assert.equal(
    $$('.status-button--complete[aria-pressed="true"]').length,
    1,
    'one pair only (UR-U)',
  );
  assert.equal($('#undo-bar').hidden, false, 'Undo is offered');
  assert.equal($('#undo-bar-text').textContent, 'Marked done');
  assert.equal($('.sync-status').textContent, 'Saving…');
  const notes = $('#notes-input');
  assert.equal($('#notes-area').hidden, true, 'Done leaves the notes closed');
  assert.equal($('#note-prompt').hidden, false, 'with only "Add a note" (no second prompt)');
  assert.notEqual(dom.window.document.activeElement, notes, 'Done does not open the keyboard');
  click($('#note-prompt'));
  assert.equal($('#notes-area').hidden, false, '"Add a note" opens the box');
  assert.equal($('#note-prompt').hidden, true);
  assert.equal(dom.window.document.activeElement, notes);
  notes.value = 'covered dosing';
  notes.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  assert.equal($('.save-hint').hidden, false, 'the line shows under a note');
  assert.equal($('.save-hint .sync-status').hidden, false);
  await sleep(1200);
  assert.equal($('.sync-status').textContent, 'Saved');
  assert.deepEqual(
    { s: stored['cpg-1-2'].s, n: stored['cpg-1-2'].n },
    { s: 'c', n: 'covered dosing' },
  );
  const saved = JSON.parse(dom.window.localStorage.getItem('eas-cpg-tracker-v2'));
  assert.deepEqual(Object.keys(saved).sort(), ['a', 'c', 'l', 'p', 's'], 'a = a Supabase account');
  assert.deepEqual(saved.p, {});
});

test('the comment button opens a panel with a report button, and saving adds a note line', async () => {
  // Item 23 (CM-A): 💬 shows only on the point tapped, one point at a time.
  const [first, second] = $$('.bullet-row');
  assert.equal($('.comment-point--shown'), null, 'no 💬 shown at first');
  click(first.querySelector('span'));
  assert.ok(first.classList.contains('comment-point--shown'));
  click(second.querySelector('span'));
  assert.ok(second.classList.contains('comment-point--shown'), 'tapping another point moves it');
  assert.equal($$('.comment-point--shown').length, 1);
  click(second.querySelector('span'));
  assert.equal($('.comment-point--shown'), null, 'tapping the same point again hides it');
  click(first.querySelector('span'));
  const button = first.querySelector('.comment-button');
  click(button);
  assert.equal($('#comment-panel').hidden, false);
  assert.equal($('#comment-panel-report').hidden, false, 'reporting is offered with every comment');
  assert.ok($('#comment-panel-point').textContent.length > 0);
  $('#comment-panel-input').value = 'Check dose';
  click($('[data-action="save-comment"]'));
  assert.equal($('#comment-panel').hidden, true);
  assert.match($('#notes-input').value, /^covered dosing\n• .+ — Check dose$/);
  assert.ok($('.has-comment'));
  assert.equal(button.textContent, '✓');
});

test('a comment can’t take the notes past their limit: the panel counts, then says they are full', () => {
  const notes = $('#notes-input');
  const kept = notes.value;
  const input = $('#comment-panel-input');
  const openOn = (length) => {
    notes.value = 'x'.repeat(length);
    click($('.bullet-row .comment-button'));
  };
  openOn(MAX_ENTRY_NOTE_LENGTH - 120);
  assert.ok(input.maxLength > 0 && input.maxLength < 120);
  assert.equal(
    $('#comment-panel .box-limit-note').textContent,
    `${input.maxLength} characters left`,
    'the count shows at once when room is short',
  );
  click($('[data-action="cancel-comment"]'));
  openOn(MAX_ENTRY_NOTE_LENGTH);
  assert.equal($('#comment-panel-full').hidden, false);
  assert.equal(input.hidden, true);
  assert.equal($('[data-action="save-comment"]').hidden, true);
  assert.equal($('#comment-panel .box-limit-note'), null);
  click($('[data-action="cancel-comment"]'));
  openOn(0);
  assert.equal($('#comment-panel-full').hidden, true);
  assert.equal(input.hidden, false);
  assert.equal($('[data-action="save-comment"]').hidden, false);
  assert.equal($('#comment-panel .box-limit-note'), null, 'plenty of room');
  click($('[data-action="cancel-comment"]'));
  notes.value = kept;
});

test('the comment panel is lifted above the keyboard while it is open, and put back after', () => {
  const panel = $('#comment-panel');
  const hiddenBelow = () => panel.style.getPropertyValue('--hidden-below');
  const seen = new dom.window.EventTarget();
  Object.assign(seen, { offsetTop: 0, height: 844, scale: 1 });
  const showOnly = (height) => {
    seen.height = height;
    seen.dispatchEvent(new dom.window.Event('resize'));
  };
  dom.window.visualViewport = seen;
  const page = dom.window.document.documentElement;
  Object.defineProperty(page, 'clientHeight', { value: 844, configurable: true });
  panel.getBoundingClientRect = () => ({ top: 0, bottom: 844 });
  click($('.bullet-row .comment-button'));
  assert.equal(hiddenBelow(), '');
  showOnly(508);
  assert.equal(hiddenBelow(), '336px');
  showOnly(844);
  assert.equal(hiddenBelow(), '0px', 'the keyboard was put away');
  showOnly(508);
  click($('[data-action="cancel-comment"]'));
  assert.equal(panel.hidden, true);
  assert.equal(hiddenBelow(), '');
  showOnly(400);
  assert.equal(hiddenBelow(), '', 'it no longer listens');
  delete dom.window.visualViewport;
  delete page.clientHeight;
  delete panel.getBoundingClientRect;
});

test('going back to the list keeps the section state and shows the new count', async () => {
  dom.window.location.hash = '';
  await sleep(30);
  assert.match($('.progress-legend').textContent, /1 of 180 done/);
  assert.equal($$('.completion-ring').length, 15); // one overall ring and 14 section rings
  assert.match($('.completion-ring--large').getAttribute('aria-label'), /^1 of 180 done/);
  assert.equal($$('.completion-ring--just-closed').length, 0);
  assert.match($('.guideline-row small').textContent, /has notes|CPG EAS/);
  const marked = $('a[href="#cpg-1-2"] .marked-date');
  assert.ok(marked, 'the marked guideline shows its date');
  assert.match(marked.textContent, /^Marked done \d{1,2} \w{3} \d{4}$/);
  assert.equal($$('.marked-date').length, 1, 'unmarked guidelines show no date');
  assert.ok(stored['marked-cpg-1-2'], 'the marked date is uploaded as its own entry');
});

test('editing notes or opening a guideline keeps the marked date; Done again clears, Undo restores', async () => {
  const { state } = await import('../src/state.js');
  state.entries['marked-cpg-1-2'].n = String(Date.UTC(2026, 0, 5, 0));
  dom.window.location.hash = '#cpg-1-2';
  await sleep(30);
  assert.equal($('#undo-bar').hidden, true, 'a new visit starts with no Undo');
  assert.equal($('#notes-area').hidden, false, 'a guideline with a note shows it open (UR-E)');
  assert.equal($('#note-prompt').hidden, true);
  assert.equal($('.save-hint').hidden, false);
  const notes = $('#notes-input');
  notes.value = 'more notes';
  notes.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  assert.match($('#marked-line').textContent, /^Marked done 5 Jan 2026/);
  dom.window.location.hash = '';
  await sleep(30);
  assert.match($('a[href="#cpg-1-2"] .marked-date').textContent, /5 Jan 2026$/);
  dom.window.location.hash = '#cpg-1-2';
  await sleep(30);
  // UR-D: tapping the selected button clears the mark; Undo puts it back with its old date.
  click($('.status-button--complete'));
  assert.equal($$('[data-action="set-status"][aria-pressed="true"]').length, 0, 'cleared');
  assert.equal($('#marked-line').textContent, '');
  assert.equal($('#undo-bar-text').textContent, 'Mark cleared');
  click($('[data-action="undo-status"]'));
  assert.equal($('#undo-bar').hidden, true);
  assert.equal($('.status-button--complete').getAttribute('aria-pressed'), 'true');
  assert.match($('#marked-line').textContent, /^Marked done 5 Jan 2026/, 'the old date is back');
  // To revisit from Done, then Undo: Done again.
  click($('.status-button--review'));
  assert.equal($('#undo-bar-text').textContent, 'Marked to revisit');
  click($('[data-action="undo-status"]'));
  assert.equal($('.status-button--complete').getAttribute('aria-pressed'), 'true');
  dom.window.location.hash = '';
  await sleep(30);
  assert.match($('a[href="#cpg-1-2"] .marked-date').textContent, /5 Jan 2026$/);
});

// The next three tests draw the automatic five and a made-up list, whatever lists are reviewed.
const { relatedReviewed } = await import('../content/related-reviewed.js');
const savedReviewed = { ...relatedReviewed };
const clearReviewed = () =>
  Object.keys(relatedReviewed).forEach((id) => delete relatedReviewed[id]);

test('related guidelines can be added to the review queue and are ticked off when marked', async () => {
  clearReviewed();
  dom.window.location.hash = '#cpg-2-1';
  await sleep(30);
  const relatedCount = $$('.related-item').length;
  assert.ok(relatedCount > 0 && relatedCount <= 5);
  const firstAdd = $('.queue-add-button');
  assert.equal(firstAdd.textContent, '+', 'a small + icon (UR-G)');
  assert.match(firstAdd.getAttribute('aria-label'), /^Add .+ to Learn next$/);
  assert.ok($('.related-panel__head [data-action="add-all-to-queue"]'), '"Add all" by the heading');
  click(firstAdd);
  assert.equal($('.queue-add-button').textContent, '✓');
  assert.match($('.queue-add-button').getAttribute('aria-label'), /^Remove .+ from Learn next$/);
  assert.ok($('.queue-add-button--just-added'), 'the ✓ just added fills once, like Done (RG-F)');
  click($('.queue-add-button'));
  assert.equal($('.queue-add-button').textContent, '+', 'tapping the ✓ takes it off (RG-F)');
  assert.equal($$('.queue-add-button--listed').length, 0);
  click($('.queue-add-button'));
  assert.equal($('.queue-panel'), null, 'the Learn next list is not on the guideline page');
  click($('[data-action="add-all-to-queue"]'));
  assert.equal($('[data-action="add-all-to-queue"]'), null, '"Add all" goes once all are added');
  assert.equal($$('.queue-add-button--listed').length, relatedCount);
  dom.window.location.hash = '#queue';
  await sleep(30);
  assert.match($('.queue-panel__progress').textContent, new RegExp(`^0 of ${relatedCount} done`));
  const firstQueuedId = $('.queue-item__link').getAttribute('href').slice(1);
  dom.window.location.hash = `#${firstQueuedId}`;
  await sleep(30);
  click($('[data-action="set-status"][data-status="c"]'));
  click($('#note-prompt'));
  assert.equal(dom.window.document.activeElement, $('#notes-input'), '"Add a note?" opens notes');
  assert.equal($('#note-prompt').hidden, true);
  $('#notes-input').blur();
  click($('[data-action="set-status"][data-status="v"]'));
  assert.equal(dom.window.document.activeElement, $('#notes-input'), 'Review opens the notes');
  assert.equal($('#note-prompt').hidden, true, 'Review does not offer the prompt');
  dom.window.location.hash = '#queue';
  await sleep(30);
  assert.match($('.queue-panel__progress').textContent, new RegExp(`^1 of ${relatedCount} done`));
  await sleep(1200);
  const savedQueue = JSON.parse(stored['review-queue'].n);
  assert.equal(savedQueue.length, relatedCount);
  assert.equal(savedQueue.filter((queued) => queued.done).length, 1);
});

test('the related guidelines card: "Up next" line, round number chips and a set ring (RG-A to RG-C)', async () => {
  dom.window.location.hash = '#cpg-3-8';
  await sleep(30);
  assert.match($('.related-panel__eyebrow').textContent, /^Up next · because you read 3\.8$/);
  const items = $$('.related-item');
  assert.equal(items.length, 5);
  assert.equal($$('.related-item .related-chip').length, 5, 'a round number chip on each tile');
  assert.equal($('.related-chip').textContent.trim(), '3.9');
  assert.ok(items[0].classList.contains('related-item--wide'), 'the best match spans the row');
  assert.ok($('.related-item--wide .related-item__reason'), 'only the wide tile says why');
  assert.equal($$('.related-item__reason').length, 1);
  assert.equal($('.set-ring').textContent.trim(), '0/5');
  assert.equal($('.set-ring').getAttribute('aria-label'), '0 of 5 related guidelines done');
  // Mark the first related guideline Done: its tile becomes a sticker and the ring counts it.
  const firstId = items[0].querySelector('a').getAttribute('href').slice(1);
  dom.window.location.hash = `#${firstId}`;
  await sleep(30);
  click($('[data-action="set-status"][data-status="c"]'));
  dom.window.location.hash = '#cpg-3-8';
  await sleep(30);
  assert.equal($('.set-ring').textContent.trim(), '1/5');
  assert.ok($(`.related-item--done a[href="#${firstId}"]`), 'a Done tile is a sticker');
  dom.window.location.hash = `#${firstId}`;
  await sleep(30);
  click($('[data-action="set-status"][data-status="c"]')); // tapping Done again clears it
  dom.window.location.hash = '';
  await sleep(30);
});

test('a reviewed list replaces the automatic five: labelled tiles, medicines and lines (feature 35)', async () => {
  relatedReviewed['cpg-3-9'] = {
    tiles: [
      { to: 'cpg-3-8', label: 'can-look-like-this', reason: 'Treat it as VT if unsure' },
      {
        to: 'cpg-3-7',
        label: 'used-together',
        reason: 'Its grade decides',
        clinicalKnowledge: true,
      },
    ],
    medicines: [{ page: 'cpg-14-2' }, { name: 'Oxygen', noPage: true }],
    notGiven: [{ medicine: 'cpg-14-23', reason: 'not in this test' }],
    reversal: { medicine: 'cpg-14-33', reason: 'If opiates cause too much effect' },
  };
  relatedReviewed['cpg-14-4'] = {
    tiles: [
      { to: 'cpg-5-5', label: 'contraindication', reason: 'Cyclic antidepressants' },
      { to: 'cpg-3-8', label: 'indication', reason: 'Sustained VT' },
    ],
    medicines: [],
    notGiven: [],
  };
  dom.window.location.hash = '#cpg-3-9';
  await sleep(30);
  assert.deepEqual(
    $$('.related-group').map((heading) => heading.textContent),
    ['Used together', 'Can look like this'],
    'tiles grouped under their labels, Used together first',
  );
  assert.deepEqual(
    $$('.related-item a').map((link) => link.getAttribute('href')),
    ['#cpg-3-7', '#cpg-3-8'],
  );
  assert.equal($('.related-item__why').textContent, 'Its grade decides', 'each tile says why');
  assert.ok($('.related-item__known'), 'a clinical-knowledge link is marked so');
  assert.equal($('.set-ring').getAttribute('aria-label'), '0 of 2 related guidelines done');
  assert.ok($('.related-item .queue-add-button'), 'each tile keeps its + for Learn next');
  assert.equal($('.medicine-chips a[href="#cpg-14-2"]').textContent, 'Adenosine');
  assert.match($('.medicine-chip--no-page').textContent, /Oxygen\s+no medicine page/);
  assert.match($('.related-lines').textContent, /Ketamine: not in this test/);
  assert.match($('.related-panel').textContent, /If opiates cause too much effect\s+Naloxone/);
  click($('[data-action="add-all-to-queue"]'));
  assert.equal($$('.queue-add-button--listed').length, 2, '"Add all" adds the reviewed tiles');
  $$('.queue-add-button--listed').forEach((button) => click(button));
  dom.window.location.hash = '#cpg-14-4';
  await sleep(30);
  assert.deepEqual(
    $$('.related-group').map((heading) => heading.textContent),
    ['Indications', 'Contraindications'],
    'a medicine page groups its tiles under its two lists (RL-BP)',
  );
  assert.equal($('.related-panel .related-row'), null, 'and has no rows under them');
  clearReviewed();
  Object.assign(relatedReviewed, savedReviewed);
  dom.window.location.hash = '';
  await sleep(30);
});

test('the Learn next row opens the Learn next screen, where a guideline can be removed', async () => {
  dom.window.location.hash = '';
  await sleep(30);
  assert.match($('.queue-row').textContent, /^Learn next\s+\d of 10/);
  assert.ok($('.queue-row__count--just-added'), 'the count bumps the first time home shows it');
  dom.window.location.hash = '#queue';
  await sleep(30);
  assert.equal($('h1').textContent, 'Learn next', 'the screen has a title (UR-H)');
  assert.equal($('.tab-bar').dataset.tab, 'guidelines', 'and the tab bar, Guidelines current');
  const before = $$('.queue-item').length;
  click($('.queue-remove-button'));
  assert.equal($$('.queue-item').length, before - 1);
  // UR-H: "Add a guideline" opens a picker of guidelines not yet listed; a tap adds one.
  click($('[data-action="queue-picker-open"]'));
  const listedIds = $$('.queue-item__link').map((link) => link.getAttribute('href').slice(1));
  const rows = $$('[data-action="queue-pick"]');
  assert.ok(rows.length > 100, 'every guideline not yet in Learn next');
  assert.ok(rows.every((row) => !listedIds.includes(row.dataset.guideline)));
  const picked = rows[0].dataset.guideline;
  click(rows[0]);
  assert.equal($('.queue-picker'), null, 'the picker closes');
  assert.equal($$('.queue-item').length, before);
  assert.ok($(`.queue-item--just-added a[href="#${picked}"]`), 'the new one arrives in the list');
  click($('[data-action="queue-picker-open"]'));
  click($('[data-action="queue-picker-close"]'));
  assert.equal($('.queue-picker'), null, 'Cancel closes it');
  dom.window.location.hash = '';
  await sleep(30);
  assert.ok($('.queue-row__count--just-added'), 'adding from the picker bumps the count too');
  dom.window.location.hash = '#queue';
  await sleep(30);
  dom.window.location.hash = '';
  await sleep(30);
  assert.equal($('.queue-row__count--just-added'), null, 'the bump plays only once');
});

test('every reviewed list in the app draws on its guideline, one tile per link (RL-BO)', async () => {
  for (const [id, list] of Object.entries(relatedReviewed)) {
    dom.window.location.hash = `#${id}`;
    await sleep(15);
    // A medicine page may still be waiting for every condition list (RL-AZ).
    if (!id.startsWith('cpg-14-')) assert.ok($('.related-group'), `${id} shows its reviewed list`);
    if ($('.related-group')) assert.equal($$('.related-item').length, list.tiles.length, id);
  }
  dom.window.location.hash = '';
  await sleep(30);
});

test('the Medicines quiz shows a card, its answer, and saves the rating as a quiz entry', async () => {
  // Default: two new medicines a day, Adenosine (8 cards) and Adrenaline (22 cards).
  dom.window.location.hash = '#activities';
  await sleep(30);
  assert.equal($('.activity-row small').textContent, '31 cards to study today');
  dom.window.location.hash = '#quiz';
  await sleep(30);
  assert.equal($('.back-link').getAttribute('href'), '#activities', 'Back returns to Activities');
  assert.ok($('.tab-bar'), 'the tab bar shows before the session starts');
  assert.match($('.quiz-counts').textContent, /0 cards due · 2 new medicines \(31 cards\) today/);
  click($('[data-action="quiz-start"]'));
  assert.match($('.quiz-prompt').textContent, /^Adenosine – Indications$/);
  assert.equal($('.quiz-answer'), null, 'the answer is hidden until asked for');
  assert.equal($('.tab-bar'), null, 'no tab bar while a session runs (NV-J)');
  assert.equal(
    $('.quiz-card--just-arrived, .quiz-card--just-turned'),
    null,
    'no motion at the start',
  );
  click($('[data-action="quiz-sure"]'));
  assert.ok($('.quiz-answer').textContent.trim().length > 0);
  assert.equal($('.quiz-answer .comment-button'), null, 'answers have no comment buttons');
  assert.ok($('.quiz-card--just-turned .quiz-answer'), 'the answer fades in (MO-E)');
  assert.ok($('.rating-buttons--just-shown'), 'the rating buttons fade in once');
  assert.equal($$('.rating-button').length, 4);
  click($('[data-rating="good"]'));
  assert.match($('.quiz-left').textContent, /^30 cards left$/);
  assert.ok($('.quiz-card--just-arrived'), 'the next card only fades in');
  assert.equal($('.quiz-card--just-turned'), null);
  await sleep(SYNC_DELAY_AFTER_EDIT_MS + 200);
  assert.ok(stored['quiz-cpg-14-2'], 'the rating is uploaded as the medicine quiz entry');
  assert.equal($('.back-link').dataset.action, 'quiz-end', 'Back is End session (NV-T)');
  click($('[data-action="quiz-end"]'));
  assert.equal(
    $('.back-link').textContent,
    '‹ Medicines quiz',
    'on the finish screen it says where',
  );
  // Ended early (UR-C): a plain summary, no rat cheer, with what is left for later.
  assert.equal($('.quiz-finish__heading').textContent, 'Session ended');
  assert.equal($('.quiz-finish__rat'), null, 'no cheer when ended early');
  assert.equal($('.quiz-finish--just-shown'), null);
  assert.match($('.quiz-finish__total').textContent, /^1 card$/);
  assert.match($('.quiz-finish').textContent, /Left for later:\s+30 cards/);
  click($('[data-action="quiz-finish-done"]'));
  // Adenosine was started today, so its 7 other cards stay without using a place.
  assert.match($('.quiz-counts').textContent, /1 new medicine \(30 cards\) today/);
  // The quiz's own settings are folded on its start screen (DD-AC, SR-L).
  const settings = $('.quiz-settings');
  assert.equal(settings.open, false);
  click(settings.querySelector('[data-answer-by="tapping"]'));
  assert.equal($('[data-answer-by="tapping"]').getAttribute('aria-pressed'), 'true');
  click($('[data-answer-by="moving"]'));
  const select = $('.quiz-settings #settings-new-medicines');
  select.value = '3';
  select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.equal($('.quiz-settings #settings-reviews').value, '30', 'review limit defaults to 30');
  assert.match($('.quiz-counts').textContent, /2 new medicines \(39 cards\) today/);
  dom.window.location.hash = '';
  await sleep(30);
});

test('ending a session with no card answered goes straight back to the start screen', async () => {
  dom.window.location.hash = '#quiz';
  await sleep(30);
  click($('[data-action="quiz-start"]'));
  click($('[data-action="quiz-end"]'));
  assert.equal($('.quiz-finish'), null);
  assert.ok($('.quiz-counts'));
  dom.window.location.hash = '';
  await sleep(30);
});

/** Marks today's Guideline of the day done, so Today's study shows in its place (GD-35). */
async function guidelineOfDayDone() {
  const { state } = await import('../src/state.js');
  const { guidelineOfDayNumber } = await import('../src/guidelineOfDay.js');
  const day = guidelineOfDayNumber(Date.now());
  const note = JSON.stringify({ days: { [day]: { id: 'cpg-1-1', other: true, done: true } } });
  state.entries['guideline-of-day'] = { s: 'i', n: note, t: 1 };
}

test("Today's study starts the Medicines quiz while cards are waiting (item 18, NV-O)", async () => {
  await guidelineOfDayDone();
  dom.window.location.hash = '#activities';
  await sleep(30);
  const button = $('.today-study');
  assert.match(button.textContent, /Today's study\s+Medicines quiz\s+\d+ cards waiting/);
  assert.ok(
    button.compareDocumentPosition($('.activity-list')) &
      dom.window.Node.DOCUMENT_POSITION_FOLLOWING,
    'above the quiz rows',
  );
  click(button);
  await sleep(30);
  assert.equal(dom.window.location.hash, '#quiz');
  assert.ok($('.quiz-prompt'), 'a session starts straight away');
  click($('[data-action="quiz-end"]'));
  dom.window.location.hash = '';
  await sleep(30);
});

test('Practise one medicine goes through its cards without changing the schedule', async () => {
  dom.window.location.hash = '#quiz';
  await sleep(30);
  const counts = $('.quiz-counts').textContent;
  const select = $('#quiz-practice-medicine');
  const adrenaline = [...select.options].find((option) => /^Adrenaline \(/.test(option.text));
  assert.match(adrenaline.text, /^Adrenaline \(23 cards\)$/);
  select.value = adrenaline.value;
  select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  click($('[data-action="quiz-practise"]'));
  assert.match($('.quiz-left').textContent, /^Practice · 23 cards left$/);
  assert.match($('.quiz-prompt').textContent, /^Adrenaline – Indications$/);
  click($('[data-action="quiz-sure"]'));
  assert.equal($$('.rating-button').length, 2);
  const barDone = () => $('.quiz-progress').getAttribute('aria-valuenow');
  assert.equal($('.quiz-progress').getAttribute('aria-valuemax'), '23', 'a progress bar (item 15)');
  click($('[data-action="quiz-practice-answer"][data-rating="again"]'));
  assert.match($('.quiz-left').textContent, /23 cards left/, 'Again keeps the card');
  assert.equal(barDone(), '0', 'an Again card is not done yet');
  click($('[data-action="quiz-sure"]'));
  click($('[data-action="quiz-practice-answer"][data-rating="good"]'));
  assert.match($('.quiz-left').textContent, /22 cards left/);
  assert.equal(barDone(), '1');
  assert.equal($('.round-bar__end').getAttribute('aria-label'), 'End practice');
  click($('[data-action="quiz-end"]'));
  assert.equal($('.quiz-finish__heading').textContent, 'Practice of Adrenaline ended');
  assert.doesNotMatch($('.quiz-finish').textContent, /Left for later/, 'practice keeps no cards');
  click($('[data-action="quiz-finish-done"]'));
  assert.equal($('.quiz-counts').textContent, counts, 'daily study unchanged');
  assert.equal($('#quiz-practice-medicine').value, adrenaline.value, 'choice kept');
  await sleep(SYNC_DELAY_AFTER_EDIT_MS + 200);
  assert.equal(stored['quiz-cpg-14-3'], undefined, 'practice answers are not uploaded');
  dom.window.location.hash = '';
  await sleep(30);
});

test('Practice level limits the quiz to the medicines of one ATP and is saved', async () => {
  dom.window.location.hash = '#quiz';
  await sleep(30);
  const level = $('#quiz-practice-level');
  assert.deepEqual(
    [...level.options].map((option) => option.text),
    ['All levels', 'EMT', 'Paramedic', 'ICP', 'CCP'],
  );
  assert.equal(level.value, '', 'all levels by default');
  const medicineNames = () => [...$('#quiz-practice-medicine').options].map((o) => o.text);
  const allCount = medicineNames().length;
  level.value = 'EMT';
  level.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  const emtNames = medicineNames();
  assert.ok(emtNames.length < allCount);
  assert.ok(
    emtNames.some((name) => /^Aspirin /.test(name)),
    'EMT medicines stay',
  );
  assert.ok(!emtNames.some((name) => /^(Adenosine|Fentanyl) /.test(name)), 'others hidden');
  // Feature 11: only the doses an EMT may give; lines for higher levels are greyed with a label.
  assert.ok(emtNames.includes('Adrenaline (13 cards)'), 'the 10 IV-only dose cards are dropped');
  const practice = $('#quiz-practice-medicine');
  practice.value = [...practice.options].find((o) => /^Adrenaline /.test(o.text)).value;
  practice.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  click($('[data-action="quiz-practise"]'));
  while (!/Asthma/.test($('.quiz-prompt').textContent)) {
    click($('[data-action="quiz-sure"]'));
    click($('[data-action="quiz-practice-answer"][data-rating="good"]'));
  }
  click($('[data-action="quiz-sure"]'));
  assert.equal($('.other-level-label').textContent, 'ICP and CCP');
  assert.equal($$('.other-level-label').length, 1, 'one label for the run of greyed lines');
  assert.equal($$('.other-level-line').length, 7, 'the IV lines and their situation');
  assert.equal($$('.quiz-answer .bullet-row').length, 8, 'no line is removed');
  click($('[data-action="quiz-end"]'));
  click($('[data-action="quiz-finish-done"]'));
  await sleep(SYNC_DELAY_AFTER_EDIT_MS + 200);
  assert.equal(JSON.parse(stored['quiz-settings'].n).practiceLevel, 'EMT', 'saved to the tracker');
  const reset = $('#quiz-practice-level');
  reset.value = '';
  reset.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.equal(medicineNames().length, allCount);
  dom.window.location.hash = '';
  await sleep(30);
});

/** Answers a guideline quiz question right: ticks every right one and checks, or picks it. */
function answerRight(step) {
  if (step.kind === 'tick') {
    step.rightIndexes.forEach((index) =>
      click($(`[data-action="guideline-quiz-tick"][data-choice="${index}"]`)),
    );
    click($('[data-action="guideline-quiz-check"]'));
    return;
  }
  const right = step.choices.indexOf(step.answer);
  click($(`[data-action="guideline-quiz-pick"][data-choice="${right}"]`));
}

/** Plays the current ordering round perfectly with the buttons: distractors aside, then arrows. */
function playRoundPerfectly(step) {
  step.cards.forEach((card, index) => {
    if (card.isDistractor) click($(`[data-action="guideline-quiz-discard"][data-card="${index}"]`));
  });
  const used = new Set();
  step.real.forEach((action, target) => {
    const index = step.cards.findIndex(
      (card, i) => !card.isDistractor && !used.has(i) && card.text === action.text,
    );
    used.add(index);
    const positionOf = () =>
      $$('[data-drop-list="placed"] > .order-card').findIndex(
        (item) => Number(item.dataset.card) === index,
      );
    while (positionOf() > target)
      click($(`[data-action="guideline-quiz-up"][data-card="${index}"]`));
  });
}

test('the Guideline quiz orders cards with arrows, marks them, and saves the best and last score', async () => {
  const { state } = await import('../src/state.js');
  const { reportContext } = await import('../src/report.js');
  dom.window.location.hash = '#guideline-quiz';
  await sleep(30);
  // The picker (item 22, PG-J): typing a number narrows the list, a tap starts the quiz.
  const search = $('#guideline-quiz-search');
  assert.ok($$('.picker-group__name').length > 3, 'grouped by section');
  const openNames = $$('details.picker-group[open] > summary').map((name) => name.textContent);
  assert.ok(
    openNames.every((name) => name.startsWith('Learn next')),
    'the sections start folded (SK-AH)',
  );
  search.focus();
  search.value = 'cpg 3.8';
  search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(SEARCH_PAUSE_MS + 50);
  assert.ok(
    $$('details.picker-group').every((group) => group.open),
    'a search opens the matches',
  );
  assert.equal(dom.window.document.activeElement, $('#guideline-quiz-search'), 'typing goes on');
  const rows = $$('.picker-row');
  assert.ok(
    rows.every((row) => /^3\.8/.test(row.textContent)),
    'only 3.8 and its subsections',
  );
  const vt = rows.find((row) => /Ventricular Tachycardia/.test(row.textContent));
  click(vt);
  assert.match($('.quiz-prompt').textContent, /Put the actions in order/);
  const first = $$('[data-drop-list="placed"] > .order-card');
  assert.equal(
    first.length,
    state.guidelineQuiz.steps[0].cards.length,
    'every card starts in the order',
  );
  assert.ok(
    first[0].querySelector('[data-action="guideline-quiz-up"]').disabled,
    'no up at the top',
  );
  assert.ok(first[0].querySelector('.order-grip'), 'each card has a grip to drag');
  // Down then up puts a card back; a card put aside can be put back.
  const index = Number(first[0].dataset.card);
  click($(`[data-action="guideline-quiz-down"][data-card="${index}"]`));
  assert.equal(Number($$('[data-drop-list="placed"] > .order-card')[1].dataset.card), index);
  click($(`[data-action="guideline-quiz-up"][data-card="${index}"]`));
  click($(`[data-action="guideline-quiz-discard"][data-card="${index}"]`));
  assert.equal($$('[data-drop-list="discarded"] > .order-card').length, 1);
  click($(`[data-action="guideline-quiz-return"][data-card="${index}"]`));
  assert.equal($$('[data-drop-list="discarded"] > .order-card').length, 0);
  assert.match(reportContext().lines.join('\n'), /Ordering round/, 'a report names the round');
  while (state.guidelineQuiz && !state.guidelineQuiz.finished) {
    const quiz = state.guidelineQuiz;
    const step = quiz.steps[quiz.index];
    if (step.kind === 'order') {
      playRoundPerfectly(step);
      click($('[data-action="guideline-quiz-check"]'));
      assert.match($('.quiz-counts').textContent, /^(\d+) of \1 right$/);
      assert.match($('.round-bar__verdict').textContent, /Right, (\d+) of \1 right$/);
      assert.ok($('.order-answers'), 'the guideline order is shown after Check');
    } else {
      assert.match(reportContext().lines.join('\n'), /Answer given by the app: /);
      answerRight(step);
      assert.equal($('.round-bar__verdict').textContent, '✓ Right');
    }
    click($('[data-action="guideline-quiz-next"]'));
  }
  assert.match($('.quiz-finished').textContent, /\(100%\)$/);
  assert.equal(
    $('.streak-celebration__number--new').textContent,
    '1',
    'the first quiz lights the streak',
  );
  click($('.streak-celebration'));
  assert.ok($('.streak-celebration'), 'a tap beside the button does not close the celebration');
  click($('.streak-celebration__button'));
  assert.equal($('.streak-celebration'), null, 'Continue closes the celebration');
  await sleep(SYNC_DELAY_AFTER_EDIT_MS + 200);
  const note = JSON.parse(stored['quiz-order-cpg-3-8'].n);
  assert.equal(note.best, 100);
  assert.equal(note.last, 100, 'the most recent score is saved too');
  click($('[data-action="guideline-quiz-end"]:not(.back-link)'));
  assert.match($('.picker-row--chosen').textContent, /best 100%$/);
  click($('.picker-row--chosen'));
  assert.match(
    $('.guideline-quiz-screen .quiz-totals').textContent,
    /^Best: 100% \(.+\) · Most recent: 100% \(.+\)$/,
    'starting a play shows the best and the most recent score',
  );
  click($('[data-action="guideline-quiz-end"]:not(.back-link)'));
  dom.window.location.hash = '';
  await sleep(30);
  assert.equal($('.streak-button--active').textContent.trim(), '1', 'the top bar shows the streak');
  assert.match(
    $('a[href="#cpg-3-8"] .row-quiz-score').textContent,
    /100%$/,
    'the list row shows the most recent quiz score',
  );
});

test('marked answers pop or shake once, and a missed answer is highlighted (MO-F)', async () => {
  const { state } = await import('../src/state.js');
  dom.window.location.hash = '#guideline-quiz';
  await sleep(30);
  click($('.picker-row--chosen'));
  assert.equal($('.quiz-progress').getAttribute('aria-valuenow'), '0', 'the bar starts empty');
  click($('[data-action="guideline-quiz-check"]'));
  assert.equal($('.quiz-progress').getAttribute('aria-valuenow'), '1', 'a checked round is done');
  assert.ok($('.marks--just-shown'), 'the marks play once after Check');
  const marked = $$('.order-list .order-card');
  assert.equal(marked[1].style.getPropertyValue('--mark-order'), '1', 'one after another');
  assert.ok($('.order-card--right .mark-tick') || $('.order-card--wrong'), 'a ✓ to draw, or ✗');
  while (state.guidelineQuiz.steps[state.guidelineQuiz.index].kind !== 'choice') {
    click($('[data-action="guideline-quiz-next"]'));
    const check = $('[data-action="guideline-quiz-check"]');
    if (check) click(check);
  }
  const step = state.guidelineQuiz.steps[state.guidelineQuiz.index];
  const wrong = step.choices.findIndex((choice) => choice !== step.answer);
  click($(`[data-action="guideline-quiz-pick"][data-choice="${wrong}"]`));
  assert.ok($('.marks--just-shown .choice-button--wrong'), 'the wrong pick shakes');
  assert.ok($('.choice-button--right.choice-button--missed .mark-tick'), 'the missed one is shown');
  assert.match($('.choice-button--right').textContent, /^✓ /, 'the ✓ is still read out');
  await checkLineSheet(step.page.lines[0]);
  click($('[data-action="guideline-quiz-end"]:not(.back-link)'));
  assert.equal($('.marks--just-shown'), null, 'only once: a later drawing is still');
  click($('[data-action="guideline-quiz-end"]:not(.back-link)'));
  dom.window.location.hash = '';
  await sleep(30);
});

/** The strip with the guideline's line after an answer: opens over the quiz and goes back (DD-N). */
async function checkLineSheet(line) {
  const grip = $('.line-sheet__grip');
  assert.equal($('.line-sheet__peek b').textContent, line, 'the line shows after the answer');
  assert.equal($('.line-sheet__page').childElementCount, 0, 'the page is drawn only when opened');
  click(grip);
  assert.ok($('.line-sheet--open'));
  assert.equal(grip.getAttribute('aria-expanded'), 'true');
  assert.equal(grip.getAttribute('aria-label'), 'Back to the question');
  const found = $('.line-sheet__line');
  assert.ok(found, 'the line is marked on the page');
  assert.equal(found.closest('.heading-section')?.hidden ?? false, false, 'its heading is open');
  assert.equal($('.line-sheet .comment-button'), null, 'nothing to comment into');
  assert.ok($('.quiz-screen').inert, 'the quiz behind cannot be reached');
  dom.window.history.back();
  await sleep(50);
  assert.equal($('.line-sheet--open'), null, 'Back returns to the question');
  assert.ok(!$('.quiz-screen').inert);
  assert.ok($('.choice-button--wrong'), 'the answer is still there');
  click(grip);
  const escape = new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
  grip.dispatchEvent(escape);
  await sleep(50);
  assert.equal($('.line-sheet--open'), null, 'Escape does too');
  assert.ok($('.guideline-quiz-screen'), 'and the quiz goes on');
}

test('cards moved with the arrows glide to their new place (MO-H)', async () => {
  const { Element } = dom.window;
  const realRect = Element.prototype.getBoundingClientRect;
  const glided = [];
  // jsdom has no layout or animation: each card sits 60 px below the one before it.
  Element.prototype.getBoundingClientRect = function () {
    const top = [...this.parentElement.children].indexOf(this) * 60;
    return { left: 0, top, width: 300, height: 50, right: 300, bottom: top + 50 };
  };
  Element.prototype.animate = function (frames) {
    glided.push([this.dataset.card, frames[0].transform]);
  };
  try {
    dom.window.location.hash = '#guideline-quiz';
    await sleep(30);
    click($('.picker-row--chosen'));
    const [top, second] = $$('[data-drop-list="placed"] > .order-card').map((c) => c.dataset.card);
    click($(`[data-action="guideline-quiz-down"][data-card="${top}"]`));
    assert.deepEqual(glided, [
      [second, 'translate(0px, 60px)'],
      [top, 'translate(0px, -60px)'],
    ]);
    glided.length = 0;
    click($('[data-action="guideline-quiz-check"]'));
    assert.deepEqual(glided, [], 'marked cards do not glide');
  } finally {
    Element.prototype.getBoundingClientRect = realRect;
    delete Element.prototype.animate;
  }
  click($('[data-action="guideline-quiz-end"]:not(.back-link)'));
  click($('[data-action="guideline-quiz-end"]:not(.back-link)'));
  dom.window.location.hash = '';
  await sleep(30);
});

test('a lead-in card in the Guideline quiz ("For pain:") lists the lines under it', async () => {
  dom.window.location.hash = '#guideline-quiz';
  await sleep(30);
  const search = $('#guideline-quiz-search');
  search.value = '1.14';
  search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await sleep(SEARCH_PAUSE_MS + 50);
  click($$('.picker-row').find((row) => /Last Days of Life/.test(row.textContent)));
  const pain = $$('.order-card').find((card) =>
    /^For pain:/.test(card.querySelector('.order-card-text').textContent),
  );
  const lines = [...pain.querySelectorAll('.order-card-lines li')].map((li) => li.textContent);
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^Administer an opiate/);
  click($('[data-action="guideline-quiz-end"]:not(.back-link)'));
  dom.window.location.hash = '';
  await sleep(30);
});

test('Medicines quiz: milestones, each medicine, and a finish screen with the rat (17, 19)', async () => {
  dom.window.location.hash = '#quiz';
  await sleep(30);
  assert.match($('.quiz-milestones').textContent, /^Next: \d+ cards? to 25 mastered$/);
  assert.ok($('details.mastery-fold summary'), 'the per-medicine list is folded (GM-C)');
  assert.match($('.mastery-row').textContent, /Adenosine\s+0 of 8/);
  // Practise the medicine with the fewest cards to the end.
  const select = $('#quiz-practice-medicine');
  const cardCount = (option) => Number(/\((\d+) cards?\)$/.exec(option.text)[1]);
  const smallest = [...select.options].sort((a, b) => cardCount(a) - cardCount(b))[0];
  select.value = smallest.value;
  select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  click($('[data-action="quiz-practise"]'));
  click($('[data-action="quiz-sure"]'));
  click($('[data-action="quiz-practice-answer"][data-rating="again"]'));
  while ($('[data-action="quiz-sure"]')) {
    click($('[data-action="quiz-sure"]'));
    click($('[data-action="quiz-practice-answer"][data-rating="good"]'));
  }
  if ($('.streak-celebration')) click($('.streak-celebration__button'));
  const name = smallest.text.replace(/ \(\d+ cards?\)$/, '');
  assert.equal($('.quiz-finish__heading').textContent, `Practice of ${name} done`);
  assert.ok($('.quiz-finish--just-shown .quiz-finish__rat .rat'), 'the rat cheers once (MO-J)');
  assert.match($('.quiz-finish__total').textContent, new RegExp(`^${cardCount(smallest)} cards?$`));
  assert.match($('.quiz-finish__ratings').textContent, /Again\s+1\s+·\s+Got it\s+\d+/);
  assert.equal($('.quiz-finish__line'), null, 'practice changes no schedule, so no due line');
  assert.ok($('.tab-bar'), 'the tab bar is back on the finish screen');
  dom.window.dispatchEvent(new dom.window.Event('hashchange'));
  await sleep(30);
  assert.equal($('.quiz-finish--just-shown'), null, 'a redraw does not cheer again');
  click($('[data-action="quiz-finish-done"]'));
  assert.ok($('.quiz-counts'), 'Done returns to the start screen');
  dom.window.location.hash = '';
  await sleep(30);
});

test('Quiz this guideline opens the guideline quiz and finishing returns to the same place', async () => {
  const { state } = await import('../src/state.js');
  dom.window.location.hash = '#cpg-3-8';
  await sleep(30);
  assert.equal($$('.status-buttons--bottom > button').length, 2, 'To revisit and Done only (NV-G)');
  assert.equal(
    $$('[data-action="quiz-this-guideline"]').length,
    1,
    'only under the notes, so the guideline is read first (UR-V)',
  );
  assert.ok($('.quiz-link--bottom .quiz-button__icon'), 'the book icon (NV-P)');
  assert.ok(
    $('.quiz-link--bottom').classList.contains('family--guidelines'),
    'guidelines blue (NV-Q)',
  );
  assert.match($('.quiz-link--bottom').textContent, /Steps, numbers and decisions/);
  // Unfold the second heading and scroll, then open the quiz from the link.
  click($$('.heading-section')[1].previousElementSibling);
  let scrolledTo = null;
  dom.window.scrollTo = (x, y) => {
    scrolledTo = y;
  };
  Object.defineProperty(dom.window, 'scrollY', { value: 420, configurable: true });
  click($('[data-action="quiz-this-guideline"]'));
  await sleep(30);
  assert.equal(dom.window.location.hash, '#guideline-quiz');
  assert.ok($('.back-link.family--guidelines'), 'the quiz keeps the guidelines colour (NV-Q)');
  assert.match($('.quiz-left').textContent, /^Ventricular Tachycardia · step 1/);
  assert.match($('.scores-private').textContent, /Only you can see your scores/, 'MV-U');
  assert.equal($('.back-link').dataset.action, 'guideline-quiz-end', 'Back is End (NV-T)');
  assert.equal($('a.round-bar__end').getAttribute('href'), '#cpg-3-8', 'End goes back');
  while (!state.guidelineQuiz.finished) {
    const step = state.guidelineQuiz.steps[state.guidelineQuiz.index];
    if (step.kind === 'order') {
      playRoundPerfectly(step);
      click($('[data-action="guideline-quiz-check"]'));
    } else {
      answerRight(step);
    }
    click($('[data-action="guideline-quiz-next"]'));
  }
  assert.equal($('.score-ring').getAttribute('aria-label'), 'Score 100%');
  assert.equal($('.scores-private'), null, 'said at the start, not the end (MV-U)');
  assert.equal($('.streak-celebration'), null, 'only the first quiz of the day celebrates');
  assert.equal($('.score-ring').style.getPropertyValue('--score-target'), '100');
  const back = $('a.quiz-start-button');
  assert.equal(back.getAttribute('href'), '#cpg-3-8');
  dom.window.location.hash = back.getAttribute('href');
  await sleep(30);
  assert.ok($('.guideline-body'), 'back on the guideline');
  assert.equal($$('.heading-section')[1].hidden, false, 'the unfolded heading stays unfolded');
  assert.equal(scrolledTo, 420, 'scrolled back to where the student was');
  assert.equal(state.guidelineQuiz, null);
  assert.equal(state.guidelineQuizReturn, null);
  dom.window.scrollTo = () => {};
  Object.defineProperty(dom.window, 'scrollY', { value: 0, configurable: true });
  dom.window.location.hash = '';
  await sleep(30);
});

/** Opens Activities afresh, so the Guideline of the day card is drawn from the state. */
async function openActivities() {
  dom.window.location.hash = '';
  await sleep(30);
  dom.window.location.hash = '#activities';
  await sleep(30);
}

test('Guideline of the day: in Today’s study’s place, asked first if reviewed lately (GD-7, GD-35)', async () => {
  const { state } = await import('../src/state.js');
  const { guidelineOfDayNumber, guidelineForDay } = await import('../src/guidelineOfDay.js');
  const { guidelineOfDayIds } = await import('../content/guideline-of-day.js');
  const { guidelineById } = await import('../src/guidelines.js');
  const todayId = guidelineForDay(guidelineOfDayIds, guidelineOfDayNumber(Date.now()));
  const savedDays = () => JSON.parse(state.entries['guideline-of-day'].n).days;
  ['guideline-of-day', todayId, `marked-${todayId}`, `quiz-order-${todayId}`].forEach((id) => {
    delete state.entries[id];
  });
  await openActivities();
  const guideline = guidelineById(todayId);
  assert.equal($$('.today-study').length, 1, 'one card, in Today’s study’s place');
  assert.equal($('.guideline-of-day').getAttribute('href'), `#${todayId}`, 'opens the guideline');
  assert.equal($('.today-study__label').textContent, 'Guideline of the day');
  assert.equal($('.today-study__name').textContent, `${guideline.n} ${guideline.t}`);
  // Reviewed (marked Review) 2 days ago: asked first.
  state.entries[todayId] = { s: 'v', n: '', t: 1 };
  state.entries[`marked-${todayId}`] = { s: 'i', n: String(Date.now() - 2 * 86400000), t: 1 };
  await openActivities();
  assert.match($('.guideline-of-day').textContent, /You reviewed it on/);
  click($('[data-action="guideline-of-day-anyway"]'));
  assert.equal($('.guideline-of-day').getAttribute('href'), `#${todayId}`);
  delete state.entries['guideline-of-day'];
  await openActivities();
  click($('[data-action="guideline-of-day-another"]'));
  const [other] = Object.values(savedDays());
  assert.equal(other.other, true);
  assert.notEqual(other.id, todayId);
  assert.equal($('.guideline-of-day small'), null, 'no line under the name (MT-I)');
  assert.equal($('.guideline-of-day').getAttribute('href'), `#${other.id}`, 'kept for the day');
  [todayId, `marked-${todayId}`].forEach((id) => delete state.entries[id]);
  await guidelineOfDayDone();
});

test('Guideline of the day: marking it or finishing its quiz brings Today’s study back (GD-34)', async () => {
  const { state } = await import('../src/state.js');
  const { guidelineOfDayNumber } = await import('../src/guidelineOfDay.js');
  const day = guidelineOfDayNumber(Date.now());
  const chooseForToday = (id) => {
    const note = JSON.stringify({ days: { [day]: { id, other: true } } });
    state.entries['guideline-of-day'] = { s: 'i', n: note, t: 1 };
  };
  const savedToday = () => JSON.parse(state.entries['guideline-of-day'].n).days[day];
  // Marked Complete on the guideline page.
  chooseForToday('cpg-1-2');
  delete state.entries['cpg-1-2'];
  await openActivities();
  assert.ok($('.guideline-of-day'));
  dom.window.location.hash = '#cpg-1-2';
  await sleep(30);
  click($('[data-action="set-status"][data-status="c"]'));
  assert.deepEqual(savedToday(), { id: 'cpg-1-2', other: true, done: true });
  await openActivities();
  assert.equal($('.guideline-of-day'), null);
  assert.ok($('.today-study'), 'Today’s study is back');
  // The whole guideline quiz, started from the guideline page, with its score.
  chooseForToday('cpg-3-8');
  const played = state.entries['quiz-order-cpg-3-8'];
  delete state.entries['quiz-order-cpg-3-8']; // played by an earlier test
  await openActivities();
  assert.ok($('.guideline-of-day'));
  dom.window.location.hash = '#cpg-3-8';
  await sleep(30);
  click($('[data-action="quiz-this-guideline"]'));
  await sleep(30);
  while (!state.guidelineQuiz.finished) {
    const step = state.guidelineQuiz.steps[state.guidelineQuiz.index];
    if (step.kind === 'order') {
      playRoundPerfectly(step);
      click($('[data-action="guideline-quiz-check"]'));
    } else {
      answerRight(step);
    }
    click($('[data-action="guideline-quiz-next"]'));
  }
  assert.deepEqual(savedToday(), { id: 'cpg-3-8', other: true, done: true, score: 100 });
  await openActivities();
  assert.equal($('.guideline-of-day'), null);
  if (!state.entries['quiz-order-cpg-3-8']) state.entries['quiz-order-cpg-3-8'] = played;
  await guidelineOfDayDone();
  delete state.entries['cpg-1-2'];
  dom.window.location.hash = '';
  await sleep(30);
});

test('guidelines without a guideline quiz have no Quiz this guideline link', async () => {
  dom.window.location.hash = '#cpg-1-2';
  await sleep(30);
  assert.equal($('[data-action="quiz-this-guideline"]'), null);
  assert.equal($('[data-action="test-this-medicine"]'), null, 'not a medicine');
  dom.window.location.hash = '';
  await sleep(30);
});

test('Test this medicine opens its Medicine test and returns to the guideline (MT-H)', async () => {
  const { state } = await import('../src/state.js');
  dom.window.location.hash = '#cpg-14-3';
  await sleep(30);
  const links = $$('[data-action="test-this-medicine"]');
  assert.equal(links.length, 1, 'only below the notes, as the bottom quiz link');
  assert.ok(links[0].classList.contains('quiz-link--bottom'));
  assert.ok(links[0].classList.contains('family--medicines'), 'in the medicines colour');
  assert.match(links[0].textContent, /Test this medicine/);
  click(links[0]);
  await sleep(30);
  assert.equal(dom.window.location.hash, '#medicine-test');
  assert.match($('.quiz-left').textContent, /^Adrenaline · question 1 of/);
  assert.equal($('.back-link').dataset.action, 'test-end', 'Back is End (NV-T)');
  assert.equal($('a.round-bar__end').getAttribute('href'), '#cpg-14-3', 'End goes back');
  const total = state.medicineTest.questions.length;
  for (let i = 0; i < total; i++) {
    if ($('[data-action="test-tick"]')) click($('[data-action="test-check"]'));
    else click($('[data-action="test-pick"]'));
    if (i === 0) {
      // Once answered, End asks first and then goes back to the guideline.
      click($('[data-action="test-end"]:not(.back-link)'));
      assert.equal($('.end-question a').getAttribute('href'), '#cpg-14-3');
      click($('[data-action="test-keep"]'));
    }
    click($('[data-action="test-next"]'));
  }
  assert.ok($('.score-ring'));
  assert.equal($('a.quiz-start-button').getAttribute('href'), '#cpg-14-3');
  assert.ok($('[data-action="test-again"]'), 'Go again stays as the second button');
  assert.equal($('[data-action="test-end"]'), null, 'no Choose another medicine');
  dom.window.location.hash = '#cpg-14-3';
  await sleep(30);
  assert.ok($('.guideline-body'), 'back on the guideline');
  assert.equal(state.medicineTest, null);
  assert.equal(state.medicineTestReturn, null);
  delete state.entries['medicine-test-cpg-14-3']; // so the next test's score is a new best
  dom.window.location.hash = '';
  await sleep(30);
});

test('Test this medicine offers each level’s test when the level misses cards (MT-I, MT-J)', async () => {
  const { state } = await import('../src/state.js');
  const { saveQuizSetting } = await import('../src/quizState.js');
  saveQuizSetting('practiceLevel', 'EMT');
  // Some cards at EMT: the card opens the choice of level instead of the test.
  dom.window.location.hash = '#cpg-14-3';
  await sleep(30);
  assert.equal($('[data-action="test-this-medicine"] small'), null, 'no subtitle');
  assert.ok($('#test-offer').hidden);
  click($('[data-action="test-this-medicine"]'));
  assert.equal(dom.window.location.hash, '#cpg-14-3', 'not started yet');
  assert.ok(!$('#test-offer').hidden);
  assert.equal($('[data-action="test-this-medicine"]').getAttribute('aria-expanded'), 'true');
  assert.match($('#test-offer p').textContent, /\(EMT\) has 13 of the 23 Adrenaline cards/);
  const labels = () => $$('.test-option').map((button) => button.textContent.trim());
  assert.deepEqual(labels(), [
    'EMT (your ATP): 13 cards',
    'Paramedic: 14 cards',
    'ICP and CCP: 23 cards',
  ]);
  assert.ok($('.test-option[data-level="EMT"]').classList.contains('quiz-start-button'), 'main');
  click($('.test-option[data-level="EMT"]'));
  await sleep(30);
  assert.match($('.quiz-left').textContent, /^Adrenaline · question 1/);
  assert.equal(state.medicineTest.level, 'EMT');
  // Finishing offers the levels again, each a new test of that level.
  for (let i = state.medicineTest.questions.length; i > 0; i--) {
    if ($('[data-action="test-tick"]')) click($('[data-action="test-check"]'));
    else click($('[data-action="test-pick"]'));
    click($('[data-action="test-next"]'));
  }
  assert.equal($('a.quiz-start-button').getAttribute('href'), '#cpg-14-3');
  assert.match($('.test-again-label').textContent, /Go again/);
  assert.equal($$('[data-action="test-again"]').length, 3);
  click($('[data-action="test-again"][data-level="ICP"]'));
  assert.match($('.quiz-left').textContent, /^Adrenaline, ICP · question 1 of/);
  assert.equal(state.medicineTest.levelKey, 'ICP', 'its best is kept at that level');
  delete state.entries['medicine-test-cpg-14-3'];
  dom.window.location.hash = '#cpg-14-3';
  await sleep(30);
  assert.equal(state.medicineTest, null, 'going back ended it');
  // No cards at EMT: still offered, at the levels that have them.
  dom.window.location.hash = '#cpg-14-2';
  await sleep(30);
  assert.match($('#test-offer p').textContent, /\(EMT\) has no Adenosine cards/);
  assert.deepEqual(labels(), ['ICP and CCP: 8 cards']);
  assert.ok($('.test-option').classList.contains('quiz-start-button'));
  saveQuizSetting('practiceLevel', '');
  dom.window.location.hash = '';
  await sleep(30);
  dom.window.location.hash = '#cpg-14-2';
  await sleep(30);
  assert.equal($('#test-offer'), null, 'every level chosen: the card starts the test at once');
  dom.window.location.hash = '';
  await sleep(30);
});

test('Test this medicine asks for the practice level once, then Settings keeps it (PL-A, PL-B)', async () => {
  const { state } = await import('../src/state.js');
  const { getQuizSettings, saveQuizSetting } = await import('../src/quizState.js');
  const saved = state.entries['quiz-settings'];
  delete state.entries['quiz-settings']; // a learner who never chose a level
  dom.window.location.hash = '#cpg-14-3';
  await sleep(30);
  assert.ok($('#test-offer').hidden);
  click($('[data-action="test-this-medicine"]'));
  assert.equal(dom.window.location.hash, '#cpg-14-3', 'asks first');
  assert.match($('#test-offer p').textContent, /What ATP are you studying to/);
  const levels = $$('[data-action="test-this-medicine-set-level"]').map((b) => b.textContent);
  assert.equal(levels.at(-1), 'All levels');
  assert.ok(levels.includes('EMT'));
  // EMT misses some Adrenaline cards: saved, then the choice of each level's test opens.
  click($('[data-action="test-this-medicine-set-level"][data-level="EMT"]'));
  assert.equal(getQuizSettings().practiceLevel, 'EMT');
  assert.ok(getQuizSettings().practiceLevelChosen);
  assert.ok(!$('#test-offer').hidden);
  assert.match($('#test-offer p').textContent, /\(EMT\) has 13 of the 23/);
  // Settings › General shows the same level, and a change there is saved without asking again.
  dom.window.location.hash = '#settings';
  await sleep(30);
  const select = $('#settings-practice-level');
  assert.equal(select.value, 'EMT');
  select.value = '';
  select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.equal(getQuizSettings().practiceLevel, '');
  assert.ok($('.settings-screen'), 'still on Settings');
  dom.window.location.hash = '#cpg-14-3';
  await sleep(30);
  assert.equal($('#test-offer'), null, 'All levels chosen: no question, the test starts at once');
  if (saved) state.entries['quiz-settings'] = saved;
  else saveQuizSetting('practiceLevel', '');
  dom.window.location.hash = '';
  await sleep(30);
});

test('a test answer with conditions under it shows them as bullets, marks too (UR-I)', async () => {
  const { state } = await import('../src/state.js');
  const { renderMedicineTestScreen } = await import('../src/views/medicineTestView.js');
  dom.window.location.hash = '#medicine-test';
  await sleep(30);
  click($('[data-action="test-start"]'));
  const grouped = 'Point, and\nFirst condition, and\nSecond condition.';
  state.medicineTest.questions[0] = {
    kind: 'tick',
    prompt: 'Indications: tick all that apply',
    options: [grouped, 'B', 'C', 'D', 'E'],
    rightIndexes: [0],
    page: { numbers: [], anchors: [], lines: ['Point, and'] },
  };
  renderMedicineTestScreen();
  const option = $('[data-action="test-tick"]');
  assert.equal(option.querySelectorAll('.option-line').length, 2, 'two conditions, two bullets');
  assert.equal(option.querySelector('.option-line__marker').textContent, '»');
  assert.match(option.querySelector('.option-text').firstChild.textContent, /^Point, and$/);
  click($('[data-action="test-check"]'));
  const missed = $('.choice-button--missed .option-text');
  assert.match(missed.firstChild.textContent, /^Missed: Point, and$/, 'the mark is on the point');
  click($('[data-action="test-end"]:not(.back-link)'));
  if ($('[data-action="end-confirm"]')) click($('[data-action="end-confirm"]'));
  state.medicineTest = null;
  dom.window.location.hash = '';
  await sleep(30);
});

test('the Medicine test asks tick-all and one-of-four questions and gives a score', async () => {
  dom.window.location.hash = '#medicine-test';
  await sleep(30);
  click($('[data-action="test-start"]'));
  const total = Number($('.quiz-left').textContent.match(/of (\d+)/)[1]);
  for (let i = 0; i < total; i++) {
    if ($('[data-action="test-tick"]')) {
      click($('[data-action="test-tick"]'));
      assert.equal($('[data-action="test-tick"]').getAttribute('aria-pressed'), 'true');
      click($('[data-action="test-check"]'));
    } else {
      click($('[data-action="test-pick"]'));
    }
    assert.match(
      $('.round-bar__verdict').textContent,
      /^(✓ Right|✗ Not quite(\. The answer is .+)?)$/,
    );
    assert.ok($('.marks--just-shown ~ .round-bar'), 'the marks and verdict arrive once');
    assert.equal($('.quiz-progress').getAttribute('aria-valuenow'), String(i + 1));
    assert.ok($('.line-sheet__peek b').textContent, 'the guideline line shows (DD-N)');
    click($('[data-action="test-next"]'));
    assert.equal($('.line-sheet'), null, 'and goes with the question');
  }
  assert.match($('.quiz-finished').textContent, new RegExp(`: \\d+ of ${total} \\(\\d+%\\)$`));
  assert.match($('.quiz-totals').textContent, /^Best: \d+% .* · new best$/, 'the best is saved');
  click($('[data-action="test-end"]:not(.back-link)'));
  assert.ok($('#medicine-test-choice'));
  assert.match($('#medicine-test-choice').selectedOptions[0].textContent, / · best \d+%$/);
  const level = $('#quiz-practice-level');
  assert.ok(level, 'the practice level can be chosen on the test screen');
  level.value = [...level.options].at(-1).value;
  level.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.ok($('.medicine-test-screen'), 'the test screen is redrawn, not the Medicines quiz');
  assert.equal($('#quiz-practice-level').value, level.value);
  $('#quiz-practice-level').value = '';
  $('#quiz-practice-level').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  dom.window.location.hash = '';
  await sleep(30);
});

/** Picks the right preparation of the dose on the screen, and goes on to the syringe. */
function prepareDrawUp(question) {
  assert.equal($('[data-syringe]'), null, 'the preparation is asked first (DU-J)');
  const option = question.options.indexOf(question.prep.shown);
  click($(`[data-action="draw-up-prepare"][data-option="${option}"]`));
  assert.equal($('.round-bar__verdict').textContent, '✓ Right');
  click($('[data-action="draw-up-syringe"]'));
}

/** Pulls the plunger on the screen to a volume with − and +. */
function pullPlungerTo(volume) {
  const now = () => Number($('[data-plunger]').getAttribute('aria-valuenow'));
  while (Math.abs(now() - volume) > 1e-6) {
    const before = now();
    click($(`[data-action="draw-up-${before < volume ? 'more' : 'less'}"]`));
    assert.notEqual(now(), before, `stuck at ${before} ml`);
  }
}

/** Draws up, dilutes and gives the dose on the screen: right, or a little short. */
async function drawUpAnswer(right) {
  const { state } = await import('../src/state.js');
  const { SYRINGES } = await import('../src/drawUpBench.js');
  const { playRight, rightSizes } = await import('./drawUpPlay.js');
  const question = state.drawUp.questions[state.drawUp.index];
  assert.ok($('[data-action="draw-up-ready"]').disabled, 'nothing in the syringe yet');
  const { stop } = SYRINGES[rightSizes(question)[0]];
  const actions = {
    pick: (size) => click($(`[data-action="draw-up-size"][data-size="${size}"]`)),
    tap: (id) => click($(`[data-ampoule="${id}"]`)),
    pullTo: pullPlungerTo,
    shake: () => click($('[data-action="draw-up-shake"]')),
    second: () => click($('[data-action="draw-up-second"]')),
    fresh: () => click($('[data-action="draw-up-new"]')),
    ready: () => click($('[data-action="draw-up-ready"]')),
    other: () => click($('[data-action="draw-up-other"]')),
  };
  playRight(question, actions, right ? 0 : stop);
  click($('[data-action="draw-up-check"]'));
  return question;
}

test('Draw up the dose: a missed dose comes back once, the score counts first tries (DU-D)', async () => {
  const { state } = await import('../src/state.js');
  dom.window.location.hash = '#draw-up';
  await sleep(30);
  assert.match($('[data-action="draw-up-mixed"]').textContent, /^10 mixed doses$/);
  $('#draw-up-choice').value = 'cpg-14-31';
  click($('[data-action="draw-up-medicine"]'));
  assert.equal($('.tab-bar'), null, 'the tab bar is hidden while a round runs');
  const total = state.drawUp.total;
  for (let i = 0; i < total; i++) {
    const question = await drawUpAnswer(i > 0);
    assert.match($('.round-bar__verdict').textContent, i > 0 ? /Right/ : /Not quite/);
    const results = $$('.draw-up-results li').map((row) => row.textContent);
    assert.equal(results.length, 3, 'the amount drawn up, the dilution and the dose');
    assert.match($('.draw-up-line').textContent, /From CPG/, 'the guideline line shows');
    assert.equal($('[data-plunger]'), null, 'nothing left to move');
    if (i === 0) {
      assert.match(results[2], /Wrong/);
      assert.ok(results[2].includes(`The dose is ${question.amount} mg`));
      assert.match($('.draw-up-note').textContent, /comes back at the end/);
    }
    click($('[data-action="draw-up-next"]'));
  }
  assert.match($('.quiz-left').textContent, /one you missed, 1 of 1/);
  await drawUpAnswer(true);
  click($('[data-action="draw-up-next"]'));
  assert.match(
    $('.quiz-finished').textContent.replace(/\s+/g, ' '),
    new RegExp(`${total - 1} of ${total} right`),
  );
  assert.match($('.quiz-totals').textContent, /new best$/);
  assert.equal($$('.draw-up-missed li').length, 1);
  assert.ok(state.entries['draw-up-cpg-14-31'], 'saved for the medicine');
  click($('[data-action="draw-up-end"]:not(.back-link)'));
  assert.match(
    $('#draw-up-choice').selectedOptions[0].textContent,
    /^Midazolam \(\d+\) · best \d+%$/,
  );
  dom.window.location.hash = '';
  await sleep(30);
});

test('the bench: tapping ampoules and pulling change it in place, and Start again empties it', async () => {
  const { state } = await import('../src/state.js');
  dom.window.location.hash = '#draw-up';
  await sleep(30);
  const handOf = (hand) => $(`[data-hand-choice="${hand}"]`);
  assert.equal(handOf('right').getAttribute('aria-pressed'), 'true', 'right until chosen (DU-AG)');
  click(handOf('left'));
  assert.equal(handOf('left').getAttribute('aria-pressed'), 'true');
  $('#draw-up-choice').value = 'cpg-14-35'; // Ondansetron
  click($('[data-action="draw-up-medicine"]'));
  state.drawUp.questions.sort((one) => (one.dose.route === 'IM' ? -1 : 1));
  assert.equal($$('[data-action="draw-up-size"]').length, 6);
  assert.equal($('[data-bench]').dataset.hand, 'left');
  click($('[data-size="10"]'));
  const plunger = $('[data-plunger]');
  const ampoule = $('[data-ampoule="ondansetron"]');
  assert.match(ampoule.textContent, /^Ondansetron 4\smg\/\u200b2\sml$/);
  const press = (key) =>
    plunger.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true }));
  const pointer = (type, target, clientY) =>
    target.dispatchEvent(new dom.window.MouseEvent(type, { clientY, bubbles: true }));
  const says = () => $('.bench__foot [role="status"]').textContent;
  press('ArrowUp');
  assert.match(says(), /not in anything/);
  click(ampoule);
  assert.equal(ampoule.getAttribute('aria-pressed'), 'true');
  press('ArrowUp');
  assert.equal(plunger.getAttribute('aria-valuetext'), '0.1 ml', 'halfway to a mark');
  assert.equal($('.bench__reading').textContent, 'In syringe 0.1 mlOndansetron 0.1\u00a0ml');
  assert.equal($('.route-tag').textContent, 'IM into muscle');
  press('End');
  assert.equal(plunger.getAttribute('aria-valuenow'), '2');
  assert.equal(ampoule.textContent, 'Open another');
  press('Home');
  pointer('pointerdown', plunger, 300);
  pointer('pointermove', dom.window, 300 - 25);
  pointer('pointerup', dom.window, 0);
  assert.equal(plunger.getAttribute('aria-valuenow'), '1', 'pulled up five marks of 0.2 ml');
  pointer('pointermove', dom.window, 0);
  assert.equal(plunger.getAttribute('aria-valuenow'), '1', 'let go');
  assert.equal($('[data-plunger]'), plunger, 'never redrawn');
  click($('[data-action="draw-up-ready"]'));
  assert.match(says(), /^IM needle on/);
  assert.equal($('[data-ampoule]'), null);
  assert.ok($('[data-action="draw-up-check"]').disabled, 'nothing given yet');
  click($('[data-action="draw-up-less"]'));
  assert.equal($('.bench__reading').textContent, 'Given 0.1 ml 0.9 ml leftOndansetron 0.9\u00a0ml');
  click($('[data-action="draw-up-restart"]'));
  assert.ok($('[data-size="3"]'), 'a syringe is picked again');
  assert.equal(state.drawUp.checked, false);
  click($('[data-action="draw-up-end"]:not(.back-link)'));
  assert.equal(state.drawUp, null, 'nothing drawn up, so End does not ask');
});

test('powders and bags: shaken, a second syringe and a new one, all right by hand (DU-W to DU-AA)', async () => {
  const { state } = await import('../src/state.js');
  dom.window.location.hash = '#draw-up';
  await sleep(30);
  // [medicine, dose, parts marked]: Ceftriaxone in two syringes, Adrenaline and Ketamine from a bag.
  for (const [medicine, id, parts] of [
    ['cpg-14-49', 'cefazolin', 4],
    ['cpg-14-9', 'ceftriaxone-im', 5],
    ['cpg-14-3', 'adrenaline-iv-bolus', 3],
    ['cpg-14-23', 'ketamine-analgesia-iv', 3],
  ]) {
    $('#draw-up-choice').value = medicine;
    click($('[data-action="draw-up-medicine"]'));
    state.drawUp.questions.sort((one) => (one.dose.id === id ? -1 : 1));
    await drawUpAnswer(true);
    assert.match($('.round-bar__verdict').textContent, /Right/, id);
    assert.equal($$('.draw-up-results li').length, parts, id);
    click($('[data-action="draw-up-end"]:not(.back-link)'));
    click($('[data-action="draw-up-end"]:not(.back-link)'));
    assert.equal(state.drawUp, null);
  }
  dom.window.location.hash = '';
  await sleep(30);
});

test('a dose with its preparation chosen: the syringe moves by dragging, keys and buttons, and End asks', async () => {
  const { state } = await import('../src/state.js');
  dom.window.location.hash = '#draw-up';
  await sleep(30);
  $('#draw-up-choice').value = 'cpg-14-12'; // Enoxaparin: a pre-filled syringe (DU-Q)
  click($('[data-action="draw-up-medicine"]'));
  state.drawUp.questions.sort((one) => (one.dose.route === 'IV' ? -1 : 1));
  prepareDrawUp(state.drawUp.questions[0]);
  assert.match($('.draw-up-from').textContent, /diluted to 10 ml/, 'the preparation stays above');
  assert.equal(
    $('.draw-up-size').textContent,
    `${state.drawUp.questions[0].scale.size} ml syringe`,
  );
  const syringe = $('[data-syringe]');
  const { step, count } = state.drawUp.questions[0].scale;
  const press = (key) =>
    syringe.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true }));
  press('ArrowUp');
  assert.equal(Number(syringe.getAttribute('aria-valuenow')), step);
  assert.equal($('.draw-up-reading b').textContent, String(step), 'the reading follows');
  press('End');
  assert.equal(state.drawUp.marks, count);
  press('ArrowUp');
  assert.equal(state.drawUp.marks, count, 'no further than the barrel');
  press('Home');
  assert.equal(state.drawUp.marks, 0);
  const pointer = (type, target, clientY) =>
    target.dispatchEvent(new dom.window.MouseEvent(type, { clientY, bubbles: true }));
  pointer('pointerdown', syringe, 100);
  pointer('pointermove', dom.window, 100 + Math.max(4, 180 / count) * 4);
  pointer('pointerup', dom.window, 0);
  assert.equal(state.drawUp.marks, 4, 'pulled four marks down');
  pointer('pointermove', dom.window, 0);
  assert.equal(state.drawUp.marks, 4, 'let go');
  press('Home');
  const lowOnScreen = dom.window.innerHeight - 32 - count * 5; // less room than the barrel is long
  pointer('pointerdown', syringe, lowOnScreen);
  pointer('pointermove', dom.window, dom.window.innerHeight - 32);
  pointer('pointerup', dom.window, 0);
  assert.equal(state.drawUp.marks, count, 'filled before the finger runs off a short screen');
  assert.equal($('[data-syringe]'), syringe, 'the syringe was never redrawn');
  click($('[data-action="draw-up-check"]'));
  assert.equal($('[data-syringe]'), null, 'checked: it no longer moves');
  click($('[data-action="draw-up-end"]:not(.back-link)'));
  assert.match($('.end-question__text').textContent, /^Keep this round for later\?$/);
  click($('[data-action="draw-up-end"]:not(.back-link)'));
  assert.equal(state.drawUp, null);
  const level = $('#quiz-practice-level');
  level.value = 'EMT';
  level.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.ok($('.draw-up-screen'), 'the start screen is redrawn for the level');
  assert.match($('[data-action="draw-up-mixed"]').textContent, /^4 mixed doses/);
  $('#quiz-practice-level').value = '';
  $('#quiz-practice-level').dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  dom.window.location.hash = '';
  await sleep(30);
});

test('Pick the guideline puts each piece in a box, takes one back and marks the round', async () => {
  dom.window.location.hash = '#pick-guideline';
  await sleep(30);
  click($('[data-action="sort-start"][data-count="2"]'));
  assert.equal($$('.sort-target').length, 2, 'each guideline heads its own box');
  assert.equal($$('.sort-box .sort-target__name').length, 2, 'named once, with its title');
  assert.equal($$('.sort-header__name, .sort-place-button').length, 0, 'no second or third naming');
  assert.ok(
    $('.sort-box.sort-side--0 [data-action="sort-change-open"]'),
    'Change guideline is in the first box',
  );
  const total = Number($('.round-bar__words').textContent.match(/of (\d+)/)[1]);
  click($('[data-action="sort-place"][data-side="0"]'));
  assert.equal($$('.sort-piece--placed').length, 1);
  click($('[data-action="sort-take-back"]'));
  assert.equal($$('.sort-piece--placed').length, 0, 'a piece can be taken back');
  for (let i = 0; i < total; i++) click($('[data-action="sort-place"][data-side="1"]'));
  assert.equal($('[data-action="sort-place"]'), null);
  assert.equal($('.quiz-progress').getAttribute('aria-valuenow'), String(total), 'the bar is full');
  click($('[data-action="sort-check"]'));
  assert.match($('.quiz-finished').textContent, new RegExp(`^\\d+ of ${total} right$`));
  assert.equal($$('.sort-piece--right, .sort-piece--wrong').length, total);
  dom.window.location.hash = '';
  await sleep(30);
});

test('End asks before throwing away a round with answers; Keep going carries on (NV-M)', async () => {
  dom.window.location.hash = '#pick-guideline';
  await sleep(30);
  click($('[data-action="sort-end"]:not(.back-link)')); // the round marked in the test before ends without asking
  assert.equal($('.end-question'), null);
  click($('[data-action="sort-start"][data-count="2"]'));
  click($('[data-action="sort-place"][data-side="0"]'));
  click($('[data-action="sort-end"]:not(.back-link)'));
  assert.match($('.end-question__text').textContent, /^Keep this round for later\?$/);
  click($('[data-action="sort-keep"]'));
  assert.equal($('.end-question'), null, 'Keep going drops the question');
  assert.equal($$('.sort-piece--placed').length, 1, 'and the round is as it was');
  click($('[data-action="sort-end"]:not(.back-link)'));
  click($('[data-action="sort-place"][data-side="1"]'));
  assert.equal($('.end-question'), null, 'an answer drops the question too');
  click($('[data-action="sort-end"]:not(.back-link)'));
  click($('.end-question [data-action="sort-end"]'));
  assert.ok($('[data-action="sort-start"]'), 'End in the question ends the round');
  dom.window.location.hash = '';
  await sleep(30);
});

test('Pick the guideline compares three as rows, and the first can be changed', async () => {
  dom.window.location.hash = '#pick-guideline';
  await sleep(30);
  click($('[data-action="sort-start"][data-count="3"]'));
  assert.equal($$('.sort-target').length, 3);
  assert.ok($('.sort-boxes--rows'), 'three guidelines are rows');
  const firstName = $('.sort-target__name').textContent;
  click($('[data-action="sort-change-open"]'));
  assert.equal($('.sort-boxes'), null, 'the picker shows in place of the round (PG-J)');
  click($('[data-action="sort-change-cancel"]'));
  assert.equal($('.sort-target__name').textContent, firstName, 'Cancel keeps the round');
  click($('[data-action="sort-change-open"]'));
  const other = $('.picker-row:not(.picker-row--chosen)');
  const otherName = other.querySelector('.picker-row__title').textContent;
  click(other);
  assert.equal(
    $('.sort-target__name').textContent,
    otherName,
    'the round starts with the one picked',
  );
  assert.equal($$('.sort-target').length, 3, 'still three');
  dom.window.location.hash = '';
  await sleep(30);
});

test('Complete guidelines are due for review the set number of days after they were marked', async () => {
  const { dueForReviewIds } = await import('../src/settingsState.js');
  const day = 24 * 60 * 60 * 1000;
  const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const entries = {
    a: { s: 'c', t: 1 },
    'marked-a': { s: 'i', n: String(10 * day) },
    b: { s: 'c', t: 1 },
    'marked-b': { s: 'i', n: String(15 * day) },
    c: { s: 'v', t: 1 },
    'marked-c': { s: 'i', n: String(day) },
  };
  assert.deepEqual(dueForReviewIds(list, entries, 7, 17 * day), ['a']);
  assert.deepEqual(dueForReviewIds(list, entries, 0, 100 * day), [], '0 days is off');
});

test('the Settings screen changes the appearance and sets the review days with the wheel', async () => {
  dom.window.location.hash = '#settings';
  await sleep(30);
  const page = dom.window.document.documentElement.dataset;
  const setAppearance = (name, value) => {
    const button = $(`button[data-appearance="${name}"][data-value="${value}"]`);
    if (button) return click(button);
    const select = $(`select[data-appearance="${name}"]`);
    select.value = value;
    select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  };
  const chosen = (name) => $(`[data-appearance="${name}"][aria-pressed="true"]`).dataset.value;
  assert.equal(chosen('theme'), 'phone', 'Auto is the default (UR-Q)');
  assert.ok($('.settings-screen > .ai-notice'), 'the AI notice is at its foot (UR-R)');
  assert.deepEqual(
    $$('[data-appearance="textSize"]').map((button) => button.getAttribute('aria-label')),
    ['Small', 'Default', 'Large'],
    'each "A" has a spoken name, smallest first',
  );
  assert.deepEqual(
    $$('.settings-nav').map((row) => [row.getAttribute('href'), row.textContent.trim()]),
    [
      ['#settings/done', 'Bring back DoneOff'],
      ['#settings/notifications', 'Notifications and rosterOff'],
      ['#settings/people', 'PeopleNone'],
      ['#settings/privacy', 'Privacy and data'],
      ['#settings/account', $('a.settings-account').textContent.trim()],
    ].map(([href, text]) => [href, text]),
    'a row for each other screen, with its value (SR-L)',
  );
  assert.equal($('[data-answer-by], #settings-new-medicines'), null, 'on the quiz only (SR-L)');
  setAppearance('theme', 'dark');
  assert.equal(chosen('theme'), 'dark', 'the pressed button moves');
  assert.equal(page.theme, 'dark');
  assert.equal(dom.window.localStorage.getItem('eas-cpg-theme-v1'), 'dark');
  setAppearance('theme', 'phone');
  assert.equal(page.theme, 'light', 'this phone is not dark');
  setAppearance('textSize', 'large');
  assert.equal(page.textSize, 'large');
  assert.equal(chosen('textSize'), 'large');
  setAppearance('font', 'easy');
  assert.equal(page.font, 'easy');
  // The wheel is closed until its button is tapped, so scrolling the page cannot turn it.
  dom.window.location.hash = '#settings/done';
  await sleep(30);
  assert.match($('.back-link').textContent, /Settings/, 'back to Settings');
  assert.equal($('#review-days-wheel'), null);
  assert.equal($('#review-days-button').textContent.trim(), 'Off');
  click($('#review-days-button'));
  assert.equal($('#review-days-button').getAttribute('aria-expanded'), 'true');
  const wheel = $('#review-days-wheel');
  assert.equal(wheel.getAttribute('aria-valuenow'), '0');
  const press = (key) =>
    wheel.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true }));
  press('ArrowDown');
  press('ArrowDown');
  assert.equal(wheel.getAttribute('aria-valuetext'), '2 days');
  await sleep(300);
  const session = () => JSON.parse(dom.window.localStorage.getItem('eas-cpg-tracker-v2'));
  assert.equal(JSON.parse(session().s['app-settings'].n).reviewAfterDays, 2);
  press('Home');
  assert.equal(wheel.getAttribute('aria-valuetext'), 'Off');
  press('ArrowDown');
  click($('#review-days-done')); // Done saves at once and closes the wheel
  assert.equal($('#review-days-wheel'), null);
  assert.equal($('#review-days-button').textContent.trim(), '1 day');
  assert.equal(JSON.parse(session().s['app-settings'].n).reviewAfterDays, 1);
  click($('#review-days-button'));
  $('#review-days-wheel').dispatchEvent(
    new dom.window.KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
  );
  click($('#review-days-done'));
  assert.equal($('#review-days-button').textContent.trim(), 'Off');
  dom.window.location.hash = '#settings';
  await sleep(30);
  assert.match($('[data-settings-value="done"]').textContent, /Off/);
  assert.equal($('[data-appearance="font"]').value, 'easy', 'a redraw shows the saved choice');
  setAppearance('theme', 'light');
  setAppearance('textSize', 'default');
  setAppearance('font', 'standard');
  dom.window.location.hash = '';
  await sleep(30);
  assert.ok($('a.settings-button[href="#settings"]'), 'the list header has the Settings button');
});

test('Settings sets a 4 on, 4 off roster and marks days off by hand', async () => {
  dom.window.location.hash = '#settings/notifications';
  await sleep(30);
  const choose = (selector, value) => {
    const select = $(selector);
    select.value = value;
    select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  };
  choose('#roster-pattern', '4:4');
  assert.ok($('#roster-shift'), 'the shift is asked for next');
  choose('#roster-shift', 'green');
  const session = () => JSON.parse(dom.window.localStorage.getItem('eas-cpg-tracker-v2'));
  const daysOff = () => JSON.parse(session().s['study-days-off'].n);
  assert.deepEqual(daysOff().roster, { pattern: '4:4', shift: 'green' });
  assert.match($('.days-off-group').textContent, /Today is day \d of 8/);
  click($('#days-off-add'));
  assert.equal(daysOff().extraDays.length, 1, 'today is marked off');
  assert.equal($$('.days-off-list__item').length, 1);
  click($('[data-days-off-remove]'));
  assert.deepEqual(daysOff().extraDays, []);
  choose('#roster-pattern', '');
  assert.equal(daysOff().roster, null, 'No roster clears it');
  dom.window.location.hash = '';
  await sleep(30);
});

test('Settings sets a custom cycle and days of the week off', async () => {
  dom.window.location.hash = '#settings/notifications';
  await sleep(30);
  const choose = (selector, value) => {
    const select = $(selector);
    select.value = value;
    select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  };
  const session = () => JSON.parse(dom.window.localStorage.getItem('eas-cpg-tracker-v2'));
  const daysOff = () => JSON.parse(session().s['study-days-off'].n);
  choose('#roster-pattern', 'custom');
  assert.equal($$('[data-custom-day]').length, 8, 'starts as 8 days, 4 on and 4 off');
  choose('#custom-length', '5');
  assert.equal($$('[data-custom-day]').length, 5);
  click($('[data-custom-day="1"]'));
  assert.equal($('[data-custom-day="1"]').getAttribute('aria-pressed'), 'false', 'day 2 is off');
  assert.match($('[data-custom-day="1"]').textContent, /Off/, 'it says Off, not only a colour');
  assert.match($('[data-custom-day="0"]').textContent, /On/);
  click($('#custom-save'));
  assert.match($('#custom-message').textContent, /today is/, 'today must be chosen first');
  choose('#custom-today', '2');
  click($('#custom-save'));
  assert.equal(daysOff().roster.days, '10110');
  assert.match($('.days-off-group').textContent, /Today is day 2 of 5: a day off/);
  choose('#roster-pattern', 'weekly');
  click($('[data-weekday="6"]'));
  assert.deepEqual(daysOff().roster, { pattern: 'weekly', daysOff: [6] }, 'Sunday off');
  assert.equal($('[data-weekday="6"]').getAttribute('aria-pressed'), 'false');
  assert.match($('[data-weekday="6"]').textContent, /Off/);
  choose('#roster-pattern', '');
  dom.window.location.hash = '';
  await sleep(30);
});

/**
 * Gives the fake browser web push, as a phone's browser has; returns the subscription's address.
 * Subscribing and unsubscribing take `delayMs`, as a real phone takes a few seconds.
 */
function fakeWebPush(delayMs = 0) {
  const endpoint = 'https://push.example.test/phone-1';
  let subscribed = null;
  const subscription = {
    endpoint,
    toJSON: () => ({ endpoint, keys: { p256dh: 'key-p', auth: 'key-a' } }),
    unsubscribe: async () => {
      await sleep(delayMs);
      subscribed = null;
      return true;
    },
  };
  const registration = {
    pushManager: {
      subscribe: async () => {
        await sleep(delayMs);
        return (subscribed = subscription);
      },
      getSubscription: async () => subscribed,
    },
  };
  dom.window.PushManager = function PushManager() {};
  dom.window.Notification = { requestPermission: async () => 'granted' };
  Object.defineProperty(dom.window.navigator, 'serviceWorker', {
    configurable: true,
    value: {
      register: async () => registration,
      ready: Promise.resolve(registration),
      getRegistration: async () => registration,
    },
  });
  return endpoint;
}

test('Settings: part time, weekday shifts and the Guideline of the day reminder (GD-11 to GD-23)', async () => {
  dom.window.location.hash = '#settings/notifications';
  await sleep(30);
  const choose = (selector, value) => {
    const select = $(selector);
    select.value = value;
    select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  };
  const session = () => JSON.parse(dom.window.localStorage.getItem('eas-cpg-tracker-v2'));
  const daysOff = () => JSON.parse(session().s['study-days-off'].n);
  const reminder = () => JSON.parse(session().s['guideline-of-day-reminder'].n);
  const group = () => $('.settings-notify');
  assert.match(group().textContent, /This browser can’t show notifications/);
  choose('#roster-pattern', '4:4');
  choose('#roster-shift', 'green');
  choose('#roster-part-time', '2');
  assert.equal(daysOff().roster.partTimeOff, 2, 'part time: day 2 not worked (GD-17)');
  choose('#roster-shift', 'red');
  assert.equal(daysOff().roster.partTimeOff, 2, 'kept when the shift changes');
  const endpoint = fakeWebPush(100);
  dom.window.location.hash = '';
  await sleep(30);
  dom.window.location.hash = '#settings/notifications';
  await sleep(30);
  click($('#reminder-switch'));
  await sleep(10);
  const busyButton = $('#reminder-switch');
  assert.equal(busyButton.getAttribute('aria-busy'), 'true');
  assert.equal(busyButton.getAttribute('aria-checked'), 'true', 'it moves at once (SR-M)');
  assert.match(busyButton.textContent, /On$/, 'and says On');
  click(busyButton);
  await sleep(350);
  assert.equal(reminder().on, true, 'a second tap while busy does not turn it off');
  assert.equal(database.pushSubscriptions[endpoint].user_id, SAM.userId, 'this phone is saved');
  assert.equal($('#reminder-switch').disabled, false);
  assert.equal($('#reminder-switch').getAttribute('aria-checked'), 'true');
  assert.match(
    group().textContent,
    /Reminder on\. Next one: .+ at \d\d:\d\d\./,
    'confirms with the next reminder (GD-44)',
  );
  choose('#reminder-after-start', '120');
  assert.doesNotMatch(group().textContent, /Reminder on\./, 'only straight after turning on');
  assert.match(group().textContent, /Next reminder: .+ at \d\d:\d\d\./, 'kept up to date');
  const shifts = $('.reminder-shifts').textContent;
  assert.match(shifts, /Day 1: 06:00 to 18:00, reminder 08:00/);
  assert.match(shifts, /Day 3: 18:00 to 06:00, reminder 20:00/);
  assert.equal($('#reminder-after-start').value, '120', '2 hours in by default (GD-19)');
  choose('#reminder-after-start', '240');
  assert.equal(reminder().afterStart, 240, 'chosen time into the shift (GD-42)');
  assert.match($('.reminder-shifts').textContent, /Day 1: 06:00 to 18:00, reminder 10:00/);
  assert.match($('.reminder-shifts').textContent, /Day 3: 18:00 to 06:00, reminder 22:00/);
  choose('#reminder-after-start', '120');
  assert.doesNotMatch(shifts, /Day 2:/, 'not on the part-time day');
  click($('[data-reminder-day-off="6"]'));
  assert.deepEqual(reminder().daysOff, [6], 'Day off 2 (GD-23)');
  choose('#reminder-off-time', '09:00');
  assert.equal(reminder().offTime, '09:00');
  choose('#roster-pattern', 'weekly');
  click($('[data-weekday="6"]'));
  choose('[data-weekly-shift="2"]', 'late');
  assert.deepEqual(daysOff().roster, { pattern: 'weekly', daysOff: [6], lateDays: [2] });
  assert.match($('.reminder-shifts').textContent, /Wednesday: 16:30 to 00:30, reminder 18:30/);
  click($('#reminder-switch'));
  await sleep(10);
  assert.equal($('#reminder-switch').getAttribute('aria-checked'), 'false', 'off at once (SR-M)');
  await sleep(350);
  assert.equal(reminder().on, false);
  assert.equal(database.pushSubscriptions[endpoint], undefined, 'this phone is removed');
  assert.doesNotMatch(group().textContent, /Next reminder/, 'none while off');
  // On for the account from another phone, but this one was never set up (GD-46).
  const { saveReminderSettings, checkThisPhone, savedReminderSettings } =
    await import('../src/reminderState.js');
  saveReminderSettings({ ...savedReminderSettings(), on: true });
  dom.window.location.hash = '';
  await sleep(30);
  dom.window.location.hash = '#settings/notifications';
  await sleep(60);
  assert.equal($('#reminder-switch').getAttribute('aria-checked'), 'false');
  assert.match(group().textContent, /on for your account, but not on this phone yet/);
  click($('#reminder-switch'));
  await sleep(350);
  assert.equal($('#reminder-switch').getAttribute('aria-checked'), 'true');
  // Lost by the database: opening the app sends it again.
  delete database.pushSubscriptions[endpoint];
  await checkThisPhone(() => {});
  assert.ok(database.pushSubscriptions[endpoint], 'sent again');
  // With another phone still set up, turning it off here leaves that one on.
  database.pushSubscriptions['https://push.example.test/phone-2'] = {
    ...database.pushSubscriptions[endpoint],
  };
  click($('#reminder-switch'));
  await sleep(350);
  assert.equal(reminder().on, true, 'still on for the other phone');
  assert.equal($('#reminder-switch').getAttribute('aria-checked'), 'false', 'off here');
  delete database.pushSubscriptions['https://push.example.test/phone-2'];
  saveReminderSettings({ ...savedReminderSettings(), on: false });
  choose('#roster-pattern', '');
  delete dom.window.PushManager;
  dom.window.location.hash = '';
  await sleep(30);
});

test('Settings: the reminder says to tap Allow, shows where to allow blocked notifications and turns on once allowed (GD-39 to GD-41)', async () => {
  dom.window.location.hash = '#settings/notifications';
  await sleep(30);
  const choose = (selector, value) => {
    const select = $(selector);
    select.value = value;
    select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  };
  const session = () => JSON.parse(dom.window.localStorage.getItem('eas-cpg-tracker-v2'));
  const reminder = () => JSON.parse(session().s['guideline-of-day-reminder'].n);
  const group = () => $('.settings-notify');
  const endpoint = fakeWebPush();
  // The phone's answer to its question, and the permission it then has.
  let answer = 'default';
  const permission = { value: 'default' };
  dom.window.Notification = {
    get permission() {
      return permission.value;
    },
    requestPermission: async () => (permission.value = answer),
  };
  dom.window.location.hash = '#settings';
  await sleep(30);
  dom.window.location.hash = '#settings/notifications';
  await sleep(30);
  assert.match(group().textContent, /Set your roster below to turn it on/, 'GD-11');
  assert.equal($('#reminder-switch').disabled, true);
  choose('#roster-pattern', '4:4');
  choose('#roster-shift', 'green');
  assert.match(
    group().textContent,
    /your phone may ask to show notifications:\s+tap Allow/,
    'GD-39',
  );
  click($('#reminder-switch'));
  await sleep(600);
  assert.match(
    group().textContent,
    /weren’t allowed\. Tap the switch again/,
    'question closed (GD-40)',
  );
  answer = 'denied';
  click($('#reminder-switch'));
  await sleep(600);
  assert.match(group().textContent, /Notifications are blocked for this app/);
  assert.ok($('.permission-steps .address-bar'), 'the address bar picture');
  assert.match(
    $('.permission-steps').textContent,
    /Come back here: the reminder turns on by itself/,
  );
  assert.equal(reminder().on, false);
  answer = 'granted'; // allowed in the phone's settings
  permission.value = answer;
  dom.window.document.dispatchEvent(new dom.window.Event('visibilitychange'));
  await sleep(600);
  assert.equal(reminder().on, true, 'turned on by itself once allowed (GD-41)');
  assert.equal(database.pushSubscriptions[endpoint].user_id, SAM.userId);
  assert.equal($('.permission-steps'), null);
  click($('#reminder-switch'));
  await sleep(600);
  assert.equal(reminder().on, false);
  choose('#roster-pattern', '');
  delete dom.window.PushManager;
  dom.window.location.hash = '';
  await sleep(30);
});

test('the Data tab of Settings shows the streak and study stats', async () => {
  dom.window.location.hash = '#stats';
  await sleep(30);
  assert.equal($('.settings-tab[aria-current="page"]').textContent, 'Data');
  assert.equal($('.stats-streak__count').textContent, '1 day');
  assert.equal($$('.activity__day--done').length, 1, "today's quiz day is filled in");
  assert.ok($$('.stat-tile__label').some((label) => label.textContent === 'Perfect scores'));
  click($('.settings-tab[href="#settings"]'));
  dom.window.location.hash = '#settings';
  await sleep(30);
  assert.ok($('.settings-nav'), 'the General tab has the settings');
  dom.window.location.hash = '';
  await sleep(30);
});

test('on the demo tracker a double tap on the rat switches the streak off and on', async () => {
  const { state } = await import('../src/state.js');
  const { renderList } = await import('../src/views/listView.js');
  const realLabel = state.label;
  const wasAccount = state.isAccount;
  // The demo is not an account: it keeps nothing and sends nothing.
  [state.label, state.isAccount] = [' Demo ', false];
  renderList();
  click($('button.streak-button'));
  click($('button.streak-button'));
  assert.equal($('.streak-button--active'), null, 'the first double tap makes the rat sad');
  assert.equal($('.streak-button').textContent.trim(), '0');
  click($('button.streak-button'));
  click($('button.streak-button'));
  assert.equal($('.streak-celebration__number--new').textContent, '1', 'the second powers up');
  click($('.streak-celebration__button'));
  click($('button.streak-button'));
  await sleep(DOUBLE_TAP_MS + 50);
  assert.equal(dom.window.location.hash, '#stats', 'a single tap still opens the Data tab');
  const kept = JSON.parse(dom.window.localStorage.getItem('eas-cpg-tracker-v2'));
  assert.deepEqual(kept.s, {}, 'demo edits are not kept on the phone');
  const { syncNow } = await import('../src/sync.js');
  const { saveSession } = await import('../src/state.js');
  const sentBefore = requests.length;
  await syncNow();
  const sent = requests.slice(sentBefore);
  assert.equal(sent.length, 0, 'nor sent');
  [state.label, state.isAccount] = [realLabel, wasAccount];
  saveSession();
  dom.window.location.hash = '';
  await sleep(30);
  assert.ok($('a.streak-button'), 'other trackers keep the plain link');
});

test('the demo has the Mentoring tab, which says mentoring needs an account (MS-AF)', async () => {
  const { state, saveSession } = await import('../src/state.js');
  const { renderList } = await import('../src/views/listView.js');
  const [realLabel, wasAccount] = [state.label, state.isAccount];
  [state.label, state.isAccount] = [' Demo ', false];
  renderList();
  const tabs = $$('.tab-bar a').map((tab) => tab.textContent.trim());
  assert.deepEqual(
    tabs,
    ['Guidelines', 'Activities', 'Skills', 'Mentoring'],
    'everyone has Skills and Mentoring',
  );
  click($('.tab-bar a[href="#mentoring"]'));
  dom.window.location.hash = '#mentoring';
  await sleep(30);
  assert.match($('.mentoring-demo-screen').textContent, /needs an account/);
  assert.ok($('.demo-banner [data-action="get-the-app"]'), 'Get the app is offered');
  assert.equal($('.tab-bar [aria-current="page"]').textContent, 'Mentoring');
  [state.label, state.isAccount] = [realLabel, wasAccount];
  saveSession();
  dom.window.location.hash = '';
  await sleep(30);
  assert.ok($('.tab-bar a[href="#mentoring"]'), 'an account’s tab opens the mentoring space');
});

test('the report button shows on every screen and describes what is on it', async () => {
  const { reportContext } = await import('../src/report.js');
  assert.equal($('#report-footer').hidden, false);
  assert.equal($('#report-footer').textContent.trim(), 'Report a mistake or request');
  assert.doesNotMatch(doc.documentElement.innerHTML, /klapaukh@/, 'no whole address in the page');
  assert.deepEqual(reportContext().lines, ['Screen: Guideline list']);
  dom.window.location.hash = '#cpg-3-8';
  await sleep(30);
  assert.equal(reportContext().title, 'CPG EAS 3.8 Ventricular Tachycardia');
  const named = {
    activities: 'Activities',
    'pick-guideline': 'Pick the guideline',
    'medicine-test': 'Medicine test',
    'draw-up': 'Draw up the dose',
    stats: 'Settings, Data',
    'settings/people': 'Settings, People',
    'scenario-netball-ankle': 'Verbal scenario: Netball ankle',
  };
  for (const [hash, screen] of Object.entries(named)) {
    dom.window.location.hash = `#${hash}`;
    await sleep(30);
    assert.deepEqual(reportContext().lines, [`Screen: ${screen}`], `#${hash} is named`);
  }
  dom.window.location.hash = '#medicine-test';
  await sleep(30);
  click($('[data-action="test-start"]'));
  assert.match(reportContext().title, /^Medicine test, \w+/, 'a running test names the medicine');
  assert.match(reportContext().lines.join('\n'), /question 1 of \d+\nQuestion: /);
  click($('[data-action="test-end"]:not(.back-link)'));
  dom.window.location.hash = '';
  await sleep(30);
});

async function checkAgain() {
  const { state } = await import('../src/state.js');
  state.lastUpdateCheckAt = 0;
  doc.dispatchEvent(new dom.window.Event('visibilitychange'));
  await sleep(30);
}

test('the list footer shows the export date, the last check and the study-aid notice', () => {
  const footer = $('.app-footer').textContent;
  assert.ok(footer.includes(`Guidelines exported ${documentInfo.exportedOn}`));
  assert.doesNotMatch($('.update-checked-time').textContent, /not yet/);
  assert.match(footer, /Study aid only/);
  assert.equal($('.ai-notice'), null, 'the AI notice is not on the list (UR-R)');
  assert.equal($('#update-banner').hidden, true);
});

test('newer guidelines show the banner; Update now downloads every file, then reloads', async () => {
  published.guidelinesExportedOn = '01.01.2099';
  await checkAgain();
  assert.equal($('#update-banner').hidden, false);
  assert.match($('#update-banner').textContent, /New guidelines are ready/);
  fileDownloadsWork = false;
  click($('[data-action="apply-update"]'));
  await sleep(30);
  assert.match($('#update-banner').textContent, /Couldn’t download the update/);
  fileDownloadsWork = true;
  const realLocation = globalThis.location;
  let reloads = 0;
  globalThis.location = { reload: () => reloads++ };
  click($('[data-action="apply-update"]'));
  await sleep(30);
  globalThis.location = realLocation;
  assert.equal(reloads, 1);
  assert.ok(published.files.every((path) => fileRequests.includes(path)));
  published.guidelinesExportedOn = '24.09.2026';
  await checkAgain();
  assert.equal($('#update-banner').hidden, true);
});

test('a changed guideline is tagged Updated until it is opened', async () => {
  const { state } = await import('../src/state.js');
  state.updatedGuidelineIds.add('cpg-2-1');
  dom.window.location.hash = '#queue';
  await sleep(30);
  dom.window.location.hash = '';
  await sleep(30);
  assert.equal($$('.updated-tag').length, 1);
  dom.window.location.hash = '#cpg-2-1';
  await sleep(30);
  dom.window.location.hash = '';
  await sleep(30);
  assert.equal($$('.updated-tag').length, 0);
});

test('the sign-in screen opened from the demo has a back link, and an account replaces the demo', async () => {
  dom.window.location.hash = '#settings';
  await sleep(30);
  click($('[data-action="account-sign-out"]'));
  await sleep(30);
  assert.equal($('[data-action="back-to-tracker"]'), null, 'nothing is open behind sign-in');
  assert.equal(dom.window.localStorage.getItem('eas-cpg-tracker-v2'), null);
  click($('[data-action="open-demo"]'));
  await sleep(30);
  assert.equal($('[data-action="switch-tracker"]').textContent.trim(), 'I already have an account');
  click($('[data-action="switch-tracker"]'));
  assert.ok($('#email-sign-in-form'));
  assert.match($('[data-action="back-to-tracker"]').textContent, /Back to demo/);
  click($('[data-action="back-to-tracker"]'));
  assert.ok($('.home-header'), 'back on the list');
  click($('[data-action="switch-tracker"]'));
  await signIn(SAM, 'not-a-password');
  assert.ok($('.warning-message'));
  assert.ok($('[data-action="back-to-tracker"]'), 'a wrong password keeps the back link');
  await signIn(KIM);
  assert.ok($('.home-header'), 'the account opens on Guidelines');
  const saved = JSON.parse(dom.window.localStorage.getItem('eas-cpg-tracker-v2'));
  assert.equal(saved.c, KIM.userId, 'the account replaced the demo on this phone');
  dom.window.location.hash = '#settings';
  await sleep(30);
  assert.match($('.settings-screen').textContent, /Kim/, 'the account name is on Settings');
  click($('[data-action="account-sign-out"]'));
  await sleep(30);
  await signIn(SAM); // back to Sam's account for the tests that follow
});

test('the old in-app jobs list is gone: #jobs shows the guideline list (AJ-L)', async () => {
  dom.window.location.hash = '#jobs';
  await sleep(30);
  assert.ok($('.home-header .guideline-row') || $('.guideline-row'));
  dom.window.location.hash = '';
  await sleep(30);
});

test('Scenarios open from Activities; a guideline opened from one links back to it', async () => {
  dom.window.location.hash = '#activities';
  await sleep(30);
  assert.ok($('.activity-row[href="#scenarios"]'), 'Scenarios is in Activities');
  dom.window.location.hash = '#scenarios';
  await sleep(30);
  // SC-X: no full list; learners pick Level 1 to 5 and see at most two scenarios not yet run.
  const levelChips = $$('[data-action="scenario-level"]');
  assert.deepEqual(
    levelChips.map((chip) => chip.textContent),
    ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5'],
    'learners see numbered levels, not practice levels',
  );
  assert.equal(levelChips[0].getAttribute('aria-pressed'), 'true', 'Level 1 until a run says');
  assert.equal($$('.scenario-row').length, 2, 'two scenarios up next, no more');
  assert.deepEqual(
    $$('.scenario-row b').map((title) => title.textContent),
    ['Netball ankle', 'Chest pain mowing the lawns'],
    'the benchmark set comes first, in order',
  );
  assert.match($('.scenario-level-progress').textContent, /Level 1: 0 of \d+\s+done/);
  assert.ok(!$('.scenario-progress'), 'no progress until something is run');
  // A manager's recommendation sits on top until it is run (MV-S).
  const { state: appState } = await import('../src/state.js');
  appState.entries['recommended-scenarios'] = {
    s: 'i',
    n: JSON.stringify([{ id: 'netball-ankle', at: Date.now() }]),
    t: Date.now(),
  };
  dom.window.dispatchEvent(new dom.window.HashChangeEvent('hashchange'));
  await sleep(30);
  assert.equal(
    $('.scenario-card--recommended .scenario-group-title').textContent,
    'Recommended by your manager',
  );
  assert.equal($('.scenario-card--recommended .scenario-row b').textContent, 'Netball ankle');
  delete appState.entries['recommended-scenarios'];
  dom.window.dispatchEvent(new dom.window.HashChangeEvent('hashchange'));
  await sleep(30);
  assert.ok(!$('.scenario-card--recommended'));
  assert.ok(!$('#scenario-set-choice') && !$('#scenario-theme-choice'), 'no list filters');
  click($('[data-action="scenario-level"][data-value="paramedic"]'));
  assert.equal($$('.scenario-row b')[0].textContent, 'STEMI that arrests');
  assert.equal($$('.scenario-row').length, 2);
  dom.window.location.hash = '#scenario-long-lie';
  await sleep(30);
  assert.equal($('.scenario-title').textContent, 'Long lie');
  const heads = $$('.scenario-vitals th').map((cell) => cell.textContent);
  assert.deepEqual(heads, ['GCS', 'RR', 'SpO₂', 'HR', 'BP', 'Temp', 'BGL', 'Pain']);
  assert.equal($$('.scenario-vitals tbody td')[4].textContent, '168/92');
  assert.equal($$('.scenario-guideline').length, 4);
  assert.equal($('.scenario-guideline').getAttribute('href'), '#cpg-13-3');
  // A "Suits …" pill follows when editors have set the levels (content/scenario-edits.js).
  assert.match(
    $('.scenario-tags').textContent.trim().replace(/\s+/g, ' '),
    /^Common presentation Single patient( Suits .+)?$/,
  );
  assert.equal($$('.scenario-outcomes li').length, 3, 'the intended outcomes are in the intention');
  const facts = $('.scenario-give-if-asked').closest('details');
  assert.ok(!facts.open, 'the give-if-asked facts are folded for the mentor');
  assert.match(facts.textContent, /Level 1: give freely/);
  assert.equal($$('.scenario-give-if-asked li').length, 3);
  const cards = $('.scenario-variations').closest('details');
  assert.ok(!cards.open, 'the variation cards are folded for the mentor');
  assert.match(cards.querySelector('summary').textContent, /Ways to vary it \(2\)/);
  assert.match($('.scenario-variations li').textContent, /Severity\s*· Levels 3, 4/);
  click($('[data-action="scenario-finish"]'));
  assert.equal($$('.scenario-guide li').length, 4, 'the PEARLS guide has four steps');
  assert.equal($$('.scenario-outcome').length, 6, 'one rating row per competency (SC-R)');
  assert.match($('.scenario-debrief').textContent, /What this scenario emphasises/);
  assert.equal($('#scenario-debrief-level').value, '', 'no level until a run has saved one');
  $('#scenario-debrief-level').value = 'grad';
  $('input[name="rating-0"][value="3"]').checked = true;
  $('input[name="rating-1"][value="1"]').checked = true; // the other four are left blank
  $$('input[name="struggled"]')[0].checked = true;
  $('#scenario-debrief-delta').value = 'Slow to check for a pressure injury';
  $('#scenario-debrief-takeaway').value = 'Ask why they fell first';
  const { state } = await import('../src/state.js');
  delete state.entries['study-streak']; // so the run is today's first activity
  click($('[data-action="scenario-finish-save"]'));
  assert.ok($('.streak-celebration'), 'a scenario run lights the streak, like a quiz');
  click($('.streak-celebration__button'));
  assert.match($('#scenario-queue-message').textContent, /^Run saved\. Score 67%\./);
  assert.ok(!$('#scenario-debrief-delta'), 'the form closes');
  const debrief = $('.scenario-screen').textContent;
  assert.match(debrief, /Slow to check for a pressure injury/);
  assert.match(debrief, /Ask why they fell first/);
  assert.match(debrief, /Score: 67% \(/);
  assert.match(debrief, /Structured assessment: Independent/);
  assert.match(debrief, /Learner’s level\s*Level 2/);
  assert.ok($('#scenario-what-next [data-action="scenario-run-again"]'), 'Run it again is offered');
  const nextLinks = $$('#scenario-what-next a').map((link) => link.getAttribute('href'));
  assert.equal(nextLinks.length, 3, 'Next scenario, All scenarios and Activities home');
  assert.match(nextLinks[0], /^#scenario-(?!long-lie)/, 'the next one up, not the same one');
  assert.deepEqual(nextLinks.slice(1), ['#scenarios', '#activities']);
  assert.ok(!$('[data-action="scenario-finish"]'), 'no Finish straight after the save');
  click($('[data-action="scenario-run-again"]'));
  assert.ok($('[data-action="scenario-finish"]'), 'Run it again shows the scenario with Finish');
  assert.ok(!$('#scenario-what-next'));
  dom.window.location.hash = '#scenarios';
  await sleep(30);
  assert.equal(
    $('[data-action="scenario-level"][aria-pressed="true"]').textContent,
    'Level 2',
    'the screen opens on the level of the last run',
  );
  assert.match($('.scenario-level-progress').textContent, /Level 2: 1 of \d+\s+done/);
  const doneFold = $$('.scenario-fold').find((fold) => /Done \(1\)/.test(fold.textContent));
  assert.match(
    doneFold.querySelector('.scenario-run').textContent,
    /· 67%$/,
    'done, with its score',
  );
  assert.ok(
    !$$('.scenario-card .scenario-row b').some((title) => title.textContent === 'Long lie'),
    'a run scenario is no longer up next',
  );
  const progress = $$('.scenario-progress tr').map((row) =>
    [...row.children].map((cell) => cell.textContent.trim()).join(' | '),
  );
  assert.ok(progress.includes('Common presentation | 1 of 23 | 67%'), progress.join(' / '));
  dom.window.location.hash = '#scenario-long-lie';
  await sleep(30);
  assert.ok(!$('#scenario-what-next'), 'what next is shown once, straight after the save');
  click($('[data-action="scenario-finish"]'));
  assert.equal($('#scenario-debrief-level').value, 'grad', 'the next debrief starts on it');
  click($('[data-action="scenario-finish-cancel"]'));
  dom.window.location.hash = '#cpg-13-3';
  await sleep(30);
  assert.equal($('.back-link').textContent, '‹ Back to verbal scenario: Long lie');
  assert.equal($('.back-link').getAttribute('href'), '#scenario-long-lie');
  dom.window.location.hash = '#cpg-1-2'; // not one of the scenario's guidelines
  await sleep(30);
  assert.equal($('.back-link').textContent, '‹ All guidelines');
  dom.window.location.hash = '#cpg-13-3';
  await sleep(30);
  assert.equal($('.back-link').textContent, '‹ All guidelines', 'the link back is forgotten');
  assert.ok(
    $$('.quiz-link.family--scenarios').some(
      (link) =>
        link.getAttribute('href') === '#scenario-long-lie' && link.textContent.includes('Long lie'),
    ),
    'a guideline page lists the verbal scenarios that use it (AC-F)',
  );
  assert.equal($('.scenario-links__title').textContent, 'Verbal scenarios with this guideline');
  dom.window.location.hash = '#scenario-transmission-gully-crash';
  await sleep(30);
  assert.equal($$('.scenario-patient').length, 3, 'each patient of a multi-patient scenario');
  dom.window.location.hash = '';
  await sleep(30);
});
