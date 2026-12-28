/*
 * The owner's weekly private copy of the live database, and putting one back (docs/backups.md). Started
 * by "Up to Scratch backup.cmd" on the owner's Windows computer; it asks what to do. The database password and the
 * passphrase are typed each time, never shown, saved or taken from the command line.
 * Depends on pg (this folder's own package.json) and the files beside it.
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import pg from 'pg';
import { accountsMissing, putBack, takeCopy } from './databaseCopy.js';
import { lock, unlock } from './lockedFile.js';
import { askHidden } from './askHidden.js';
import { copiesToDelete, fileNameFor, isBackupName } from './backupNames.js';
import { practise } from './practise.js';

// If the live project is ever lost, put the new one's reference and region here, then restore.
const PROJECTS = {
  live: { ref: 'ntivdqtfkczabisjbzeh', region: 'ap-southeast-2', title: 'cpg-study-app' },
  test: { ref: 'xmgxouyqcojacdvagxdl', region: 'ap-southeast-1', title: 'CPG-study-test' },
};
// In the home folder, not Documents, which OneDrive often copies to Microsoft.
const FOLDER = join(homedir(), 'Up to Scratch backups');
const SHORTEST_PASSPHRASE = 16;
const CONNECT_TIMEOUT_MS = 20_000;
const WRONG_PASSWORD = '28P01';
// Supabase does not say which of its two doors a project is behind; the wrong one does not know it.
const DOORS = ['aws-0', 'aws-1'];
const WRONG_DOOR = /tenant|user not found|ENOTFOUND/i;

const say = (line = '') => console.log(line);

/** Asks a question whose answer may be seen. */
async function ask(question) {
  const reader = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await reader.question(question)).trim();
  } finally {
    reader.close();
  }
}

/** Signs in through one door; the connection is encrypted and checked against Supabase's certificate. */
async function openDoor({ ref, region }, door, password) {
  const client = new pg.Client({
    host: `${door}-${region}.pooler.supabase.com`,
    port: 5432,
    database: 'postgres',
    user: `postgres.${ref}`,
    password,
    ssl: { ca: readFileSync(new URL('supabase-ca.crt', import.meta.url), 'utf8') },
    connectionTimeoutMillis: CONNECT_TIMEOUT_MS,
  });
  await client.connect();
  return client;
}

/** Signs in to a project's database, asking for its password. Returns { run, close }. */
async function connect(name) {
  const project = PROJECTS[name];
  const password = await askHidden(`Database password for ${project.title} (nothing shows): `);
  for (const door of DOORS) {
    try {
      const client = await openDoor(project, door, password);
      const run = async (sql, values) => (await client.query(sql, values)).rows;
      return { run, close: () => client.end() };
    } catch (error) {
      if (error.code === WRONG_PASSWORD) {
        throw new Error('That database password is wrong.', { cause: error });
      }
      if (!WRONG_DOOR.test(error.message)) throw error;
    }
  }
  throw new Error(`Supabase does not know ${project.title}, or this computer is offline.`);
}

/** The backups in the folder, newest first. */
const backupNames = () =>
  existsSync(FOLDER) ? readdirSync(FOLDER).filter(isBackupName).sort().reverse() : [];

const openBackup = (name, passphrase) =>
  JSON.parse(unlock(readFileSync(join(FOLDER, name)), passphrase));

/** Asks for the passphrase: twice the first time; later it must open the newest backup. */
async function askPassphrase() {
  const [newest] = backupNames();
  const passphrase = await askHidden('Your backup passphrase (nothing shows): ');
  if (newest) {
    openBackup(newest, passphrase);
    return passphrase;
  }
  if (passphrase.length < SHORTEST_PASSPHRASE) {
    throw new Error(`Use at least ${SHORTEST_PASSPHRASE} characters: four or five random words.`);
  }
  if ((await askHidden('Type it again: ')) !== passphrase) throw new Error('The two differ.');
  return passphrase;
}

/** Saves a locked copy, then opens the saved file to be sure it works. Returns its name. */
async function saveCopy(run, project, passphrase) {
  const madeAt = new Date();
  const copy = await takeCopy(run, project, madeAt);
  const name = fileNameFor(project, madeAt);
  mkdirSync(FOLDER, { recursive: true });
  const text = JSON.stringify(copy);
  writeFileSync(join(FOLDER, name), lock(text, passphrase), { flag: 'wx' });
  if (JSON.stringify(openBackup(name, passphrase)) !== text) {
    throw new Error('The saved file is not the same as the database: do not rely on it.');
  }
  return { name, copy };
}

