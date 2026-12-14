# NZCPG study app – working rules, open items and next steps

What the app does and how to run it is in `README.md`; how each feature works, and the decisions
behind it, is in its file in `docs/` (a "Decisions" list at the end); what changed and when is in
`CHANGELOG.md`. This file holds only rules, open questions, open tasks and next steps. Older
content is in the git history of this file.

Section numbers are kept because `CLAUDE.md` and code comments refer to them: 0 rules,
8 features and open items, 10 style guide, 13 now and next. The finished UX plan (once section
14) is recorded in `docs/motion.md`.

---

## 0. How we work (rules for every session)

Publishing (work on `dev`, seen at the /preview/ address; `main` goes live only when the owner
says "release") and the `content/guidelines.js` rule are in `CLAUDE.md`.

### Token efficiency

1. **Edit with targeted replacements.** Do not re-print whole files or paste large blocks of code
   into the chat. Summarise in a few sentences.
2. **Write each fact once.** How a feature works and its decisions go in its `docs/` file; what
   changed goes in `CHANGELOG.md` (at most two lines); this file holds only rules, open
   questions and next steps. Replace stale text rather than adding to it.
3. **Verify by running checks**, not by reading code back: `npm run check` and the behaviour
   checklist in `docs/behaviour-checklist.md`.
4. **One feature per chat.** When a chat has grown long, a feature finishes or the topic changes,
   Claude says so and gives a ready-to-paste prompt for a new chat.
5. **Before ending a chat** update section 8 (open items) and 13 (where things stand), and the
   feature doc's Decisions list if a decision was made.
6. **Show the owner their to-do list.** The owner rarely opens the repo, so anything they must
   do goes in 8.4, and the end of each chat lists in the chat the 8.4 items that are new or now
   due, with the exact steps.

### Questions

7. Open questions live in 8.3. Claude asks all the ones relevant to the next step in one
   message, with the **full text of every option**, and records each answer as a decision in
   the feature doc, removing the question here.

### Code

8. All new and changed code follows the style guide (section 10). `npm run audit` measures it;
   run it before and after a tidy-up.
9. A tidy-up never changes behaviour; behaviour changes are made separately.

---

## 8. Features and open items

### 8.1 Features

