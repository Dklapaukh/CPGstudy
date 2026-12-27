// The owner's weekly backup (docs/backups.md): locking, what is copied, and putting it back, tried on
// supabase/schema.sql in a database in memory, with made-up people.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { lock, unlock } from '../scripts/backup/lockedFile.js';
import { accountsMissing, LEFT_OUT, putBack, takeCopy } from '../scripts/backup/databaseCopy.js';
import {
  copiesToDelete,
  fileNameFor,
  isBackupName,
  WEEKS_KEPT,
} from '../scripts/backup/backupNames.js';
import { typeInto } from '../scripts/backup/askHidden.js';
import { practise } from '../scripts/backup/practise.js';

const ANN = '00000000-0000-4000-8000-000000000001';
const BEN = '00000000-0000-4000-8000-000000000002';
const PHRASE = 'made up words for a test';
// Stand-ins for the parts of Supabase the schema uses, as in supabase/check-schema.mjs.
const SUPABASE_PARTS = `
  create role anon; create role authenticated;
  create schema auth; create schema extensions;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}',
    email text unique, encrypted_password text, email_confirmed_at timestamptz,
    updated_at timestamptz, confirmed_at timestamptz generated always as (email_confirmed_at) stored);
  create table auth.identities (id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users (id) on delete cascade, provider text);
  create table auth.sessions (id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users (id) on delete cascade);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema vault; create view vault.decrypted_secrets as
    select 'reminder_secret_key' as name, 'the-key' as decrypted_secret;
  create schema net;
  create function net.http_post(url text, headers jsonb, body jsonb, timeout_milliseconds int)
    returns bigint language sql as $$ select 1::bigint $$;`;

let db;
const run = async (sql, values) => (await db.query(sql, values)).rows;
const count = async (table) => (await run(`select count(*)::int as n from ${table}`))[0].n;
/** Everything in every table of a copy, to compare two. */
const contents = ({ tables }) =>
  tables.map(({ name, rows }) => [
    name,
    JSON.parse(rows)
      .map((row) => JSON.stringify(row))
      .sort(),
  ]);

before(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_PARTS);
  await db.exec(readFileSync('supabase/schema.sql', 'utf8'));
  for (const [id, name] of [
    [ANN, 'Ann Āwhina'],
    [BEN, 'Ben'],
  ]) {
    await run('insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)', [
      id,
      `${name.slice(0, 3)}@example.org`,
      JSON.stringify({ name }),
    ]);
    await run('insert into auth.identities (user_id, provider) values ($1, $2)', [id, 'email']);
    await run(
      `insert into public.entries (user_id, id, s, n, t) values ($1, 'one', 'v', 'a "note" 😀', 1766000000000)`,
      [id],
    );
  }
  await run(
    `insert into public.notice_phones (endpoint, user_id, p256dh, auth)
      values ('https://phone.example.org/1', $1, 'a', 'b')`,
    [BEN],
  );
  await run(`insert into public.shared_jobs (from_id, to_id, entry_id) values ($1, $2, 'job')`, [
    ANN,
    BEN,
  ]);
});
after(() => db.close());

test('a locked backup opens only with its passphrase, and shows any damage', () => {
  const file = lock('kia ora 😀', PHRASE);
  assert.equal(unlock(file, PHRASE), 'kia ora 😀');
  assert.ok(!file.includes('kia ora'));
  assert.notDeepEqual(file, lock('kia ora 😀', PHRASE), 'the same text never locks the same way');
  assert.throws(() => unlock(file, `${PHRASE}.`), /wrong, or the file is damaged/);
  const damaged = Buffer.from(file);
  damaged[damaged.length - 1] ^= 1;
  assert.throws(() => unlock(damaged, PHRASE), /damaged/);
  assert.throws(() => unlock(file.subarray(0, 60), PHRASE), /cut short/);
  assert.throws(() => unlock(Buffer.from('something else'), PHRASE), /not an Up to Scratch/);
});

test('a copy has every table but the ones left out, and never the sign-ins', async () => {
  const names = (await takeCopy(run, 'test')).tables.map(({ name }) => name);
  const all = await run(`select schemaname || '.' || tablename as name from pg_tables
    where schemaname in ('public', 'private')`);
  const wanted = all.map(({ name }) => name).filter((name) => !LEFT_OUT.includes(name));
  assert.deepEqual([...names].sort(), [...wanted, 'auth.users', 'auth.identities'].sort());
});