/** Prints how much is in a copy. */
function describe({ madeAt, project, tables }) {
  say(`  From the ${project} database, ${new Date(madeAt).toLocaleString('en-NZ')}:`);
  tables.filter(({ total }) => total > 0).forEach(({ name, total }) => say(`  ${total} ${name}`));
}

/** Choice 1: this week's copy, then the ones past their time are deleted. */
async function weeklyCopy() {
  const passphrase = await askPassphrase();
  const { run, close } = await connect('live');
  try {
    const { name, copy } = await saveCopy(run, 'live', passphrase);
    say(`\nDone. Saved, opened again and checked: ${join(FOLDER, name)}`);
    describe(copy);
  } finally {
    await close();
  }
  copiesToDelete(backupNames(), new Date()).forEach((old) => {
    unlinkSync(join(FOLDER, old));
    say(`Deleted, over 8 weeks old: ${old}`);
  });
}

/** Lets the owner pick a backup by its number. */
async function pickBackup() {
  const names = backupNames();
  if (!names.length) throw new Error(`There are no backups in ${FOLDER}.`);
  names.forEach((name, index) => say(`  ${index + 1}. ${name}`));
  const picked = names[Number((await ask('Which one? Its number, or Enter for 1: ')) || 1) - 1];
  if (!picked) throw new Error('No backup has that number.');
  return picked;
}

/** Choice 2: opens a backup and says what is in it. */
async function checkBackup() {
  const name = await pickBackup();
  describe(openBackup(name, await askHidden('Its passphrase (nothing shows): ')));
  say('It opens, and nothing in it is damaged.');
}

/** Says what a restore would do and waits for the owner to type the words. */
async function confirmRestore(run, copy, isReplacing) {
  const back = await accountsMissing(run, copy);
  say(`\nAccounts that would come back: ${back.length ? back.join(', ') : 'none'}.`);
  if (back.length) say('If any of them deleted their account on purpose, delete it again after.');
  const changes = await putBack(run, copy, { isReplacing, isTrial: true });
  const added = changes.reduce((sum, table) => sum + table.added, 0);
  say(`A trial run worked: ${added} rows would go in. Nothing is changed yet.`);
  if (isReplacing) say('EVERYTHING saved since that copy would be lost, and everyone signed out.');
  const words = `restore ${copy.project}`;
  return (await ask(`Type "${words}" to go ahead, or Enter to stop: `)) === words;
}

/** Choice 3: puts a backup back into the database it came from, after saving how it is now. */
async function restore() {
  const name = await pickBackup();
  const passphrase = await askHidden('Its passphrase (nothing shows): ');
  const copy = openBackup(name, passphrase);
  say('  1. Add back only what is missing. Nothing there now is changed. (For something deleted.)');
  say('  2. Make the database exactly as it was in the copy. (For something damaged.)');
  const isReplacing = (await ask('Which? 1 or 2, Enter for 1: ')) === '2';
  const { run, close } = await connect(copy.project);
  try {
    // An empty database (a new project) has nothing to save first.
    const [{ people }] = await run('select count(*)::int as people from auth.users');
    if (people) say(`Saved first: ${(await saveCopy(run, copy.project, passphrase)).name}`);
    if (!(await confirmRestore(run, copy, isReplacing))) return say('Stopped. Nothing changed.');
    await putBack(run, copy, { isReplacing });
    say('Done. Open the app and check it.');
  } finally {
    await close();
  }
}

/** Choice 4: the whole thing with a made-up person, on the test database only. */
async function practiceRun() {
  const { run, close } = await connect('test');
  try {
    await practise(run, say);
    say('\nThe practice restore worked. The made-up person is gone again.');
  } finally {
    await close();
  }
}

const CHOICES = { 1: weeklyCopy, 2: checkBackup, 3: restore, 4: practiceRun };

/** Asks what to do and does it; a problem is said in one line and ends with an error code. */
async function main() {
  say("Up to Scratch backup\n\n  1. Make this week's copy of the live database");
  say('  2. Check that a copy opens\n  3. Put a copy back (restore)');
  say('  4. Practise a restore on the test database, with a made-up person\n');
  try {
    const choice = CHOICES[(await ask('Which? 1 to 4, Enter for 1: ')) || '1'];
    if (!choice) throw new Error('Choose 1, 2, 3 or 4.');
    await choice();
  } catch (error) {
    say(`\nSTOPPED: ${error.message}`);
    process.exitCode = 1;
  }
}

await main();
