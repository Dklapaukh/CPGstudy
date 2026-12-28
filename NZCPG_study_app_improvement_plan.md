# NZCPG study app – working rules, open items and next steps

What the app does and how to run it is in `README.md`; how each feature works, and the decisions
behind it, is in its file in `docs/`; what changed and when is in `CHANGELOG.md`. This file holds only
rules, open questions, open tasks and next steps. Older content is in its git history.

Section numbers are kept because `CLAUDE.md`, the docs and code comments refer to them: 0 rules, 8 features
and open items, 10 style guide, 13 now and next. "Plan section 14" in a comment is the finished UX plan,
now in `docs/motion.md`.

| Looking for | Go to |
| ----------- | ----- |
| What to do next | 13 |
| What the owner has to do | 8.4 |
| Questions waiting for the owner | 8.3 |
| Which features exist, and their docs | 8.1 |

---

## 0. How we work (rules for every session)

Publishing (work on `dev`, seen on the preview; `main` goes live only when the owner
says "release") and the `content/guidelines.js` rule are in `CLAUDE.md`.

### Token efficiency

1. **Edit with targeted replacements.** Do not re-print whole files or paste large blocks of code
   into the chat. Summarise in a few sentences.
2. **Write each fact once.** How a feature works and its decisions go in its `docs/` file; what
   changed goes in `CHANGELOG.md` (at most two lines); this file holds only rules, open
   questions and next steps. Replace stale text rather than adding to it.
3. **Verify by running checks**, not by reading code back: `npm run check` and the behaviour
   checklist in `docs/behaviour-checklist.md`.
4. **One feature per chat.** When a feature finishes, the topic changes or a chat has grown long,
   Claude suggests a new chat and gives a ready-to-paste prompt for it; not for small tweaks to the
   same thing. The prompt names only the sections and files that step needs, never whole files.
5. **Before ending a chat** update section 8 (open items) and 13 (where things stand), and the
   feature's Decisions list if a decision was made.
6. **Show the owner their to-do list.** The owner rarely opens the repo, so anything they must
   do goes in 8.4, and the end of each chat lists in the chat the 8.4 items that are new or now
   due, with the exact steps.
7. **One chat changes the app at a time.** A second chat may plan, answer questions or change notes. If
   `dev` has moved on from another chat's work part way through, stop and tell the owner.

### Questions

8. Open questions live in 8.3. Claude asks all the ones relevant to the next step in one
   message, with the **full text of every option**, and records each answer as a decision in
   the feature's Decisions list, removing the question here.
9. **A new look is chosen from pictures.** Before building one, show the owner 2 or 3 pictures of it and
   build only the one they pick. Small changes (`CLAUDE.md`) need no pictures.
   Every feature or screen change is checked against the
   [UX principles checklist](docs/ux-principles.md), before building and on the preview.

### Code

10. All new and changed code follows the style guide (section 10). `npm run audit` measures it;
    run it before and after a tidy-up.
11. A tidy-up never changes behaviour; behaviour changes are made separately.

---

## 8. Features and open items

### 8.1 Features

How each works, and its history, is in its doc. "Live" means on https://uptoscratch.org.nz.