| #    | Feature                                                       | State                                    |
| ---- | ------------------------------------------------------------- | ---------------------------------------- |
| 1, 2 | Last-reviewed date and overdue flag, as first planned         | Scrapped 11 Nov; replaced (list-and-settings) |
| 3    | Completion rings, overall and per section                     | Built                                    |
| 4    | Random guideline button                                       | Built                                    |
| 5    | Related guidelines and the "Guidelines to learn" queue        | Built                                    |
| 6    | Daily check of the EAS PDF and rebuild of the content from it | Built                                    |
| 7    | "Update now" prompt for new guidelines                        | Built                                    |
| 8    | Medicines quiz (flashcards, spaced repetition)                | Built                                    |
| 9    | Guideline quiz (ordering, number and course-changing questions) | Built                                    |
| 10   | Medicines quiz: practice level (ATP) filter, by medicine        | Built 16 Nov 2026 (Z17)                  |
| 11   | Medicines quiz: ATP filter by route and indication              | Built 16 Nov 2026 (Z18 to Z22)           |
| 12   | Manager view (`manager.html`): team and person statistics       | Built and live 16 Nov 2026               |
| 13   | Editor page (`editor.html`): editors change quiz questions      | Built 17 Nov 2026; live 18 Nov 2026      |
| 14   | Study streak (rat in the top bar) and Settings > Data stats     | Built 17 Nov 2026 (ST-A to ST-C)         |
| 15   | Demo on first visit and self sign-up (Make an account)          | Built and live 18 Nov 2026               |
| 16   | Gamification: "X of Y mastered" on the Medicines quiz           | Built 18 Nov 2026 (GM-A)                 |
| 17   | "Pick the guideline" quiz (sort pieces of 2 or 3 related guidelines) | Built 18 Nov 2026 (PG-A to PG-H)    |
| 18   | Medicine test (a whole medicine as multiple choice)             | Built 18 Nov 2026 (MT-A to MT-F); MT-H to J |
| 19   | Scenarios: 40, filters, Finish and debrief, editor page         | Built 19 Nov 2026 (SC-A to SC-D)         |
| 20   | Reviewing scenarios on the editor page; levels each suits       | Built 24 Nov 2026 (SC-H, SC-I)           |
| 21   | Scenario levels, openings, variation cards and competency ratings, `docs/scenario-variations.md` | Built 26 Nov 2026 (SC-N to SC-P, SC-R, SC-U); SC-Q dropped |
| 22   | Level benchmark and "move on" sets, 5 scenarios per learner level (SC-L) | Built 26 Nov 2026; numbered levels, two up next 3 Dec 2026 (SC-W, SC-X) |
| 23   | Anonymised jobs: kept outside the app (SharePoint page and work form), `docs/anonymised-jobs.md` | Built 26 Nov 2026; Option C 28 Nov 2026 (AJ-L) |
| 24   | Streak days off: 4:4, 3:3, custom cycle or weekday roster and days marked off; shift asked at sign-up, `docs/streak-and-stats.md` | Built 29 Nov 2026 (ST-J to ST-L); custom rosters live 11 Dec 2026 (ST-M to ST-O) |
| 25   | Backend moved to Supabase with real sign-in, `docs/supabase.md`  | Live 5 Dec 2026; Apps Script removed 7 Dec (SB-O) |
| 26   | Read-only demo: nothing marked in it is kept (C8, `docs/backend.md`) | Built 29 Nov 2026 |
| 27   | Security checklist for staff details and documents, `docs/security.md` | Supabase items, MFA, protected `main` and secret scanning done 8 Dec 2026; escaping review, Content Security Policy and `npm-audit` check live 11 Dec 2026 (SEC-D to SEC-G); documents bucket with the first document feature (SEC-F) |
| 28   | UX and microinteractions, six phases, `docs/motion.md`           | All six phases released 8 Dec 2026                        |
| 29   | Navigation sections: bottom tabs Guidelines · Activities · Skills, `docs/navigation.md` | Built on `dev` 8 Dec 2026 (NV-A to NV-O) |
| 30   | Skills tracker (the Skills tab)                                  | Planned 8 Dec 2026, after the Phase 2 consistency and clarity work (NV-D) |
| 31   | Mentoring space (`mentoring.html`), `docs/mentoring.md`          | Live 11 Dec 2026 (MS-A to MS-AF)                                                           |
| 32   | Whole-app check fixes: shared links on a first visit, report names every screen, lead-in quiz cards, search Best matches (AC-A to AC-D) | Live 12 Dec 2026 |
| 33   | Guideline of the day: the same random guideline for everyone each day; its headings, then the whole guideline quiz (the streak counts only a finished quiz); optional web push 2 hours into a shift, and on chosen days off, with an iPhone Home Screen prompt; team totals later, `docs/guideline-of-the-day.md` | Built 12 Dec 2026 (GD-A to GD-E, no repeats until a run is done, GD-24) on `dev`; reminder waits for 8.4 item 20; GD-F later |
| 34   | Settings › General restyled to option A, "Clinical clean", of the "Settings redesign options" canvas: section headings over cards, icon rows with their values, Theme and Text size buttons, an always-open Account card, light and dark, `docs/list-and-settings.md` | Built 13 Dec 2026 (SR-A to SR-F) on `dev`, waiting for the owner on the preview (8.4 item 21) |

### 8.2 Decisions

Each feature's decisions are listed at the end of its doc, under the codes used in code
comments: list and queue (L to S, R4, R8) in `list-and-settings.md`; PDF and updates (D, I, T to
V, Y, R13) in `content-updates.md`; medicines quiz (E, Z1 to Z22, GM-A) in `medicines-quiz.md`;
guideline quiz (Z12 to Z16, PG-) in `guideline-quiz.md`; MT- in `medicine-test.md`; MV-, SC-G in
`manager.md`; ED-, SC-D in `editor.md`; ST- in `streak-and-stats.md`; SB- in `supabase.md`; SEC- in `security.md`; SC- in `scenarios.md`;
SC-K, SC-N to SC-U in `scenario-variations.md`; NV- in `navigation.md`; AJ- in `anonymised-jobs.md`; C2, C4, C5 in `backend.md`.

Decisions across the whole app:

- G: separate readable files, no build step (ES modules). I: formatting, lint and tests on every
  push. J: modern JavaScript; the Apps Script project needs the V8 runtime.
