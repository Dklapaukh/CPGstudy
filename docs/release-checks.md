# Checks before the release of 24 Dec 2026

A finished record: the reviews (R), tests (T), findings and fixes (F) agreed with the owner on 23 Dec 2026, before the
move to Cloudflare. Look a code up here when a comment or decision names it. Everything was released on 24 Dec 2026;
what is still open is in plan 8.7. It was plan section 8.7, so "on `dev`" below means then, not now.

New features are paused until the release, feature 37 Phase 4 included. Order: reviews (R), the owner
chooses what to fix, fixes, tests (T), Cloudflare, tests at the new address (N), release. A review changes
nothing by itself: its findings go to the owner in one list, each "Fix now", "Later" or "Leave".
Use test accounts and made-up jobs only: the preview uses the live Supabase. Claude asks before
creating test accounts there and removes them afterwards.

## Reviews (Claude, unless named)

- R1 Wording and design: every label, message and button listed, every screen pictured in light and dark;
  different names for one thing, and anything that does not match its section.
- R2 Intuitive: taps for each common task, dead ends, empty screens and error messages.
- R3 Privacy: `privacy.html` against the code and database. Known: fonts load from Google, which so sees
  each user's internet address, and the page does not say so; keep the fonts in the app. Deleting an account
  removes everything the page promises.
- R4 Technical standards: security (OWASP), accessibility (WCAG 2.2 AA), speed on weak signal (plan 8.5 item 1),
  offline. Known: the app never asks the phone to protect its saved data (`navigator.storage.persist`).
- R5 Readable code: a fresh reviewer follows features from the code and docs alone, against plan section 10;
  long files (`src/events.js`, `src/views/skillsView.js`, `src/editor/main.js`).
- R6 Processes: unused code, repeated tests, overlapping docs, the length of this plan, GitHub Actions use.
- R7 No AI in the running app: none found 23 Dec 2026; add a check that keeps it so.
- R8 Recovery: restore a backup of the database somewhere separate; go back a version without losing data.
- R9 Easy improvements noticed in R1 to R8, for the owner to choose from.
- R10 Outside auditor: a fresh agent given only the preview, `privacy.html` and the code, not this plan, the
  docs' decisions, earlier chats or the findings of R1 to R9. It uses the app as a newcomer, then audits it for
  privacy, security, clinical safety and quality, with evidence for each finding. It changes nothing. Claude
  checks each finding, then merges the two lists, marking what only the auditor found and any disagreement.

## Tests (T1 to T6 and T11 must pass before Cloudflare; T7 to T10 may leave small faults for later)

- T1 `npm run check` passes on `dev` (Claude).
- T2 Every dose and answer in Draw up the dose, the Medicines quiz and the Medicine test against the guideline
  text (Claude); anything unclear and the undiluted preparations, plan 8.4 item 44 (owner). A changed dose
  updates or flags every quiz and scenario that uses it (Claude).
- T3 Who sees what: learner, mentor, manager, editor and stranger each try what they should not see; patient
  details never leave the phone (Claude).
- T4 A copy of an account from the live version opens on `dev` with nothing lost (Claude).
- T5 Two people, two phones: jobs, debriefs, scenario runs sent as a request; also declining, editing after sharing, deleting and
  both editing at once (owner and a second person; plan 8.4 items 29, 32, 35, 37, 38).
- T6 A job logged in flight mode, the app closed, reopened and reconnected: nothing lost or doubled (Claude
  automated, owner on a phone).
- T7 A few days of made-up jobs on shift: under two minutes, one-handed (owner; plan 8.4 items 36, 39, 40, 46).
- T8 A newcomer does three tasks unaided while the owner watches (owner).
- T9 iPhone and Android: push and syringe gestures, Back, large text, dark mode (owner; plan 8.4 items 2, 44, 47).
- T10 Screen reader, contrast, less motion (Claude first, then the owner on a phone).
- T11 Edge cases, must pass: a second fresh agent tries to break the fixed app on a local copy with a stand-in
  database: empty, very long and odd text (macrons, emoji), double taps, Back halfway through, a full phone, a
  wrong clock, midnight and daylight saving, a sign-in that runs out, two tabs, an update arriving mid-quiz, a
  guideline removed while in someone's list, a linked person deleting their account. Each real fault gets an
  automated test.

**At the new address (N)**: Google sign-in, sign-up emails, shift reminders, the Home Screen icon, opening offline,
updates arriving, and only the app's files being public.

