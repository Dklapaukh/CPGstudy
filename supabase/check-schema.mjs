// Checks supabase/schema.sql in an in-memory Postgres (PGlite) with stand-ins for Supabase's
// auth schema and roles: who may read and change what, newest edit wins, history rows, mentor
// codes and the manager page's numbers without notes.
// Not part of `npm run check`; GitHub runs it on every push (checks.yml). Run it after any
// change to schema.sql:
//   npm run check:schema
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { runForSaving } from '../src/scenarioLogic.js';

const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(`
  create role anon; create role authenticated;
  create schema auth; create schema extensions;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}',
    email text, encrypted_password text, email_confirmed_at timestamptz, updated_at timestamptz);
  create table auth.sessions (id uuid primary key default gen_random_uuid(), user_id uuid);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public, auth, extensions to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
  create schema vault; create view vault.decrypted_secrets as
    select 'reminder_secret_key' as name, 'the-key' as decrypted_secret;
  create schema net; create table net.calls (url text, headers jsonb);
  create function net.http_post(url text, headers jsonb, body jsonb, timeout_milliseconds int)
    returns bigint language sql as $$ insert into net.calls values (url, headers); select 1::bigint $$;
`);
// Entries from before feature 51 are still open in these checks; its own, at the end, lock them.
const OLD_LOCK = /timestamptz '[^']+' -- OLD_ENTRIES_LOCK_AT/;
const oldEntriesLockAt = (time) =>
  readFileSync(process.argv[2], 'utf8').replace(OLD_LOCK, `timestamptz '${time}' --`);
const schema = oldEntriesLockAt('2999-01-01');
await db.exec(schema);
await db.exec(schema); // running it twice is safe

const ids = {};
for (const [who, name] of [
  ['ann', 'Ann'],
  ['ben', 'Ben'],
  ['mgr', 'Mia'],
  ['ed', 'Eve'],
]) {
  const r = await db.query(
    `insert into auth.users (id, raw_user_meta_data, email) values (gen_random_uuid(), $1, $2) returning id`,
    [JSON.stringify({ name }), `${who}@example.org`],
  );
  ids[who] = r.rows[0].id;
}
const as = async (who, sql, params = []) => {
  await db.exec(
    `reset role; select set_config('request.jwt.claim.sub', '${who ? ids[who] : ''}', false); set role ${who ? 'authenticated' : 'anon'};`,
  );
  try {
    return (await db.query(sql, params)).rows;
  } finally {
    await db.exec('reset role');
  }
};
const fails = async (who, sql, params) => {
  await assert.rejects(as(who, sql, params));
};
const now = Date.now();

// Profiles made at sign-up
assert.equal((await as('ann', 'select name from profiles'))[0].name, 'Ann');
assert.equal((await as('ann', 'select * from profiles')).length, 1, 'only own profile');

// Saving: own only, newest wins, clock cut back
await as('ann', `insert into entries (id, s, n, t) values ('1.1', 'c', 'my note', $1)`, [now]);
await as(
  'ann',
  `insert into entries (id, s, n, t) values ('1.1', 'v', 'older', $1) on conflict (user_id, id) do update set s = excluded.s, n = excluded.n, t = excluded.t`,
  [now - 1000],
);
let rows = await as('ann', 'select * from entries');
assert.equal(rows[0].s, 'c', 'an older edit does not win');
await as('ann', `insert into entries (id, s, n, t) values ('2.1', 'v', '', $1)`, [now + 3600e3]);
rows = await as('ann', `select t from entries where id = '2.1'`);
assert.ok(Number(rows[0].t) <= now + 5 * 60e3 + 5000, 'clock ahead cut back');
await fails('ann', `insert into entries (user_id, id, s, n, t) values ($1, 'x', 'c', '', 1)`, [
  ids.ben,
]);
await fails('ann', `insert into entries (id, s, n, t) values ('bad id!', 'c', '', 1)`);
assert.equal((await as('ben', 'select * from entries')).length, 0, 'Ben cannot read Ann');
await fails(null, 'select * from entries');
await fails(null, `insert into entries (id, s, n, t) values ('1.1', 'c', '', 1)`);

// History from the trigger
await as('ann', `insert into entries (id, s, n, t) values ('quiz-order-1.1', 'i', $1, $2)`, [
  JSON.stringify({ best: 80, at: now - 5, last: 60, lastAt: now - 5 }),
  now,
]);
await as('ann', `update entries set n = $1, t = $2 where id = 'quiz-order-1.1'`, [
  JSON.stringify({ best: 80, at: now - 5, last: 90, lastAt: now }),
  now + 1,
]);
await as('ann', `insert into entries (id, s, n, t) values ('scenario-run-s1', 'i', $1, $2)`, [
  JSON.stringify({
    count: 2,
    runs: [
      { at: now, rated: 'competencies', ratings: [3, 3, null, 0], went: 'secret words' },
      { at: now - 9, ratings: [] },
    ],
  }),
  now,
]);
await as(
  'ann',
  `insert into entries (id, s, n, t) values ('quiz-order-x', 'i', 'typed by hand', $1)`,
  [now],
);
const history = await as('ann', 'select entry_id, value from history order by row_id');
assert.deepEqual(
  history.map((h) => `${h.entry_id}=${h.value}`),
  [
    '1.1=c',
    '2.1=v',
    'quiz-order-1.1=60',
    'quiz-order-1.1=90',
    'scenario-run-s1=',
    'scenario-run-s1=67',
  ],
);
assert.equal((await as('ben', 'select * from history')).length, 0);
await fails('ann', `insert into history (user_id, entry_id, at) values ($1, 'x', 1)`, [ids.ann]);

// Managers see their team's numbers, not notes
await db.query(`insert into roles values ($1, 'manager'), ($2, 'editor')`, [ids.mgr, ids.ed]);
await db.query(`insert into team_members values ($1, $2), ($1, $3)`, [ids.mgr, ids.ann, ids.ben]);
rows = await as('mgr', 'select * from viewer_entries() order by id');
assert.equal(rows.length, 5);
assert.equal(rows.find((r) => r.id === '1.1').n, '', 'guideline notes hidden');
const scenario = JSON.parse(rows.find((r) => r.id === 'scenario-run-s1').n);
assert.equal(JSON.stringify(scenario).includes('secret'), false, 'debrief words hidden');
// Scores are the person's own (MV-T): others see what was done and when, never how it went.
assert.deepEqual(scenario, { count: 2, runs: [{ at: now }, { at: now - 9 }] });
assert.deepEqual(Object.keys(JSON.parse(rows.find((r) => r.id === 'quiz-order-1.1').n)), [
  'lastAt',
]);
assert.equal((await as('mgr', 'select * from history')).length, 0, 'history holds scores');
const othersHistory = 'select entry_id, value from viewer_history() order by row_id';
assert.deepEqual(
  (await as('mgr', othersHistory)).map((h) => `${h.entry_id}=${h.value}`),
  ['1.1=c', '2.1=v', 'quiz-order-1.1=', 'quiz-order-1.1=', 'scenario-run-s1=', 'scenario-run-s1='],
);
assert.equal((await as('ben', othersHistory)).length, 0, 'Ben sees nobody');
assert.equal((await as('mgr', 'select * from entries')).length, 0, 'no direct reading');
assert.equal((await as('ben', 'select * from viewer_entries()')).length, 0, 'Ben sees nobody');
await fails('mgr', `insert into team_members values ($1, $2)`, [ids.mgr, ids.ed]);
await fails('ann', `insert into roles values ($1, 'manager')`, [ids.ann]);

// Mentors: code once, read only, removable
const code = (await as('ben', 'select new_mentor_code() as c'))[0].c;
assert.equal(
  (await as('ben', 'select add_mentor($1) as m', [code]))[0].m,
  null,
  'not your own code',
);
assert.equal((await as('ann', 'select add_mentor($1) as m', [code.toLowerCase()]))[0].m, 'Ben');
assert.equal((await as('ed', 'select add_mentor($1) as m', [code]))[0].m, null, 'used once');
assert.equal((await as('ben', 'select * from viewer_entries()')).length, 5, 'mentor sees mentee');
assert.equal((await as('ben', 'select * from profiles')).length, 2);
await fails('ed', `insert into mentor_links values ($1, $2)`, [ids.ed, ids.ann]);
await as('ann', 'delete from mentor_links where mentor_id = $1', [ids.ben]);
assert.equal((await as('ben', 'select * from viewer_entries()')).length, 0, 'removed');
await as('mgr', 'select assign_mentor($1, $2)', [ids.ben, ids.ann]);
assert.equal((await as('ben', 'select * from viewer_entries()')).length, 5, 'assigned by manager');
await fails('ed', 'select assign_mentor($1, $2)', [ids.ed, ids.ann]);
rows = await as('ann', 'select * from my_mentor_links()');
assert.deepEqual(
  rows.map((r) => `${r.name}:${r.relation}`),
  ['Ben:mentor'],
  'mentee sees mentor name',
);
assert.equal((await as('ben', 'select * from my_mentor_links()'))[0].relation, 'mentee');
assert.equal((await as('mgr', 'select * from team_mentor_links()')).length, 1);
assert.equal((await as('ann', 'select * from team_mentor_links()')).length, 0, 'managers only');
await fails('ann', 'select unassign_mentor($1, $2)', [ids.ben, ids.ann]);
// The shared mentoring space (feature 31): Ben mentors Ann
const pair = [ids.ben, ids.ann];
const addItem = (who, kind, body) =>
  as(
    who,
    `insert into mentoring_items (mentor_id, mentee_id, kind, body) values ($1, $2, $3, $4)
     returning id, created_by`,
    [...pair, kind, JSON.stringify(body)],
  );
const goal = (await addItem('ann', 'goal', { title: 'Airway' }))[0];
assert.equal(goal.created_by, ids.ann, 'the database names the writer');
await addItem('ben', 'mentor_note', { text: 'confidence' });
await fails(
  'ann',
  `insert into mentoring_items (mentor_id, mentee_id, kind) values ($1, $2,
  'mentor_note')`,
  pair,
);
assert.equal((await as('ben', 'select * from mentoring_items')).length, 2, 'mentor sees both');
assert.equal((await as('ann', 'select * from mentoring_items')).length, 1, 'mentee: no notes');
assert.equal((await as('ed', 'select * from mentoring_items')).length, 0, 'others see none');
await fails(
  'ed',
  `insert into mentoring_items (mentor_id, mentee_id, kind) values ($1, $2,
  'goal')`,
  pair,
);
await fails(
  'ed',
  `insert into mentoring_items (mentor_id, mentee_id, kind) values ($1, $2,
  'goal')`,
  [ids.ed, ids.ann],
);
await as(
  'ben',
  `update mentoring_items set done = true, created_by = $2, kind = 'resource'
  where id = $1`,
  [goal.id, ids.ben],
);
rows = await as('ann', 'select * from mentoring_items');
assert.deepEqual(
  [rows[0].done, rows[0].kind, rows[0].created_by, rows[0].updated_by],
  [true, 'goal', ids.ann, ids.ben],
  'either side changes an item; writer and kind stay',
);
await fails(
  'ann',
  `insert into mentoring_items (mentor_id, mentee_id, kind, body) values ($1,
  $2, 'goal', $3)`,
  [...pair, JSON.stringify({ text: 'x'.repeat(10001) })],
);
await addItem('ann', 'debrief_headings', { headings: ['What went well'] });
await fails(
  'ben',
  `insert into mentoring_items (mentor_id, mentee_id, kind) values ($1, $2,
  'debrief_headings')`,
  pair,
);
await fails(null, 'select * from mentoring_items');
await addItem('ann', 'structure', { title: 'Primary survey', text: 'DRSABCDE' });

