# Moving to Supabase (being built)

The owner chose Supabase as the new backend (plan 8.3 item 3, Option C; 29 Nov 2026). The
database, the sign-in screens, syncing and the copy script are built; everyone still uses
passcodes until the switch-over (SB-I). This page says how it works, in plain words, and the steps.

## How it works now and after

**Now:** the app (files on GitHub Pages) → a small Apps Script program that checks the passcode
→ the Google Sheet, which holds every tracker's data. Anyone with a passcode can read and change
that tracker.

**After:** the app stays on GitHub Pages and looks the same. Supabase replaces both the Apps
Script and the Sheet:

- **Auth** (sign-in) works out who someone is. It can hand sign-in to Microsoft, so people use
  their normal work login (and its MFA), or it can sign people in by email.
- **Database:** tables, like the Sheet's tabs, but faster and stricter (Postgres).
- **Row level security (RLS):** rules kept inside the database, such as "you can only read and
  change your own progress" and "a mentor can read their mentees' progress". They replace the
  passcode check. The app's key is public on purpose; RLS is what keeps data private.

When someone signs in, Supabase gives the app a signed pass (a token). The app sends it with
every request and the database checks its rules against it.

Terms: the **backend** is everything behind the app (here Supabase). **Microsoft Entra ID**
(once called Azure AD) is Microsoft's sign-in service; letting people use their work login is
**single sign-on (SSO)**. An **app registration** tells Microsoft the app exists.

## What changes in the app

- The passcode screen becomes a sign-in screen (`src/views/loginView.js`, `renderSignIn`):
  "Sign in with Google", or email and password; "Make an account" asks name, shift, email and a
  password of at least 8 characters (or Google). The demo stays for visitors who are not signed
  in, kept on the phone only.
