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

### Questions

6. Open questions live in 8.3. Claude asks all the ones relevant to the next step in one
   message, with the **full text of every option**, and records each answer as a decision in
   the feature doc, removing the question here.

### Code

7. All new and changed code follows the style guide (section 10). `npm run audit` measures it;
   run it before and after a tidy-up.
8. A tidy-up never changes behaviour; behaviour changes are made separately.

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
| 27   | Security checklist for staff details and documents, `docs/security.md` | Supabase items done; owner's MFA and the after-move items open (SEC-A) |
| 28   | UX and microinteractions, six phases (section 14)                | Phase 1 done 6 Dec 2026 (MT-G)           |
| 29   | Navigation sections: bottom tabs Guidelines · Activities · Skills, `docs/navigation.md` | Decided 8 Dec 2026 (NV-A to NV-G); building |
| 30   | Skills tracker (the Skills tab)                                  | Planned 8 Dec 2026, after the Phase 2 consistency and clarity work (NV-D) |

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
- AU-A: the manager and editor pages share `src/staffPage.js`; dark mode is in `src/theme.js`.
  Both are in `version.json` (an exception to MV-H).
- AU-C: `attachEventListeners` and `chartSvg` stay over 40 lines; splitting them would make them
  harder to follow.

### 8.3 Open decisions (owner)

1. **Decision D again: how a new PDF is published** (asked 16 Nov 2026, unanswered). The owner
   wants the app to update by itself when the guidelines change. Today a pull request opens and
   nothing reaches phones until the owner merges it; then each phone shows a banner and updates
   when "Update now" is tapped (Decision U).
2. **Feature 11: Midazolam for eclampsia at Paramedic level.** CPG 1.1 limits Paramedics to
   "seizures, acute behavioural disturbance and care during last days of life", so the card
   "Midazolam – Eclampsia – Dose" (CPG 8.4) is left out for Paramedics, because the word
   "seizures" is not in its title.
   Option A: an eclamptic seizure is a seizure: show the card to Paramedics (one entry in
   `content/practice-level-overrides.js`).
   Option B: leave it as built: Paramedics do not get the Eclampsia card.

### 8.4 Open tasks (owner, by hand)

1. **Check the 7 Dec 2026 schema has been run.** In Supabase > SQL Editor run
   `select routine_name from information_schema.routines where routine_schema = 'public' and routine_name in ('owner_people', 'set_role', 'set_team_member');`
   Three names back means it is in. Otherwise paste the whole `supabase/schema.sql` and press
   Run (safe to repeat). Then give roles and teams in People and roles, not the Table Editor.
2. **Give the two Anonymised jobs addresses** (AJ-L) when they are ready: the SharePoint page and
   the Add a job work form. Until then `ANONYMISED_JOBS_URL` and `ADD_JOB_FORM_URL` in
   `src/constants.js` are placeholders, so the jobs button and link stay hidden.
3. **Email filter** on the subject "NZCPG study app:" for the report address.
4. **Morphine 14.32:** the owner is telling the guideline coordinator the PDF page is cut short.
5. **When the first real PDF update arrives:** read the "Check formatting" list in the pull
   request and run `node scripts/practice-level-review.js` on its branch before merging.
6. **If commits stop for 60 days**, GitHub pauses the daily PDF check: press "Enable workflow"
   on the Actions tab, "pdf-check".
7. **From 5 Jan 2027** (the Sheet is no longer needed as a backup, SB-L): delete the Google
   Sheet, its copy "CPG backup 5 Dec 2026 (do not edit)" and the "CPG scenario submissions"
   Drive folder, after moving any submitted job worth keeping to SharePoint. This replaces the
   old tidy-up of the Sheet's tabs, which no longer matter.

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