// Guidelines to learn from a debrief (MS-P): own list, or the other person's of the link
const queueOf = async (who) =>
  JSON.parse((await as(who, `select n from entries where id = 'review-queue'`))[0]?.n || '[]').map(
    (item) => item.id,
  );
assert.equal((await as('ben', 'select add_to_learn($1, $2) n', [ids.ann, ['1.1', '2.1']]))[0].n, 2);
assert.equal((await as('ann', 'select add_to_learn($1, $2) n', [ids.ann, ['2.1', '3.1']]))[0].n, 1);
assert.deepEqual(await queueOf('ann'), ['1.1', '2.1', '3.1'], 'no repeats');
await as('ann', 'select add_to_learn($1, $2)', [ids.ben, ['4.1']]);
assert.deepEqual(await queueOf('ben'), ['4.1'], 'a mentee adds to their mentor’s list');
await as('ann', 'select add_to_learn($1, $2)', [ids.ann, ['5', '6', '7', '8', '9', '10']]);
await as('ann', 'select add_to_learn($1, $2)', [ids.ann, ['11', '12']]);
assert.equal((await queueOf('ann')).length, 10, 'at most 10 (MV-S)');
await fails('ed', 'select add_to_learn($1, $2)', [ids.ann, ['1.1']]);
await fails('ann', 'select add_to_learn($1, $2)', [ids.ann, ['bad id!']]);

await as('mgr', 'select unassign_mentor($1, $2)', [ids.ben, ids.ann]);
assert.equal((await as('ben', 'select * from viewer_entries()')).length, 0, 'unassigned');
assert.equal(
  Number((await db.query('select count(*) c from mentoring_items')).rows[0].c),
  0,
  'removing the link removes its space',
);
await as('mgr', 'select assign_mentor($1, $2)', [ids.ben, ids.ann]);

// A mentor saves a scenario run for their mentee (MV-M): only their mentor, kept to 3 runs.
const menteeRun = (at, note = '') => JSON.stringify({ at, struggled: [], ratings: [3], note });
await fails('ed', 'select add_mentee_run($1, $2, $3)', [ids.ann, 'netball', menteeRun(1)]);
await fails('ann', 'select add_mentee_run($1, $2, $3)', [ids.ben, 'netball', menteeRun(1)]);
await fails('ben', 'select add_mentee_run($1, $2, $3)', [ids.ann, 'bad id!', menteeRun(1)]);
for (const at of [1, 2, 3, 4]) {
  await as('ben', 'select add_mentee_run($1, $2, $3)', [ids.ann, 'netball', menteeRun(at)]);
}
// Sent again after a lost reply, a run is still one (T11).
await as('ben', 'select add_mentee_run($1, $2, $3)', [ids.ann, 'netball', menteeRun(4)]);
const saved = JSON.parse(
  (await as('ann', `select n from entries where id = 'scenario-run-netball'`))[0].n,
);
assert.equal(saved.count, 4);
assert.deepEqual(
  saved.runs.map((run) => run.at),
  [4, 3, 2],
  'newest first, 3 kept',
);
const runRows = await db.query(
  `select count(*)::int c from history where user_id = $1 and entry_id = 'scenario-run-netball'`,
  [ids.ann],
);
assert.equal(runRows.rows[0].c, 4, 'each run is logged in history');
for (const at of [5, 6, 7]) {
  await as('ben', 'select add_mentee_run($1, $2, $3)', [
    ids.ann,
    'netball',
    menteeRun(at, 'x'.repeat(2000)),
  ]);
}
const big = (await as('ann', `select n from entries where id = 'scenario-run-netball'`))[0].n;
assert.ok(big.length <= 4500, 'old runs dropped to stay under the limit');
assert.equal(JSON.parse(big).runs.length, 2);

// Run codes (CS-B): anyone can save a run to someone who showed them their code.
const runCode = (await as('ann', 'select new_run_code() c'))[0].c;
assert.match(runCode, /^[A-HJKMNP-Z2-9]{6}$/);
assert.equal((await as('ed', 'select run_code_name($1) n', [runCode.toLowerCase()]))[0].n, 'Ann');
assert.equal((await as('ed', 'select run_code_name($1) n', ['ZZZZZZ']))[0].n, null, 'wrong code');
await fails(null, 'select run_code_name($1)', [runCode]);
await fails(null, 'select add_run_by_code($1, $2, $3)', [runCode, 'codes', menteeRun(1)]);
await fails('ed', 'select add_run_by_code($1, $2, $3)', [runCode, 'bad id!', menteeRun(1)]);
assert.equal(
  (await as('ed', 'select add_run_by_code($1, $2, $3) n', ['ZZZZZZ', 'codes', menteeRun(1)]))[0].n,
  null,
  'nothing saved with a wrong code',
);
for (const at of [1, 2]) {
  const named = await as('ed', 'select add_run_by_code($1, $2, $3) n', [
    runCode,
    'codes',
    menteeRun(at),
  ]);
  assert.equal(named[0].n, 'Ann', 'one code saves several runs');
}
const byCode = JSON.parse(
  (await as('ann', `select n from entries where id = 'scenario-run-codes'`))[0].n,
);
assert.equal(byCode.count, 2);
await fails('ed', 'select * from run_codes');
const newer = (await as('ann', 'select new_run_code() c'))[0].c;
assert.equal(
  (await db.query('select count(*)::int c from run_codes')).rows[0].c,
  1,
  'one code each',
);
if (newer !== runCode) {
  assert.equal(
    (await as('ed', 'select run_code_name($1) n', [runCode]))[0].n,
    null,
    'old code ends',
  );
}
await db.query(`update run_codes set expires_at = now() - interval '1 minute'`);
assert.equal((await as('ed', 'select run_code_name($1) n', [newer]))[0].n, null, 'expired code');

// Custom scenarios (CS-A): each person's own; editors see the suggested ones and decide.
const custom = (id, suggested = true) => [id, JSON.stringify({ id, title: id }), suggested];
const addCustom = 'insert into custom_scenarios (id, scenario, suggested) values ($1, $2, $3)';
await as('ann', addCustom, custom('fall-at-home-ab12'));
await as('ann', addCustom, custom('my-own-cd34', false));
await fails('ann', addCustom, custom('Bad Id!'));
await fails(null, addCustom, custom('anon-ef56'));
await fails('ben', 'insert into custom_scenarios (id, scenario, author_id) values ($1, $2, $3)', [
  'not-mine-gh78',
  '{}',
  ids.ann,
]);
await fails(
  'ann',
  `insert into custom_scenarios (id, scenario, status) values ('x-ij90', '{}', 'added')`,
);
assert.equal((await as('ann', 'select id from custom_scenarios')).length, 2, 'own scenarios');
assert.equal((await as('ben', 'select id from custom_scenarios')).length, 0, 'not others’');
assert.deepEqual(
  (await as('ed', 'select id from custom_scenarios')).map((row) => row.id),
  ['fall-at-home-ab12'],
  'editors see the suggested ones only',
);
const byId = await as('ben', 'select * from custom_scenarios_by_id($1)', [['my-own-cd34', 'nope']]);
assert.deepEqual(
  byId.map((row) => row.id),
  ['my-own-cd34'],
  'anyone signed in, by id',
);
await fails(null, 'select * from custom_scenarios_by_id($1)', [['my-own-cd34']]);
await as('ann', `update custom_scenarios set status = 'added'`).catch(() => {});
assert.equal(
  (await db.query(`select count(*)::int c from custom_scenarios where status = 'added'`)).rows[0].c,
  0,
  'authors cannot mark their own as added',
);
await fails('ann', 'select set_custom_scenario_status($1, $2)', ['fall-at-home-ab12', 'added']);
await fails('ed', 'select set_custom_scenario_status($1, $2)', ['my-own-cd34', 'added']);
await fails('ed', 'select set_custom_scenario_status($1, $2)', ['fall-at-home-ab12', 'gone']);
await as('ed', 'select set_custom_scenario_status($1, $2)', ['fall-at-home-ab12', 'added']);
await as('ann', 'delete from custom_scenarios');
assert.deepEqual(
  (await db.query('select id from custom_scenarios')).rows.map((row) => row.id),
  ['fall-at-home-ab12'],
  'own deleted, except one added to the bank',
);

// A run with competencies left blank (null ratings) saves, and is scored on those rated.
await as('ann', 'insert into entries (id, s, n, t) values ($1, $2, $3, $4)', [
  'scenario-run-blank',
  'i',
  JSON.stringify({ count: 1, runs: [{ at: 10, struggled: [], ratings: [3, null, null, 0] }] }),
  10,
]);
assert.equal(
  (
    await db.query(
      `select value from history where user_id = $1 and entry_id = 'scenario-run-blank'`,
      [ids.ann],
    )
  ).rows[0].value,
  '50',
  'blank competencies are left out of the score',
);

// Password reset: the owner only
await db.query(`insert into auth.sessions (user_id) values ($1)`, [ids.ann]);
await fails('mgr', 'select reset_password($1, $2)', ['ann@example.org', 'long enough']);
await db.query(`insert into roles values ($1, 'owner')`, [ids.ed]);
await fails('ed', 'select reset_password($1, $2)', ['ann@example.org', 'short']);
assert.equal(
  (await as('ed', 'select reset_password($1, $2) r', ['nobody@example.org', 'long enough']))[0].r,
  false,
);
assert.equal(
  (await as('ed', 'select reset_password($1, $2) r', [' ANN@example.org', 'long enough']))[0].r,
  true,
);
rows = (
  await db.query(
    `select encrypted_password = extensions.crypt('long enough', encrypted_password) ok, email_confirmed_at from auth.users where id = $1`,
    [ids.ann],
  )
).rows;
assert.equal(rows[0].ok, true, 'password set');
assert.ok(rows[0].email_confirmed_at, 'email marked confirmed');
assert.equal((await db.query('select * from auth.sessions')).rows.length, 0, 'signed out');
// People and roles: the owner lists everyone and changes roles and teams; nobody else can.
assert.equal((await as('mgr', 'select * from owner_people()')).length, 0, 'not the owner');
const everyone = await as('ed', 'select * from owner_people()');
assert.equal(everyone.length, 4);
const mia = everyone.find((person) => person.id === ids.mgr);
assert.deepEqual([mia.email, mia.roles], ['mgr@example.org', ['manager']]);
assert.deepEqual(everyone.find((person) => person.id === ids.ann).managers, [ids.mgr]);
await fails('mgr', 'select set_role($1, $2, true)', [ids.ann, 'editor']);
await fails('mgr', 'select set_team_member($1, $2, true)', [ids.mgr, ids.ed]);
await as('ed', 'select set_role($1, $2, true)', [ids.ann, 'editor']);
await as('ed', 'select set_role($1, $2, true)', [ids.ann, 'editor']); // twice is fine
await fails('ed', 'select set_role($1, $2, true)', [ids.ann, 'admin']);
await fails('ed', 'select set_role($1, $2, false)', [ids.ed, 'owner']);
assert.equal((await as('ann', 'select role from roles'))[0].role, 'editor');
await as('ed', 'select set_role($1, $2, false)', [ids.ann, 'editor']);
assert.equal((await as('ann', 'select role from roles')).length, 0);
await fails('ed', 'select set_team_member($1, $2, true)', [ids.mgr, ids.mgr]);
await as('ed', 'select set_team_member($1, $2, true)', [ids.mgr, ids.ed]);
assert.equal((await as('mgr', 'select * from team_members')).length, 3);
await as('ed', 'select set_team_member($1, $2, false)', [ids.mgr, ids.ed]);
assert.equal((await as('mgr', 'select * from team_members')).length, 2);
// The owner sees everyone's numbers and profiles (MV-P); a manager still sees only their team.
const ownerSees = new Set(
  (await as('ed', 'select user_id from viewer_entries()')).map((r) => r.user_id),
);
assert.ok(ownerSees.has(ids.ann) && ownerSees.has(ids.ben), 'owner sees everyone');
assert.equal((await as('ed', 'select * from profiles')).length, 4, 'owner reads every profile');
const managerSees = (await as('mgr', 'select user_id from viewer_entries()')).map((r) => r.user_id);
assert.equal(managerSees.includes(ids.ed), false, 'a manager does not see outside their team');
// Mentors (MV-N): the owner links and unlinks any two people, outside any team, and lists all.
const before = (await as('ed', 'select * from all_mentor_links()')).length;
await as('ed', 'select assign_mentor($1, $2)', [ids.ann, ids.ed]);
assert.equal((await as('ed', 'select * from all_mentor_links()')).length, before + 1);
assert.equal((await as('mgr', 'select * from all_mentor_links()')).length, 0, 'owner only');
await fails('mgr', 'select unassign_mentor($1, $2)', [ids.ann, ids.ed]);
await as('ed', 'select unassign_mentor($1, $2)', [ids.ann, ids.ed]);
assert.equal((await as('ed', 'select * from all_mentor_links()')).length, before);
await fails('ed', 'select assign_mentor($1, $2)', [ids.ann, ids.ann]);

