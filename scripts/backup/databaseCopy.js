/*
 * Reads everything worth keeping out of the database, and puts it back (docs/backups.md).
 * Every function takes `run(sql, values)`, which returns the rows, so the tests can use a database in
 * memory. Rows stay as the database's own JSON text: nothing is rounded or reformatted on the way.
 */

export const COPY_FORMAT = 1;
// Who has an account, with their scrambled passwords and how they sign in. Not who is signed in now.
const ACCOUNT_TABLES = ['auth.users', 'auth.identities'];
// Left out: codes that last minutes, and phones' notification addresses, since putting those back
// could notify a phone that has since signed out. The app adds a phone again.
export const LEFT_OUT = [
  'public.mentor_codes',
  'public.run_codes',
  'public.push_notices',
  'public.push_subscriptions',
  'public.notice_phones',
  'private.notice_sends',
];
const TABLES_SQL = `
  select n.nspname || '.' || c.relname as name,
    format('%I.%I', n.nspname, c.relname) as quoted,
    (select json_agg(a.attname order by a.attnum) from pg_attribute a
      where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped and a.attgenerated = '')
      as columns,
    (select a.attname from pg_attribute a
      where a.attrelid = c.oid and a.attnum > 0 and a.attidentity <> '') as counter
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where c.relkind = 'r' and (n.nspname in ('public', 'private')
    or n.nspname || '.' || c.relname in (${ACCOUNT_TABLES.map((name) => `'${name}'`).join(', ')}))
  order by 1`;
const LINKS_SQL = `
  select k.conrelid::regclass::text as child, k.confrelid::regclass::text as parent,
    (select string_agg(format('c.%I = p.%I', ca.attname, pa.attname), ' and ')
      from unnest(k.conkey, k.confkey) as pair (child_column, parent_column)
      join pg_attribute ca on ca.attrelid = k.conrelid and ca.attnum = pair.child_column
      join pg_attribute pa on pa.attrelid = k.confrelid and pa.attnum = pair.parent_column) as same,
    (select string_agg(format('c.%I is not null', ca.attname), ' and ')
      from unnest(k.conkey) as one (child_column)
      join pg_attribute ca on ca.attrelid = k.conrelid and ca.attnum = one.child_column) as filled
  from pg_constraint k join pg_namespace n on n.oid = k.connamespace
  where k.contype = 'f'
    and (n.nspname in ('public', 'private') or k.conrelid = 'auth.identities'::regclass)`;

/** The database's tables: { name, quoted, columns, counter } (counter: its self-numbering column). */
const tablesNow = (run) => run(TABLES_SQL);

/** Reads one table for the copy. The long name is on purpose: entries has a column called t. */
async function readTable(run, { name, quoted }) {
  const [{ total, rows }] = await run(
    `select count(*)::int as total, coalesce(jsonb_agg(to_jsonb(whole_row)), '[]')::text as rows
      from ${quoted} whole_row`,
  );
  return { name, total, rows };
}

/** Copies the whole database as it is at one moment. `project` is "live" or "test". */
export async function takeCopy(run, project, madeAt = new Date()) {
  await run('begin transaction isolation level repeatable read read only');
  try {
    // An error, rather than a copy with rows missing, if this sign-in may not see every row.
    await run('set local row_security = off');
    const tables = [];
    for (const table of await tablesNow(run)) {
      if (!LEFT_OUT.includes(table.name)) tables.push(await readTable(run, table));
    }
    const people = tables.find(({ name }) => name === 'auth.users');
    if (!people?.total) throw new Error('No accounts were found, so no copy was made.');
    return { format: COPY_FORMAT, project, madeAt: madeAt.toISOString(), tables };
  } finally {
    await run('rollback');
  }
}

/** The SQL that puts a table's rows back; `$1` is its rows as JSON. Rows still there are kept. */
export function putBackSql({ quoted, columns }) {
  const list = columns.map((column) => `"${column.replaceAll('"', '""')}"`).join(', ');
  return `with put as (
    insert into ${quoted} (${list}) overriding system value
    select ${list} from jsonb_populate_recordset(null::${quoted}, $1::jsonb)
    on conflict do nothing returning 1
  ) select count(*)::int as added from put`;
}

/** The SQL that moves a table's own numbering past the rows put back. */
export const counterSql = ({ quoted, counter }) =>
  `select setval(pg_get_serial_sequence('${quoted}', '${counter}'),
    greatest((select coalesce(max("${counter}"), 0) from ${quoted}), 1))`;

/** Pairs each table in the copy with today's table; columns the copy does not have keep their default. */
export function matchTables(copy, tables) {
  return copy.tables.map(({ name, total, rows }) => {
    const table = tables.find((candidate) => candidate.name === name);
    if (!table)
      throw new Error(`The database has no table ${name}: run supabase/schema.sql first.`);
    const copied = Object.keys(JSON.parse(rows)[0] ?? {});
    const columns = table.columns.filter((column) => !total || copied.includes(column));
    return { ...table, columns, total, rows };
  });
}

/** Throws if any row belongs to something that is not there, such as a person's work without them. */
async function checkLinks(run) {
  for (const { child, parent, same, filled } of await run(LINKS_SQL)) {
    const [{ lost }] = await run(`select count(*)::int as lost from ${child} c
      where ${filled} and not exists (select 1 from ${parent} p where ${same})`);
    if (lost > 0) throw new Error(`${lost} rows in ${child} would belong to nothing in ${parent}.`);
  }
}

/** Empties every table the copy covers, and what hangs off an account (sign-ins, phones). */
async function emptyTables(run, tables) {
  // First with the database's own rules on, which clear the sign-ins and phones of each account.
  await run('delete from auth.users where true');
  await run('set local session_replication_role = replica');
  for (const { quoted } of tables) await run(`delete from ${quoted} where true`);
}

/**
 * Puts a copy back, all or nothing. isReplacing: the database becomes exactly the copy; otherwise only
 * what is missing is added. `isTrial` undoes it at the end. Returns [{ name, added }].
 */
export async function putBack(run, copy, { isReplacing = false, isTrial = false } = {}) {
  if (copy.format !== COPY_FORMAT) throw new Error('This backup is from another version.');
  await run('begin');
  try {
    await run('set local row_security = off');
    const tables = await tablesNow(run);
    const matched = matchTables(copy, tables);
    if (isReplacing) await emptyTables(run, tables);
    // The rows go in as they were: no notifications, history or new profiles made on the way.
    await run('set local session_replication_role = replica');
    const added = [];
    for (const table of matched) {
      const [result] = await run(putBackSql(table), [table.rows]);
      if (table.counter) await run(counterSql(table));
      added.push({ name: table.name, added: result.added });
    }
    await checkLinks(run);
    await run(isTrial ? 'rollback' : 'commit');
    return added;
  } catch (error) {
    await run('rollback');
    throw error;
  }
}

/** Emails of the accounts in the copy that the database no longer has. */
export async function accountsMissing(run, copy) {
  const users = JSON.parse(copy.tables.find(({ name }) => name === 'auth.users').rows);
  const now = new Set((await run('select id::text as id from auth.users')).map(({ id }) => id));
  return users.filter(({ id }) => !now.has(id)).map(({ email }) => email);
}