| #    | Feature | Doc in `docs/` | State |
| ---- | ------- | -------------- | ----- |
| 1, 2 | Last-reviewed date and overdue flag, as first planned | `list-and-settings` | Scrapped 11 Nov 2026; replaced |
| 3, 4 | Completion rings; random guideline button | `list-and-settings` | Live |
| 5    | Related guidelines and Learn next | `list-and-settings` | Live |
| 6, 7 | Daily check of the EAS PDF and rebuild; "Update now" | `content-updates` | Live |
| 8, 10, 11, 16 | Medicines quiz; its practice level (ATP) filter; "X of Y mastered" | `medicines-quiz` | Live |
| 9, 17 | Guideline quiz; Pick the guideline | `guideline-quiz` | Live |
| 12   | Manager view | `manager` | Live |
| 13   | Editor page | `editor` | Live; rework planned (8.5 item 7) |
| 14, 24 | Study streak and Data tab; days off and rosters | `streak-and-stats` | Live |
| 15, 26 | Demo on first visit, self sign-up; the demo keeps nothing | `supabase`, `get-the-app`, `backend` (C8) | Live |
| 18   | Medicine test | `medicine-test` | Live |
| 19, 20 | Verbal scenarios; editors' reviews of them | `scenarios` | Live |
| 21, 22 | Scenario levels, openings, variation cards, competency ratings; benchmark and "move on" sets | `scenario-variations` | Live |
| 23   | Anonymised jobs, kept outside the app | `anonymised-jobs` | Built, hidden until the two addresses are given (8.4 item 7) |
| 25   | Supabase and real sign-in | `supabase` | Live |
| 27   | Security checklist | `security` | Mostly done; the privacy items (owner) and the documents bucket (SEC-F) are left |
| 28   | UX and microinteractions, six phases | `motion` | Live |
| 29   | Bottom tabs: Guidelines · Activities · Skills · Mentoring | `navigation` | Live |
| 30   | Skills log and tracker | `skills-log`, `skills-log-decisions` | Live; the owner's checks are left (8.4) |
| 31   | Mentoring space | `mentoring` | Live |
| 32   | Whole-app check fixes (AC-A to AC-D) | each feature's doc | Live |
| 33   | Guideline of the day and shift reminders | `guideline-of-the-day` | Live; team totals later (GD-F) |
| 34   | Settings › General, "Clinical clean" look | `list-and-settings` | Live |
| 35   | Reviewed related guidelines, all 179 lists | `related-guidelines` | Live |
| 36   | Custom verbal scenarios and run codes | `custom-scenarios` | Live |
| 37   | New design direction | `design-direction` | Phases 1 to 3 live; Phase 4 not built (8.6) |
| 38   | Draw up the dose | `draw-up` | Live |
| 39   | New name, "Up to Scratch", and logo | `logo` | Live |
| 40   | Get the app | `get-the-app` | Live |
| 41   | Notifications about shared jobs and debriefs | `notifications` | Live |
| 42   | Unfinished rounds: a Guideline quiz, Medicine test, Pick the guideline or Draw up the dose round waits on the phone for 7 days and can be carried on | `unfinished-rounds` | Live |
| 43   | Every text box clear of the keyboard: one listener in `src/aboveKeyboard.js`, and the guideline comment panel lifted | `motion` (MO-L) | Live |
| 44   | The screen stays awake during a verbal scenario | `scenarios` (SC-Z) | Live |
| 45   | An activity's settings are on its start screen; a round keeps its ATP (the cog in every activity was built, then removed) | `list-and-settings` (SR-J, SR-K) | Live |
| 46   | Activities alike: check each for Next staying in one place, and for starting, ending, showing answers and going back the same way, and against the standards and targets in the UX checklist | `activity-differences`, `navigation` (NV-X to NV-AA), `motion` (MO-M) | Live |
| 47   | Automatic accessibility and layout shift tests in the existing checks (`npm run check`), against the targets in `docs/ux-principles.md` | `ux-principles` | Live |
| 48   | A box counts down its last 100 characters; a guideline comment stops at the room left in the notes | `list-and-settings` (TL-A, TL-B) | Live |
| 49   | A more compact Settings: one screen, four rows that open their own, and a switch for each kind of notification | `list-and-settings` (SR-L), `notifications` (NT-D) | Live |
| 50   | The log form: clearer sections that fold, pulled down with a finger, and a question before leaving an unfinished entry | `skills-log` (SK-CJ) | Live |
| 51   | A skills log entry locks 24 hours after it is first saved: then only read or deleted | `docs/skills-log.md` | Live |
| 52   | The owner's weekly private backup of the database, and putting one back | `backups` | In use: the owner's first copy is made (27 Dec 2026) |
| 53   | No NHI numbers: text with one is never saved or sent, and the database refuses it | `nhi-block` | Live |
| 55   | Accept a shared job in one tap, on Skills or on the notification without opening the app | `notifications` (NT-G), `skills-log` (SK-CT) | Live |
| 56   | Editors change the default debrief questions on the editor page | `editor`, `mentoring` (MS-AO) | Live |
| 57   | The people on a job: who is working at that time, by shift colour; first and last names | `skills-log` (SK-CW, SK-CX) | Live |
| 58   | Requests to accept, in place of run codes and mentor codes | Plan 8.12 | Planned, not started |
| 59   | Scores are private: only the person sees their quiz scores and scenario ratings | `manager` (MV-T, MV-U) | On `dev`, waiting for the owner on the preview; its release first needs `supabase/changes/2026-12-29-1-private-scores.sql` on the live database |

### 8.2 Decisions

Each feature's decisions are at the end of its doc, under the codes used in code comments (more than one doc
when a decision touches several):

| Code | Doc in `docs/` |
| ---- | -------------- |
| L to S, R4, R8, RG-, SR-, UR-, AC-D | `list-and-settings` |
| D, D2, I1, I3, T to V, Y, R13 | `content-updates` |
| E, Z1 to Z11, Z17 to Z28, GM-, PL- | `medicines-quiz` |
| Z12 to Z16, PG-, GQ-, AC-C | `guideline-quiz` |
| MT- / DU- / UF- | `medicine-test` / `draw-up` / `unfinished-rounds` |
| SC- (design: SC-K, SC-L, SC-N to SC-V) / CS- | `scenarios` (`scenario-variations`) / `custom-scenarios` |
| SK-, AC-J | `skills-log-decisions` |
| MV-, SC-G / ED-, SC-D, SC-M | `manager` / `editor` |
| MS- / ST- / GD- | `mentoring` / `streak-and-stats` / `guideline-of-the-day` |
| NV-, AC-A / MO- | `navigation` / `motion` |
| DD- / LG- / GA- | `design-direction` / `logo` / `get-the-app` |
| RL- / AJ- | `related-guidelines` / `anonymised-jobs` |
| SB- / SEC- / HO- / C2 to C8 | `supabase` / `security` / `hosting` / `backend` |
| F1 to F39, R1 to R10, T1 to T11 | `release-checks` |

