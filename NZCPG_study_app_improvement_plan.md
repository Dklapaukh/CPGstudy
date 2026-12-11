# NZCPG study app – working rules, open items and next steps

What the app does and how to run it is in `README.md`; how each feature works, and the decisions
behind it, is in its file in `docs/` (a "Decisions" list at the end); what changed and when is in
`CHANGELOG.md`. This file holds only rules, open questions, open tasks and next steps. Older
content is in the git history of this file.

Section numbers are kept because `CLAUDE.md` and code comments refer to them: 0 rules,
8 features and open items, 10 style guide, 13 where things stand, 14 the UX plan.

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
| 18   | Medicine test (a whole medicine as multiple choice)             | Built 18 Nov 2026 (MT-A to MT-F)         |
| 19   | Scenarios: 40, filters, Finish and debrief, editor page         | Built 19 Nov 2026 (SC-A to SC-D)         |
| 20   | Reviewing scenarios on the editor page; levels each suits       | Built 24 Nov 2026 (SC-H, SC-I)           |
| 21   | Scenario levels, openings, variation cards and competency ratings, `docs/scenario-variations.md` | Built 26 Nov 2026 (SC-N to SC-P, SC-R, SC-U); SC-Q dropped |
| 22   | Level benchmark and "move on" sets, 5 scenarios per learner level (SC-L) | Built 26 Nov 2026; numbered levels, two up next 3 Dec 2026 (SC-W, SC-X) |
| 23   | Anonymised jobs: kept outside the app (SharePoint page and work form), `docs/anonymised-jobs.md` | Built 26 Nov 2026; Option C 28 Nov 2026 (AJ-L) |
| 24   | Streak days off: 4:4 or 3:3 roster and days marked off; shift asked at sign-up, `docs/streak-and-stats.md` | Built 29 Nov 2026 (ST-J to ST-L) |
| 25   | Backend moved to Supabase with real sign-in, `docs/supabase.md`  | Live 5 Dec 2026; Apps Script removed 7 Dec (SB-O) |
| 26   | Read-only demo: nothing marked in it is kept (C8, `docs/backend.md`) | Built 29 Nov 2026 |
| 27   | Security checklist for staff details and documents, `docs/security.md` | Supabase items, MFA, protected `main` and secret scanning done 8 Dec 2026; the after-move items open (SEC-A) |
| 28   | UX and microinteractions, six phases (section 14)                | All six phases released 8 Dec 2026                        |
| 29   | Navigation sections: bottom tabs Guidelines · Activities · Skills, `docs/navigation.md` | Built on `dev` 8 Dec 2026 (NV-A to NV-O) |
| 30   | Skills tracker (the Skills tab)                                  | Planned 8 Dec 2026, after the Phase 2 consistency and clarity work (NV-D) |
| 31   | Mentoring space (`mentoring.html`), `docs/mentoring.md`          | Built on `dev` 11 Dec 2026 (MS-A to MS-X); header colour and phone navigation being tried |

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
  Both are in `version.json` (an exception to MV-H).
- AU-C: `attachEventListeners` and `chartSvg` stay over 40 lines; splitting them would make them
  harder to follow.

### 8.3 Open decisions (owner)

1. **Feature 11: Midazolam for eclampsia at Paramedic level.** CPG 1.1 limits Paramedics to
   "seizures, acute behavioural disturbance and care during last days of life", so the card
   "Midazolam – Eclampsia – Dose" (CPG 8.4) is left out for Paramedics, because the word
   "seizures" is not in its title.
   Option A: an eclamptic seizure is a seizure: show the card to Paramedics (one entry in
   `content/practice-level-overrides.js`).
   Option B: leave it as built: Paramedics do not get the Eclampsia card.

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
15. On the preview's mentoring page on a phone (MS-X): at the foot of any section, tap each of
    Navy, Teal, Forest green, Charcoal and Burgundy under "Try a header colour" (in light and dark
    mode), and each of Overview home, Home grid and Menu under "Try phone navigation" (open a few
    sections and come back each way). Tell Claude which colour and which phone navigation to
    keep. Also try a structure with sub-steps and the Scenarios levels if not done yet. Needed
    before release. (Settled: the List Overview, MS-V; the Navy look, MS-W.)

**Microsoft sign-in (SB-Q; can be done on a phone)**

7. In portal.azure.com (personal Microsoft account): register "CPG study app" (multitenant, Web
   redirect `https://ntivdqtfkczabisjbzeh.supabase.co/auth/v1/callback`), make a client secret,
   and add the `xms_edov` optional claim in Manifest. In Supabase > Authentication > Sign In /
   Providers > Azure: paste the client ID and secret, and set Azure Tenant URL to `https://login.microsoftonline.com/1b415a5d-1792-4baf-9554-3b9fc723c42e` (wfa.org.nz). Then try it
   on the preview with a work account and tell Claude what it says.

