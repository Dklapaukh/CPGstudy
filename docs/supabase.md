# Moving to Supabase (switched over 5 Dec 2026)

The owner chose Supabase as the new backend (plan 8.3 item 3, Option C; 29 Nov 2026). The
database, the sign-in screens, syncing, the copy script, the manager, editor and mentor parts
and the owner's password reset are built, and since 5 Dec 2026 everyone signs in through Supabase
(SB-I). This page says how it works, in plain words, and the steps.

## How it works now and after

**Before (until 5 Dec 2026):** the app (files on GitHub Pages) → a small Apps Script program that
checked the passcode → the Google Sheet, which held every tracker's data. Anyone with a passcode
could read and change that tracker. It was retired on 6 Dec 2026 (SB-O); the Sheet is kept as a
backup.

**Now:** the app stays on GitHub Pages and looks the same. Supabase replaces both the Apps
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
  "Continue with Google" (with Google's "G"), or email and password; "Make an account" asks name, shift (optional, "Skip for now" first, UR-O), practice level
  (PL-C), email and a password of at least 8 characters (or Google). Password boxes have Show /
  Hide (UR-P). The banner reads "CPG Study" over "EAS Clinical Practice Guidelines" (UR-N). The demo stays for visitors who are not signed
  in, kept on the phone only.
- **First sign-in** (`src/accountEvents.js`): after Google, a Welcome step asks the name
  (Google's to start; it is the name mentors and managers see), the shift (optional) and the practice level, then the
  tracker opens. Settings > Account has Sign out. (The old passcode step that came next was
  removed when old passcode claims ended, SB-P.)
- **Syncing:** `src/sync.js` saves and loads an account's entries through the database
  (`src/supabaseData.js`; entries in pages of 1000); the demo is kept on the phone only. Each sync reads what changed, joins it with the edits waiting here, then
  sends them. Every feature saves through `src/entryStore.js`. The
  sign-in pass is renewed in its last minute (`src/supabaseAuth.js`); if it can no longer be
  renewed, the app asks the person to sign in again. The app talks to Supabase with plain
  `fetch`, so it loads no extra library.
- The manager and editor pages sign in the same way (`src/staffSupabase.js`; someone signed in
  to the app is already signed in there); who is a manager or editor is the `roles` table
  instead of a Sheet tab. The manager page builds its numbers from the database
  (`src/manager/supabaseStats.js`); the editor page reads
  and saves the `edits` table (`src/editor/supabaseEdits.js`).
- **Mentors** (SB-C, SB-E, SB-H): a mentor can see where each mentee is up to, read only, using
  the manager page's tables for their mentees. In Settings > General, Mentors
  (`src/mentorEvents.js`): "Show my code" gives a mentor a one-time code (a day); the mentee types
  it in "Add a mentor" (not by email, since email addresses are not checked). Either side can
  Remove the link. A manager's team page has a Mentors section to make one team member the
  mentor of another, or remove that.
- **Sign-in** (SB-H): "Sign in with Google" (no password; Google checks the email), or email and
  password for anyone without a Google account. Once "Confirm email" is on (F7), a new account types
  a code emailed to it (`src/emailCheck.js`); with it off, it opens at once. A forgotten password is reset by the owner: under the sign-in
  form, "Forgotten your password? Ask the owner to reset it" (after typing their email) opens the
  person's own email app with a message to the owner naming their account, followed by the
  owner's steps (SB-N). The manager page's "Reset a password" (only for the `owner` role) makes
  a new 12-character password to send them, marks their email as confirmed and signs them out
  everywhere. Emailed codes can come later if a web address is bought.
- Google sign-in uses PKCE: Google sends back a one-time code that only the browser which
  started the sign-in can exchange. A sign-in started in one browser cannot finish in another.
- Nothing unsent is dropped without asking: notes over 5000 characters stay queued with a
  warning, and a forced sign-out sets changes aside on the phone until the same account signs in.
  The app syncs only with the account its tracker belongs to.
- **Saved data rules (F10 to F37, 23 Dec 2026; `tests/savedData.test.js`):**
  - Two phones or windows: lists, days, scores, runs and settings changed in both are joined by
    `src/entryMerge.js` (a waiting edit keeps the version it was made from, `base`). A job, debrief or
    mentoring item is not joined: the app asks, or says so, before a newer version is replaced.
  - A wrong clock: edits are stamped by the server's time (`src/clock.js`).
  - An item the database refuses is left waiting and named in the warning at the top
    (`src/saveWarning.js`); the rest upload. The same warning shows when the phone is full.
  - Signing out clears the whole state and opens the page afresh, so nothing is left for the next person.
- Google's account chooser says "continue to ntivdqtfkczabisjbzeh.supabase.co", which looks
  odd, so a note under every Google button says to expect it: one short line, with "Why?"
  opening the explanation (UR-N, `googleAddressNoteMarkup` in `src/googleLogo.js`). Showing the app's name instead
  needs either a Supabase custom domain (a paid plan and a web address) or Google's branding
  verification (free, but it needs a home page on a domain the owner can verify, and its checker
  often rejects Supabase apps). Kept as a note for now (SB-K).
- When Supabase turns a sign-in or sign-up down, the message is scrolled into view and names
  its reason; one with no message of its own shows Supabase's code, for the owner.
- **Days off:** the roster becomes each person's own (today it is shared by a tracker).

## The database (`supabase/schema.sql`)

Every table has row level security on, so each rule below is enforced by the database itself.

| Table             | Holds                                                                    | Who can read                              | Who can change                                                                                            |
| ----------------- | ------------------------------------------------------------------------ | ----------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `profiles`        | each account's name                                                      | yourself, your managers and mentors       | your own name                                                                                             |
| `entries`         | everything the app saves (as the Data tab)                               | yourself only                             | yourself only                                                                                             |
| `history`         | status changes, quiz scores, scenario runs                               | yourself, your managers and mentors       | the database only                                                                                         |
| `roles`           | who is a manager, editor or the owner                                    | your own row                              | the owner (manager page or Table Editor)                                                                  |
| `team_members`    | which people each manager sees                                           | the rows about you                        | the owner (manager page or Table Editor)                                                                  |
| `shared_jobs`     | a skills-log Job offered to its second person (`docs/skills-log.md`)     | your own offers, both ways                | only its functions (`share_job`, `unshare_job`, `answer_shared_job`, `keep_shared_job`, `see_linked_job`) |
| `kept_debriefs`   | debriefs of a mentor link just removed, until each person's app has them | your own                                  | the database; you delete yours                                                                            |
| `notice_phones`   | phones that get notifications about jobs (`docs/notifications.md`)       | your own                                  | `set_notice_phone`; you remove yours                                                                      |
| `push_notices`    | notifications waiting a moment to be sent                                | nobody                                    | the database and its sender                                                                               |
| `mentor_links`    | which mentees each mentor sees                                           | the rows about you                        | made by a code or a manager; either side can remove                                                       |
| `mentoring_items` | each mentor link's shared space (`docs/mentoring.md`)                    | the two people (mentor notes: the mentor) | the two people; removed with the link                                                                     |
| `edits`           | editors' question and scenario changes                                   | anyone                                    | editors                                                                                                   |

The app can call only these functions, each checking who is asking: `viewer_entries`,
`new_mentor_code`, `add_mentor`, `assign_mentor`, `unassign_mentor`, `my_mentor_links`,
`team_mentor_links`, `add_mentee_run`, `add_to_learn`, and for the `owner` role only `reset_password`,
`owner_people`, `set_role`, `set_team_member`, `all_mentor_links` and `delete_account`
(`assign_mentor` and `unassign_mentor` also let the owner link any two people, MV-N);
`recommend_scenario` and `add_to_learn` also serve a person's manager or the owner (MV-S). The
helpers are in the `private` schema, which the app cannot reach. The Security Advisor's
remaining notes are expected: "RLS Enabled No Policy" on `mentor_codes`, `legacy_*` and
`claim_attempts` (nobody may touch them directly), "Signed-In Users Can Execute" for those
functions, and "Leaked Password Protection Disabled" while the project is on the Free plan
(SB-M). Checked 5 Dec 2026: nothing else is listed.

**Giving someone a role.** On the manager page, signed in as the owner, open the person's page:
its **Roles** card has Manager and Editor boxes and an "In the team of" box per manager (MV-R).
Each tick saves at once (`owner_people`, `set_role`,
`set_team_member`, owner only; the owner cannot take away their own owner role). The Table
Editor still works: `roles` (`user_id` from Authentication > Users, "UID"; `role` is `manager`,
`editor` or `owner`) and `team_members` (`manager_id`, `member_id`).

Managers and mentors read others' progress only through `viewer_entries()`, which leaves notes
out and keeps only the numbers the manager page shows (dates marked, quiz scores, flashcard
timings, scenario ratings without the debrief words). Saving works as before: the newest edit of
an entry wins, and a phone clock more than 5 minutes fast is cut back. History rows are made by
the database when an entry is saved.

## Carrying the history across (SB-B)

At the switch-over (5 Dec 2026) every tracker's data and History rows were copied from the Sheet
into Supabase by a script, and a new account was asked "Do you have an old passcode?" to bring
that tracker's progress into it. Claims ended on 14 Dec 2026, once everyone had moved over or
stopped (SB-P): the step, the Settings button, `claim_old_passcode`, the `legacy_*` tables and
the copy script were removed. The Sheet is kept, unchanged, as a backup until 5 Jan 2027.

## Google sign-in

Google sign-in only comes back to the app if Supabase > Authentication > URL Configuration has
Site URL `https://uptoscratch.org.nz/` (or that address under Redirect URLs). The preview
also needs `https://preview.uptoscratch.org.nz/` under Redirect URLs.

**Copying the Sheet** (done at the switch-over; the script, `scripts/sheet-to-supabase.js`, was
removed with SB-P and is in git history).

**The editors' edits:** download the Edits tab too, into the same folder, for the copy just
before the switch-over. With `Edits.csv` there, the first file also replaces the `edits` table
with the Sheet's edits. Until the switch-over the daily edits copy (`scripts/sync-edits.js`)
reads the Sheet; after it, Supabase, and it stops rather than publish an empty set if the Edits
tab was never copied. Edits made on the editor page while trying Supabase are not published
and are replaced by that copy.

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
- 5 Dec 2026 (evening): the owner's Google sign-in worked on the phone. Making an email account
  with a work email "reset the page" and the account could not sign in: Supabase's refusal was
  drawn at the top of the form, off screen (now fixed; the reason shows). The cause is still to
  find (Confirm email is off, checked). Claude ran the copy script on the three tabs (7 trackers,
  67 entries, 36 history rows) and built the manager, editor and mentor parts and the password
  reset (all behind the trial link; `supabase/schema.sql` must be run again for them).

- 5 Dec 2026 (night): the final copy (Trackers, Data, History and Edits: 7 trackers, 67 entries,
  36 history rows, 64 edits) was run in the SQL Editor; Google's "G" added to the Google
  buttons; `SUPABASE_SIGN_IN_FOR_EVERYONE` set to `true`, so everyone signs in through Supabase.
- 5 Dec 2026 (night): Security Advisor checked. Only the expected notes, plus "Leaked Password
  Protection Disabled", which needs the Pro plan (SB-M). `supabase/schema.sql` needed no change.
  SB-L confirmed until 5 Jan 2027. All automatic tests pass; the checks below are by hand.
- 6 Dec 2026: the owner's by-hand checks all passed, and the first edits-sync reading Supabase
  had a green tick. "Forgotten your password?" became a link that emails the owner (SB-N).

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

**Claude:** all built and switched over (5 Dec 2026); Security Advisor checked; the passcode
code and the Apps Script backend removed (SB-O, 7 Dec 2026); old passcode claims ended
(SB-P, 14 Dec 2026).

**Owner, next:**

1. Keep the Sheet (and its copy "CPG backup 5 Dec 2026 (do not edit)") as a backup until at
   least 5 Jan 2027.

(Done: 6 Dec 2026, the minimum password length, the Sheet's backup copy, the roles, every
by-hand check, the first edits-sync and archiving the Apps Script deployment.)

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
- SB-J (Claude, 5 Dec 2026, for the owner to confirm): the Edits tab is copied after all (at the
  switch-over), since the daily edits copy would otherwise publish an empty set; the owner's
  role is `owner` in `roles`; a reset makes a random password for the owner to pass on (no
  emails); the mentor part is in Settings > General, Mentors, and a mentor's view is the
  manager page.
- SB-K (owner, 5 Dec 2026): Google's sign-in keeps showing the Supabase address, with a note
  under each Google button; a custom domain is reconsidered if the app starts earning money.
- SB-L (Claude, 5 Dec 2026; confirmed 5 Dec 2026, the owner asking Claude to decide):
  `?signin=passcode` keeps working until 5 Jan 2027, the end of the month the Sheet is kept, for
  one phone at a time, as an emergency way back to the Sheet if Supabase fails. Anything saved
  that way goes to the Sheet; Claude brings it across afterwards (copy script, then the old
  passcode step again; the newest edit wins). On 5 Jan 2027 it is dropped: the link, the
  passcode tests (moved to the stand-in Supabase) and the Apps Script backend (the owner archives
  its deployment). The Google buttons show Google's four-colour "G" (`src/googleLogo.js`), as
  Google's branding asks.
- SB-M (Claude, 5 Dec 2026): leaked password protection (checking new passwords against known
  leaks) is only on Supabase's Pro plan, so on Free its Security Advisor warning stays. Instead,
  Supabase's own minimum password length is 8, as the app asks. Turn it on if the project moves to
  Pro (also for daily backups).
- SB-N (owner asked, 6 Dec 2026; Claude chose how): "Forgotten your password?" is a link, not a
  note. It opens the person's own email app with a message to the owner (the feedback address)
  naming their account, then the owner's steps: check it came from that address, Google accounts
  need no reset, the manager page's "Reset a password", send the new one privately. Sending it
  from the person's own email needs no email service, costs nothing and shows the owner who sent
  it. An automatic email (a Supabase Edge Function and an email service) can replace it later.
- SB-O (owner, 6 Dec 2026, from a review): the Apps Script backend is retired now, not on
  5 Jan 2027 (SB-L brought forward): its passcodes were open to guessing. The owner archives the
  deployment; the passcode screens, `?signin=passcode` and `backend/Code.gs` are then removed
  (done 7 Dec 2026, with `?signin=supabase`, whose switch-over has passed; the screen tests now
  use the stand-in Supabase, `tests/fakeSupabaseBrowser.js`).
- SB-P (owner, 6 Dec 2026, from a review): old passcode claims are limited to 30 wrong passcodes
  an hour across all accounts as well as 10 per account, and claiming ends on 5 Jan 2027
  (`claim_old_passcode`, the `legacy_*` tables and the old passcode step removed). Brought
  forward (owner, 14 Dec 2026): "everyone who used the app when it was on passcodes has either
  stopped using it or moved over already". Removed then, with the Sheet copy script; the app
  clears a passcode tracker or set-aside passcode still on a phone; `state.passcode` is now
  `state.trackerKey`. Released 14 Dec 2026; the function and tables were removed from the live Supabase the same evening.
- SB-Q (owner, 10–11 Dec 2026): Microsoft work sign-in was added to the preview, then removed
  before release: Azure's sign-up for a personal account would not finish on a phone. Google and
  email stay (SB-G, SB-H). Redo from git (commit 2c1e390) if wanted later.
- SB-Q2 (owner, 23 Dec 2026, F23): Settings > Account has Change password (the one now is checked first),
  Download my data (one readable page, no patient details) and Delete my account (type DELETE). "Both need
  the opportunity to export the record before it's deleted": when someone deletes their account, or the
  owner deletes it, each mentoring partner gets a copy of the shared space (`farewell_copies`), shown on
  Mentoring for 30 days to save, then deleted. The owner's account cannot be deleted from the app.
  Code: `src/accountActions.js`, `src/myData.js`, `src/farewells.js`; rules:
  `supabase/changes/2026-12-23-3-delete-my-account.sql`.
- F7 (owner, 23 Dec 2026: new accounts confirm their email; the owner still resets passwords until
  after the release). Claude: a code typed in the app, not a link, as a link opens the phone's browser
  instead of the Home Screen app and some email systems use links up. The answers given at sign-up,
  never the password, are kept on the phone for a day while the code is looked up.