test('a deleted person comes back the same, and nobody else changes', async () => {
  const copy = await takeCopy(run, 'test');
  const notices = await count('public.push_notices');
  assert.equal(notices, 1, 'Ben was told about the shared job');
  await run('delete from auth.users where id = $1', [ANN]);
  await run(`update public.profiles set name = 'Benjamin' where id = $1`, [BEN]);
  assert.deepEqual(await accountsMissing(run, copy), ['Ann@example.org']);
  await putBack(run, copy);
  assert.deepEqual(await accountsMissing(run, copy), []);
  const [{ name }] = await run('select name from public.profiles where id = $1', [BEN]);
  assert.equal(name, 'Benjamin', 'a later change is kept');
  await run(`update public.profiles set name = 'Ben' where id = $1`, [BEN]);
  assert.deepEqual(contents(await takeCopy(run, 'test')), contents(copy));
  assert.equal(await count('public.push_notices'), notices, 'nobody is notified again');
});

test('a trial changes nothing', async () => {
  const copy = await takeCopy(run, 'test');
  await run('delete from public.entries where user_id = $1', [ANN]);
  const added = await putBack(run, copy, { isTrial: true });
  assert.equal(added.find(({ name }) => name === 'public.entries').added, 1);
  assert.equal(await count('public.entries'), 1);
  await putBack(run, copy);
  assert.equal(await count('public.entries'), 2);
});

test('replacing makes the database exactly the copy, and signs everyone out', async () => {
  const copy = await takeCopy(run, 'test');
  await run('insert into auth.sessions (user_id) values ($1)', [ANN]);
  await run(`insert into auth.users (id, email) values (gen_random_uuid(), 'new@example.org')`);
  await run(`update public.entries set n = 'damaged' where true`);
  await putBack(run, copy, { isReplacing: true });
  assert.deepEqual(contents(await takeCopy(run, 'test')), contents(copy));
  assert.equal(await count('auth.sessions'), 0);
  assert.equal(await count('public.notice_phones'), 0);
  // The table that numbers its own rows goes on after the ones put back.
  await run(
    `insert into public.history (user_id, entry_id, at) values ('${ANN}', 'one', 1766000000000)`,
  );
});

test('a restore that would leave work belonging to nobody is undone', async () => {
  const copy = await takeCopy(run, 'test');
  await run('delete from auth.users where id = $1', [ANN]);
  // The same person has since made a new account with the same email.
  await run(`insert into auth.users (id, email) values (gen_random_uuid(), 'Ann@example.org')`);
  await assert.rejects(putBack(run, copy), /belong to nothing/);
  assert.equal(await count('public.entries'), 1, 'nothing was changed');
  await putBack(run, copy, { isReplacing: true });
});

test('the practice restore works and leaves nothing behind', async () => {
  const copy = await takeCopy(run, 'test');
  const lines = [];
  await practise(run, (line) => lines.push(line));
  assert.equal(lines.length, 4);
  assert.deepEqual(contents(await takeCopy(run, 'test')), contents(copy));
});

test('backups over 8 weeks old are deleted, and only backups', () => {
  const now = new Date('2026-12-27T01:00:00Z');
  const name = fileNameFor('live', now);
  assert.equal(name, 'live-2026-12-27T01-00-00Z.locked');
  assert.ok(isBackupName(name));
  const old = 'live-2026-11-01T00-59-59Z.locked';
  const names = [name, 'live-2026-11-01T01-00-01Z.locked', old, 'live-2020.locked', 'photo.jpg'];
  assert.deepEqual(copiesToDelete(names, now), [old]);
  assert.match(readFileSync('privacy.html', 'utf8'), new RegExp(`${WEEKS_KEPT}\\s+weeks old`));
});

test('typing a password: paste, backspace and Ctrl+C', () => {
  assert.equal(typeInto('ab', 'cd'), 'abcd');
  assert.equal(typeInto('ab😀', '\u007f'), 'ab');
  assert.equal(typeInto('ab', '\u0003'), null);
});

test('the backup never skips checking that it is talking to Supabase', () => {
  const code = readFileSync('scripts/backup/backup.js', 'utf8');
  assert.match(code, /ssl: \{ ca: /);
  assert.doesNotMatch(code, /rejectUnauthorized/);
});