await db.query(`delete from roles where role = 'owner'`);
await fails('ann', 'select * from mentor_codes');

// Edits: anyone reads, editors write
await as('ed', `insert into edits (id, edit) values ('q|1', '{"a":1}')`);
assert.equal((await as(null, 'select * from edits')).length, 1);
await fails('ann', `insert into edits (id, edit) values ('q|2', '{"a":1}')`);

// Manager page actions (MV-S): a manager sets study for their team; only the owner deletes.
await db.query(`insert into roles values ($1, 'owner') on conflict do nothing`, [ids.ed]);
await as('mgr', 'select add_to_learn($1, $2)', [ids.ben, ['7.1']]);
assert.ok((await queueOf('ben')).includes('7.1'), 'a manager adds to their team member’s list');
await fails('ann', 'select add_to_learn($1, $2)', [ids.mgr, ['1.1']]);
const recommend = async (who, person, scenario, keep = true) =>
  (await as(who, 'select recommend_scenario($1, $2, $3) n', [person, scenario, keep]))[0].n;
assert.equal(await recommend('mgr', ids.ann, 'chest-pain'), 1);
assert.equal(await recommend('mgr', ids.ann, 'chest-pain'), 1, 'no repeats');
for (const id of ['s2', 's3', 's4', 's5']) await recommend('mgr', ids.ann, id);
assert.equal(await recommend('mgr', ids.ann, 's6'), -1, 'at most 5 waiting');
assert.equal(await recommend('mgr', ids.ann, 's5', false), 4, 'taken off');
await fails('ann', 'select recommend_scenario($1, $2, $3)', [ids.ben, 's1', true]);
await fails('mgr', 'select recommend_scenario($1, $2, $3)', [ids.ann, 'bad id!', true]);
// Running it drops it: Ann runs chest-pain after it was recommended.
await as(
  'ann',
  `insert into entries (id, n) values ('scenario-run-chest-pain', $1)
  on conflict (user_id, id) do update set n = excluded.n`,
  [JSON.stringify({ count: 1, runs: [{ at: Date.now() + 60000, struggled: [], ratings: [3] }] })],
);
assert.equal(await recommend('ed', ids.ann, 's2'), 3, 'the owner too; the run one is gone');
const seen = await as('mgr', `select n from viewer_entries() where id = 'recommended-scenarios'`);
assert.equal(JSON.parse(seen[0].n).length, 3, 'managers see the list');
ids.late = (
  await db.query(`insert into auth.users (id) values (gen_random_uuid()) returning id`)
).rows[0].id;
await fails('mgr', 'select delete_account($1)', [ids.late]);
await fails('ed', 'select delete_account($1)', [ids.ed]);
assert.equal((await as('ed', 'select delete_account($1) d', [ids.late]))[0].d, true);
assert.equal((await db.query('select * from profiles where id = $1', [ids.late])).rows.length, 0);

// Push subscriptions (feature 33): your own phones only.
const pushRow = `insert into push_subscriptions (endpoint, p256dh, auth) values ($1, 'p', 'a')`;
await as('ann', pushRow, ['https://push.example.org/ann']);
assert.equal((await as('ann', 'select * from push_subscriptions')).length, 1);
assert.equal((await as('ben', 'select * from push_subscriptions')).length, 0, 'not Ann’s phones');
await fails('ann', pushRow, ['http://not-secure.example.org/ann']);
assert.equal((await as(null, 'select * from push_subscriptions')).length, 0, 'none signed out');
await as('ben', `delete from push_subscriptions`);
assert.equal((await as('ann', 'select * from push_subscriptions')).length, 1, 'Ben removes none');

// Shared jobs (skills log): offered to the second person, who adds it or turns it down.
// `fact` is a medicine; the rest is what was written. `shared` says the app shares that too once added (SK-CO).
const job = (fact, text = fact, shared = undefined) =>
  JSON.stringify({
    shared,
    privateNotes: 'never sent on',
    v: 1,
    type: 'job',
    at: 5,
    crew: 'oncare',
    people: [{ id: 'p', name: 'Pat', secret: text }],
    skills: [{ id: 'iv', doers: [[0, -1, 1, 1]], complication: text }],
    meds: [{ medicine: fact, indication: 'Pain', note: text }],
    guidelines: [{ id: 'g', why: text }],
    learn: ['g'],
    notes: text,
    lesson: text,
    quotes: [{ text }],
    debriefNotes: [{ heading: 'Plus', text }],
  });
// What a job once added may hold: its facts, and nothing anyone wrote.
const factsOnly = (fact) => ({
  v: 1,
  type: 'job',
  at: 5,
  people: [{ id: 'p', name: 'Pat' }],
  skills: [{ id: 'iv', doers: [[0, -1, 1, 1]], complication: '' }],
  meds: [{ medicine: fact, indication: 'Pain' }],
  guidelines: [],
});
const wholeJob = (fact, text) => job(fact, text, 2);
// And what one from the app since SK-CO may hold: all but what is each person's own.
const wholeOnly = (fact, text) => ({
  shared: 2,
  ...factsOnly(fact),
  skills: [{ id: 'iv', doers: [[0, -1, 1, 1]], complication: text }],
  meds: [{ medicine: fact, indication: 'Pain', note: text }],
  guidelines: [{ id: 'g', why: text }],
  notes: text,
  lesson: text,
  quotes: [{ text }],
  debriefNotes: [{ heading: 'Plus', text }],
});
const factOf = (body) => body.meds[0].medicine;
assert.deepEqual(
  (await as('ann', 'select name from crew_person_by_email($1)', ['BEN@example.org '])).map(
    (row) => row.name,
  ),
  ['Ben'],
  'found by the whole email, any case',
);
assert.equal((await as('ann', 'select * from crew_person_by_email($1)', ['ben@'])).length, 0);
assert.equal(
  (await as('ann', 'select * from crew_person_by_email($1)', ['ann@example.org'])).length,
  0,
  'never yourself',
);
await fails(null, 'select * from crew_person_by_email($1)', ['ben@example.org']);
await fails('ann', 'select share_job($1, $2, $3)', [ids.ann, 'skill-log-x', job('self')]);
await as('ann', 'select share_job($1, $2, $3)', [ids.ben, 'skill-log-x', job('first')]);
await as('ann', 'select share_job($1, $2, $3)', [ids.ben, 'skill-log-x', job('second')]);
let offered = await as('ben', 'select * from shared_jobs_for_me()');
assert.equal(offered.length, 1, 'one offer per entry');
assert.equal(offered[0].from_name, 'Ann');
assert.equal(offered[0].body.notes, 'second', 'a waiting offer takes the new copy');
assert.equal((await as('ed', 'select * from shared_jobs')).length, 0, 'not Eve’s');
await fails('ann', `update shared_jobs set status = 'added'`);
await fails('ben', 'select answer_shared_job($1, $2)', [offered[0].id, 'maybe']);
await as('ed', 'select answer_shared_job($1, $2)', [offered[0].id, 'added']);
assert.equal((await as('ben', 'select * from shared_jobs_for_me()')).length, 1, 'only Ben answers');
await as('ben', 'select answer_shared_job($1, $2)', [offered[0].id, 'added']);
assert.equal((await as('ben', 'select * from shared_jobs_for_me()')).length, 0);
const [justAdded] = await as('ben', 'select body, from_version from shared_jobs');
assert.deepEqual(justAdded.body, factsOnly('second'), 'an older app’s copy keeps only its facts');
await as('ann', 'select share_job($1, $2, $3)', [
  ids.ben,
  'skill-log-x',
  job('second', 'written later'),
]);
const [noted] = await as('ben', 'select body, from_version from shared_jobs');
assert.deepEqual(noted, justAdded, 'notes, quotes and a debrief written later never reach Ben');
await as('ann', 'select share_job($1, $2, $3)', [ids.ben, 'skill-log-x', job('third', 'later')]);
await as('ann', 'select unshare_job($1)', ['skill-log-x']);
offered = await as('ben', 'select body, status, from_version from shared_jobs');
assert.deepEqual(
  [offered[0].status, offered[0].body, offered[0].from_version],
  ['added', factsOnly('third'), 1],
  'still added, with the change to offer (SK-BX)',
);

// A job once added stays linked (SK-BX): each side's version, and what each has dealt with.
const linksOf = (who) => as(who, 'select * from linked_jobs()');
let [bens] = await linksOf('ben');
assert.deepEqual(
  [bens.entry_id, bens.other_name, factOf(bens.their_body), bens.their_version, bens.seen],
  ['', 'Ann', 'third', 1, 0],
);
let [anns] = await linksOf('ann');
assert.deepEqual([anns.entry_id, anns.other_name], ['skill-log-x', 'Ben']);
assert.equal(anns.their_body, null, 'added by the app from before: nothing to compare');
assert.equal((await linksOf('ed')).length, 0, 'nobody else’s');
await fails(null, 'select * from linked_jobs()');
await as('ann', 'select share_job($1, $2, $3)', [ids.ben, 'skill-log-x', job('third')]);
[bens] = await linksOf('ben');
assert.equal(bens.their_version, 1, 'saved again unchanged: no new version');
await as('ben', 'select see_linked_job($1, 99)', [bens.id]);
await as('ed', 'select see_linked_job($1, 99)', [bens.id]);
await as('ed', 'select keep_shared_job($1, $2, true)', [bens.id, job('Eve’s')]);
await as('ann', 'select keep_shared_job($1, $2, true)', [bens.id, job('Ann as Ben')]);
[bens] = await linksOf('ben');
assert.equal(bens.seen, 1, 'dealt with, never ahead of what there is');
[anns] = await linksOf('ann');
assert.deepEqual(
  [anns.their_body, anns.their_version, anns.seen],
  [null, 0, 0],
  'only Ben says what Ben kept',
);
await as('ben', 'select keep_shared_job($1, $2, false)', [bens.id, job('same facts')]);
[anns] = await linksOf('ann');
assert.deepEqual(
  [anns.their_body, anns.their_version],
  [factsOnly('same facts'), 0],
  'nothing to offer',
);
await as('ben', 'select keep_shared_job($1, $2, true)', [bens.id, job('mine')]);
await as('ben', 'select keep_shared_job($1, $2, true)', [bens.id, job('mine')]);
[anns] = await linksOf('ann');
assert.deepEqual([factOf(anns.their_body), anns.their_version, anns.seen], ['mine', 1, 0]);
await fails('ben', `update shared_jobs set body = '{}'`);
assert.equal(
  (await as('ann', `select * from linked_jobs(now() + interval '1 minute')`)).length,
  0,
  'only those changed since',
);
await as('ann', 'select share_job($1, $2, $3)', [ids.ed, 'skill-log-x', job('to Eve')]);
const evesOffer = await as('ed', 'select * from shared_jobs_for_me()');
assert.equal(evesOffer.length, 1, 'a new person');
assert.equal(evesOffer[0].body.notes, 'to Eve', 'who is offered the notes too, to add or not');
assert.equal((await linksOf('ann')).length, 0, 'not linked until they add it');
const [fresh] = (await db.query(`select * from shared_jobs where entry_id = 'skill-log-x'`)).rows;
assert.deepEqual([fresh.to_body, fresh.to_version, fresh.from_version], [null, 0, 0]);
await as('ann', 'select unshare_job($1)', ['skill-log-x']);
assert.equal((await as('ed', 'select * from shared_jobs_for_me()')).length, 0, 'taken back');