**The owner's choices (23 Dec 2026)**: "I'm happy to take all your recommendations except for option 4 where we'll
continue as we are until the usage grows at which point the investment in supabase pro is justified"; "id like to fix
everything now".

- All of F1 to F28 are fixed before the release, those marked Later below included, except F4.
- F4: no change now; Supabase Pro (daily backups) when usage grows.
- F6: names are found only for mentors, mentees and your own team; anyone else by their whole email.
- F7: new accounts confirm their email, set up with the Cloudflare move.
- F16: a guideline update waits for the owner when any dose or number changed; the rest publish themselves.
- Before the fixes: an independent review of the code and this plan, and an independent edge-case test of the app as
  it is now. T11 still runs on the fixed app.

## The owner's answers to the second round (23 Dec 2026)

- F6 names: "their team which is equivalent to their shift. I as the owner can access everyone as if I was their manager
  email". So: mentors, mentees, your manager or team, and your shift colour, as `crew_people` does; the owner finds
  everyone and everyone finds the owner; anyone else by their whole email.
- Safety copy: a locked copy inside Supabase before any database change, deleted a month after the release.
- F1, F2, F15, F38, F3: straight to the live app once tested, after the owner reads the quiz list.
- F28: only the shared save code now; the rest after the release.
- Claude may look at the live Supabase, read only. Claude asks before changing it or making test accounts.
- F4 stays: no Supabase Pro until usage grows.

## Progress of the fixes

- Group 1 (F1, F2, F3, F15, F38) and group 2 (F16, F34): live 23 Dec 2026, with the owner's yes.
- Group 3 (F29, the shared save function, F13, F37, F36, F33, F11, F31, F32, F10, F12): on `dev` 23 Dec 2026, each with a
  test (`tests/savedData.test.js`, `tests/entryMerge.test.js`).