- R11: secondary text #565c58, green #1a7d53, orange #b35900, base text 15 px; St John colours
  inside the guidelines unchanged. R12: no "do not enter patient details" notice (none is
  entered).
- AU-A: the manager and editor pages share `src/staffPage.js`; the appearance settings are in `src/theme.js`.
  Both are in `version.json` (an exception to MV-H), as is the mentoring page (MS-AA).
- AU-C: `attachEventListeners` and `chartSvg` stay over 40 lines; splitting them would make them
  harder to follow.

### 8.3 Open decisions (owner)

None. (Midazolam for eclampsia at Paramedic level: Option A chosen 14 Dec 2026, Z23 in
`docs/medicines-quiz.md`.)

### 8.4 Owner's to-do list

Everything the owner does by hand, in one place (rule 6). Claude removes an item once the owner
says it is done.

**Before the next release (try on the preview, https://dklapaukh.github.io/CPGstudy/preview/)**

1. Done 8 Dec 2026: the owner tried UX Phases 2 to 6 on the preview, found nothing to fix, and
   released them.
2. Streak days off (feature 24) and the read-only demo (feature 26) on a phone.
3. Done 9 Dec 2026: the owner signed in with Google on a phone; the live app recorded a 2-day streak.

**Mentoring space (feature 31)**

12. Done 11 Dec 2026: Claude added the `mentoring_items` table to the live Supabase through the
    owner's connector; the Security Advisor shows nothing new.
14. Done 11 Dec 2026: the `structure` kind and `add_to_learn` are on the live Supabase.
13. Done 11 Dec 2026: the owner tried it on the preview; the notes are built (MS-S to MS-V).
15. Done 11 Dec 2026: the owner checked the Charcoal header, the Overview home and structure
    rows on the preview; the notes are built (MS-Z).
16. Done 11 Dec 2026: the owner checked MS-AC to MS-AF on the preview and released the
    mentoring space.
18. Done 11 Dec 2026: the owner checked the manager page (MV-O to MV-S) on the preview and
    released it, with MV-N (item 17).
17a. Done 11 Dec 2026: Claude added `all_mentor_links` and the owner's right to link anyone
    (`assign_mentor`, `unassign_mentor`) to the live Supabase through the owner's connector.
17. Done 11 Dec 2026: the owner checked MV-N on the preview; released with item 18.

**Guideline of the day (feature 33)**

19. Optional, any time: leave guidelines out of Guideline of the day (GD-20, GD-22). Every one
    is in until then. Open the Claude Sheet "Guideline of the day: pick the guidelines"
    (https://claude.ai/artifact/FXU5Qd3pCcttoLaKiZZeTq), tick "Leave out" for each one to drop,
    then tell Claude "the guideline list is done"; Claude reads the ticks.
20. Before trying the reminder on the preview (GD-E), in this order:
    a. Start a chat with "Set up the Guideline of the day reminder in Supabase". Claude adds the
       `push_subscriptions` table and deploys the `guideline-reminder` Edge Function through your
       Supabase connector; approve both when asked (auto mode blocked them on 12 Dec 2026).
    b. In that chat Claude also makes a new reminder key pair, puts its public half in the app
       (`PUSH_PUBLIC_KEY`) and shows you the private half once. Supabase > Edge Functions >
       Secrets > Add new secret: name `VAPID_PRIVATE_KEY`, value that private half. Save. Keep it
       nowhere else.
       (a and b done 13 Dec 2026, with the 15-minute schedule from `reminder-schedule.sql`.)
    c. Supabase > Project Settings > API Keys > Secret keys: copy the "default" key. In the SQL
       editor run `select vault.create_secret('PASTE-SECRET-KEY', 'reminder_secret_key');` with
       the key in place of `PASTE-SECRET-KEY`. The schedule then starts working.
    d. On your phone, open the preview (on an iPhone: Share, Add to Home Screen, open it from the
       icon), set a roster, then Settings > Guideline of the day reminder > Turn on.

**Settings restyle (feature 34)**

21. On your phone, open the preview (https://dklapaukh.github.io/CPGstudy/preview/), tap the
    Settings cog, and check General in Light and in Dark (Appearance > Theme): the APPEARANCE,
    STUDY, PEOPLE and ACCOUNT headings; tap a few rows (only one opens at a time); turn the
    Revisit after Done wheel; try the three text sizes. Then tell Claude "release" or what to
    change.

**UX review Phase 1 (8.6 items 1 to 3)**

22. On your phone, open the preview (https://dklapaukh.github.io/CPGstudy/preview/) and check:
    a. Offline: open the preview once with signal, add it to the Home Screen (Android: menu >
       Install app; iPhone: Share > Add to Home Screen), turn on airplane mode, open it from the
       icon. Guidelines open; signing in and syncing wait for signal.
    b. Medicines quiz: Start, rate one card, End session: "Session ended" with "Left for later".
       Tap "Change daily amounts": Settings opens at Study with the two amounts.
    c. A guideline: To revisit and Done under the title; tap Done, then Done again (cleared),
       then Undo on the dark bar at the bottom (back to Done with its old date).
    Tell Claude anything to change, or "Phase 1 is fine".

**UX review Phase 2 (8.6 items 4 to 6)**

23. On your phone, open the preview and check:
    a. A guideline with no note: only "Add a note" under the buttons, no box and no "Saved".
       Tap Done: still only the link. Tap "Add a note": the box opens with the keyboard; type a
       word and "Updated" and "Saved" show under it. To revisit on a guideline with no note
       opens the box at once.
    b. Related guidelines at the bottom of a guideline: a small + by each; tap one, it becomes a
       green ✓. "Add all" by the heading adds the rest and then goes.
    c. Learn next (home card row): a "Learn next" title and the tab bar. Remove everything: the
       empty screen offers "Add a guideline"; tap it, search "4.2", tap a guideline: it joins
       the list.
    Tell Claude anything to change, or "Phase 2 is fine".
24. On your phone, open the preview and check:
    a. Activities › Medicine test, Adenosine (or Ketamine, Midazolam): an Indications answer
       with conditions shows them as small "»" bullets under it, also once marked. Over a few
       questions the longest answer should no longer be the giveaway.
    b. Guidelines tab, search "oxygen": rows found by their text show a line with "oxygen"
       marked. Tap one: the guideline opens at that line, highlighted for 2 s. Back returns to
       the search.
    Tell Claude anything to change, or "Phase 3 is fine".
25. On your phone, open the preview and check (UX review Phase 4, UR-M to UR-T):
    a. Settings › Sign out (or Switch tracker), then Make an account: the green banner reads
       "CPG Study"; under Continue with Google one line ends "Why?", which opens the rest. The
       shift starts on "Skip for now". Type a password and tap Show, then Hide. In dark mode the
       small "Make an account" line in the banner is clear.
    b. Signed in: turn on Aeroplane mode, mark a guideline Done, then Settings › Sign out: the
       app's own box asks (Stay is green). Tap Stay, turn Aeroplane mode off.
    c. Mentoring page: delete a goal, or remove a mentor you can re-add: the same box asks.
    d. A phone in dark mode that never chose a theme opens dark (Settings › Theme shows Match my
       phone). The AI notice is gone from the Guidelines list, and at the bottom of a guideline
       and of Settings.
    e. Activities › Scenarios on a narrow phone or with Text size Large: Level 5 is whole.
    f. Start a Guideline quiz: no "‹ Activities" at the top while it runs; End is the way out,
       and the link is back on the finish screen.
    Tell Claude anything to change, or "Phase 4 is fine".
26. Before release (14 Dec 2026), on the preview open Ventricular Tachycardia (3.8) and check:
    a. Nothing under the title; To revisit / Done and Quiz this guideline only after the text
       (UR-U, UR-V).
    b. The points' › are plain coloured arrows, no circles, level with the middle of each point,
       in light and dark mode (RG-D, RG-G).
    c. At the bottom, the white Related guidelines card with a thick green outline (thin
       outlines on the tiles, full titles, + beside each number chip; RG-H): "UP NEXT · BECAUSE
       YOU READ 3.8", a "0/5" ring, white tiles outlined in each guideline's colour with round
       number chips. Tap + on one: green fills it from the left, then the ✓ shows. Tap the ✓: it
       is off Learn next again (back to +) (RG-F). Open Cardiac Arrest, tap Done, come back: its
       tile is filled green, square, with a gold ✓, and the ring shows 1/5 (RG-A to RG-C, RG-E).
       Tap Done again on Cardiac Arrest to clear it.
    Tell Claude anything to change, or say "release".

4. The 7 Dec schema is in: run
   `select routine_name from information_schema.routines where routine_schema = 'public' and routine_name in ('owner_people', 'set_role', 'set_team_member');`
   Three names back means it is in. Otherwise paste the whole `supabase/schema.sql` and press
   Run (safe to repeat). Then give roles and teams in People and roles, not the Table Editor.
5. No unpublished scenario id is over 27 characters (nothing back is right):
   `select id from edits where id like 'scenario|%' and length(split_part(id, '|', 2)) > 27;`
6a. Done 10 Dec 2026: Claude added `add_mentee_run` to the live Supabase through the owner's
   connector (MV-M).
6. Study baseline (how often learners study, UX Phase 5's measure): run 8 Dec 2026 before the
   release, all five numbers 0 (no streak days in Supabase yet, so any later number is growth).
   Run it again about 5 Jan 2027 and paste the row to Claude to compare:
   `with t as (select (now() at time zone 'Pacific/Auckland')::date - date '1970-01-01' as today), d as (select e.user_id, x::int as day from public.entries e, jsonb_array_elements_text(e.n::jsonb -> 'days') x where e.id = 'study-streak') select count(distinct user_id) as learners_ever, count(distinct user_id) filter (where day > today - 28) as learners_28d, count(*) filter (where day > today - 28) as study_days_28d, count(distinct user_id) filter (where day > today - 7) as learners_7d, count(*) filter (where day > today - 7) as study_days_7d from d, t;`

**When they come up**

7. Give the two Anonymised jobs addresses (AJ-L): the SharePoint page and the Add a job work
   form. Until then `ANONYMISED_JOBS_URL` and `ADD_JOB_FORM_URL` in `src/constants.js` are
   placeholders, so the jobs button and link stay hidden.
8. Ask editors to review the 9 Claude-drafted scenarios listed in `docs/scenarios.md`.
9. Email filter on the subject "NZCPG study app:" for the report address.
10. Morphine 14.32: tell the guideline coordinator the PDF page is cut short.
11. When the first real PDF update arrives before the next release (D2 starts working once
    `pdf-check.yml` reaches `main`): read the "Check formatting" list in the pull request and run
    `node scripts/practice-level-review.js` on its branch before merging. After the release, a
    PDF pull request that waits for you lists why; check those points, then merge.
12. If commits stop for 60 days, GitHub pauses the daily PDF check: press "Enable workflow" on
    the Actions tab, "pdf-check".
13. From 5 Jan 2027 (SB-L): delete the Google Sheet, its copy "CPG backup 5 Dec 2026 (do not
    edit)" and the "CPG scenario submissions" Drive folder, after moving any submitted job worth
    keeping to SharePoint.
14. If GitHub emails that the "npm-audit" check failed (a known security problem in one of the
    repo's tools; the app still publishes, SEC-E), start a chat with "npm-audit failed, please fix".

### 8.5 Working-method and app improvements (review, 8 Dec 2026)

1. **Faster opening on weak signal.** Every visit loads `content/guidelines.js` (1.27 MB, about
   270 KB compressed) and about 86 module files. First time a phone-speed load of the preview;
   then load scenarios and other heavy content only when Activities is opened (no build step,
   Decision G).
2. **`dev` kept up to date with `main`. Built 8 Dec 2026** (`.github/workflows/sync-dev.yml`):
   after `checks` passes on `main`, `main` is merged into `dev` and the preview republished.
   Starts working once it reaches `main` at the next release (GitHub only runs this kind of
   workflow from `main`).
3. **PDF updates merge themselves when nothing is flagged. Built 8 Dec 2026** (Decision D2,
   `docs/content-updates.md`, `scripts/pdf-merge-decision.js`): merges with `gh pr merge`, then
   starts `checks` on `main`. Starts working once `pdf-check.yml` reaches `main` at the next release.
4. **Audit warnings.** Built 8 Dec 2026: the audit skips the long functions accepted in AU-C.
   Still to do (a tidy-up chat): the remaining rule 5 warnings (`npm run audit`) and the rule 3 warning in
   `src/views/scenarioView.js`; split each or, where splitting makes it harder to follow, ask the
   owner to accept it and add it to AU-C and `ACCEPTED_LONG_FUNCTIONS` in `scripts/audit.js`.
5. **Protect `main`.** Done 8 Dec 2026: ruleset blocks deletion and force pushes. Later, to also require passing
   checks before anything reaches `main`: `edits-sync` must open a pull request and merge it
   itself instead of pushing to `main`, then the ruleset gains "Require status checks to pass"
   (`check`) with the owner as a bypass for urgent fixes.

6. **Faster feature chats. Done 11 Dec 2026:** a SessionStart hook (`scripts/session-start.js`)
   readies every chat on an up-to-date `dev`; the `new-feature` skill sets one order for every
   feature; while building, only the tests being worked on run. This file is shorter (section 14
   recorded in `docs/motion.md`), and two phones syncing, offline changes and Previous/Next are
   tests (`tests/syncAcrossPhones.test.js`, `tests/app.test.js`).

Done in the same review: the slowest test (`no tick option is a point cut off…`) checks every
option once, about 10 s to under 1 s; this file and `CLAUDE.md` trimmed; the owner's to-do list
gathered in 8.4 (rule 6). Owner on smaller releases: fewer, larger releases preferred so users
see fewer changes; to be weighed per release.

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

### 8.6 UX review, 13 Dec 2026 (second UX plan, `/ux-phase N`)

Most important first. Phase 1 (items 1 to 3) built 13 Dec 2026 on `dev` (UR-A to UR-D),
waiting for the owner on the preview (8.4 item 22). Phase 2 (items 4 to 6) built 13 Dec 2026 on
`dev` (UR-E to UR-H), waiting for the owner on the preview (8.4 item 23). Phase 3 (items 7
and 8) built 13 Dec 2026 on `dev` (UR-I to UR-L), waiting for the owner on the preview (8.4
item 24). Phase 4 (items 9 to 11) built 13 Dec 2026 on `dev` (UR-M to UR-T), waiting for the
owner on the preview (8.4 item 25): the last phase. Phases: 1 = items 1 to 3; 2 = items 4 to 6; 3 = items 7 and 8;
4 = items 9 to 11. Each phase's design questions are asked at its start (ux-phase skill).

1. **Install and offline. Built (UR-A).** Manifest, icons and theme-color exist since GD-C (on `dev`), but the
   service worker is registered only with the reminder and caches nothing. Register it always;
   cache the app and `content/guidelines.js`. Replaces "No service worker" in
   `docs/content-updates.md`.
2. **Medicines quiz end. Built (UR-B, UR-C).** Ending a session early skips the finish screen: show a summary
   whenever a session ends. Move "New medicines per day" and "Review cards per day" off the
   start screen.
3. **Guideline status. Built (UR-D).** Review and Complete only at the bottom; "Review" unclear; "press again to
   update" unusual. Make them a toggle with Undo.
4. **Notes. Built (UR-E, UR-F).** "Add a note?" and an open box show at once; "Saved" shows when the note is empty.
5. **Related guidelines. Built (UR-G).** Each has a large "Add to Learn next" button: use a small + icon.
6. **Learn next screen. Built (UR-H).** No title or tab bar; the empty state has no button.
7. **Medicine test answers. Built (UR-I, UR-J).** Answers of several lines lose their bullets; the longest is usually
   the right one.
8. **Search results. Built (UR-K, UR-L).** Show the matching line of text.
9. **Sign-up. Built (UR-N to UR-P).** Name differs from "CPG Study"; the Supabase address explanation; the shift
   question; no show-password; dark-mode contrast of the header's small text.
10. **Pop-ups. Built (UR-M).** Plain `confirm` in `src/navigation.js` and the mentoring code.
11. **Polish. Built (UR-Q to UR-T).** Theme defaults to Light, not Match my phone; the AI warning on every screen; the
    Level 5 chip cut off on Scenarios; two ways out of a running quiz.

## 13. Where things stand

**Now (8 Dec 2026).** Features 1 to 26 are live on `main`; everyone signs in through Supabase
(feature 25, `docs/supabase.md`). Released 8 Dec 2026 after the owner's review on the preview:
UX Phases 2 to 6 (navigation NV-A to NV-O, motion MO-A to MO-K, GM-B, GM-C, PG-J, CM-A;
`docs/navigation.md`, `docs/motion.md`) and the 8.5 review changes, so the UX plan (feature 28)
is live. Study baseline recorded: all 0 (8.4 item 6). Anonymised jobs (23) wait for the two
addresses. Released 11 Dec 2026 after the owner's checks on the preview: the mentoring space
(feature 31, `docs/mentoring.md`, MS-A to MS-AF), with Continue with Microsoft taken off again
(SB-Q). Released 11 Dec 2026 (evening): custom rosters (feature 24, ST-M to ST-O: a custom
cycle or days of the week, the Settings group renamed "Roster") and the Content Security Policy
with the `npm-audit` check (feature 27, SEC-D, SEC-E). Released 12 Dec 2026: the
whole-app check fixes (feature 32, AC-A to AC-D).

**Next.**

1. About 5 Jan 2027: owner reruns the study baseline query (8.4 item 6); compare with the 0s
   recorded at the release.
2. Editors review the 9 new Complex scenarios (`docs/scenarios.md`). Ideas not yet written: anaphylaxis needing IV
   adrenaline in a patient on a beta blocker, with chest pain; beta-blocker and calcium channel
   blocker overdose (adrenaline over metaraminol, no glucagon); headache, then a falling GCS and
   an RSI decision. Open: whether a new ICP scenario replaces a crash in the ICP benchmark set.
3. 5 Jan 2027: end old passcode claims (SB-P): remove `claim_old_passcode`, the `legacy_*`
   tables, the old passcode step, `scripts/sheet-to-supabase.js` and their tests; rename
   `state.passcode` (it holds the account id) in the same change.
4. Security checklist (feature 27): Content Security Policy and `npm-audit` check live 11 Dec
   2026. Left: the privacy items (owner) and the documents
   bucket with the first document feature (SEC-F). 8.5 items 1 and 4 any time, each its own chat.
5. Mentoring space: live 11 Dec 2026. Possible later: reminders for goal dates. The manager
   page changes (MV-N to MV-S, `docs/manager.md`) were released 11 Dec 2026 (late evening).
6. Possible: filter the cards by the learner's level; a "Do first" field (SC-T); the bank of
   overdoses by medicine class.
7. Guideline of the day (feature 33, `docs/guideline-of-the-day.md`): GD-A to GD-E built
   12 Dec 2026, on `dev`, waiting for the owner on the preview; the reminder needs 8.4 item 20
   first. Clearer notification permission (say to tap Allow, steps with a picture when blocked,
   turns on by itself once allowed; GD-39 to GD-41) on `dev` 13 Dec 2026. GD-F (team totals in
   the manager view) later. "Test this medicine" on medicine
   guidelines (MT-H), with a choice of each level's test where the practice level misses cards (MT-J) and no
   line under the guideline of the day (MT-I), built 13 Dec 2026, on `dev`, waiting for the owner
   on the preview. Practice level also in Settings › Study, and asked once by "Test this medicine"
   when never chosen (PL-A, PL-B); asked at sign-up (PL-C); on `dev` 13 Dec 2026.
8. Settings › General in option A's "Clinical clean" look (feature 34, SR-A to SR-F), built
   13 Dec 2026, on `dev`, waiting for the owner on the preview (8.4 item 21). Options B (Aero)
   and C (Clinical console) on the canvas were not chosen.

9. UX review (plan 8.6): Phase 1 (offline, Medicines quiz end, To revisit / Done with Undo;
   UR-A to UR-D) on `dev` 13 Dec 2026, waiting for the owner on the preview (8.4 item 22).
   Phase 2 (notes, related +, Learn next screen; UR-E to UR-H) done on `dev` 13 Dec 2026,
   waiting for the owner on the preview (8.4 item 23). Phase 3 (test answers, search lines;
   UR-I to UR-L) done on `dev` 13 Dec 2026, waiting for the owner on the preview (8.4 item 24).
   Phase 4 (sign-up, the app's own ask-first box, polish; UR-M to UR-T in
   `docs/list-and-settings.md`) done on `dev` 13 Dec 2026, waiting for the owner on the preview
   (8.4 item 25). That is the last phase: once all four are live, move 8.6 into a record in
   `docs/list-and-settings.md`.

10. Guideline page (14 Dec 2026): status buttons and Quiz this guideline only after the text
    (UR-U, UR-V); Midazolam eclampsia card for Paramedics (Z23); Related guidelines card (Up next
    line, set tiles, round chips; RG-A to RG-C, RG-E; ✓ fills and removes, RG-F) and plain coloured arrows (RG-D). On `dev`,
    waiting for the owner on the preview (8.4 item 26), then release.

Open owner questions: none.