// Words hidden inside the facts by a hand-made app are left out as well.
await as('ann', 'select share_job($1, $2, $3)', [
  ids.ben,
  'skill-log-hid',
  JSON.stringify({
    type: 'job',
    at: 'hidden',
    setting: { a: 'hidden' },
    people: [{ id: { a: 'hidden' }, name: 'Pat' }],
    skills: [{ id: 'iv', doers: [[0, -1, 1, 'hidden']], witnesses: { a: 'hidden' } }],
    meds: ['hidden', { medicine: ['hidden'] }],
  }),
]);
await db.exec(`update shared_jobs set status = 'added' where entry_id = 'skill-log-hid'`);
const [hid] = (await db.query(`select body from shared_jobs where entry_id = 'skill-log-hid'`))
  .rows;
assert.doesNotMatch(JSON.stringify(hid), /hidden/);
await db.exec(`delete from shared_jobs where entry_id = 'skill-log-hid'`);

// The app since SK-CO shares what is written later too, both ways, but never private notes, however it is saved.
await as('ann', 'select share_job($1, $2, $3)', [ids.ben, 'skill-log-w', wholeJob('one', 'first')]);
const whole = async () =>
  (await db.query(`select * from shared_jobs where entry_id = 'skill-log-w'`)).rows[0];
assert.equal((await whole()).body.notes, 'first');
assert.equal('privateNotes' in (await whole()).body, false, 'not even while it waits');
await as('ben', 'select keep_shared_job($1, $2, false)', [
  (await whole()).id,
  wholeJob('one', 'x'),
]);
assert.deepEqual((await whole()).body, wholeOnly('one', 'first'));
assert.deepEqual((await whole()).to_body, wholeOnly('one', 'x'));
await as('ann', 'select share_job($1, $2, $3)', [ids.ben, 'skill-log-w', wholeJob('one', 'later')]);
await as('ann', 'select share_job($1, $2, $3)', [ids.ben, 'skill-log-w', wholeJob('one', 'later')]);
assert.deepEqual((await whole()).body, wholeOnly('one', 'later'));
assert.equal((await whole()).from_version, 1, 'offered to Ben, once');
await as('ben', 'select keep_shared_job($1, $2, true)', [
  (await whole()).id,
  wholeJob('one', 'later, and more'),
]);
assert.equal((await whole()).to_version, 1, 'and his to Ann');
// What each last took in of the other's is kept for all their phones; both start from what was added.
await as('ann', 'select share_job($1, $2, $3)', [ids.ben, 'skill-log-t', wholeJob('one', 'a')]);
const taking = async () =>
  (await db.query(`select * from shared_jobs where entry_id = 'skill-log-t'`)).rows[0];
const linkOf = async (who) =>
  (await as(who, 'select * from linked_jobs()')).find((row) => row.id === taken.id);
const taken = await taking();
await as('ben', 'select keep_shared_job($1, $2, false, $3)', [
  taken.id,
  wholeJob('one', 'a'),
  '["start"]',
]);
assert.deepEqual(
  [(await linkOf('ann')).taken, (await linkOf('ben')).taken],
  [['start'], ['start']],
);
assert.equal(
  (await linkOf('ben')).their_version,
  1,
  'looked at once, in case it changed meanwhile',
);
await as('ben', 'select keep_shared_job($1, $2, false, $3)', [
  taken.id,
  wholeJob('one', 'b'),
  '["again"]',
]);
assert.deepEqual((await linkOf('ann')).taken, ['start'], 'only as it is added');
assert.equal((await linkOf('ann')).their_version, 1, 'any change counts, whatever the app says');
await as('ann', 'select see_linked_job($1, 1, $2)', [taken.id, '["b"]']);
await as('ed', 'select see_linked_job($1, 1, $2)', [taken.id, '["eve"]']);
assert.deepEqual([(await linkOf('ann')).taken, (await linkOf('ben')).taken], [['b'], ['start']]);
await as('ann', 'select see_linked_job($1, 1)', [taken.id]); // an app from before keeps them
assert.deepEqual((await linkOf('ann')).taken, ['b']);
await as('ben', 'select answer_shared_job($1, $2)', [taken.id, 'declined']);
assert.deepEqual([(await taking()).from_taken, (await taking()).to_taken], [null, null]);
await db.exec(`delete from shared_jobs where entry_id = 'skill-log-t'`);
await as('ben', 'select answer_shared_job($1, $2)', [(await whole()).id, 'declined']);
await db.exec(`delete from shared_jobs where entry_id = 'skill-log-w'`);

// "Not mine" empties the job, whether it was waiting or added, and saving it again fills nothing in.
const rowOf = async (entry) =>
  (await db.query('select * from shared_jobs where entry_id = $1', [entry])).rows[0];
for (const [entry, isAdded] of [
  ['skill-log-no', false],
  ['skill-log-no2', true],
]) {
  await as('ann', 'select share_job($1, $2, $3)', [ids.ben, entry, job('private')]);
  const { id } = await rowOf(entry);
  if (isAdded) await as('ben', 'select keep_shared_job($1, $2, false)', [id, job('private')]);
  await as('ben', 'select answer_shared_job($1, $2)', [id, 'declined']);
  await as('ann', 'select share_job($1, $2, $3)', [ids.ben, entry, job('private again')]);
  const row = await rowOf(entry);
  assert.deepEqual([row.status, row.body, row.to_body], ['declined', {}, null]);
}
// Added on one phone after "Not mine" on another: linked again, empty until the writer changes it.
await as('ben', 'select keep_shared_job($1, $2, false)', [
  (await rowOf('skill-log-no')).id,
  job('private'),
]);
await as('ann', 'select share_job($1, $2, $3)', [ids.ben, 'skill-log-no', job('back')]);
assert.deepEqual((await rowOf('skill-log-no')).body, factsOnly('back'));

// The second-person search (SK-AS, SK-CL): a shift colour counts once confirmed, for both people.
const crew = {};
for (const [who, note] of [
  ['green1', { roster: { pattern: '4:4', shift: 'green' }, extraDays: [] }],
  ['green2', { extraDays: [], roster: { pattern: '4:4', shift: 'green', partTimeOff: 2 } }],
  ['brown', { roster: { pattern: '4:4', shift: 'brown' } }],
  ['custom', { roster: { pattern: 'custom', anchor: 1, days: '0101001' } }],
  ['cleared', null],
]) {
  ids[who] = (
    await db.query(
      `insert into auth.users (id, raw_user_meta_data) values (gen_random_uuid(), $1) returning id`,
      [JSON.stringify({ name: who })],
    )
  ).rows[0].id;
  await as(who, `insert into entries (id, n) values ('study-days-off', $1)`, [
    note ? JSON.stringify(note) : '',
  ]);
}
const crewOf = async (who) =>
  (await as(who, 'select name from crew_people()')).map((row) => row.name);
const confirm = (who, person, colour, isRight = true) =>
  as(who, 'select confirm_shift($1, $2, $3) as done', [ids[person], colour, isRight]);
const shiftsFor = (who) => as(who, 'select name, email, shift, status from shifts_to_confirm()');
assert.deepEqual(await crewOf('green1'), ['Eve'], 'a colour you chose yourself finds nobody');
assert.deepEqual(
  (await shiftsFor('ed')).map(({ name, shift, status }) => [name, shift, status]),
  [
    ['brown', 'brown', 'waiting'],
    ['green1', 'green', 'waiting'],
    ['green2', 'green', 'waiting'],
  ],
  'the owner is asked about everyone with a colour',
);
await fails('green1', 'select * from shifts_to_confirm()');
await fails('mgr', 'select confirm_shift($1, $2, true)', [ids.green1, 'green']); // not in Mia's team
await fails('green1', 'select confirm_shift($1, $2, true)', [ids.green1, 'green']);
await fails(null, 'select confirm_shift($1, $2, true)', [ids.green1, 'green']);
await fails('green1', `insert into shift_colours values ($1, 'green', 'confirmed')`, [ids.green1]);
await fails('green1', `update shift_colours set status = 'confirmed'`);
assert.equal((await as('green1', 'select * from shift_colours')).length, 1, 'only your own');
await confirm('ed', 'green1', 'green');
assert.deepEqual(await crewOf('green1'), ['Eve'], 'green2 is not confirmed yet');
assert.deepEqual(await crewOf('green2'), ['Eve'], 'nor finds green1');
assert.equal((await confirm('ed', 'green2', 'red'))[0].done, false, 'not the colour they have now');
await confirm('ed', 'green2', 'green');
for (const who of ['green1', 'brown', 'custom', 'cleared', 'ed']) crew[who] = await crewOf(who);
assert.deepEqual(crew.green1, ['Eve', 'green2'], 'your colour, and the owner');
assert.deepEqual(crew.brown, ['Eve'], 'nobody of another colour');
assert.deepEqual(crew.custom, ['Eve'], 'no colour matches nobody');
assert.deepEqual(crew.cleared, ['Eve'], 'an emptied note is no error');
assert.ok(crew.ed.includes('custom') && crew.ed.includes('brown'), 'the owner finds everyone');
await as('ed', 'select set_team_member($1, $2, true)', [ids.mgr, ids.green1]);
await as('ed', 'select set_team_member($1, $2, true)', [ids.mgr, ids.brown]);
// A manager confirms their own team's, and sees no email addresses.
assert.deepEqual(
  (await shiftsFor('mgr')).filter(({ name }) => ['brown', 'green1', 'green2'].includes(name)),
  [
    { name: 'brown', email: null, shift: 'brown', status: 'waiting' },
    { name: 'green1', email: null, shift: 'green', status: 'confirmed' },
  ],
);
assert.deepEqual(
  (await as('green1', 'select name from crew_people()')).map((row) => row.name),
  ['Eve', 'green2', 'Mia'],
  'their own manager and the owner, and not the manager’s people of another colour (F6)',
);
await fails(null, 'select * from crew_people()');
// Choosing another colour needs confirming afresh; saving the same one again does not.
const setShift = (who, shift, extraDays = []) =>
  as(who, `update entries set n = $1, t = t + 1 where id = 'study-days-off'`, [
    JSON.stringify({ roster: shift ? { pattern: '4:4', shift } : null, extraDays }),
  ]);
