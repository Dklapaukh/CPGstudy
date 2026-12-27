/*
 * A practice restore on the test database (docs/backups.md): makes a made-up person, copies the database,
 * deletes the person, puts the copy back and checks everything about them is the same. It takes them away
 * again at the end. Only ever run on the test database (backup.js sees to that).
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { putBack, takeCopy } from './databaseCopy.js';
import { lock, unlock } from './lockedFile.js';

const NOTE = 'Made up for a practice restore: macrons āēīōū, “quotes” and 😀';

/** Makes the person with an account, a profile and two saved items. */
async function makePerson(run, id) {
  await run(
    `insert into auth.users (id, email, encrypted_password, raw_user_meta_data)
      values ($1, $2, 'not-a-password', $3)`,
    [id, `practice-${id}@example.org`, JSON.stringify({ name: 'Practice Person' })],
  );
  await run(
    `insert into public.entries (user_id, id, s, n, t)
      values ($1, 'practice-one', 'v', $2, 1766000000000), ($1, 'practice-two', 'c', '', 1766000000001)`,
    [id, NOTE],
  );
}

/** Everything the database has about the person, as one text to compare. */
async function everythingAbout(run, id) {
  const [{ about }] = await run(
    `select jsonb_build_object(
      'account', (select to_jsonb(u) from auth.users u where u.id = $1),
      'profile', (select to_jsonb(p) from public.profiles p where p.id = $1),
      'entries', (select jsonb_agg(to_jsonb(e) order by e.id) from public.entries e where e.user_id = $1),
      'history', (select jsonb_agg(to_jsonb(h) order by h.row_id) from public.history h
        where h.user_id = $1))::text as about`,
    [id],
  );
  return about;
}

/** Runs the practice; `say` prints a line. Throws if anything came back different. */
export async function practise(run, say) {
  const id = randomUUID();
  const passphrase = randomBytes(16).toString('hex');
  const removePerson = () => run('delete from auth.users where id = $1', [id]);
  try {
    await makePerson(run, id);
    const before = await everythingAbout(run, id);
    say('1. Made up a person, with an account and two saved items.');
    const file = lock(JSON.stringify(await takeCopy(run, 'test')), passphrase);
    say('2. Took a copy of the test database and locked it.');
    await removePerson();
    const gone = JSON.parse(await everythingAbout(run, id));
    if (gone.account || gone.entries) throw new Error('The made-up person was not deleted.');
    say('3. Deleted the person and everything of theirs.');
    await putBack(run, JSON.parse(unlock(file, passphrase)));
    if ((await everythingAbout(run, id)) !== before) throw new Error('They came back different.');
    say('4. Opened the copy and put it back: everything of theirs is the same as before.');
  } finally {
    await removePerson();
  }
}