**Now (6 Dec 2026).** Features 1 to 26 are built and on `main`. Everyone signs in through
Supabase (feature 25, `docs/supabase.md`); the Apps Script backend, the passcode screens and `?signin=` are
removed (SB-O, 7 Dec 2026, bringing SB-L's 5 Jan 2027 forward). The screen tests run on the fake
Supabase (`tests/fakeSupabaseBrowser.js`). Streak days off (24) and the read-only demo (26) have automatic tests only,
not yet checked on a phone. Anonymised jobs (23) wait for the two addresses (8.4 task 2).
UX plan (section 14): Phase 1 done 6 Dec (MT-G). Phase 2 done 8 Dec on `dev` (navigation
sections NV-A to NV-K for items 2 to 5; Learn next NV-L, End asks NV-M, Pick the guideline boxes
NV-N), Phase 3 done 8 Dec on `dev` (motion groundwork and items 9 to 11, MO-A to MO-D,
`docs/motion.md`) and Phase 4 done 8 Dec on `dev` (quiz feel, items 12 to 16, MO-E to MO-H;
owner: little motion while learning, fun after focus), all waiting for the owner on the preview;
Phases 5 and 6 next. 7 Dec (owner's request): Settings reordered with
the review-days wheel behind a button (covers Phase 6 item 21), staff page links, and the
owner's People and roles on the manager page (8.4 task 1).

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

**Review fixes (6 Dec 2026).** Fixed: over-long notes, temporary sign-in failures and forced
sign-outs losing changes, syncing into another account, long scenario ids, PKCE for Google
sign-in, `npm ci` and the schema check in CI. Decided: SB-O, SB-P, SEC-B, SEC-C. Manager and editor pages
checked by the owner 8 Dec. Still by hand: sign in with Google on a phone (including from the
home screen icon). In the SQL Editor, check no unpublished scenario id is over 27 characters:
`select id from edits where id like 'scenario|%' and length(split_part(id, '|', 2)) > 27;`

**Next.**

1. Section 14, one phase per chat, in order (Phases 5 and 6 together), with the `ux-phase` skill.
2. Editors review the 9 new Complex scenarios. Ideas not yet written: anaphylaxis needing IV
   adrenaline in a patient on a beta blocker, with chest pain; beta-blocker and calcium channel
   blocker overdose (adrenaline over metaraminol, no glucagon); headache, then a falling GCS and
   an RSI decision. Open: whether a new ICP scenario replaces a crash in the ICP benchmark set.
3. 5 Jan 2027: end old passcode claims (SB-P): remove `claim_old_passcode`, the `legacy_*`
   tables, the old passcode step, `scripts/sheet-to-supabase.js` and their tests; rename
   `state.passcode` (it holds the account id) in the same change.
4. The security checklist (feature 27, `docs/security.md`); MFA and protecting `main` any time.
5. Possible: filter the cards by the learner's level; a "Do first" field (SC-T); the bank of
   overdoses by medicine class.

Open owner questions: 8.3 items 1 and 2.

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

**How it goes live (owner, 8 Dec 2026; replaces the screenshot OK of 6 and 7 Dec).** Phases 2
to 6 are pushed to `dev` and the owner tries them on the preview (`CLAUDE.md`); they go live
together when the owner says "release". Screenshots only when the owner asks.

**Owner decisions (6 Dec 2026).** No 5-question or other shortened quiz: a quiz covers a whole
guideline (or, for the Medicine test, a whole medicine). For time-based review (Medicines quiz)
consistency matters most: encourage regular study, not shorter sessions.

**Before the phases that need them.**

- Before Phase 2: the navigation sections (feature 29, `docs/navigation.md`, owner 8 Dec 2026)
  replace "design the home screen once" and cover items 2 to 5; screenshots with
  `node scripts/screenshots.js` (390 px, light and dark, Before/After side by side).
- Before Phase 3: **done 8 Dec (MO-A, `docs/motion.md`):** `--motion-*` timings, one
  reduced-motion rule, `markJustChanged` / `justChangedClass` (`src/motion.js`) for redraws.
- Before Phase 5: record how often learners study now (from `study-streak`), as a baseline.

**Phase 1: Accuracy**

1. Medicine test options drop sub-conditions (an Adenosine indication ends "150/minute, and";
   the card has two more conditions). Checked 6 Dec: 9 of 458 top-level points on topic cards,
   across 7 medicines, are cut off; the same points are used as wrong answers. **Done 6 Dec
   (MT-G, `docs/medicine-test.md`):** kept whole, one condition per line, up to 300 characters.

**Phase 2: Navigation and clarity**

2. Back from quiz screens goes to "All guidelines", not the quiz menu.
3. Home screen is crowded; guideline sections start below the first screen.
4. Quiz menu is hidden behind a small pill that looks already selected.
5. "Quiz" sits with Review/Complete at the bottom of guideline pages, so it looks like a status.
6. Mixed names: "To learn", "Add to queue", "Guidelines to learn". **Done 8 Dec (NV-L):**
   "Learn next" everywhere.
7. End / End test / End quiz discard a round without asking. **Done 8 Dec (NV-M):** "End now?"
   with Keep going once a round has answers.
8. Pick the guideline repeats its targets; buttons and drop boxes show only CPG numbers.
   **Done 8 Dec (NV-N):** one box per guideline headed by its number and name.

**Phase 3: Everyday feedback**

9. Press feedback (scale 0.97, about 100 ms) on all buttons, tiles, answers and ratings.
   **Done 8 Dec (MO-B).**
10. Marking Complete: button fill and drawn tick; "Add a note?" prompt. **Done 8 Dec (MO-C):**
    Review keeps the automatic notes focus (owner); Complete gets the prompt.
11. Add to queue: "✓ Added" state and a one-off bump on the count. **Done 8 Dec (MO-D).**

**Phase 4: Quiz feel**

12. Answer reveal: fade and slide in, about 200 ms. **Done 8 Dec (MO-E, MO-I):** the Medicines
    quiz answer fades in (the flip was removed: motion sickness); verdicts and Next rise in.
13. Rating a card: old card slides out, next slides in, count ticks down. **Done 8 Dec (MO-E):**
    owner: minimum motion while learning, so the next card only fades in.
14. Right answers pop with a drawn tick; wrong ones shake gently once, then the missed answer is
    highlighted. **Done 8 Dec (MO-F):** everywhere answers are marked.
15. A progress bar in every quiz. **Done 8 Dec (MO-G):** thin fill bar, text line kept.
16. Drag and drop: card lifts, target lights up, card settles into place. Cards moved with
    arrows glide. **Done 8 Dec (MO-H).**

**Phase 5: Motivation and consistency**

17. Richer Medicines quiz finish screen: the rat, what you got right and what's due next.
18. One "Today's study" button that picks the activity, never a shortened one.
19. Mastery shown per medicine, with nearby milestones.

**Phase 6: Polish (done in the same chat as Phase 5, owner 8 Dec 2026)**

20. Style the native-looking dropdowns.
21. Shrink the review-after-days wheel in Settings. **Done 7 Dec** (behind a button).
22. Make choosing from 85 guidelines quicker (search or section grouping).
23. Reduce the noise of a comment icon on every bullet.

**Motion rules.** Learning screens stay distraction free: motion only where it shows what
changed; fun and gamification come after a period of focus, never during it (owner, 8 Dec 2026,
MO-E). Plain CSS/JS, no new libraries. Everyday motion 100 to 250 ms and never
blocks input; big celebrations only for rare events. Respect `prefers-reduced-motion`. Never
rely on colour or motion alone. Where a screen redraws, trigger the animation on the new
element (see `completion-ring--just-closed`).