await setShift('green2', 'green', [7]);
assert.ok((await crewOf('green1')).includes('green2'), 'a day off marked changes nothing');
await setShift('green2', 'brown');
assert.ok(!(await crewOf('green1')).includes('green2'));
await setShift('green2', 'green');
assert.ok(!(await crewOf('green1')).includes('green2'), 'going back needs confirming too');
await confirm('ed', 'green2', 'green', false);
assert.ok(!(await crewOf('green1')).includes('green2'), 'said not to be right');
await setShift('green2', null);
assert.equal((await as('green2', 'select * from shift_colours')).length, 0);
await setShift('green2', 'purple');
assert.equal((await as('green2', 'select * from shift_colours')).length, 0, 'no such shift');
await setShift('green2', 'green');
// Finding someone once by their whole email keeps them in your list, not you in theirs.
await db.query(`update auth.users set email = 'green2@example.org' where id = $1`, [ids.green2]);
await as('green1', `select * from crew_person_by_email('green2@example.org')`);
await as('green1', `select * from crew_person_by_email('green2@example.org')`);
assert.ok((await crewOf('green1')).includes('green2'));
assert.ok(!(await crewOf('green2')).includes('green1'));
assert.equal((await as('green2', 'select * from found_people')).length, 0, 'they cannot tell');
await fails('green2', `insert into found_people values ($1, $2)`, [ids.green2, ids.green1]);
// The people for a job (SK-CW): green1 is confirmed on green and found green2, who is not; brown is not yet.
const forJob = async (who, colour) =>
  Object.fromEntries(
    (await as(who, 'select name, shift from crew_for_job($1)', [colour])).map((row) => [
      row.name,
      row.shift,
    ]),
  );
const isListed = async (who, name, colour) => name in (await forJob(who, colour));
assert.equal((await forJob('green1', 'green')).green2, null, 'found, with no colour confirmed');
assert.ok(!(await isListed('green1', 'brown', 'brown')), 'theirs is not confirmed yet');
await confirm('ed', 'brown', 'brown');
assert.equal((await forJob('green1', 'brown')).brown, 'brown', 'the shift working, on overtime');
assert.ok(!(await isListed('green1', 'brown', 'green')), 'not one that is not working');
assert.ok(!(await isListed('green1', 'brown', null)), 'nor with no time on the job');
assert.ok(!(await isListed('green1', 'green1', 'green')), 'never yourself');
assert.equal((await forJob('brown', 'green')).green1, 'green');
for (const who of ['green2', 'custom']) {
  assert.ok(
    !(await isListed(who, 'brown', 'brown')),
    'someone not confirmed gets no names by colour',
  );
}
await db.query('insert into found_people (finder, person) values ($1, $2)', [
  ids.custom,
  ids.brown,
]);
assert.equal(
  (await forJob('custom', 'brown')).brown,
  null,
  'found by email: a name, not their colour',
);
assert.equal((await forJob('ed', 'green')).brown, 'brown', 'the owner sees every colour');
await fails(null, `select * from crew_for_job('green')`);
await db.query('delete from found_people where finder = $1', [ids.custom]);
await db.query(
  `update shift_colours set status = 'waiting', confirmed_by = null where person = $1`,
  [ids.brown],
);
await as('green1', `delete from found_people`);
// Someone confirmed on a colour confirms a colleague who chose it too, by their whole email (SK-CN).
const vouch = async (who, address) =>
  (await as(who, 'select confirm_on_my_shift($1) as said', [address]))[0].said;
const statusOf = async (who) => (await as(who, 'select status from shift_colours'))[0]?.status;
await db.query(`update auth.users set email = 'green1@example.org' where id = $1`, [ids.green1]);
await db.query(`update auth.users set email = 'brown@example.org' where id = $1`, [ids.brown]);
await fails('green2', `select confirm_on_my_shift('green1@example.org')`); // not confirmed themselves
await fails('green2', `select confirm_on_my_shift('green2@example.org')`); // nor for themselves
await fails('custom', `select confirm_on_my_shift('green2@example.org')`); // no colour at all
await fails(null, `select confirm_on_my_shift('green2@example.org')`);
assert.equal(await vouch('green1', 'brown@example.org'), 'not-yet', 'another colour');
assert.equal(await statusOf('brown'), 'waiting');
assert.equal(await vouch('green1', 'nobody@example.org'), 'no-account');
assert.equal(await vouch('green1', 'green2'), 'no-account', 'the whole email only');
assert.equal(await vouch('green1', 'green2@example.org'), 'not-yet', 'the no from before lasts');
await confirm('ed', 'green2', 'green'); // a yes ends it
await setShift('green2', 'brown');
await setShift('green2', 'green');
assert.equal(await vouch('green1', ' GREEN2@example.org '), 'confirmed');
assert.equal(await statusOf('green2'), 'confirmed');
assert.ok((await crewOf('green2')).includes('green1'));
const said = (await as('ed', 'select * from shifts_to_confirm()')).find((r) => r.name === 'green2');
assert.equal(
  said.confirmed_by,
  'green1 (green1@example.org)',
  'the owner sees who confirmed them, by email too, as anyone can change their name',
);
await confirm('ed', 'green2', 'green', false);
assert.equal(await vouch('green1', 'green2@example.org'), 'not-yet', 'the owner’s no stands');
assert.equal(await statusOf('green2'), 'declined');
for (const goAway of [
  () => setShift('green2', 'brown'),
  () => setShift('green2', null),
  () => as('green2', `delete from entries where id = 'study-days-off'`),
]) {
  await goAway();
  if (!(await as('green2', `select 1 from entries where id = 'study-days-off'`)).length) {
    await as('green2', `insert into entries (id, n) values ('study-days-off', '')`);
  }
  await setShift('green2', 'green');
  assert.equal(await statusOf('green2'), 'declined', 'the no is still there on coming back');
  assert.equal(await vouch('green1', 'green2@example.org'), 'not-yet');
}
await fails('green2', 'delete from private.shift_refusals');
await confirm('ed', 'green2', 'green');
await setShift('green2', 'brown');
await setShift('green2', 'green');
assert.equal(await statusOf('green2'), 'waiting', 'a yes ends the no');
// Whoever someone confirmed waits again when they turn out not to be on that shift themselves.
await setShift('brown', 'green');
await vouch('green1', 'green2@example.org');
await vouch('green2', 'brown@example.org');
await confirm('ed', 'green1', 'green', false);
assert.deepEqual([await statusOf('green2'), await statusOf('brown')], ['waiting', 'waiting']);
await confirm('ed', 'green1', 'green');
await setShift('brown', 'brown');
await confirm('ed', 'green2', 'green');
await fails('ann', 'select private.shift_of($1)', [ids.green1]);
assert.ok(
  (await as('ed', 'select name from crew_people()')).some((row) => row.name === 'green1'),
  'the owner finds those in a team too (F6)',
);

// Only the mentor confirms (F19): green1 mentors green2
await db.query('insert into mentor_links (mentor_id, mentee_id) values ($1, $2)', [
  ids.green1,
  ids.green2,
]);
const addCheck = (kind) =>
  as(
    'green2',
    `insert into mentoring_items (mentor_id, mentee_id, kind, body, done)
     values ($1, $2, $3, '{"a":1}', true) returning id, done`,
    [ids.green1, ids.green2, kind],
  );
for (const kind of ['skill_check', 'debrief']) {
  const [item] = await addCheck(kind);
  assert.equal(item.done, false, 'a mentee cannot add one confirmed');
  const save = async (who, fields) =>
    (
      await as(who, `update mentoring_items set ${fields} where id = $1 returning done`, [item.id])
    )[0].done;
  assert.equal(await save('green2', 'done = true'), false, 'nor confirm it later');
  assert.equal(await save('green1', 'done = true'), true, 'the mentor can');
  assert.equal(await save('green2', 'done = true'), true, 'saved again unchanged, it stays');
  assert.equal(await save('green2', `body = '{"a":2}'`), false, 'changed, it is not confirmed');
}

// The Skill tracker is not in others' numbers, but for when it was last used (F20)
await as(
  'green2',
  `insert into entries (id, n, t) values ('skill-log-a', 'x', 5), ('skill-log-b', 'y', 9)`,
);
const tracked = await as('green1', `select id, n, t from viewer_entries() where user_id = $1`, [
  ids.green2,
]);
assert.ok(!tracked.some((row) => row.id.startsWith('skill-log-')));
assert.deepEqual(
  tracked.filter((row) => row.id === 'last-active').map((row) => [row.n, Number(row.t)]),
  [['', 9]],
);

// Limits (F24): the oldest phones go, and too many of anything is refused
await as(
  'brown',
  `insert into push_subscriptions (endpoint, p256dh, auth, created_at)
   select 'https://push.test/' || i, 'p', 'a', now() - i * interval '1 day'
   from generate_series(1, 12) i`,
);
const phones = await as('brown', 'select endpoint from push_subscriptions');
assert.equal(phones.length, 10);
assert.ok(!phones.some((row) => row.endpoint.endsWith('/12')), 'the oldest is gone');
await fails(
  'brown',
  `insert into entries (id, n, t) select 'x-' || i, '', 1 from generate_series(1, 20001) i`,
);
await as(
  'brown',
  `insert into entries (id, n, t) select 'x-' || i, '', 1 from generate_series(1, 50) i`,
);

// Deleting your own account (F23): everything of yours goes, and each mentoring partner keeps a copy
// for 30 days that nobody else can read.
for (const [who, name] of [
  ['tui', 'Tui'],
  ['kea', 'Kea'],
  ['weka', 'Weka'],
]) {
  const made = await db.query(
    `insert into auth.users (id, raw_user_meta_data, email) values (gen_random_uuid(), $1, $2) returning id`,
    [JSON.stringify({ name }), `${who}@example.org`],
  );
  ids[who] = made.rows[0].id;
}
await db.query('insert into mentor_links (mentor_id, mentee_id) values ($1, $2), ($3, $1)', [
  ids.tui,
  ids.kea,
  ids.weka,
]);
const item = `insert into mentoring_items (mentor_id, mentee_id, kind, body) values ($1, $2, $3, $4)`;
await as('tui', item, [ids.tui, ids.kea, 'goal', { title: 'Cannulate' }]);
await as('tui', item, [ids.tui, ids.kea, 'mentor_note', { text: 'Tui’s own note' }]);
await as('weka', item, [ids.weka, ids.tui, 'mentor_note', { text: 'Weka’s own note' }]);
await as('tui', `insert into entries (id, n, t) values ('skill-log-1', 'mine', 1)`);
await as('tui', 'select share_job($1, $2, $3)', [ids.kea, 'skill-log-1', job('shared')]);
await fails(null, 'select delete_my_account()');
await fails('ed', 'select delete_my_account()'); // the owner
await fails('kea', `select private.keep_farewell_copies($1)`, [ids.tui]);
assert.equal((await as('tui', 'select delete_my_account() d'))[0].d, true);
for (const [table, column] of [
  ['auth.users', 'id'],
  ['profiles', 'id'],
  ['entries', 'user_id'],
  ['history', 'user_id'],
  ['mentor_links', 'mentor_id'],
  ['mentor_links', 'mentee_id'],
  ['mentoring_items', 'mentor_id'],
  ['shared_jobs', 'from_id'],
  ['farewell_copies', 'person'],
]) {
  const left = await db.query(`select 1 from ${table} where ${column} = $1`, [ids.tui]);
  assert.equal(left.rows.length, 0, `nothing of theirs left in ${table}`);
}
const farewells = (who) => as(who, 'select other_name, was_mentor, items from farewell_copies');
const [forKea] = await farewells('kea');
assert.deepEqual([forKea.other_name, forKea.was_mentor], ['Tui', true]);
assert.deepEqual(
  forKea.items.map(({ kind }) => kind),
  ['goal'],
  'never the mentor’s own notes',
);
const [forWeka] = await farewells('weka');
assert.equal(forWeka.items[0].body.text, 'Weka’s own note', 'the notes Weka wrote are theirs');
assert.equal((await farewells('ann')).length, 0, 'nobody else’s');
await fails(
  'kea',
  `insert into farewell_copies (person, was_mentor, items) values ($1, true, '[]')`,
  [ids.kea],
);
await as('kea', 'delete from farewell_copies');
assert.equal((await farewells('kea')).length, 0, 'deleted early');
assert.equal((await farewells('weka')).length, 1, 'only their own');
await db.query(`update farewell_copies set delete_after = now() - interval '1 minute'`);
assert.equal((await farewells('weka')).length, 0, 'gone after 30 days');
await as('ed', 'select delete_account($1)', [ids.weka]);

