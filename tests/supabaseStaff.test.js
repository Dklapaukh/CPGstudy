// Tests for the manager, editor and copy parts of Supabase (feature 25): the manager page's
// numbers from database rows, who the viewer is, the editor's edit checks and the Edits copy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  statsFromSupabase,
  viewerRole,
  quizScore,
  scenarioRecord,
  flashcardNumbers,
  UNNAMED,
} from '../src/manager/supabaseStats.js';
import { isStorableEdit, editsFromRows } from '../src/editor/supabaseEdits.js';
import { nobodyYetHtml, mentorsSectionHtml } from '../src/manager/supabaseView.js';
import { editRowsOf, sqlFiles } from '../scripts/sheet-to-supabase.js';

const people = [
  { id: 'ann', name: 'Ann' },
  { id: 'ben', name: '' },
];

test('entries become the manager page’s numbers, one tracker per person', () => {
  const entries = [
    { user_id: 'ann', id: '1.1', s: 'c', n: '', t: 5 },
    { user_id: 'ann', id: '1.2', s: 'i', n: '', t: 9 },
    { user_id: 'ann', id: 'marked-1.1', s: 'i', n: '4', t: 4 },
    { user_id: 'ann', id: 'quiz-order-1.1', s: 'i', n: '{"best":80,"at":3}', t: 3 },
    { user_id: 'ann', id: 'quiz-settings', s: 'i', n: '{"a":[1,2,3,4,5,6]}', t: 2 },
    { user_id: 'ann', id: 'quiz-14.3', s: 'i', n: '{"dose":[20,2,250,1,0,19]}', t: 2 },
    {
      user_id: 'ann',
      id: 'scenario-run-s1',
      s: 'i',
      n: '{"count":3,"runs":[{"at":7,"rated":"competencies","ratings":[3,9],"struggled":["1.1",2]}]}',
      t: 7,
    },
    { user_id: 'someone-else', id: '1.3', s: 'c', n: '', t: 99 },
  ];
  const historyRows = [
    { user_id: 'ann', entry_id: '1.1', value: 'c', at: '5', source: '' },
    { user_id: 'ben', entry_id: 'quiz-order-1.1', value: '80', at: 6, source: 'back-fill' },
    { user_id: 'ben', entry_id: 'scenario-run-s1', value: '', at: 8, source: '' },
    { user_id: 'nobody', entry_id: '1.1', value: 'c', at: 1, source: '' },
  ];
  const { trackers, history } = statsFromSupabase(people, entries, historyRows);
  assert.equal(trackers.length, 2);
  const [ann, ben] = trackers;
  assert.equal(ann.label, 'Ann');
  assert.equal(ben.label, UNNAMED, 'a person with no name yet still shows');
  assert.deepEqual(ann.statuses, { 1.1: 'c' }, 'incomplete guidelines are not listed');
  assert.deepEqual(ann.marked, { 1.1: 4 });
  assert.deepEqual(ann.quizzes, { 1.1: { best: 80, at: 3, last: 80, lastAt: 3 } });
  assert.deepEqual(ann.flashcards, { 14.3: [[20, 2]] }, 'settings are not flashcards');
  assert.deepEqual(ann.scenarios.s1, {
    count: 3,
    runs: [{ at: 7, rated: 'competencies', ratings: [3, null], struggled: ['1.1'] }],
  });
  assert.equal(ann.lastActive, 9);
  assert.equal(ben.lastActive, 0);
  assert.deepEqual(history, [
    [0, '1.1', 'c', 5, 0],
    [1, 'quiz-order-1.1', 80, 6, 1],
    [1, 'scenario-run-s1', null, 8, 0],
  ]);
});

test('notes that are not JSON give no numbers', () => {
  assert.equal(quizScore('typed by hand'), null);
  assert.deepEqual(scenarioRecord('oops'), { count: 0, runs: [] });
  assert.deepEqual(flashcardNumbers('[1,2]'), []);
});

test('the viewer is a manager or neither, never a mentor (MV-N); the owner can be either', () => {
  assert.deepEqual(viewerRole([{ role: 'manager' }]), {
    isManager: true,
    isOwner: false,
    role: 'manager',
  });
  assert.equal(viewerRole([]).role, '');
  assert.deepEqual(viewerRole([{ role: 'owner' }]), {
    isManager: false,
    isOwner: true,
    role: '',
  });
});

test('a mentor is sent to the mentoring space; the owner links anyone (MV-N)', () => {
  assert.match(nobodyYetHtml('Kim', false, false), /href="mentoring\.html"/);
  assert.match(nobodyYetHtml('Rua', true, false), /nobody is in your team/);
  assert.match(nobodyYetHtml('Dee', true, true), /nobody else has an account/);
  const people = [
    { id: 'a', label: 'Ann' },
    { id: 'b', label: 'Ben' },
  ];
  assert.match(mentorsSectionHtml(people, [], '', true), /Nobody has a mentor yet/);
  assert.match(mentorsSectionHtml(people, [], ''), /Nobody in your team/);
});