- Group 4 (F5, F6, F19, F20, F35, F30, F24): on `dev` 23 Dec 2026, each with a test. The database part is on
  the live Supabase (23 Dec 2026, the owner's yes): first the locked safety copy, schema `safety_2026_12_23`, checked
  the same row for row, then the rules (`supabase/changes/`), checked with a save that was undone. F5: "Share with" was already escaped where it is drawn; the line "… logged this job with you" was not.
- F36 checked 23 Dec 2026: the browser gives the app the live Supabase's `Date` header.
- Group 5 (F9, F17, F18, F21, F23, F25, F26, F27, F39): on `dev` 23 Dec 2026, each with a test. The owner's answers:
  deleting an account deletes the mentoring space for both, "but both need the opportunity to export the record before
  it's deleted" (a copy for the other person for 30 days); the download is a readable page with no patient details; the
  privacy page names "the app's owner", no name. F18: the official guideline heading colours stay (some are below 4.5:1).
- Its database part is on the live Supabase (23 Dec 2026), checked with a test that was undone. The reminder sender (F39)
  is live as version 4 and ran at 21:30. `src/constants.js` has since changed only in words and settings it does not use.
- Group 6 (F8): on `dev` 23 Dec 2026, tested in a real browser (slow and no signal, half published, broken, going back).
  The owner: a new version is used the next time the app opens, plus a small bar. The preview shows it since the
  publishing change went to `main` (24 Dec 2026).
- Group 7: F22 on `dev` (`scripts/build-site.js`). F7's app side on `dev`: a code typed in the app; it starts when emails and
  "Confirm email" are switched on in Supabase. F14: no old address is kept (owner); Cloudflare publishing is ready in
  `checks.yml` and starts once the account details are saved (`docs/hosting.md`). The owner keeps resetting passwords until
  after the release.

## Progress of the tests (23 Dec 2026)

- T1 passes. T2 done: every dose and answer checked by an agent; one dangerous error (adrenaline 3 mg and 5 mg without "from
  anaphylaxis"; its quiz card is live) and six smaller fixed on `dev`; what was unclear is answered and built (DU-L to DU-N, Z28).
- T3 passes: learner, mentor, manager, editor, stranger and signed out tried on the live database, undone. The last few
  (a learner reading a mentor's own notes, a manager reaching outside the team, a former mentor) passed on the live one
  24 Dec 2026, undone, without a delete.
- T4 passes: from the live version in place and on a clean phone, with an unsent change; nothing lost. Still to do from the
  real live version on the owner's phone.
- T6 passes (automated): a job in flight mode, closed, reopened, 7 s signal: saved once, patient details never sent.
- T10 passes (automated): only the official guideline heading colours are below 4.5:1 (agreed). The owner's phone check is left.
- T11 done by a fresh agent on `dev`: 18 faults, five serious; 16 fixed with tests (`tests/edgeCases.test.js`). Left, small:
  typing in Mentoring is lost if the sign-in itself ends; the second phone of a deleted account gives a misleading message for
  up to an hour. Not tested: real emails, a real iPhone and Android.
- Done 24 Dec 2026, with the owner's yes: publishing change and adrenaline card on `main`, `add_scenario_run` on the live Supabase
  (migration `scenario_run_saved_once`). The app is renamed Up to Scratch on `dev`. The reminder sender needs redeploying at the
  release (its contact address changed; ask first).
- N on the preview (24 Dec 2026): only the app's files are public (15 private ones refused), all 216 files match their
  fingerprints, security headers on, sign-in may return there. The owner's part is done.
- Released 24 Dec 2026; the owner does T5 and T7 to T9 afterwards with a small group (plan 8.4 item 62). Next steps: plan section 13.
- Left from the release: check the new address, Site URL,
  then the repo private (GitHub's free plan then drops the protection on `main`).
- F3 also covers the ventilator table (9.7), whose three lung types had lost their headings, and the croup,
  bronchiolitis and status tables.

## The live Supabase, looked at read only (23 Dec 2026)

- It matches `supabase/schema.sql` on `dev`. Two functions (`add_mentee_run`, `recommend_scenario`) are older copies that
  do the same thing; they come up to date with the next database change. 10 accounts, 116 entries, no shared job yet.
- Free plan, so no backups to restore. Its own security check lists nothing new: checking new passwords against known
  leaks is off, and the rest is how the app is meant to work.
- Everyone's name is already found only by shift colour, manager or mentor. For F6 what is left is that the owner finds
  everyone, not only people in nobody's team.

## Findings (reviews R1 to R10, done 23 Dec 2026)

Most important first. Who: C = Claude, A = the outside auditor (each checked by Claude), both. "Live" = already on the
live app. Size: S, M, L. This file is public, so security items are named without detail until fixed. Not done: anything
on the live Supabase (its plan, backups, sign-in settings, Security Advisor) and restoring a real backup; both need
the owner's yes.

| F   | Finding                                                                                                                                                                                                         | Who  | Suggested fix                                                                                                    | Size   | Claude's pick        |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ---------------------------------------------------------------------------------------------------------------- | ------ | -------------------- |
| 1   | Medicine test marks true points wrong (Tramadol, "Age less than one year": every test). Live                                                                                                                    | A    | Rule out wrong options that are true for the medicine; the owner reads the list; a test                          | M      | Fix now              |
| 2   | Guideline quiz puts a guideline's own steps under "Not in this guideline" (Seizures, midazolam IV: 1 in 4 plays; 12 guidelines word for word, up to 43 loosely). Live                                           | A    | Compare with every line of the guideline; a test                                                                 | S to M | Fix now              |
| 3   | Dose tables lost their column headings (9.3 RSI, 14.12, 14.45, 3.4); the RSI table is cut off with no hint to scroll. Live                                                                                      | A    | Real heading rows from the converter; fail the check without them                                                | M      | Fix now              |
| 4   | No backup of the database that we know of; the Sheet (deleted from 5 Jan) is older than Supabase                                                                                                                | both | Options in the chat of 23 Dec: Pro plan, or a weekly private copy; then a real restore                           | S to M | Fix now              |
| 5   | A security fault in the shared-job form (`dev` only)                                                                                                                                                            | A    | A small code fix, with a test                                                                                    | S      | Fix now              |
| 6   | Staff names: who can find whom is too open                                                                                                                                                                      | both | Mentors, mentees and teams the owner set; others by whole email                                                  | S      | Fix now              |
| 7   | Email addresses are not checked (SEC-B, accepted 6 Dec, before jobs were shared by email)                                                                                                                       | both | Confirm email, with the Cloudflare move                                                                          | M      | Fix now, at the move |
| 8   | Poor signal: 24 s blank although the phone has a copy (flight mode 0.3 s); just after a release, old and new files can mix and the app stays blank. Live                                                        | both | Open the kept copy first, fetch the new version whole, then switch                                               | M      | Fix now              |
| 9   | Privacy page: no link to it anywhere; leaves out Google Fonts, assigned mentors, what mentors and managers can add, published editors' names, reminder services, hosting, who to contact, how long data is kept | both | Link from sign-up, sign-in and Settings; correct it; fonts kept in the app                                       | S to M | Fix now              |
| 10  | Patient details stay hidden on a phone when their entry is deleted on another phone (the box says "every phone"), or the account is deleted                                                                     | C    | Remove details with no entry; clear them with the account                                                        | S      | Fix now              |
| 11  | A half-written job is lost when the phone reloads the app                                                                                                                                                       | C    | Keep the draft on the phone until saved                                                                          | S      | Fix now              |
| 12  | The app never asks the phone to protect saved data; Safari can clear it after 7 days unused                                                                                                                     | both | `navigator.storage.persist()`; say so on the page and the form                                                   | S      | Fix now              |
| 13  | Two open windows: unsent work from one is lost                                                                                                                                                                  | A    | Merge waiting changes when saving                                                                                | M      | Fix now              |
| 14  | The move: patient details, unsent work, sign-ins, reminders and Home Screen icons do not follow to a new address, and GitHub Pages stops when the repo goes private on the Free plan                            | C    | Keep the old address up with a "moved" page first; check Actions minutes and branch protection on a private repo | M      | Fix now, at the move |
| 15  | Dose cards with misleading names: Suxamethonium – Dose is the 3 mg/kg exception; "Other dose" names no indication. Live                                                                                         | A    | Name each by its indication                                                                                      | S      | Fix now              |
| 16  | PDF updates (D2) and editors' changes publish with nobody reading them                                                                                                                                          | A    | Hold a PDF update when a dose or number changes                                                                  | S      | Fix now              |
| 17  | No "study only" notice on quizzes, Draw up the dose, scenarios or Skills                                                                                                                                        | both | One line on each                                                                                                 | S      | Fix now              |
| 18  | Keyboard and screen reader: focus is lost and results are not read out; dark-mode reds, blues and greens too faint                                                                                              | both | Keep focus, announce, stronger colours (guideline headings stay official)                                        | M      | Fix now              |
| 19  | "Confirmed by your mentor" on a skill check is not fully protected                                                                                                                                              | both | The same rule as debriefs                                                                                        | S      | Fix now              |
| 20  | Managers' and mentors' data includes each skills entry's id and time (not its content)                                                                                                                          | both | Leave those rows out                                                                                             | S      | Fix now              |
| 21  | No AI in the app (R7)                                                                                                                                                                                           | C    | A check that fails if an AI address or library appears                                                           | S      | Fix now              |
| 22  | The whole repo is published with the app                                                                                                                                                                        | both | Publish only the app's files                                                                                     | S      | Fix now, at the move |
| 23  | No Change password, Download my data or Delete my account                                                                                                                                                       | A    | Add them in Settings                                                                                             | M      | Later                |
| 24  | No limits on offers, entries or reminder addresses                                                                                                                                                              | A    | Limits in the database                                                                                           | M      | Later                |
| 25  | Syringe marks no real syringe has (3 ml marked every 0.25 ml)                                                                                                                                                   | A    | Real markings, checked in T2                                                                                     | M      | Later                |
| 26  | Different names for one thing: Learn next / Guidelines to learn; Done / complete; mastered / Locked in; the staff pages' titles; grey main buttons look off                                                     | C    | One name each, with feature 37 Phase 4                                                                           | S      | Later                |
| 27  | Newcomers: "push the land" unclear, demo notice only on Guidelines, demo says "Saved", search order, "ATP"                                                                                                      | A    | Small wording fixes                                                                                              | S      | Later                |
| 28  | Code and processes: 2 unused functions, an old trial look, 43 long-function warnings, files over 1,000 lines, 28 "Done" items in the plan, retired docs                                                         | C    | A tidy-up chat after the release                                                                                 | M      | Later                |

Sound: other people's entries, roles, notes and passwords could not be reached on a copy of the database; patient
details are never sent; going back to the live version and forward again lost nothing; a backup and restore rehearsed on
made-up data came back the same; 675 tests pass; no known package problems; no wrong dose, unit or route found in Draw up the dose.

## Second round (23 Dec 2026): an independent reviewer of the code and plan, and an independent edge-case tester

Each serious point checked by Claude. R = the reviewer, E = the edge-case tester. All are Claude's "Fix now" unless
said. Most edge cases in T11 were run on the app as it was; T11 still runs again on the fixed app.

| F   | New finding                                                                                                                                                                | Who  | Suggested fix                                                                  | Size   |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------ | ------ |
| 29  | After one person signs out, some of their things stay for the next person on that phone                                                                                    | E    | Reload the page at sign-out; a test with two people                            | S      |
| 30  | Double taps: two debriefs or confirm requests are saved, an answer is skipped, a mark is undone, two items go                                                              | E    | One id per form, "Saving…", ignore taps just after a screen changes            | M      |
| 31  | A full phone: Skills says "Saved." when the job was not kept; sign-in can be lost                                                                                          | E    | One warning wherever the app saves; say "kept" only when it was                | M      |
| 32  | A job with a lot in it passes 5,000 characters, never uploads, and the person is not told                                                                                  | E    | Check the length at Save and say what to shorten                               | S      |
| 33  | Two phones, or a mentor and a learner, wipe each other's changes (Learn next, streak days, the same job or goal). Live                                                     | E    | Merge lists and days; warn when a job or goal changed since it was opened      | M to L |
| 34  | If a guideline update renumbers pages, notes and Done marks land on the wrong guideline                                                                                    | E    | Hold any update where a number's title changes; move people's marks with it    | M      |
| 35  | Shared jobs: added twice, still offered after being deleted, a failed share never sent, names missing until a restart                                                      | both | Keep unsent answers and shares on the phone; the copy's id made from the offer | M      |
| 36  | A phone with a fast clock keeps old text and overwrites newer text. Live                                                                                                   | E    | Use the server's time for saved items                                          | M      |
| 37  | One item the database refuses stops everything else uploading. Live                                                                                                        | both | After a refusal send one by one and name the one that failed                   | S      |
| 38  | "Update now" can finish on the old copy when the signal is slow. Live                                                                                                      | R    | Accept only files from the internet                                            | S      |
| 39  | Small: guideline of the day an hour out on clock-change mornings and stale overnight; odd job dates accepted; long mentoring text cut silently; a mentor code's lost reply | E    | One small fix each                                                             | S      |

## Corrections to the fixes for F1 to F28

- F1: a hand-checked list of points that clash, read by the owner; word matching misses "under one" within "under 12".
- F3: the RSI dose cards read the weights from the line above the table, so the cards change in the same step.
- F5: also check every part of a shared job and skip a bad one, so it cannot stop the Skills tab opening.
- F6: every account is in the owner's team, so "your own team" would show everyone. Names: mentors, mentees and your
  manager; a manager finds their team (to confirm with the owner).
- F8: needs a build number that changes with every publish, a whole new set fetched before switching, and "different"
  rather than "newer", so going back works too. Size M to L. For the new address only.
- F10: clear details only when their entry is there and emptied, never because it is missing (unsent jobs would lose
  theirs); on a phone, by a button or when people delete their own account.
- F11: every half-written form (job, scenario finish, Write your own), kept by account, also after a forced sign-out.
- F13: waiting changes already sent must not come back; one shared "save an entry" function first (14 copies today).
- F14: keep the old app working with a banner that sends waiting work, then links across; not a replacement page.
- F15: change the words shown, never a card's hidden name, or its study schedule is lost.
- F16: "any number" means anywhere in the guideline. Editors' changes also publish unread: tell the owner of each.
- F19: changing a confirmed entry cancels the confirmation.
- F20: keep "last active" on the manager page right without those rows.
- F22: `version.json` is not the full list of files to publish.
- F24: check limits in the app first; generous ones in the database.
- F26: names now, without feature 37 Phase 4.

## Order of the fixes

1. Wrong teaching: F1, F2, F15, F38, then F3. 2. F16, F34, before the next guideline PDF. 3. Saved data together:
   F29, the shared save function, F13, F37, F36, F33, F11, F31, F32, F10, F12. 4. Sharing and the database together: F5,
   F6, F19, F20, F35, F30, F24. 5. Screens: F9, F17, F18, F21, F23, F25, F26, F27, F39. 6. F8. 7. The move: F7, F14, F22.

## Added to the tests and the release

- T4 also: from today's live version, with its kept copy, on a real phone. T6 also: slow signal (5 to 10 s).
- N also: return addresses for sign-in, password reset, the daily PDF and editors' jobs, the preview's address, old
  reminders switched off, a rehearsed way back.
- **Going back after a bad release:** put the last good version back at Cloudflare and pause the daily jobs first. Do
  not undo it on `main`: `sync-dev` would carry the undo into `dev` and take the new work out.