// Debriefs of a link removed are kept for each of its people until their app has them (SK-BY).
const kept = (who) => as(who, 'select item_id, item, other_name from kept_debriefs');
for (const [who, name] of [
  ['moa', 'Moa'],
  ['huia', 'Huia'],
]) {
  const made = await db.query(
    `insert into auth.users (id, raw_user_meta_data, email) values (gen_random_uuid(), $1, $2) returning id`,
    [JSON.stringify({ name }), `${who}@example.org`],
  );
  ids[who] = made.rows[0].id;
}
const link = () =>
  db.query('insert into mentor_links (mentor_id, mentee_id) values ($1, $2)', [ids.moa, ids.huia]);
await link();
const callsBefore = (await db.query('select * from net.calls')).rows.length;
await as('huia', item, [ids.moa, ids.huia, 'debrief', { date: '2026-12-25' }]);
await as('huia', item, [ids.moa, ids.huia, 'goal', { title: 'Airway' }]);
assert.equal(
  (await db.query('select * from net.calls')).rows.length,
  callsBefore,
  'no phone: none sent',
);
await as('huia', 'delete from mentor_links');
for (const [who, other] of [
  ['moa', 'Huia'],
  ['huia', 'Moa'],
]) {
  const mine = await kept(who);
  assert.equal(mine.length, 1, 'the debrief only');
  assert.equal(mine[0].other_name, other);
  assert.equal(mine[0].item.body.date, '2026-12-25');
}
assert.equal((await kept('ann')).length, 0);
await fails('huia', `insert into kept_debriefs (person, item_id, item) values ($1, $1, '{}')`, [
  ids.huia,
]);
await as('huia', 'delete from kept_debriefs');
assert.equal((await kept('moa')).length, 1, 'only their own');

// Notifications (feature 41): only to people with a phone set up, and only the sender reads them.
const setPhone = (who, address) => as(who, `select set_notice_phone($1, 'p', 'a')`, [address]);
const waiting = async () =>
  (await db.query('select kind, from_name, endpoint from take_notices()')).rows;
await fails(null, `select set_notice_phone('https://push.test/x', 'p', 'a')`);
await setPhone('huia', 'https://push.test/moa');
await setPhone('moa', 'https://push.test/moa'); // the same phone, now Moa's
assert.equal((await as('huia', 'select * from notice_phones')).length, 0, 'it changes hands');
await setPhone('huia', 'https://push.test/huia');
await fails('huia', 'select * from take_notices()');
await fails('huia', 'select * from push_notices');
await fails('huia', `update notice_phones set user_id = $1`, [ids.moa]);
await as('huia', 'select share_job($1, $2, $3)', [ids.moa, 'skill-log-n', job('one')]);
await as('huia', 'select share_job($1, $2, $3)', [ids.moa, 'skill-log-n', job('two')]);
assert.deepEqual(
  await waiting(),
  [{ kind: 'job', from_name: 'Huia', endpoint: 'https://push.test/moa' }],
  'one per job, however often it is saved',
);
assert.deepEqual(await waiting(), [], 'taken once');
// The job goes with it, so it can be accepted there, and whether accepting confirms supervising (NT-G).
const withDoers = (doers) => ({ ...job('sup'), skills: [{ id: 'ecg', doers }] });
for (const [entry, doers, isSupervising] of [
  ['skill-log-s1', [[1, 0, 1, 1]], true], // the other person did it, supervised by the reader
  ['skill-log-s2', [[0, 1, 1, 1]], false], // the reader did it, supervised
  ['skill-log-s3', [[1, -1, 1, 1]], false],
]) {
  await as('huia', 'select share_job($1, $2, $3)', [ids.moa, entry, withDoers(doers)]);
  const [notice] = (await db.query('select job, supervising from take_notices()')).rows;
  const [offer] = await as('huia', 'select id from shared_jobs where entry_id = $1', [entry]);
  assert.deepEqual(notice, { job: offer.id, supervising: isSupervising }, entry);
  await as('huia', 'select unshare_job($1)', [entry]);
}
const [called] = (await db.query('select * from net.calls')).rows.slice(-1);
assert.match(called.url, /functions\/v1\/job-notices$/);
assert.equal(called.headers.apikey, 'the-key');
const [moasOffer] = await as('moa', 'select * from shared_jobs_for_me()');
await as('moa', 'select answer_shared_job($1, $2)', [moasOffer.id, 'declined']);
await as('moa', 'select answer_shared_job($1, $2)', [moasOffer.id, 'declined']);
assert.deepEqual(await waiting(), [
  { kind: 'declined', from_name: 'Moa', endpoint: 'https://push.test/huia' },
]);
await link();
await as('huia', item, [ids.moa, ids.huia, 'debrief', { date: 'a' }]);
await as('moa', `update mentoring_items set done = true where kind = 'debrief'`);
await as('huia', `update mentoring_items set body = '{"date":"b"}' where kind = 'debrief'`);
await as(
  'moa',
  `insert into mentoring_items (mentor_id, mentee_id, kind, done) values ($1, $2, 'debrief', true)`,
  [ids.moa, ids.huia],
);
assert.deepEqual(
  (await waiting()).map(({ kind, endpoint }) => [kind, endpoint]),
  [
    ['debrief', 'https://push.test/moa'],
    ['debrief', 'https://push.test/moa'],
    ['mentor_debrief', 'https://push.test/huia'],
  ],
  'to confirm, and to confirm again; one to the mentee for what the mentor wrote (NT-C)',
);
await as('moa', `update mentoring_items set body = '{"date":"c"}' where kind = 'debrief'`);
assert.deepEqual(await waiting(), [], 'none for a mentor’s change or confirming');
// Each phone gets only the kinds it wants (NT-D); an app that names none leaves them as they were.
const setKinds = (who, address, kinds) =>
  as(who, `select set_notice_phone($1, 'p', 'a', $2)`, [address, kinds]);
await setKinds('moa', 'https://push.test/moa', ['debriefs']);
await setPhone('moa', 'https://push.test/moa');
await as('huia', 'select share_job($1, $2, $3)', [ids.moa, 'skill-log-k', job('kinds')]);
assert.deepEqual(await waiting(), [], 'jobs are off on their only phone');
await setPhone('moa', 'https://push.test/moa-2');
await as('huia', 'select share_job($1, $2, $3)', [ids.moa, 'skill-log-l', job('kinds')]);
assert.deepEqual(
  (await waiting()).map(({ endpoint }) => endpoint),
  ['https://push.test/moa-2'],
  'only the phone that wants jobs',
);
await as('moa', `delete from notice_phones where endpoint = 'https://push.test/moa-2'`);
await fails('moa', `select set_notice_phone('https://push.test/moa', 'p', 'a', '{other}')`);
await setKinds('huia', 'https://push.test/moa', ['declined']);
await setPhone('moa', 'https://push.test/moa'); // changing hands starts from all of them
assert.deepEqual((await as('moa', 'select wants from notice_phones'))[0].wants, [
  'jobs',
  'debriefs',
  'declined',
]);
// A shift colour chosen tells the owner and their own manager, once, and nobody else (SK-CL).
await waiting();
await setPhone('ed', 'https://push.test/ed');
await setKinds('mgr', 'https://push.test/mgr', ['declined']); // whichever kinds are on
await setPhone('green1', 'https://push.test/green1');
await setShift('brown', 'blue');
await setShift('brown', 'blue', [9]);
assert.deepEqual(
  (await waiting()).map((notice) => [notice.kind, notice.from_name, notice.endpoint]).sort(),
  [
    ['shift', 'brown', 'https://push.test/ed'],
    ['shift', 'brown', 'https://push.test/mgr'],
  ],
);
// At most 30 an hour from one person; the job is still shared, and others' still come.
await as('moa', `delete from notice_phones`);
await setPhone('moa', 'https://push.test/moa');
await db.exec('delete from private.notice_sends');
for (let i = 0; i < 35; i += 1) {
  await as('huia', 'select share_job($1, $2, $3)', [ids.moa, `skill-log-many${i}`, job('many')]);
}
assert.equal((await waiting()).length, 30);
assert.ok((await as('moa', 'select * from shared_jobs_for_me()')).length >= 35);
await as('green1', 'select share_job($1, $2, $3)', [ids.moa, 'skill-log-g', job('green')]);
assert.equal((await waiting()).length, 1, 'another person’s still comes');
await db.exec(`update private.notice_sends set sent_at = now() - interval '61 minutes'`);
await as('huia', 'select share_job($1, $2, $3)', [ids.moa, 'skill-log-later', job('later')]);
assert.equal((await waiting()).length, 1, 'and theirs again after an hour');
await fails('huia', 'select * from private.notice_sends');
// Shift colours have an allowance of their own, so other notifications never use it up.
for (let i = 0; i < 35; i += 1) {
  await as('green1', 'select share_job($1, $2, $3)', [ids.moa, `skill-log-u${i}`, job('many')]);
}
await waiting();
await setShift('green1', 'red');
assert.ok((await waiting()).some(({ kind }) => kind === 'shift'));
for (let i = 0; i < 20; i += 1) await setShift('green1', i % 2 ? 'red' : 'blue');
assert.ok((await waiting()).length <= 10);
await db.exec(`update private.notice_sends set sent_at = now() - interval '61 minutes'`);
await waiting();
assert.equal((await db.query('select * from private.notice_sends')).rows.length, 0, 'not kept on');
// A password reset forgets the account's phones, and a sign-in it ended cannot put one back.
await as('huia', pushRow, ['https://push.example.org/huia']);
await db.query(`update auth.users set email = 'huia@example.org' where id = $1`, [ids.huia]);
await as('ed', `select reset_password('huia@example.org', 'new-password')`);
assert.equal((await as('huia', 'select * from notice_phones')).length, 0);
assert.equal((await as('huia', 'select * from push_subscriptions')).length, 0);
assert.equal((await as('moa', 'select * from notice_phones')).length, 1, 'nobody else’s');
const claims = (session) =>
  db.query(`select set_config('request.jwt.claims', $1, false)`, [
    session ? JSON.stringify({ session_id: session }) : '',
  ]);
const [open] = (
  await db.query('insert into auth.sessions (user_id) values ($1) returning id', [ids.huia])
).rows;
await claims(ids.moa); // no such session
await fails('huia', `select set_notice_phone('https://push.test/huia', 'p', 'a')`);
await fails('huia', pushRow, ['https://push.example.org/huia']); // nor for the reminder
await claims(open.id);
await as('huia', pushRow, ['https://push.example.org/huia']);
await setPhone('huia', 'https://push.test/huia');
await claims('');
await db.exec('delete from private.notice_sends');
// The sender out of reach never stops a save.
await db.exec('drop function net.http_post');
await as('huia', 'select share_job($1, $2, $3)', [ids.moa, 'skill-log-m', job('three')]);
assert.equal((await waiting()).length, 1);
// Deleting an account with a link: the other person still gets the debriefs, with the name.
await as('moa', 'delete from kept_debriefs');
await as('huia', 'select delete_my_account()');
const left = await kept('moa');
assert.equal(left.length, 2);
assert.equal(left[0].other_name, 'Huia');

// Entries lock 24 hours after they are first saved (feature 51), those from before it at one moment.
await db.exec(oldEntriesLockAt('2026-12-01'));
const DAY = 24 * 3600e3;
const logEntry = (changes) => JSON.stringify({ type: 'job', skills: [], ...changes });
const saveLog = (id, n, t) =>
  as(
    'ann',
    `insert into entries (id, n, t) values ($1, $2, $3) on conflict (user_id, id) do update set n = excluded.n, t = excluded.t`,
    [id, n, t],
  );