test('an edit is kept only with a good id, as an object or null, and not too long', () => {
  assert.equal(isStorableEdit('q|1.1|3', { kind: 'q' }), true);
  assert.equal(isStorableEdit('q|1.1|3', null), true, 'null removes it');
  assert.equal(isStorableEdit('bad id', { kind: 'q' }), false);
  assert.equal(isStorableEdit('q', ['list']), false);
  assert.equal(isStorableEdit('q', { text: 'x'.repeat(20000) }), false);
  assert.deepEqual(editsFromRows([{ id: 'a', edit: { x: 1 } }]), { a: { x: 1 } });
});

test('the Edits tab is copied when present, replacing the edits table', () => {
  const { rows, skipped } = editRowsOf([
    ['ID', 'Edit', 'Editor', 'Updated'],
    ['q|1', '{"kind":"q"}', 'Eve', '2026-11-20T01:02:03.000Z'],
    ['bad id', '{"kind":"q"}', 'Eve', ''],
    ['q|2', 'not json', 'Eve', ''],
    ['', '', '', ''],
  ]);
  assert.deepEqual(rows, [['q|1', '{"kind":"q"}', '2026-11-20T01:02:03.000Z']]);
  assert.equal(skipped, 2);
  const base = { trackers: [], entries: [], history: [] };
  assert.doesNotMatch(sqlFiles(base)[0], /public\.edits/, 'no Edits file: edits left alone');
  const [withEdits] = sqlFiles({ ...base, edits: rows });
  assert.match(withEdits, /delete from public\.edits;/);
  assert.match(withEdits, /insert into public\.edits \(id, edit, updated_at\) values/);
});

test('Settings links to the staff pages only for the matching roles', async () => {
  const { staffPagesFor } = await import('../src/staffLinks.js');
  const names = (roles) => staffPagesFor(roles).map((page) => page.href);
  assert.deepEqual(names([]), []);
  assert.deepEqual(names(['manager']), ['manager.html']);
  assert.deepEqual(names(['owner']), ['manager.html'], 'the owner’s Roles cards are there');
  assert.deepEqual(names(['editor', 'manager']), ['manager.html', 'editor.html']);
});

test('a person page’s Roles card ticks their roles and the teams they are in, escaped (MV-R)', async () => {
  const { rolesCardHtml } = await import('../src/manager/supabaseView.js');
  const people = [
    { id: 'm', name: '<b>Mia</b>', email: 'mia@x.org', roles: ['manager', 'owner'], managers: [] },
    { id: 'a', name: 'Ann', email: 'ann@x.org', roles: ['editor'], managers: ['m'] },
    { id: 'b', name: '', email: 'ben@x.org', roles: [], managers: [] },
  ];
  const ann = rolesCardHtml(people[1], people, '');
  assert.ok(!ann.includes('<b>Mia</b>'), 'names are escaped');
  assert.match(ann, /checked data-change="set-role" data-person="a" data-role="editor"/);
  assert.match(ann, /checked data-change="set-team-member" data-person="a" data-manager="m"/);
  const ben = rolesCardHtml(people[2], people, '');
  assert.match(ben, /<input type="checkbox" data-change="set-team-member" data-person="b"/);
  const mia = rolesCardHtml(people[0], people, '');
  assert.ok(!mia.includes('data-change="set-team-member"'), 'not in their own team');
  assert.match(rolesCardHtml(people[1], people.slice(1), ''), /Nobody is a manager yet/);
});

test('the owner’s Delete account asks for the email first; home cards escape their text (MV-S)', async () => {
  const { deleteAccountHtml, homeCardsHtml } = await import('../src/manager/actionsView.js');
  assert.match(deleteAccountHtml('a@x.org', false, ''), /data-action="delete-open"/);
  const open = deleteAccountHtml('<a@x.org>', true, 'That is not their email.');
  assert.match(open, /id="delete-email"/);
  assert.match(open, /data-action="delete-account"/);
  assert.ok(!open.includes('<a@x.org>'), 'escaped');
  assert.match(open, /That is not their email/);
  const home = homeCardsHtml([{ href: '#team', title: 'Team', value: '<2>', note: 'n' }]);
  assert.match(home, /href="#team"/);
  assert.ok(!home.includes('<2>'));
});

test('a person’s Learn next list and recommendations are kept from their entries (MV-S)', () => {
  const { trackers } = statsFromSupabase(
    [{ id: 'u', name: 'U' }],
    [
      { user_id: 'u', id: 'review-queue', s: 'i', n: '[{"id":"cpg-1-1","done":true}]', t: 1 },
      { user_id: 'u', id: 'recommended-scenarios', s: 'i', n: '[{"id":"x","at":5}]', t: 1 },
    ],
    [],
  );
  assert.deepEqual(trackers[0].toLearn, [{ id: 'cpg-1-1', done: true }]);
  assert.equal(trackers[0].recommendedNote, '[{"id":"x","at":5}]');
});