- **First sign-in** (`src/accountEvents.js`): after Google, a Welcome step asks the name
  (Google's to start; it is the name mentors and managers see) and the shift. Then every new
  account is asked "Do you have an old passcode?"; a passcode that was open on the phone is
  filled in. "I don't have one" skips it; Settings > Account has it too ("Bring its progress"),
  with Sign out.
- **Syncing:** `src/sync.js` saves and loads an account's entries through the database
  (`src/supabaseData.js`; entries in pages of 1000), and a passcode tracker through the Apps
  Script as before. The screens, the extra entries and the merge rules stay the same. The
  sign-in pass is renewed in its last minute (`src/supabaseAuth.js`); if it can no longer be
  renewed, the app asks the person to sign in again. The app talks to Supabase with plain
  `fetch`, so it loads no extra library.
- The manager and editor pages sign in the same way; who is a manager or editor is a table
  instead of a Sheet tab.
- **Mentors** (SB-C, SB-E, SB-H): a mentor can see where each mentee is up to, read only, using
  the manager page's tables for their mentees. A mentee adds their mentor in Settings with a
  one-time code shown in the mentor's app (not by email, since email addresses are not checked)
  and can remove them; managers can also assign mentors on the manager page.
- **Sign-in** (SB-H): "Sign in with Google" (no password; Google checks the email), or email and
  password for anyone without a Google account. No emails are sent ("Confirm email" off), so
  Supabase needs no email service. A forgotten password is reset by the owner (a button on the
  manager page). Emailed codes can come later if a web address is bought.
- **Days off:** the roster becomes each person's own (today it is shared by a tracker).

## The database (`supabase/schema.sql`)

Every table has row level security on, so each rule below is enforced by the database itself.

| Table          | Holds                                                     | Who can read                        | Who can change                                      |
| -------------- | --------------------------------------------------------- | ----------------------------------- | --------------------------------------------------- |
| `profiles`     | each account's name                                       | yourself, your managers and mentors | your own name                                       |
| `entries`      | everything the app saves (as the Data tab)                | yourself only                       | yourself only                                       |
| `history`      | status changes, quiz scores, scenario runs                | yourself, your managers and mentors | the database only                                   |
| `roles`        | who is a manager or editor                                | your own row                        | the owner (Table Editor)                            |
| `team_members` | which people each manager sees                            | the rows about you                  | the owner (Table Editor)                            |
| `mentor_links` | which mentees each mentor sees                            | the rows about you                  | made by a code or a manager; either side can remove |
| `edits`        | editors' question and scenario changes                    | anyone                              | editors                                             |
| `legacy_*`     | the Sheet's data, passcodes kept only as a scrambled hash | nobody directly                     | nobody                                              |

The app can call only five functions (`viewer_entries`, `new_mentor_code`, `add_mentor`,
`assign_mentor`, `claim_old_passcode`), each checking who is asking; the helpers are in the
`private` schema, which the app cannot reach. The Security Advisor's remaining notes are
expected: "RLS Enabled No Policy" on `mentor_codes`, `legacy_*` and `claim_attempts` (nobody may
touch them directly) and "Signed-In Users Can Execute" for those five functions.

Managers and mentors read others' progress only through `viewer_entries()`, which leaves notes
out and keeps only the numbers the manager page shows (dates marked, quiz scores, flashcard
timings, scenario ratings without the debrief words). Saving works as before: the newest edit of
an entry wins, and a phone clock more than 5 minutes fast is cut back. History rows are made by
the database when an entry is saved.

## Carrying the history across (SB-B)

Every tracker's data and History rows are copied from the Sheet into Supabase by a script. The
first time someone signs in, the app asks "Do you have an old passcode?"; entering it copies that
tracker's progress into their account. A tracker shared by several people can be claimed by each
of them, and each gets a copy. The Sheet is kept, unchanged, as a backup for at least a month.

## Trying it before the switch-over (SB-I)

Until `SUPABASE_SIGN_IN_FOR_EVERYONE` in `src/constants.js` is `true`, only a phone that opened
<https://dklapaukh.github.io/CPGstudy/?signin=supabase> uses Supabase sign-in; it remembers
this. <https://dklapaukh.github.io/CPGstudy/?signin=passcode> puts that phone back on passcodes.
Google sign-in only comes back to the app if Supabase > Authentication > URL Configuration has
Site URL `https://dklapaukh.github.io/CPGstudy/` (or that address under Redirect URLs).

**Copying the Sheet** (`scripts/sheet-to-supabase.js`): download the Trackers, Data and History
tabs (File > Download > Comma-separated values, one tab at a time). Run
`node scripts/sheet-to-supabase.js <folder with the three files>`; it writes
`supabase-copy-1.sql` (and more if large) beside them. Paste each into the SQL Editor and press
Run, in order; the first file empties the legacy tables, so running all of them again starts
afresh (claims already made are kept). The files hold everyone's progress: never commit them
(`.gitignore` keeps `*.csv` and these files out). The demo tracker is not copied.

## Staying awake and costs

A Free project is paused after a week with too little database use; a paused project keeps its
data and can be restored. Daily study use should be enough, and the daily PDF check (GitHub
Actions) will also read the database once a day. If people come to rely on it, the Pro plan
(US$25 a month in Nov 2026) is never paused and adds daily backups.

Sign-in by email needs an email-sending service: Supabase's built-in one is for testing only (a
couple of emails an hour, to the project's own team). Microsoft or Google sign-in sends no email.

## Checking whether work IT must approve Microsoft sign-in

Many organisations stop staff approving apps themselves. The quickest check is to ask IT:

> "I'd like staff to sign in to a study app (CPG study app) with their work Microsoft account.
> It asks only for sign-in, name and email (openid, profile, email). Can staff consent to it
> themselves, or does it need admin consent? If it needs admin consent, could you grant it?"

The other way is to try it: once the app registration exists (step 2 below), open the sign-in
with a work account. Seeing "Permissions requested" with Accept means staff can consent; "Need
admin approval" means IT must approve. Either way nothing breaks: personal accounts can be the
fallback.

## Progress

- 4 Dec 2026: the owner turned on MFA for GitHub and Google, and created the Supabase project
  `cpg-study-app` (Sydney; address and publishable key in `src/constants.js`).
- 5 Dec 2026: Microsoft sign-in dropped (SB-G); the test page for it was removed. Sign-in will be
  Google, plus email and password (SB-H). The owner set up Google sign-in, email and password
  (Confirm email off) and ran `supabase/schema.sql`.
- 5 Dec 2026: Claude built the sign-in screens, the first-sign-in steps, syncing through the
  database, the old passcode step and the copy script, behind the trial link (SB-I); tested with
  a fake Supabase only. Next: the owner tries it on a phone, then copies the Sheet.

## Steps

**Owner, before NZ:** ask IT the question above.

**Owner, back in NZ (about 1 hour, Claude gives each click):**

0. **Lock the doors first (about 15 minutes):** turn on MFA for GitHub and Google, and protect
   `main` on GitHub. What MFA is and every click are in `docs/security.md`, "Turning on MFA".
1. Create a free Supabase account and a project (region: Sydney, the nearest), and turn on MFA
   for the Supabase account straight away (`docs/security.md`). Send Claude the project URL and
   the publishable (anon) key; these are safe to share. Never share the `service_role` key or
   the database password.
2. For Microsoft sign-in: create a free Azure account (it asks for MFA as you set it up), register
   the app in Microsoft Entra ID, make a client secret and paste the client ID and secret into
   Supabase (Authentication > Providers > Azure). Limit sign-in to the work organisation's tenant.
3. Paste the database set-up file Claude writes (`supabase/schema.sql`) into Supabase's SQL
   Editor and press Run.
4. Download the Sheet's tabs as CSV files for the copy script.

**Claude:** the tables and RLS rules, the sign-in screen, switching sync over, the copy script
and the "old passcode" step are done. Still to do: the manager, editor and mentor pages (they
still use the Sheet), a password reset button for the owner, and the Security Advisor check.
Then the owner tests on their phone, copies the Sheet once more just before the switch-over, and
Claude sets `SUPABASE_SIGN_IN_FOR_EVERYONE` to `true`.

## Decisions

- SB-A (owner, 29 Nov 2026): move the backend to Supabase (plan 8.3 item 3, Option C).
- SB-B (owner, 29 Nov 2026): all current history carries over.
- SB-C (owner, 29 Nov 2026): mentors can see where their mentees are up to, read only, through
  the manager page; accounts are personal (no shared trackers).
- SB-D (owner, 29 Nov 2026): sign-in is Option C, Microsoft work accounts plus an emailed code or
  link; if IT approval is needed, Option D, email only.
- SB-E (owner, 29 Nov 2026): mentee and mentor are linked both ways: the mentee adds their mentor
  in Settings, and managers can assign mentors.
- SB-F (owner, 4 Dec 2026): work IT has not replied, so try Microsoft sign-in with a work account
  as soon as the app registration exists; if it says "Need admin approval", switch to email only
  (SB-D).
- SB-G (owner, 5 Dec 2026): skip Microsoft sign-in; everyone signs in with a personal email
  (SB-D Option D). The Azure steps above are no longer needed.
- SB-H (owner, 5 Dec 2026): sign-in is Google, plus email and password with no emails sent.
  Because email addresses are not checked, mentors are linked by a one-time code, not by email.
- SB-I (Claude, 5 Dec 2026, for the owner to confirm): Supabase sign-in stays off for everyone
  until the switch-over, so nobody loses their passcode before the Sheet is copied; a phone
  tries it with `?signin=supabase`. A passcode open on a phone at the switch-over is offered in
  the old passcode step. The Sheet's Edits, Managers, Editors and Assignments tabs are not
  copied (roles and teams are set in the Table Editor).