const logOf = async (id) => (await as('ann', 'select n, t from entries where id = $1', [id]))[0];
const start = Date.now();
const savedAt = start - DAY - 30 * 60e3; // locked for half an hour
await saveLog('skill-log-l1', logEntry({ savedAt }), savedAt);
await saveLog('skill-log-l1', logEntry({ savedAt, notes: 'in time' }), start);
assert.match(
  (await logOf('skill-log-l1')).n,
  /in time/,
  'a form left open is saved up to an hour late',
);
const longAgo = start - 3 * DAY;
await saveLog('skill-log-l2', logEntry({ savedAt: longAgo }), longAgo);
await saveLog('skill-log-l2', logEntry({ savedAt: longAgo, notes: 'late' }), start);
assert.doesNotMatch((await logOf('skill-log-l2')).n, /late/, 'then nothing in it changes');
assert.equal(Number((await logOf('skill-log-l2')).t), start + 1, 'and that phone reads it back');
await saveLog('skill-log-l2', logEntry({ savedAt: longAgo, privateNotes: 'late' }), start + 2);
assert.doesNotMatch((await logOf('skill-log-l2')).n, /late/, 'nor its private notes');
const offline = longAgo + DAY / 2;
await saveLog('skill-log-l3', logEntry({ savedAt: longAgo }), longAgo);
await saveLog('skill-log-l3', logEntry({ savedAt: longAgo, notes: 'offline' }), offline);
assert.match((await logOf('skill-log-l3')).n, /offline/, 'changed in time, sent late');
await saveLog('skill-log-l3', '', start);
assert.equal((await logOf('skill-log-l3')).n, '', 'a locked entry can be deleted');
const own = { savedAt: longAgo, addedAt: start - DAY / 2 };
await saveLog('skill-log-l4', logEntry(own), start - DAY / 2);
await saveLog('skill-log-l4', logEntry({ ...own, privateNotes: 'mine' }), start);
assert.match((await logOf('skill-log-l4')).n, /mine/, 'private notes, a day after it was added');
await saveLog('skill-log-l4', logEntry({ ...own, privateNotes: 'mine', notes: 'late' }), start + 1);
assert.doesNotMatch((await logOf('skill-log-l4')).n, /late/, 'but nothing else');
await saveLog('skill-log-l5', logEntry({}), longAgo);
await saveLog('skill-log-l5', logEntry({ notes: 'late' }), start);
assert.doesNotMatch((await logOf('skill-log-l5')).n, /late/, 'one from before the feature');
await saveLog('skill-log-d1', logEntry({ debrief: { id: 'x' } }), longAgo);
await saveLog('skill-log-d1', logEntry({ debrief: { id: 'x', confirmed: true } }), start);
assert.match((await logOf('skill-log-d1')).n, /confirmed/, 'one made from a debrief follows it');
await saveLog('skill-log-settings', '{"targets":{}}', longAgo);
await saveLog('skill-log-settings', '{"targets":{"iv":3}}', start);
assert.match((await logOf('skill-log-settings')).n, /iv/, 'the log’s settings are no entry');

// A shared job locks for both at once: added late it is kept as corrected, and offered to nobody.
const lockedJob = (text, time) =>
  JSON.stringify({ ...JSON.parse(wholeJob('one', text)), savedAt: time });
const jobRow = async (entry) =>
  (await db.query('select * from shared_jobs where entry_id = $1', [entry])).rows[0];
for (const [entry, time, versions, notes] of [
  ['skill-log-k1', start, [1, 2], ['theirs changed', 'mine changed']],
  ['skill-log-k2', longAgo, [0, 0], ['theirs', 'mine']],
]) {
  await as('ann', 'select share_job($1, $2, $3)', [ids.ben, entry, lockedJob('theirs', time)]);
  const { id } = await jobRow(entry);
  await as('ben', 'select keep_shared_job($1, $2, true)', [id, lockedJob('mine', time)]);
  await as('ann', 'select share_job($1, $2, $3)', [
    ids.ben,
    entry,
    lockedJob('theirs changed', time),
  ]);
  await as('ben', 'select keep_shared_job($1, $2, true)', [id, lockedJob('mine changed', time)]);
  const row = await jobRow(entry);
  assert.equal(row.status, 'added');
  assert.equal(row.body.savedAt, time);
  assert.deepEqual([row.from_version, row.to_version], versions);
  assert.deepEqual([row.body.notes, row.to_body.notes], notes);
}

// A locked debrief is confirmed or deleted, never changed.
await db.exec(`insert into mentor_links (mentor_id, mentee_id) values ('${ids.ann}', '${ids.ben}')
  on conflict do nothing`);
// (Written three days ago: the database stamps the time itself.)
await db.exec('alter table mentoring_items disable trigger mentoring_item_stamps');
await db.query(
  `insert into mentoring_items (id, mentor_id, mentee_id, kind, body, created_at)
   values ($1, $2, $3, 'debrief', '{"date":"a"}', now() - interval '3 days')`,
  ['00000000-0000-4000-8000-000000000051', ids.ann, ids.ben],
);
await db.exec('alter table mentoring_items enable trigger mentoring_item_stamps');
const lockedDebrief = `where id = '00000000-0000-4000-8000-000000000051'`;
await fails('ben', `update mentoring_items set body = '{"date":"b"}' ${lockedDebrief}`);
await as('ann', `update mentoring_items set done = true ${lockedDebrief}`);
const [confirmedLate] = await as('ann', `select * from mentoring_items ${lockedDebrief}`);
assert.deepEqual([confirmedLate.done, confirmedLate.body.date], [true, 'a']);
await as('ann', `delete from mentoring_items ${lockedDebrief}`);
assert.equal((await as('ann', `select * from mentoring_items ${lockedDebrief}`)).length, 0);

// No NHI numbers (feature 53): refused in new or changed text; the app's own records and the rest go through.
const NHI = 'Pt ZZZ0016 stable';
const refusesNhi = (who, sql, params) =>
  assert.rejects(as(who, sql, params), (error) => error.code === '23514');
const newEntry = `insert into entries (id, s, n, t) values ($1, 'i', $2, $3)
  on conflict (user_id, id) do update set s = excluded.s, n = excluded.n, t = excluded.t`;
await refusesNhi('ann', newEntry, ['cpg-1-1', NHI, start]);
await refusesNhi('ann', newEntry, [
  'skill-log-n1',
  logEntry({ savedAt: start, notes: `a\n${NHI}` }),
  start,
]);
await refusesNhi('ann', newEntry, [
  'scenario-run-n1',
  JSON.stringify({ runs: [{ plus: NHI }] }),
  start,
]);
await as('ann', newEntry, ['cpg-1-1', 'TXA10mg, seen Dec2026, ABC 1234', start]);
await refusesNhi('ann', newEntry, ['cpg-1-1', NHI, start + 1]);
assert.match((await logOf('cpg-1-1')).n, /TXA10mg/, 'the note before it stays');
await as('ann', newEntry, ['app-settings', '{"x":"abc1234"}', start]);
const nhiJob = JSON.stringify({ ...JSON.parse(wholeJob('one', NHI)), savedAt: start });
await refusesNhi('ann', 'select share_job($1, $2, $3)', [ids.ben, 'skill-log-n2', nhiJob]);
const newItem = `insert into mentoring_items (mentor_id, mentee_id, kind, body) values ($1, $2, $3, $4) returning id`;
const pairItem = (kind, body) => [ids.ann, ids.ben, kind, JSON.stringify(body)];
await refusesNhi('ann', newItem, pairItem('discuss', { text: NHI }));
await refusesNhi('ann', newItem, pairItem('debrief', { log: { quotes: [{ text: NHI }] } }));
const [nhiItem] = await as('ann', newItem, pairItem('resource', { url: 'https://a.test/abc1234' }));
await refusesNhi('ann', 'update mentoring_items set body = $2 where id = $1', [
  nhiItem.id,
  JSON.stringify({ text: NHI }),
]);
await refusesNhi('ann', `insert into custom_scenarios (id, scenario) values ('fall-n1', $1)`, [
  JSON.stringify({ title: 'Fall', scene: NHI }),
]);
// One saved before the rule: only its text is held up, not the rest of its row, nor deleting it.
await db.exec('alter table mentoring_items disable trigger refuse_nhi');
const [older] = await as('ann', newItem, pairItem('discuss', { text: NHI }));
await db.exec('alter table mentoring_items enable trigger refuse_nhi');
await as('ann', 'update mentoring_items set done = true where id = $1', [older.id]);
await as('ann', 'delete from mentoring_items where id = $1', [older.id]);
// The undo file takes it all back, and the schema puts it on again. (The newer change that uses it goes first.)
const runOffersUndo = readFileSync('supabase/changes/2026-12-29-2-run-offers-undo.sql', 'utf8');
const runOffersChange = readFileSync('supabase/changes/2026-12-29-2-run-offers.sql', 'utf8');
await db.exec(runOffersUndo);
await db.exec(readFileSync('supabase/changes/2026-12-27-2-no-nhi-undo.sql', 'utf8'));
await as('ann', newEntry, ['cpg-1-2', NHI, start]);
await db.exec(readFileSync('supabase/changes/2026-12-27-2-no-nhi.sql', 'utf8'));
await refusesNhi('ann', newEntry, ['cpg-1-3', NHI, start]);
await db.exec(runOffersChange);
await db.exec(runOffersChange); // twice is safe
await db.exec(runOffersUndo);
await db.exec(schema);