Decisions across the whole app:

- G: separate readable files, no build step (ES modules). I: formatting, lint and tests on every
  push. J: modern JavaScript; the Apps Script project needs the V8 runtime.
- R11: secondary text #565c58, green #1a7d53, orange #b35900, base text 15 px; St John colours
  inside the guidelines unchanged. R12: no "do not enter patient details" notice (none is
  entered), except on the skills-log entry form (SK-K).
- AU-A: the manager and editor pages share `src/staffPage.js`; the appearance settings are in `src/theme.js`.
  Both are in `version.json` (an exception to MV-H), as is the mentoring page (MS-AA).
- AU-C: `attachEventListeners` and `chartSvg` stay over 40 lines; splitting them would make them
  harder to follow.
- **Skill pictures** (SK-AX, the style for every one): a single real piece of equipment, slightly
  simplified (soft satin metal, clean solid colours, broad detail, rounded edges), not a photo and
  not a line drawing. Transparent background, seen from about 60 degrees above, soft studio light,
  faint contact shadow; no text, outline or brand marks. Thin parts are thickened to read at
  48 px, on light and dark. Equipment as the owner's service uses it (IV cannula: push-button
  self-locking, no wings), shown whole and in its real proportions, from a photo where there is one. Made with the `skill-picture` skill (`.claude/skills/`), which has the steps, the tools in
  `scripts/skill-icons/` and the list of the owner's equipment.

### 8.3 Open decisions (owner)

Feature 37, before Phase 4 (not needed for Phases 2 and 3):

1. **The looks of Skills, Mentoring and any other screen** outside Guidelines and Activities (DD-O): they need
   more work and may each have their own theme. Options to be drawn in a third prototype round.

Later, no answer needed yet:

- A better layout for Download my data.
- The order of the Mentoring cards, from what is used most (owner, 27 Dec 2026: "will there be some way to record most used features to
  influence layout later?"). Cards each person can move were turned down. What people add (goals, debriefs, structures) can
  already be counted from the database, as totals with no names. Which screens they open is not recorded: that would need a small daily count
  per screen, a line on the privacy page and the owner's yes.

### 8.4 Owner's to-do list

Everything the owner does by hand, in one place (rule 6). Claude removes an item once the owner
says it is done, and trims the finished parts of the rest. Numbers are never reused: the next new item is 89.

**Due now**

- **88.** Private scores (feature 59), on https://preview.uptoscratch.org.nz: check "Only you can see your
    scores" shows on the demo and at the start of an activity; read Settings › Privacy and data, and the top of the privacy page; on the manager page open a person and check no score shows.
    Then say "release", with your yes to the live database change.
- **87.** Straight after the release that retires the old site (HO-I): on GitHub, CPGstudy › Settings › Pages, beside "Your site is live
    at", the "…" menu › Unpublish site. Then tell Claude, who checks that the old address is gone and both new ones work.
- **74.** The employer's agreement on staff and patient details (8.9): send the private list "Up to Scratch: staff details to agree"
    (27 Dec 2026) to your manager or privacy officer and ask for a written reply. Tell Claude what they say. The app is the owner's own
    private project for now (owner, 27 Dec 2026).

**Your checks on the live app**

- **84.** Debrief questions (feature 56), on the live editor page, https://uptoscratch.org.nz/editor.html, signed in as usual. (a) Open "Debrief
    questions", tap Change, change a line, Save: the list shows it, with "Not in the app yet". The app has it the next morning: Skills › + Log a job ›
    + Debrief. (b) Or tap "Back to the standard questions" to leave them as they are. Changes here are real: every debrief starts with them.
- **62.** The checks left (T5, T7 to T9: items 36, 39, 40, 46, 57) are done after the release with a small group
    (owner, 24 Dec 2026), on the live app at https://uptoscratch.org.nz. Use made-up jobs.
    Send Claude the notes.
    Tested 25 Dec 2026: sharing on two phones, debriefs, Draw up the dose, both quizzes, medicine cards, Mentoring, Settings, demo; the
    faults found are fixed and live (SK-BN to SK-BT, GD-46, NV-U, DD-AC, MS-AL). Left:
    logging over a few shifts and a newcomer (36, T7, T8), item 57.
- **65.** On the live app, on your phone, with made-up jobs (delete them after): Skills › + Log. (a) The form slides up as one white sheet, with green on what is chosen (SK-CB); Close slides it
    down. (b) Add a skill, a medicine (the rows under What you did) and a note, and time a job. Scroll down: it reads "New entry · Job".
    (c) The line beside Save says what is not saved yet. (d) Save: "Entry saved" shows what you saved; try "Change this entry", then Done.
    (e) The same after a verbal scenario and a debrief. (f) Dark mode. (g) New, SK-CD: the rows are closer, the side margins wider, and a
    Simulation has no "Assessor or mentor". (h) SK-CC: tap + Debrief, + Memorable quote, + Note
    and + Team lesson in turn: each time the box slides up above the keyboard.
- **67.** On the live app, on your phone: Skills › log a job, add a skill, under Notes tap + Memorable quote, add two (nothing asks who
    said them), Save. Then Skills › Memorable quotes: both are listed, and tapping one opens the job (SK-BW, SK-BZ).
- **36.** On the live app, on a phone (SK-AU): (b) + Log › Choose skills and techniques: no icons; search "valsalva"; open Birth and newborn
    and Medical and assessment and check the names read as your crews would say them. (c) Run Birth
    in the bathroom, Finish, save, "Log it in Skills": no dystocia, breech or cord prolapse filled
    in. Say "that works", or what to change.
- **39.** On the live app, signed in, on a phone (SK-AY): (a) + Log a Job: Medicines has only "Find a
    medicine", no Recent; the same when you open a debrief. (b) With five or more Jobs logged, open
    Choose skills, then Find a medicine: up to three Favourites are at the top of each. (c) Type in
    the search: Favourites goes, and only matches show. Say "that works", or send notes.
- **40.** On the live app, on a phone (SK-AZ): + Log a Job, Choose skills and techniques, Airway and breathing. Cricothyroidotomy and
    Needle chest decompression now stay inside their cards. Say "names fit" to close this item.
- **46.** On the live app, signed in, on a phone (SK-BF): Skills, below Recent activity, "Your log". (a) Switch
    between Medicines, Skills and Guidelines, and Most used and Least used. (b) Search a drug, tap it: jobs,
    dates, what it was given for and its entries; the phone's Back returns to the table. (c) Mark a
    guideline Done: Reviewed shows today; mark it To revisit: the date stays. Send notes, or say
    "the tracker home is fine" to move on to the tests.
- **57.** The new logo (`docs/logo.md`): (a) open the app in a computer's browser: its tab shows the rat in
    sunnies. (b) If you can, add the app to the Home Screen of a phone that has never had it: the rat in sunnies, with
    "Up to Scratch" in full under it. **Never remove an old icon to do this: that can
    delete patient details for good.** The patient details of your logged Jobs are stored only on that phone, so nobody can get
    them back. An old icon keeps its old name; only the name is old. (c) Search the trade mark
    register at iponz.govt.nz for "Up to Scratch" and for a rat in sunglasses; tell Claude about anything close.

**On a date**

- **6.** Study baseline (how often learners study, UX Phase 5's measure): run 8 Dec 2026 before the
   release, all five numbers 0 (no streak days in Supabase yet, so any later number is growth).
   Run it again about 5 Jan 2027 and paste the row to Claude to compare:
   `with t as (select (now() at time zone 'Pacific/Auckland')::date - date '1970-01-01' as today), d as (select e.user_id, x::int as day from public.entries e, jsonb_array_elements_text(e.n::jsonb -> 'days') x where e.id = 'study-streak') select count(distinct user_id) as learners_ever, count(distinct user_id) filter (where day > today - 28) as learners_28d, count(*) filter (where day > today - 28) as study_days_28d, count(distinct user_id) filter (where day > today - 7) as learners_7d, count(*) filter (where day > today - 7) as study_days_7d from d, t;`
- **13.** From 5 Jan 2027 (SB-L): delete the Google Sheet, its copy "CPG backup 5 Dec 2026 (do not
    edit)" and the "CPG scenario submissions" Drive folder, after moving any submitted job worth
    keeping to SharePoint.
- **51.** A month after the release: delete the safety copy. Supabase › SQL Editor › New query, paste
    `drop schema safety_2026_12_23 cascade;` and press Run. Or ask Claude to.

**Optional**

- **19.** Optional, any time: leave guidelines out of Guideline of the day (GD-20, GD-22). Every one
    is in until then. Open the Claude Sheet "Guideline of the day: pick the guidelines"
    (https://claude.ai/artifact/FXU5Qd3pCcttoLaKiZZeTq), tick "Leave out" for each one to drop,
    then tell Claude "the guideline list is done"; Claude reads the ticks.
- **20.** Optional: on your next shift, check the reminder arrives at the time chosen in Settings >
    Notifications and roster > Shift reminder.
- **30.** Optional, any time: correct a related list in the editor page (Related lists); a review saved there
    replaces the approved draft the morning after.

**When they come up**

- **7.** Give the two Anonymised jobs addresses (AJ-L): the SharePoint page and the Add a job work
   form. Until then `ANONYMISED_JOBS_URL` and `ADD_JOB_FORM_URL` in `src/constants.js` are
   placeholders, so the jobs button and link stay hidden.
- **9.** Email filter for the report address: the subject is now "Up to Scratch:" (it was "NZCPG study app:").
- **11.** A PDF update that waits for you: its pull request lists why. Check those points and its "Check formatting"
    list, then merge it, or ask Claude to check it.
- **12.** If commits stop for 60 days, GitHub pauses the daily PDF check: press "Enable workflow" on
    the Actions tab, "pdf-check".
- **14.** If GitHub emails that the "npm-audit" check failed (a known security problem in one of the
    repo's tools; the app still publishes, SEC-E), start a chat with "npm-audit failed, please fix".
- **4.** The 7 Dec schema is in: run
   `select routine_name from information_schema.routines where routine_schema = 'public' and routine_name in ('owner_people', 'set_role', 'set_team_member');`
   Three names back means it is in. Otherwise paste the whole `supabase/schema.sql` and press
   Run (safe to repeat). Then give roles and teams in People and roles, not the Table Editor.
- **5.** No unpublished scenario id is over 27 characters (nothing back is right):
   `select id from edits where id like 'scenario|%' and length(split_part(id, '|', 2)) > 27;`

### 8.5 Working-method and app improvements (review, 8 Dec 2026)

1. **Faster opening on weak signal.** Every visit loads `content/guidelines.js` (1.27 MB, about
   270 KB compressed) and about 86 module files. First time a phone-speed load of the preview;
   then load scenarios and other heavy content only when Activities is opened (no build step,
   Decision G).
2. **`dev` kept up to date with `main`.** Done: `.github/workflows/sync-dev.yml`.
3. **PDF updates merge themselves when nothing is flagged.** Done (D2, `docs/content-updates.md`).
4. **Audit warnings.** Built 8 Dec 2026: the audit skips the long functions accepted in AU-C.
   Still to do (a tidy-up chat): the remaining rule 5 warnings (`npm run audit`) and the rule 3 warning in
   `src/views/scenarioView.js`; split each or, where splitting makes it harder to follow, ask the
   owner to accept it and add it to AU-C and `ACCEPTED_LONG_FUNCTIONS` in `scripts/audit.js`.
5. **Protect `main`.** Done 8 Dec 2026: ruleset blocks deletion and force pushes. Later, to also require passing
   checks before anything reaches `main`: `edits-sync` must open a pull request and merge it
   itself instead of pushing to `main`, then the ruleset gains "Require status checks to pass"
   (`check`) with the owner as a bypass for urgent fixes.
6. **Faster feature chats.** Done: `scripts/session-start.js` and the skills in `.claude/skills/`.
7. **Rework the editor page** (owner, 17 Dec 2026). `editor.html` edits quiz questions only;
   it needs a settings area for app-wide content that editors own, starting with the skills
   log's skills list and nudge periods (SK-N, SK-O, now in `content/skills-log.js`). Plan the
   rework (layout, what else moves there, saving through `edits` like the quiz edits) in its own
   chat with the `new-feature` skill.

8. **A test database for the preview** (owner said yes to the plan, 25 Dec 2026). A second free Supabase
   project, `CPG-study-test`, so database changes are tried away from the live data. In order:
   (a) done 26 Dec 2026: the project, with `supabase/schema.sql` as on `dev`, compared with it piece by piece;
   (b) done 26 Dec 2026: the published preview uses it (`docs/supabase.md`);
   (c) done 26 Dec 2026: the owner's two accounts, by email and password (no Google there); editors' changes do not show there;
   (d) done 26 Dec 2026: the three files in `supabase/changes/` dated 25 and 26 December are run there (the second with the test
   project's address) and tried with made-up people, and `job-notices` is deployed. Its two keys are in: a `VAPID_PRIVATE_KEY`
   of its own and `reminder_secret_key`. `take_notices` was corrected there and in the second file (a delete without a "where");
   (e) done 26 Dec 2026: the branch `linked-jobs` is merged into `dev`, and the owner's tests on the preview all passed;
   (f) done 26 Dec 2026, with the owner's yes: the three files run unchanged on the live database and compared with
   `supabase/schema.sql`; `job-notices` deployed there; its private key checked to be the other half of the live public key; then the
   release. Notifications arrive on the live app (owner, 26 Dec 2026).
   From then on every release starts by running its database changes on the live one, with the owner's yes. The test database
   sleeps after a quiet week and has to be woken.

9. **"Change guideline" in Pick the guideline** may open slowly the first time: it works out every guideline that can be played. Not
   measured. Starting a round no longer does this (feature 47).

Smaller releases: the owner prefers fewer, larger ones, so users see fewer changes; to be weighed per release.

### 8.6 New design direction (feature 37)

Phases 1 to 3 are live; their record, with every DD- decision, is `docs/design-direction.md`. Phase 4 is next: the
looks and CPG colours in light and dark, Handbook for Activities and Country for the Medicines quiz, then the other
screens once chosen (8.3). No moving part in regular lists (DD-P).

### 8.7 Checks before the release of 24 Dec 2026

Done and released; the record (reviews R, tests T, findings F) is `docs/release-checks.md`. Still open:

- The owner's tests with a small group (T5, T7 to T9): 8.4 item 62.
- The rest of the code tidy-up (F28): 8.5 item 4.
- Two small faults (T11): typing in Mentoring is lost if the sign-in itself ends; the second phone of a deleted account
  gives a misleading message for up to an hour.

### 8.8 Settings, log form and small changes (owner, 26 Dec 2026)

The small changes, the compact Settings (feature 49, SR-L) and the log form (feature 50, SK-CJ, SK-CK) went live on 26 Dec 2026 (third release).

### 8.9 Independent reviews (26 Dec 2026)

Found in the live app; the fixes are built (SK-CL, SK-CN, SK-CO, NT-E, NT-F, SEC-H), each with a test that failed first, and went live on 26 Dec 2026 (third release):

1. A shared job's later notes, quotes and debrief were still sent after the other person added it, and were in their data download, though the app said they
   were not. The owner has since chosen to share them, with a private notes box (SK-CO).
2. "Not mine" kept the job's content.
3. `crew_people` listed anyone by a shift colour they chose themselves.
4. A phone could go on getting notifications after signing out with no signal or by force, and after a password reset.
5. No limit on notifications from one person.
6. The notification sender had no time limit and sent to any address.

The owner's decisions (26 Dec 2026):

- **Backups (F4):** a weekly private copy on the owner's computer, locked with their passphrase (27 Dec 2026; replaces "none for now").
  The owner practised a restore on the test database on 27 Dec 2026, and it came back the same. The first copy is made. `docs/backups.md`.
- **The nine unreviewed scenarios:** "I have looked at them and they are fine. No label." Closes 8.4 item 8.
- **Doses:** accuracy needs no review; "doses come from the guidelines".
- **Finding people by shift colour:** the owner or a manager confirms someone's colour first (they get a notification); otherwise
  people are found by their whole email. Anyone confirmed on a colour can also confirm a colleague on it, by their email (SK-CN). Finding someone once keeps them in your list, whatever their shift (SK-CL).

Still open, each for a later chat unless it says otherwise:

- The guideline reminder's sender has no time limit or list of known push services either; it sends no words.
- No fault reporting: an error on someone's phone reaches nobody unless they say so.
- No automatic code security scan: only `npm audit` (packages) and GitHub's secret scanning run.
- The release and live database rules are only written in `CLAUDE.md`; nothing stops a push to `main` or a change to the live database.
- The employer's agreement on staff and patient details (8.4 item 74). The data breach plan is written and kept privately, not in the repo
  (owner, 27 Dec 2026).

### 8.10 Locking entries after 24 hours (feature 51; owner, 27 Dec 2026)

Live since 28 Dec 2026 (SK-CQ, SK-CU, `docs/skills-log.md`). Entries from before it lock at 5:30 pm on 29 Dec 2026 (`OLD_ENTRIES_LOCK_AT`).

### 8.11 Who is working: the people on a job (feature 57; owner, 28 Dec 2026)

Released 29 Dec 2026: `docs/skills-log.md` ("The people on a Job or Simulation"), SK-CW, SK-CX. The live database has had
`supabase/changes/2026-12-28-1-crew-for-job.sql` since that release (the test one since 28 Dec); its undo file is beside it.

### 8.12 Requests instead of codes (feature 58; owner, 29 Dec 2026)

Planned, not started: it waits until the other work on `dev` is finished. A request the other person accepts replaces the 6-letter run code
(CS-B) and the 8-character mentor code (SB-H). The mentor code was chosen because emails were not checked; "Confirm email" has been on since
27 Dec 2026, so that reason is nearly gone. It reuses the way jobs are shared: the people list, finding someone by their whole email,
the dot and the notification.

**Rules for both**

- Pick from the people already listed (`crew_people`) or type a whole email. No search by name beyond that list.
- Nothing is saved or shared until the other person accepts. The request also waits in the app with a dot, as notifications may be off.
- The sender sees Waiting and can withdraw it. "No thanks" deletes the request.
- A notification says who, never the scenario or score. Tapping it opens the request; there is no accept button on it at first.
- Database functions check everything; the new tables are closed to direct changes. Limits on requests waiting, and the hourly notification limit (NT-F).
- Phones can run an older app for a while, so the old code functions stay for one release after their screens go, then are dropped.

**Step 1: scenario runs** (one chat, one release)

1. Database: a `run_offers` table (from, to, scenario, title, run, when), with functions to send, list, withdraw and answer. Accepting calls
   `private.add_scenario_run`, so a run is saved just as now. The same run sent twice is kept once. The NHI block covers it.
2. Runner: "Someone else" in Save this run to, and at the top of Verbal scenarios (CS-H), opens the people search in place of the code box.
   A run for a mentee still saves straight away (MV-M).
3. Learner: a card on Verbal scenarios with who ran it, the scenario and the score, and Add to my record or No thanks; a dot on the tab.
4. Remove Show my code, the code box, `src/runCodes.js` and `src/runCodeEvents.js`.

**Step 2: check older accounts** (before step 3)

- Email and password accounts made before 27 Dec 2026 never had their email checked, and Supabase marks them as confirmed all the same. Find them by
  the date they were made and having no Google sign-in; list accounts with both ways in too (SEC-B). Then question 2 below.

**Step 3: mentoring** (one chat, one release)

1. Database: a `mentor_requests` table (from, to, which of them is the mentor, when), one per pair, with functions to send, list, withdraw and
   answer. Accepting makes the `mentor_links` row. A manager can still pair people in their team.
2. "I'm a mentor" and "I'm a learner" (MS-AM), and Settings > Mentors, each open the people search and send a request, from either side.
3. The request shows the sender's name and email and what accepting shares: the learner's progress, never their notes.
4. Remove Show my code and Add a mentor's code box.

**With each step:** the `job-notices` sender's words and a switch in Settings; deleting an account, Download my data and the backup
(`scripts/backup/databaseCopy.js`) cover the new table; the privacy page; the docs (`custom-scenarios`, `mentoring`, `supabase`,
`notifications`); tests, `npm run check:schema`, and an undo file. Test database first, then try it on the preview with two accounts.

**Questions for the owner, at the start of the step**

1. Step 1: how long does a run nobody answers wait? A (Claude's pick): 30 days, then it is deleted. B: until it is answered or withdrawn.
2. Step 2: what happens with the older accounts? A (Claude's pick if there are only a few): the owner looks through the list and says which are
   known people; the rest are contacted. B: each types a code emailed to them once, the next time they open the app; more to build.
3. Step 3: does the mentor code go completely? A (Claude's pick): yes, requests only. B: keep it as a second way for people side by
   side, with both to maintain.

## 10. Style guide: how all code is written

Goal: a programmer who does not know the project can read any function once and explain it.

**Names and layout**

1. Full descriptive names (`guidelineStatus`, not `st`); one-letter names only for loop counters.
2. One statement per line; lines of at most 100 characters (Prettier enforces it).
3. Descriptive CSS class names (`guideline-row`, `status-button--complete`). No styles written in
   JavaScript.
4. Named constants, not magic values: status codes, storage keys, timings, column numbers, colours.

**Structure**

5. Small functions that do one thing, normally under 30 lines.
6. Logic apart from the screen: pure functions take input and return a result, and are tested
   without a browser.
7. One state object, one way to draw. No patching the page afterwards, no polling timers for
   display changes.
8. Content is data: guideline text lives in `content/` and is never typed into code.
9. Modern JavaScript (`const`, `let`, arrow functions, modules). Never `var`.

**Comments and documentation**

10. Every file starts with a short header: its purpose and what it depends on.
11. Every function has a one-to-three line comment: what it is for, what it takes and returns.
12. Comments explain why, not what; a rule that came from a real need says so.
13. The README and `docs/` describe the app as it is now; a feature change updates its own doc. The change log gets a dated entry of at most two lines per change.

**Safety and quality**

14. No silent errors: an empty `catch` says why it is safe, or the error is shown or logged.
15. All text from outside is untrusted: escaped before it reaches the page; downloaded content is
    validated before it is published.
16. Accessibility: contrast of at least 4.5:1, tap targets of at least 44 px, a label on every
    button, status never shown by colour alone.
17. Every pure function has tests. Fixing a bug starts with a test that shows it.
18. One purpose per change.

---

## 13. Where things stand

**Now (29 Dec 2026).** Features 1 to 57 are live at https://uptoscratch.org.nz (8.1), except: Anonymised jobs (23) wait for two addresses (8.4 item 7), and the looks of
feature 37 (Phase 4) are not built. The owner's last checks are done on the live app with a small group
(8.4 item 62).

- **Released 25 Dec 2026:** the log form's new look and "Entry saved" (SK-BV, SK-CA to SK-CF), Memorable quotes (SK-BW, SK-BZ),
  the fixes from the owner's phone tests, and the demo's account ask. The owner's checks (8.4 items 65, 67) are now on the
  live app.
- **Released 26 Dec 2026:** features 42 to 47 (8.1), accepted by the owner on a Samsung S22.
- **Released 26 Dec 2026, second release:** shared jobs that stay linked, debriefs kept when a link goes (SK-BX, SK-BY, SK-CH), job
  and debrief notifications (feature 41), Start mentoring's two cards (MS-AM), the countdown in text boxes (feature 48), and the
  preview's test database (8.5 item 8).
- **Released 26 Dec 2026, third release:** the compact Settings and the log form (features 49, 50; 8.8), and the fixes from the independent
  reviews with shared records and private notes (8.9). The live database has changes 2 to 4 of 26 Dec: the old text
  in 11 shared jobs is cleared ("They all will have been tests").
- **Released 28 Dec 2026:** entries lock after 24 hours (51), the weekly backup (52), no NHI numbers (53), accepting a job in one tap (55), All
  entries as a list or a calendar (SK-CS), and editors' default debrief questions (56). The live database has the three changes of 27 Dec and
  the new `job-notices`; each change has its undo file in `supabase/changes/`.
- **Released 29 Dec 2026:** who is working, the people on a job and last names (57, 8.11, with its database change), Draw up the dose by
  hand (38, DU-O to DU-AD), and OPA and NPA in the skills log (SK-CV). The owner tried both on the preview and confirmed the shift colours.
- **Released 29 Dec 2026, second release:** Draw up the dose shows medicine and saline in the syringe, the route tag, and either hand
  (38, DU-AE to DU-AG), tried by the owner on the preview. The old site on GitHub Pages is retired (HO-I, `docs/hosting.md`); the owner
  unpublishes it (8.4 item 87).

**Next, in order.**

- The release was a quiet one: only the regular user has been told (GA-D). The first weekly backup is made, and sign-up emails
  and "Confirm email" are on (27 Dec 2026). Then try Microsoft sign-in again (SB-Q).

**Later, or waiting** (numbers kept).

1. About 5 Jan 2027: the owner reruns the study baseline query (8.4 item 6); compare with the 0s of
   8 Dec 2026.
2. Scenarios. Ideas not yet written: anaphylaxis needing IV
   adrenaline in a patient on a beta blocker, with chest pain; beta-blocker and calcium channel
   blocker overdose (adrenaline over metaraminol, no glucagon); headache, then a falling GCS and
   an RSI decision. Open: whether a new ICP scenario replaces a crash in the ICP benchmark set.
3. From 5 Jan 2027: delete the Google Sheet and its backup copy (8.4 item 13).
4. Security checklist (feature 27). Left: the privacy items (owner) and the documents bucket with the
   first document feature (SEC-F). 8.5 items 1 and 4 any time, each its own chat.
5. Mentoring space. Possible later: reminders for goal dates.
6. Possible: filter the cards by the learner's level; a "Do first" field (SC-T); the bank of
   overdoses by medicine class.
7. Guideline of the day: team totals in the manager view (GD-F).
9. Skills log: the owner's checks (8.4 items 36, 39, 40, 46). Later: "Still planned" in
   `docs/skills-log.md`, and the skills list, nudge periods and suggested targets on the reworked editor
   page (8.5 item 7).
10. Requests instead of run codes and mentor codes (feature 58, 8.12), once the other work on `dev` is
    finished: scenario runs first. Also possible: changing a written scenario.
11. New design direction (feature 37, 8.6): Phase 4 (the looks
    and CPG colours) next: the looks of Skills and Mentoring are chosen first (8.3).
12. Option, not started (owner, 28 Dec 2026: "add it as an option to the plan"): **log a Pocket Resus session here.** After a session ends,
    Pocket Resus (`Dklapaukh/Pocket_Resus`) offers "Log in study app", which opens the log form already filled in. The learner then
    fills in who did what and saves: "absolutely fine" (owner). Nothing is saved by itself.
    - Two ways across, as the apps can't read each other's storage: a link with the data after the `#`, and Copy there with Paste here,
      since an iPhone's Safari and the installed app do not share a sign-in. Android's link needs a phone test.
    - Fills in: date and time; skills with attempts and success (IV, IO, i-gel as SGA, OPA, NPA, intubation, shocks as manual
      defibrillation, CPR); adrenaline, amiodarone and magnesium with their arrest indications; sodium chloride as a typed medicine;
      3.14, and 3.15 after ROSC. Voided events are left out. Laryngoscopy: ask first, as the skill here is for airway obstruction.
    - Pocket Resus does not record whether it was a job or a simulation, so the button asks.
    - Suggested by Claude, for the owner to decide: send no notes, age, weight or timeline; simulations only until the
      employer's agreement (8.4 item 74).
    - Starts from `src/appShortcuts.js`, `startFromScenario` in `src/skillsEvents.js` and `startDraft` in `src/skillsLogState.js`.

Open owner questions: 8.3 (feature 37).