**Supabase checks (Supabase > SQL Editor)**

4. The 7 Dec schema is in: run
   `select routine_name from information_schema.routines where routine_schema = 'public' and routine_name in ('owner_people', 'set_role', 'set_team_member');`
   Three names back means it is in. Otherwise paste the whole `supabase/schema.sql` and press
   Run (safe to repeat). Then give roles and teams in People and roles, not the Table Editor.
5. No unpublished scenario id is over 27 characters (nothing back is right):
   `select id from edits where id like 'scenario|%' and length(split_part(id, '|', 2)) > 27;`
6a. Done 10 Dec 2026: Claude added `add_mentee_run` to the live Supabase through the owner's
   connector (MV-M).
6. Study baseline (section 14): run 8 Dec 2026 before the release, all five numbers 0. Run it
   again about 5 Jan 2027 and paste the row to Claude to compare:
   `with t as (select (now() at time zone 'Pacific/Auckland')::date - date '1970-01-01' as today), d as (select e.user_id, x::int as day from public.entries e, jsonb_array_elements_text(e.n::jsonb -> 'days') x where e.id = 'study-streak') select count(distinct user_id) as learners_ever, count(distinct user_id) filter (where day > today - 28) as learners_28d, count(*) filter (where day > today - 28) as study_days_28d, count(distinct user_id) filter (where day > today - 7) as learners_7d, count(*) filter (where day > today - 7) as study_days_7d from d, t;`

**When they come up**

7. Give the two Anonymised jobs addresses (AJ-L): the SharePoint page and the Add a job work
   form. Until then `ANONYMISED_JOBS_URL` and `ADD_JOB_FORM_URL` in `src/constants.js` are
   placeholders, so the jobs button and link stay hidden.
8. Ask editors to review the 9 Claude-drafted scenarios listed in section 13.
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

6. **Faster feature chats. Built 11 Dec 2026:** a SessionStart hook (`scripts/session-start.js`)
   readies every chat on an up-to-date `dev`; the `new-feature` skill sets one order for every
   feature; while building, only the tests being worked on run. Still possible: a shorter plan
   (section 14 into `docs/`), and tests for the "by hand" items in `docs/behaviour-checklist.md`.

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

## 13. Where things stand

**Now (8 Dec 2026).** Features 1 to 26 are live on `main`; everyone signs in through Supabase
(feature 25, `docs/supabase.md`). Released 8 Dec 2026 after the owner's review on the preview:
UX Phases 2 to 6 (navigation NV-A to NV-O, motion MO-A to MO-K, GM-B, GM-C, PG-J, CM-A;
`docs/navigation.md`, `docs/motion.md`) and the 8.5 review changes, so the UX plan (feature 28)
is live. Study baseline recorded: all 0 (section 14). Anonymised jobs (23) wait for the two
addresses.