// Scenario runs sent as a request (feature 58, CS-I). Rae runs them; Lou is their learner; Sid is a stranger.
for (const [who, name] of [
  ['rae', 'Rae'],
  ['lou', 'Lou'],
  ['sid', 'Sid'],
]) {
  const made = await db.query(
    `insert into auth.users (id, raw_user_meta_data, email) values (gen_random_uuid(), $1, $2) returning id`,
    [JSON.stringify({ name }), `${who}@example.org`],
  );
  ids[who] = made.rows[0].id;
}
const sentRun = (at, changes = {}) => ({
  ...runForSaving({
    at,
    struggled: ['cpg-1-1'],
    rated: 'competencies',
    ratings: [3, null, 0],
    level: 'grad',
    plus: 'Calm',
    delta: '',
    takeaway: 'Glucose',
  }),
  ...changes,
});
const offerId = (number) => `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;
const SEND = 'select send_run_offer($1, $2, $3, $4, $5)';
const sendArgs = (number, { to = 'lou', scenario = 'netball', title = 'Netball', run } = {}) => [
  offerId(number),
  ids[to],
  scenario,
  title,
  JSON.stringify(run ?? sentRun(number)),
];
const offersOf = (who) => as(who, 'select * from my_run_offers()');
const runsOf = async (who, scenario = 'netball') => {
  const [row] = await as(who, 'select n from entries where id = $1', [`scenario-run-${scenario}`]);
  return row ? JSON.parse(row.n) : { count: 0, runs: [] };
};
const refusedWith = (code, who, sql, params) =>
  assert.rejects(as(who, sql, params), (error) => error.code === code);

// Only to someone on your list, or found by their whole email; never to yourself or signed out.
await refusedWith('42501', 'rae', SEND, sendArgs(1));
await refusedWith('42501', 'rae', SEND, sendArgs(1, { to: 'rae' }));
await fails(null, SEND, sendArgs(1));
await as('rae', `select * from crew_person_by_email('lou@example.org')`);
await as('sid', `select * from crew_person_by_email('lou@example.org')`);
await setPhone('lou', 'https://push.test/lou-old'); // an app from before: it asks for no runs
await setKinds('lou', 'https://push.test/lou', ['jobs', 'runs']);
await waiting();
await as('rae', SEND, sendArgs(1));
assert.deepEqual(
  await waiting(),
  [{ kind: 'run', from_name: 'Rae', endpoint: 'https://push.test/lou' }],
  'who, and nothing of the run; never to a phone with an older app',
);
// Sent twice it is kept once, under its own id or another.
await as('rae', SEND, sendArgs(1));
await as('rae', SEND, [offerId(2), ...sendArgs(1).slice(1)]);
assert.deepEqual(await waiting(), [], 'and told once');
const [forLou, ...more] = await offersOf('lou');
assert.equal(more.length, 0);
assert.deepEqual(
  [forLou.is_sent, forLou.name, forLou.scenario, forLou.title, forLou.run],
  [false, 'Rae', 'netball', 'Netball', sentRun(1)],
);
assert.equal((await runsOf('lou')).count, 0, 'nothing in their record yet');
// Once sent, the runner sees who, which and when, never the run or its score (MV-T); a stranger sees nothing.
const [forRae] = await offersOf('rae');
assert.deepEqual(
  [forRae.is_sent, forRae.name, forRae.title, forRae.run],
  [true, 'Lou', 'Netball', null],
);
assert.deepEqual(await offersOf('sid'), []);
await fails(null, 'select * from my_run_offers()');
for (const who of ['rae', 'lou', 'sid', null]) {
  await refusedWith('42501', who, 'select * from run_offers');
  await refusedWith('42501', who, `update run_offers set title = 'x'`);
  await refusedWith('42501', who, 'delete from run_offers');
  await fails(who, 'select * from private.answered_run_offers');
  await fails(who, 'select private.clear_old_run_offers()');
}
const ANSWER = 'select answer_run_offer($1, $2) as done';
const answerRun = async (who, number, isAccepted) =>
  (await as(who, ANSWER, [offerId(number), isAccepted]))[0].done;
await fails(null, ANSWER, [offerId(1), true]);
await fails(null, 'select withdraw_run_offer($1)', [offerId(1)]);
await fails('lou', ANSWER, [offerId(1), null]);
for (const who of ['rae', 'sid']) {
  assert.equal(await answerRun(who, 1, true), false, 'only whom it is for can answer');
}
for (const who of ['lou', 'sid']) await as(who, 'select withdraw_run_offer($1)', [offerId(1)]);
assert.equal((await offersOf('lou')).length, 1, 'only the runner takes it back');
// Added once, however often it is answered or sent again.
assert.equal(await answerRun('lou', 1, true), true);
assert.equal(await answerRun('lou', 1, true), false);
assert.equal(await answerRun('lou', 1, false), false);
assert.deepEqual(await runsOf('lou'), { count: 1, runs: [sentRun(1)] });
assert.equal((await runsOf('rae')).count, 0, 'nothing in the runner’s own record');
await as('rae', SEND, sendArgs(1));
assert.deepEqual([await offersOf('lou'), await offersOf('rae')], [[], []], 'it does not come back');
// "No thanks" and withdrawing delete it.
const offersKept = async () => (await db.query('select * from run_offers')).rows.length;
await as('rae', SEND, sendArgs(3));
assert.equal(await answerRun('lou', 3, false), true);
assert.equal(await offersKept(), 0);
await as('rae', SEND, sendArgs(4));
await as('rae', 'select withdraw_run_offer($1)', [offerId(4)]);
assert.equal(await offersKept(), 0);
assert.equal(await answerRun('lou', 4, true), false, 'too late to add it');
await as('rae', SEND, sendArgs(4));
assert.equal(await offersKept(), 0, 'nor sent again by a phone that missed the reply');
assert.equal((await runsOf('lou')).count, 1);
// After 30 days it can't be added, is never listed, and is deleted (owner, 29 Dec 2026).
for (const [age, isThere] of [
  ['29 days', true],
  ['30 days', false],
]) {
  await as('rae', SEND, sendArgs(5));
  await db.query('update run_offers set created_at = now() - $1::interval', [age]);
  assert.equal((await offersOf('rae')).length, isThere ? 1 : 0, age);
  assert.equal(await answerRun('lou', 5, false), isThere);
  assert.equal(await offersKept(), 0);
  await db.exec('delete from private.answered_run_offers');
}
await as('rae', SEND, sendArgs(5));
await db.exec(`update run_offers set created_at = now() - interval '31 days'`);
assert.equal(await answerRun('lou', 5, true), false, 'the answer itself checks the age');
assert.equal((await runsOf('lou')).count, 1);
// Only a run as the app makes one.
for (const run of [
  null,
  [],
  'text',
  sentRun(6, { at: undefined }),
  sentRun(6, { at: 'today' }),
  sentRun(6, { at: 1.5 }),
  sentRun(6, { at: -1 }),
  sentRun(6, { at: Date.now() + 2 * DAY }),
  sentRun(6, { at: 1e200 }),
  sentRun(6, { struggled: 'cpg-1-1' }),
  sentRun(6, { struggled: ['<b>'] }),
  sentRun(6, { struggled: [{ a: 1 }] }),
  sentRun(6, { struggled: Array(61).fill('cpg-1-1') }),
  sentRun(6, { ratings: undefined }),
  sentRun(6, { ratings: [4] }),
  sentRun(6, { ratings: ['3'] }),
  sentRun(6, { rated: 'other' }),
  sentRun(6, { level: { a: 1 } }),
  sentRun(6, { plus: 'x'.repeat(401) }),
  sentRun(6, { plus: ['a'] }),
  sentRun(6, { extra: 'x' }),
]) {
  await assert.rejects(
    as('rae', SEND, [...sendArgs(6).slice(0, 4), JSON.stringify(run)]),
    /Not a scenario run/,
    JSON.stringify(run),
  );
}
await fails('rae', SEND, [...sendArgs(6).slice(0, 4), null]);
await fails('rae', SEND, sendArgs(6, { scenario: 'bad id!' }));
await fails('rae', SEND, sendArgs(6, { title: ' ' }));
await fails('rae', SEND, [null, ...sendArgs(6).slice(1)]);
await refusesNhi('rae', SEND, sendArgs(6, { run: sentRun(6, { plus: NHI }) }));
await refusesNhi('rae', SEND, sendArgs(6, { title: NHI }));
await as('rae', SEND, sendArgs(6, { title: 'Long '.repeat(60) }));
assert.ok((await offersOf('lou'))[0].title.length <= 120);
// The longest run the app can make goes, and can be added.
const longest = sentRun(7, {
  plus: '\n'.repeat(400),
  delta: 'é'.repeat(400),
  takeaway: 'x'.repeat(400),
});
await as('rae', SEND, sendArgs(7, { run: longest }));
assert.equal(await answerRun('lou', 7, true), true);
assert.deepEqual((await runsOf('lou')).runs[0], longest);
await db.exec('delete from run_offers');
// At most 10 waiting for one person, and 50 in all; one sent before still counts as sent.
for (let number = 100; number < 110; number += 1) await as('rae', SEND, sendArgs(number));
await refusedWith('54000', 'rae', SEND, sendArgs(110));
await as('rae', SEND, sendArgs(105));
await as('sid', SEND, sendArgs(111));
assert.equal((await offersOf('lou')).length, 11, 'someone else’s still come');
await answerRun('lou', 100, false);
await as('rae', SEND, sendArgs(110));
await db.query(
  `insert into run_offers (id, from_id, to_id, scenario, title, run)
   select gen_random_uuid(), $1, $2, 'fill', 'Fill', jsonb_build_object('at', i) from generate_series(1, 40) i`,
  [ids.rae, ids.sid],
);
await as('rae', `select * from crew_person_by_email('ann@example.org')`);
await refusedWith('54000', 'rae', SEND, sendArgs(112, { to: 'ann' }));
// Withdrawn before its send arrived, as when that was held up on the way: it is not kept when it comes.
await db.exec('delete from run_offers; delete from private.answered_run_offers');
await as('rae', 'select withdraw_run_offer($1)', [offerId(120)]);
await as('rae', SEND, sendArgs(120));
assert.equal(await offersKept(), 0);
await as('rae', SEND, sendArgs(121));
await as('lou', 'select withdraw_run_offer($1)', [offerId(121)]); // not theirs, and nothing noted
assert.equal(await answerRun('lou', 121, false), true);
// Sending and withdrawing over and over fills nothing: 200 answered or withdrawn in 30 days, then no more go.
const endedKept = async () =>
  (
    await db.query('select count(*)::int c from private.answered_run_offers where sender = $1', [
      ids.rae,
    ])
  ).rows[0].c;
assert.equal(await endedKept(), 2);
for (let number = 1000; number < 1198; number += 1) {
  await as('rae', 'select withdraw_run_offer($1)', [offerId(number)]);
}
assert.equal(await endedKept(), 200);
await as('rae', 'select withdraw_run_offer($1)', [offerId(1199)]);
assert.equal(await endedKept(), 200);
await refusedWith('54000', 'rae', SEND, sendArgs(1200));
await as('rae', SEND, sendArgs(120)); // one already answered is still only a reply that was lost
assert.equal(await offersKept(), 0);
await as('sid', SEND, sendArgs(1201)); // nobody else is held up
await db.exec(`update private.answered_run_offers set answered_at = now() - interval '30 days'`);
await as('rae', SEND, sendArgs(1202));
assert.equal(await endedKept(), 0);
await answerRun('lou', 1202, false);
assert.equal(await endedKept(), 1, 'counted against the sender, whoever ended it');
// The hourly limit on notifications counts these too (NT-F): the request still goes.
await db.exec('delete from run_offers; delete from private.notice_sends');
await waiting();
await db.query(
  'insert into private.notice_sends (sender) select $1::uuid from generate_series(1, 30)',
  [ids.rae],
);
await as('rae', SEND, sendArgs(113));
assert.deepEqual(await waiting(), []);
assert.equal((await offersOf('lou')).length, 1);
// Deleting either account takes the request too.
await as('rae', 'select delete_my_account()');
assert.equal(await offersKept(), 0);
assert.equal(await endedKept(), 0);
await as('sid', SEND, sendArgs(114));
await as('lou', 'select delete_my_account()');
assert.equal(await offersKept(), 0);
assert.deepEqual(await offersOf('sid'), []);

// The change file leaves the database as the schema does, and its undo as it was before.
const shapeNow = async () =>
  (
    await db.query(`
    select pg_get_functiondef(p.oid) || coalesce(p.proacl::text, '') as part from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'private') and p.prokind = 'f'
    union all select conrelid::regclass || ' ' || conname || ' ' || pg_get_constraintdef(oid) from pg_constraint
      where connamespace in ('public'::regnamespace, 'private'::regnamespace)
    union all select indexdef from pg_indexes where schemaname in ('public', 'private')
    union all select c.oid::regclass || ' ' || c.relrowsecurity || coalesce(c.relacl::text, '') from pg_class c
      where c.relkind = 'r' and c.relnamespace in ('public'::regnamespace, 'private'::regnamespace)
    union all select pg_get_triggerdef(oid) from pg_trigger where not tgisinternal
    order by 1`)
  ).rows.map(({ part }) => part);
const wholeShape = await shapeNow();
await db.exec(runOffersUndo);
const undone = await shapeNow();
assert.ok(!undone.some((part) => part.includes('run_offer')), 'the undo leaves nothing behind');
// A phone still on the newer app keeps its other notifications, and one on the older app is as before.
const wantsOf = async (kinds) => {
  await setKinds('sid', 'https://push.test/sid', kinds);
  return (await as('sid', 'select wants from notice_phones'))[0].wants;
};
assert.deepEqual(await wantsOf(['jobs', 'runs']), ['jobs']);
assert.deepEqual(await wantsOf(null), ['jobs']);
assert.deepEqual(await wantsOf(['debriefs', 'declined']), ['debriefs', 'declined']);
await db.exec(runOffersChange);
assert.deepEqual(await shapeNow(), wholeShape);

console.log('schema checks passed');
