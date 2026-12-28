# Backups

The Free plan makes no backups, so the owner saves a private copy of the live database once a week, on their own Windows
computer. The script is `scripts/backup/`; nothing about it is in the app or runs on GitHub.

## Each week

Open **Up to Scratch backup** (`Up to Scratch backup.cmd`), press Enter for choice 1, and type two things into its window: the
backup passphrase and the live database's password. Neither shows, is saved, or is ever given to Claude. It then:

1. reads the database as it is at one moment, without changing it;
2. locks the copy with the passphrase and saves it in `Up to Scratch backups` in the user's home folder (not Documents, which
   OneDrive often copies);
3. opens the saved file again and checks it is the same;
4. deletes copies over 8 weeks old. If weeks are missed, old copies stay until the next new one.

**The passphrase is the only key.** Lost, no copy can be opened by anyone. Keep it and the database password in a password
manager, not only on this computer. All the copies are on one computer: if it breaks or is stolen, they go with it (BK-C).

## What is in a copy

Every table in `public` and `private`, so a new table is included without a change here, and the accounts (`auth.users`,
`auth.identities`; passwords are scrambled). Left out on purpose (`LEFT_OUT` in `databaseCopy.js`): codes that last minutes, and phones'
notification addresses, since putting one back could notify a phone that has signed out. The app adds a phone again; the Guideline of
the day reminder has to be turned on again. Who is signed in is not copied either.

Not in a copy, so kept elsewhere: patient details (only ever on the phone); the tables and rules (`supabase/schema.sql`); the
functions (`supabase/functions/`); Supabase's settings and keys (`docs/supabase.md`).

## Putting one back

Choice 3. It only goes back to the database it came from, so real people's data never reaches the test one. It saves how the database is
now first, names the accounts that would come back, does a trial run, and changes nothing until "restore live" is typed. All or nothing: if any
row would belong to something missing, it is all undone.

- **Add back only what is missing** (for something deleted): nothing there now is changed. Everything deleted since the copy comes back,
  so an account or entry somebody deleted on purpose must be deleted again.
- **Make it exactly the copy** (for something damaged): everything saved since is lost and everyone is signed out.

If the whole project is lost: make a new one, run `supabase/schema.sql`, put its reference and region in `PROJECTS` in `backup.js`, restore,
then follow `docs/supabase.md` for the settings, functions and keys, and change the address in `src/constants.js` and each page.

**Practise:** choice 4 does a whole restore on the test database with a made-up person, then removes them. Needs the test
database's password only. Done by the owner on 27 Dec 2026: everything came back the same.

## How it is made

- `lockedFile.js`: gzip, then AES-256-GCM; the key from scrypt. A damaged file will not open.
- `databaseCopy.js`: the copy and the restore, tried in `tests/backup.test.js` on `supabase/schema.sql` in memory.
- The connection is encrypted and checked against Supabase's own certificates (`supabase-ca.crt`, from Supabase's command-line tool's
  public code; good until 2031 and 2035).
- One package, `pg`, with its own lock file; the `npm-audit` check covers it.

## Decisions

- BK-A (owner, 27 Dec 2026): a weekly private copy, run by the owner and locked with their passphrase, outside Supabase. Replaces "none
  for now" (F4, 26 Dec 2026).
- BK-B (owner, 27 Dec 2026): kept 8 weeks. Counted by age, not number, so the privacy page stays true if a week is missed or done twice (Claude).
- BK-C (owner, 27 Dec 2026): "Computer only", not a USB stick or OneDrive.
- BK-D (owner, 27 Dec 2026): Node.js is installed for it, so it signs in with the database password and not a Supabase access token, which
  could do much more if stolen.