**Scenarios.** 49 scenarios (Common 23, Undifferentiated 9, Complex 17), two tags (complexity;
single or multiple patients), learners pick Level 1 to 5 and see at most two up next (SC-W,
SC-X, `docs/scenarios.md`). The variation cards, re-tags and "give if asked" facts are Claude's
drafts for editors to check. Points for the owner from the review: CPG 12.12 has no steroids,
so the anaphylaxis outcome names its additional treatments; `remutaka-motorbike` gained a
hidden chest injury; Colonial Knob replaced Ōtaki Forks with no helicopter.
Not yet reviewed (Claude's drafts, 26 Nov): ICP `missed-dialysis`, `missed-her-steroids`,
`queen-elizabeth-park-fall`; Paramedic and ICP `indigestion-johnsonville`; Paramedic
`satay-at-the-takeaway`, `breathless-upper-hutt`, `through-the-glass-door`, `blocked-catheter`,
`wrist-and-a-fever`.

**Next.**

1. About 5 Jan 2027: owner reruns the study baseline query (8.4 item 6); compare with the 0s
   recorded at the release (section 14).
2. Editors review the 9 new Complex scenarios. Ideas not yet written: anaphylaxis needing IV
   adrenaline in a patient on a beta blocker, with chest pain; beta-blocker and calcium channel
   blocker overdose (adrenaline over metaraminol, no glucagon); headache, then a falling GCS and
   an RSI decision. Open: whether a new ICP scenario replaces a crash in the ICP benchmark set.
3. 5 Jan 2027: end old passcode claims (SB-P): remove `claim_old_passcode`, the `legacy_*`
   tables, the old passcode step, `scripts/sheet-to-supabase.js` and their tests; rename
   `state.passcode` (it holds the account id) in the same change.
4. The security checklist (feature 27, `docs/security.md`); 8.5 items 1, 3 and 4 any time.
5. Possible: filter the cards by the learner's level; a "Do first" field (SC-T); the bank of
   overdoses by medicine class.

**Mentoring space (feature 31, `docs/mentoring.md`).** Function built on `dev` 11 Dec 2026:
a page per mentor link with Overview, To discuss, Sessions, Goals, Debriefs, Resources and the
mentor's own notes. Table on the live Supabase 11 Dec. The owner's notes on the preview artifact are built
(MS-L to MS-R); on the live Supabase too. The owner's second notes are built (MS-S to MS-V):
clickable Overview cards with "+", Scenarios levels and a recommended scenario, structure rows
with sub-steps. The Overview kept the List look (MS-V) and the space the Navy design, with the study app's
icons on the sections (MS-W). On `dev`, waiting for the owner on the preview: five header
colours and three ways of getting around on a phone in place of the sliding tabs (MS-X, 8.4
item 15). Possible later:
link sessions to scenario runs done for the mentee (MV-M), reminders for goal dates.

Open owner questions: 8.3 item 1.

**Known gaps and possible follow-ups.** A score only compares well when the same mentor rates
consistently. Possible: a best score for Pick the guideline; changing its second or third
guideline; scenario recommendations; adding or removing patients of a scenario on the editor
page; tap-editing a new scenario's treatment and later vitals.

---

## 14. UX and microinteractions plan (feature 28, from the owner's review, 6 Dec 2026)

Findings come from a review run locally at 390 px. Verify each before changing it and check it
against the Decisions lists in `docs/`. One phase per chat, run with the `ux-phase` skill
(`.claude/skills/ux-phase/SKILL.md`). **Design choices first (owner, 8 Dec 2026):** at the
start of a phase, ask every design choice of the whole phase in one message, with the full text
of every option, then build without stopping. `npm run check` after each change.

**How it goes live.** Pushed to `dev`; the owner tries each phase on the preview (8.4) and it
goes live at the next "release" (`CLAUDE.md`). Screenshots only when the owner asks.

**Owner decisions (6 Dec 2026).** No 5-question or other shortened quiz: a quiz covers a whole
guideline (or, for the Medicine test, a whole medicine). For time-based review (Medicines quiz)
consistency matters most: encourage regular study, not shorter sessions.

**Before Phase 5:** record how often learners study now (from `study-streak`), as a baseline.
Recorded 8 Dec 2026 by the owner before the release (query 8.4 item 6): learners_ever 0,
learners_28d 0, study_days_28d 0, learners_7d 0, study_days_7d 0. No saved streak days in
Supabase yet, so any later number is growth; compare about four weeks after the release.

**Phases 1 to 4: done** (6 to 8 Dec 2026; items 1 to 16). Phase 1 accuracy (MT-G,
`docs/medicine-test.md`); Phase 2 navigation and clarity (NV-A to NV-N, `docs/navigation.md`);
Phase 3 everyday feedback and Phase 4 quiz feel (MO-A to MO-I, `docs/motion.md`). Item texts are
in the git history of this file.

**Phase 5: Motivation and consistency** (done 8 Dec 2026 on `dev`)

17. Richer Medicines quiz finish screen. **Done (GM-B, MO-J):** the rat hops once, numbers
    count up, ratings, newly mastered, due next.
18. One "Today's study" button. **Done (NV-O):** Medicines quiz, then Learn next guidelines,
    then a random guideline.
19. Mastery per medicine with nearby milestones. **Done (GM-C):** "Next:" line and a folded
    "Each medicine" list.

**Phase 6: Polish** (done 8 Dec 2026 on `dev`, with Phase 5)

20. Style the dropdowns. **Done (MO-K):** the app's field look, the phone's own picker.
21. Shrink the review-after-days wheel in Settings. **Done 7 Dec** (behind a button).
22. Quicker choice from 85 guidelines. **Done (PG-J):** search over a list by section, Learn
    next first; also for "Change guideline".
23. Less noise from 💬 on every point. **Done (CM-A):** shown on the tapped point only.

**Motion rules.** Learning screens stay distraction free: motion only where it shows what
changed; fun and gamification come after a period of focus, never during it (owner, 8 Dec 2026,
MO-E). Plain CSS/JS, no new libraries. Everyday motion 100 to 250 ms and never
blocks input; big celebrations only for rare events. Respect `prefers-reduced-motion`. Never
rely on colour or motion alone. Where a screen redraws, trigger the animation on the new
element (see `completion-ring--just-closed`).
