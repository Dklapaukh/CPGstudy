# Supabase: sign-in and the database

Everyone has signed in through Supabase since 5 Dec 2026 (SB-I). It replaced an Apps Script program and a
Google Sheet (`docs/backend.md`); how the move was done, step by step, is in this file's git history (before
25 Dec 2026).

- **Auth** (sign-in) works out who someone is: Google, or email and password.
- **Database:** tables (Postgres), with **row level security (RLS):** rules kept inside the database, such as
  "you can only read and change your own progress". The app's key is public on purpose; RLS is what keeps data
  private.

When someone signs in, Supabase gives the app a signed pass (a token). The app sends it with
every request and the database checks its rules against it.

## In the app

- The sign-in screen (`src/views/loginView.js`, `renderSignIn`):
  "Continue with Google" (with Google's "G"), or email and password; "Make an account" asks first and last name (SK-CX), shift (optional, "Skip for now" first, UR-O), practice level
  (PL-C), email and a password of at least 8 characters (or Google). Password boxes have Show /
  Hide (UR-P). The demo stays for visitors who are not signed in, kept on the phone only.
- **First sign-in** (`src/accountEvents.js`): after Google, a Welcome step asks the name
  (first and last, Google's to start; mentors, managers and the people they work with see it), the shift (optional) and the practice level, then the
  tracker opens. Sign out is at the foot of Settings.
- **Syncing:** `src/sync.js` saves and loads an account's entries through the database
  (`src/supabaseData.js`; entries in pages of 1000); the demo is kept on the phone only. Each sync reads what changed, joins it with the edits waiting here, then
  sends them. Every feature saves through `src/entryStore.js`. The
  sign-in pass is renewed in its last minute (`src/supabaseAuth.js`); if it can no longer be
  renewed, the app asks the person to sign in again. The app talks to Supabase with plain
  `fetch`, so it loads no extra library.
- The manager and editor pages sign in the same way (`src/staffSupabase.js`; someone signed in
  to the app is already signed in there); who is a manager or editor is the `roles` table. The manager page builds its numbers from the database
  (`src/manager/supabaseStats.js`); the editor page reads
  and saves the `edits` table (`src/editor/supabaseEdits.js`).
- **Mentors** (SB-C, SB-E, SB-H): a mentor can see where each mentee is up to, read only, using
  the manager page's tables for their mentees. In Settings, People
  (`src/mentorEvents.js`): "Show my code" gives a mentor a one-time code (a day); the mentee types
  it in "Add a mentor" (not by email, since email addresses are not checked). Either side can
  Remove the link. A manager's team page has a Mentors section to make one team member the
  mentor of another, or remove that.
- **Sign-in** (SB-H): "Sign in with Google" (no password; Google checks the email), or email and
  password for anyone without a Google account. "Confirm email" is on (F7, 27 Dec 2026): a new account types
  a code emailed to it (`src/emailCheck.js`); with it off, it opens at once. A forgotten password is reset by the owner: under the sign-in
  form, "Forgotten your password? Ask the owner to reset it" (after typing their email) opens the
  person's own email app with a message to the owner naming their account, followed by the
  owner's steps (SB-N). The manager page's "Reset a password" (only for the `owner` role) makes
  a new 12-character password to send them, marks their email as confirmed and signs them out
  everywhere.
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

## The database (`supabase/schema.sql`)

Every table has row level security on, so each rule below is enforced by the database itself.

| Table             | Holds                                                                        | Who can read                                                             | Who can change                                                                                            |
| ----------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `profiles`        | each account's name                                                          | yourself, your managers and mentors                                      | your own name                                                                                             |
| `entries`         | everything the app saves (as the Data tab)                                   | yourself only                                                            | yourself only                                                                                             |
| `history`         | status changes, quiz scores, scenario runs                                   | yourself only                                                            | the database only                                                                                         |
| `roles`           | who is a manager, editor or the owner                                        | your own row                                                             | the owner (manager page or Table Editor)                                                                  |
| `team_members`    | which people each manager sees                                               | the rows about you                                                       | the owner (manager page or Table Editor)                                                                  |
| `shared_jobs`     | a skills-log Job offered to its second person (`docs/skills-log.md`)         | your own offers, both ways                                               | only its functions (`share_job`, `unshare_job`, `answer_shared_job`, `keep_shared_job`, `see_linked_job`) |
| `run_offers`      | scenario runs sent to someone, not answered yet (`docs/custom-scenarios.md`) | nobody directly; `my_run_offers` gives yours, a sent one without its run | only its functions (`send_run_offer`, `withdraw_run_offer`, `answer_run_offer`)                           |
| `kept_debriefs`   | debriefs of a mentor link just removed, until each person's app has them     | your own                                                                 | the database; you delete yours                                                                            |
| `notice_phones`   | phones that get notifications about jobs (`docs/notifications.md`)           | your own                                                                 | `set_notice_phone`; you remove yours                                                                      |
| `push_notices`    | notifications waiting a moment to be sent                                    | nobody                                                                   | the database and its sender                                                                               |
| `shift_colours`   | each person's shift colour, and whether it is confirmed (SK-CL)              | your own                                                                 | the database from their roster; `confirm_shift`, `confirm_on_my_shift`                                    |
| `found_people`    | who each person has found by email (SK-CL)                                   | your own                                                                 | `crew_person_by_email`; you remove yours                                                                  |
| `mentor_links`    | which mentees each mentor sees                                               | the rows about you                                                       | made by a code or a manager; either side can remove                                                       |
| `mentoring_items` | each mentor link's shared space (`docs/mentoring.md`)                        | the two people (mentor notes: the mentor)                                | the two people; removed with the link                                                                     |
| `edits`           | editors' question and scenario changes                                       | anyone                                                                   | editors                                                                                                   |

The app can call only these functions, each checking who is asking: `viewer_entries`, `viewer_history`,
`new_mentor_code`, `add_mentor`, `assign_mentor`, `unassign_mentor`, `my_mentor_links`,
`team_mentor_links`, `add_mentee_run`, `add_to_learn`, `shifts_to_confirm` and `confirm_shift` (a manager for their team, the owner for anyone), `confirm_on_my_shift` (someone confirmed on a colour), and for the `owner` role only `reset_password`,
`owner_people`, `set_role`, `set_team_member`, `all_mentor_links` and `delete_account`
(`assign_mentor` and `unassign_mentor` also let the owner link any two people, MV-N);
`recommend_scenario` and `add_to_learn` also serve a person's manager or the owner (MV-S). The
helpers are in the `private` schema, which the app cannot reach. The Security Advisor's
remaining notes are expected: "RLS Enabled No Policy" on `mentor_codes`, `run_codes`, `run_offers` and
`push_notices` (nobody may touch them directly), "Signed-In Users Can Execute" for those
functions, and "Leaked Password Protection Disabled" while the project is on the Free plan
(SB-M). Checked 5 Dec 2026: nothing else is listed.

**Giving someone a role.** On the manager page, signed in as the owner, open the person's page:
its **Roles** card has Manager and Editor boxes and an "In the team of" box per manager (MV-R).
Each tick saves at once (`owner_people`, `set_role`,
`set_team_member`, owner only; the owner cannot take away their own owner role). The Table
Editor still works: `roles` (`user_id` from Authentication > Users, "UID"; `role` is `manager`,
`editor` or `owner`) and `team_members` (`manager_id`, `member_id`).

Managers and mentors read others' progress only through `viewer_entries()` and `viewer_history()`, which
leave out notes and every score (MV-T, `docs/manager.md`) and keep what the manager page shows (dates marked, when quizzes
and scenarios were done, flashcard timings). Saving works as before: the newest edit of
an entry wins, and a phone clock more than 5 minutes fast is cut back. History rows are made by
the database when an entry is saved.

## Google sign-in

Google sign-in only comes back to the app if Supabase > Authentication > URL Configuration has
Site URL `https://uptoscratch.org.nz/` (or that address under Redirect URLs). The preview
also needs `https://preview.uptoscratch.org.nz/` under Redirect URLs.

## The test database

The preview uses a Supabase project of its own, shown there as `CPG-study-test` (`xmgxouyqcojacdvagxdl`, Singapore; made
25 Dec 2026), so database changes are tried away from the live data. `scripts/build-site.js --preview` writes its
address and publishable key into the published preview, the pages' security lines too; the repository itself always
names the live one, and `tests/buildSite.test.js` checks that the live app never names the test one.

- Email and password only: Google is not set up there. Accounts are made up; no real person's data goes in.
- Its `edits` table is its own, so editors' changes made on the preview reach nobody.
- A changed SQL file that names the live address (`private.wake_notice_sender`) is run there with the test project's.
- Its notifications have a key pair of their own: `VAPID_PRIVATE_KEY` there, the public half in `TEST_DATABASE`. `job-notices` is
  deployed there with that public half in `webPush.js` in place of the live one.
- It has no schedule for the guideline reminder.
- It sleeps after a quiet week: Supabase › the project › Restore.

## Staying awake and costs

A Free project is paused after a week with too little database use; a paused project keeps its
data and can be restored. Daily study use should be enough, and the daily PDF check (GitHub
Actions) will also read the database once a day. If people come to rely on it, the Pro plan
(US$25 a month in Nov 2026) is never paused and adds daily backups.

Sign-up codes are sent by Resend (free: 100 emails a day) from `no-reply@uptoscratch.org.nz`; Supabase allows 30 an hour.
Its key is only in Supabase › Authentication › Emails › SMTP Settings. Google sign-in sends no email.

## Still to do

- From 5 Jan 2027: delete the Google Sheet and its copy, kept as a backup until then (plan 8.4 item 13).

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
  (SB-D Option D).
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
  emails); the mentor part is in Settings, People, and a mentor's view is the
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
