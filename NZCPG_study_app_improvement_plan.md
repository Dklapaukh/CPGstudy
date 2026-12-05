# NZCPG study app – working rules, open items and next steps

What the app does and how to run it is in `README.md`; how each feature works, and the decisions
behind it, is in its file in `docs/` (a "Decisions" list at the end); what changed and when is in
`CHANGELOG.md`. This file holds only rules, open questions, open tasks and next steps. Older
content is in the git history of this file.

Section numbers are kept because `CLAUDE.md` and code comments refer to them: 0 rules,
8 features and open items, 10 style guide, 13 where things stand.

---

## 0. How we work (rules for every session)

Publishing (push to `main`) and the `content/guidelines.js` rule are in `CLAUDE.md`.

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
| 25   | Backend moved to Supabase with real sign-in, `docs/supabase.md`  | Planned 29 Nov 2026 (SB-A to SB-E)       |
| 26   | Read-only demo: nothing marked in it is kept (C8, `docs/backend.md`) | Built 29 Nov 2026; backend deploy needed |
| 27   | Security checklist for staff details and documents, `docs/security.md` | Planned 3 Dec 2026, after feature 25 (SEC-A) |

### 8.2 Decisions

Each feature's decisions are listed at the end of its doc, under the codes used in code
comments: list and queue (L to S, R4, R8) in `list-and-settings.md`; PDF and updates (D, I, T to
V, Y, R13) in `content-updates.md`; medicines quiz (E, Z1 to Z22, GM-A) in `medicines-quiz.md`;
guideline quiz (Z12 to Z16, PG-) in `guideline-quiz.md`; MT- in `medicine-test.md`; MV-, SC-G in
`manager.md`; ED-, SC-D in `editor.md`; ST- in `streak-and-stats.md`; SB- in `supabase.md`; SEC- in `security.md`; SC- in `scenarios.md`;
SC-K, SC-N to SC-U in `scenario-variations.md`; AJ- in `anonymised-jobs.md`; C2, C4, C5 in `backend.md`.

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

1. **Optional tidy-up after the backend redeploy** (redeployed by the owner 4 Dec 2026): delete
   the `Submissions` tab, the "CPG scenario submissions" Drive folder, any `job|…` rows in
   `Edits`, and the demo tracker's old marks (its rows in the `Data` tab), so every visitor
   starts from a clean demo.
2. **Give the two Anonymised jobs addresses** (AJ-L): the SharePoint page and the Add a job work
   form. Until then `ANONYMISED_JOBS_URL` and `ADD_JOB_FORM_URL` in `src/constants.js` are
   placeholders, so the Quiz button and the link open nothing useful.
3. **Email filter** on the subject "NZCPG study app:" for the report address.
4. **Delete eleven merged branches on GitHub** (checked 16 Nov 2026): `feature-6-converter`,
   `feature-6-pdf-check`, `feature-quiz`, `guideline-quiz`, `layout-and-switch-back`,
   `ordering-and-report`, `quiz-by-medicine`, `quiz-practise-medicine`, `review-items`,
   `pdf-update-test`, `test-pdf-check`. Claude's workspace cannot delete branches; use the bin
   icon on <https://github.com/Dklapaukh/CPGstudy/branches/all> (never `main`). The old
   `Mentors` tab of the Sheet can also be deleted.
5. **Morphine 14.32:** the owner is telling the guideline coordinator the PDF page is cut short.
6. **When the first real PDF update arrives:** read the "Check formatting" list in the pull
   request and run `node scripts/practice-level-review.js` on its branch before merging.
7. **If commits stop for 60 days**, GitHub pauses the daily PDF check: press "Enable workflow"
   on the Actions tab, "pdf-check".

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

**Apps Script (`backend/Code.gs`)**

19. One column map, one definition of the status values, a comment on every function, no waiting
    or sleeping while holding the lock, generic error messages to the app.

---

## 13. Where things stand

**Now (28 Nov 2026).** Features 1 to 23 are built and on `main`. The owner's scenario review
(one review each, `content/scenario-reviews.yaml`) is finished and scenario editing is back on
(SC-U). From it (feature 21, `docs/scenario-variations.md`): the 7 Small-changes scenarios and
every in-line comment are fixed; every scenario has a call-notes-then-history opening and "give
if asked" facts; scenarios are re-tagged to three presentations (Common, Undifferentiated,
Complex; 23, 9 and 8); and 109 variation cards ("Ways to vary it") are drafted from the review
notes. The levels ticked in reviews are in `content/scenarios.js`. The re-tags, facts and cards
are Claude's drafts for editors to check on the editor page. Points for the owner to check:
the review asked for steroids in the anaphylaxis outcomes, but CPG 12.12 has none, so the
outcome names its additional treatments instead; `remutaka-motorbike` gained a hidden chest
injury as a "give if asked" fact; Colonial Knob replaced Ōtaki Forks with no helicopter. The
debrief now rates the six competencies every run (SC-R) and saves the learner's level; the
manager page has a Competencies table. Decision points (SC-Q) were dropped. The backend
redeploy for scenario trends, the Competencies table and faster syncs (lock for writes only,
batched saves, `since`), now also taking out the job actions (AJ-L), is still to do (8.4 task 1;
the running version should then read "version with a read-only demo (29 Nov 2026)").

The benchmark and "move on" sets (feature 22, SC-L) are built; `after-the-party` gained ICP so
ICP has 4 Complex. **Scenarios screen (3 Dec 2026, SC-W and SC-X, `docs/scenarios.md`):** two tags only,
complexity and single or multiple patients (the 7 Delegation scenarios are now Single patient).
Learners pick Level 1 to 5 (editors keep the practice levels) and see at most two scenarios not
yet run, the benchmark set first; there is no full list. The benchmark sets stay as they are for
now. `toddler-in-the-pool` has no levels, so it is never offered.

**Anonymised jobs** (feature 23, `docs/anonymised-jobs.md`): Option C (AJ-L, 28 Nov 2026), the
app holds no job data. The sixth Quiz button opens an external SharePoint page and "Add a job
you went to" an external work form, each in a new tab; their addresses are placeholders until
the owner gives them (8.4 task 2). The Add a job form, the in-app job list, the editor page's
job sections, the backend's job actions and Drive folders, the daily copy of jobs and scenario
photos were removed.

**New Complex scenarios** (26 Nov 2026, Claude's drafts, not yet reviewed): for ICP,
`missed-dialysis`, `missed-her-steroids` and `queen-elizabeth-park-fall` (ICP only, as stretch
scenarios) and `indigestion-johnsonville` (Paramedic and ICP); for Paramedic,
`satay-at-the-takeaway`, `breathless-upper-hutt`, `through-the-glass-door`, `blocked-catheter`
and `wrist-and-a-fever`. There are now 49 scenarios (23, 9 and 17); 8 Complex suit ICP and 13
suit Paramedic. Editors review them on the editor page.

**Streak days off, sign-up shift, read-only demo and Supabase (29 Nov 2026).** Feature 24 is
built: in Settings > General a learner picks a 4:4 shift (Green, Red, Brown, Blue) or a 3:3 cycle
day, and marks leave or swaps (25 days at a time); Make an account asks for the shift too. Days
off neither add to nor break the streak. The demo now keeps nothing (feature 26); the backend
half needs the redeploy (8.4 task 1). None of it is seen on a phone yet (automatic tests only).
The owner chose Supabase (feature 25, `docs/supabase.md`): Microsoft work sign-in plus email
(email only if IT approval is needed), history carried over, mentors see mentees read only.
When the owner is back in NZ (about 3 Dec): redeploy the current backend (8.4 task 1), turn on
MFA and protect `main` (`docs/security.md`, step 0 in `docs/supabase.md`), ask IT
the question in `docs/supabase.md`, then the Supabase steps there.

**Supabase (5 Dec 2026, feature 25, `docs/supabase.md`).** The database is set up and run; the
sign-in screen (Google, or email and password, with name and shift), syncing through the
database, the "old passcode" step and the Sheet copy script are built but only switched on by
the trial link `?signin=supabase` (SB-I, for the owner to confirm); everyone else still uses
passcodes. Google sign-in worked on the owner's phone; an email account with a work email
failed with its message off screen (fixed; cause still to find). The copy SQL is made from the
three tabs; the manager, editor and mentor parts and the owner's password reset are built behind
the trial link (SB-J). **Switched over 5 Dec 2026:** the final copy (Edits too) was run and
`SUPABASE_SIGN_IN_FOR_EVERYONE` is `true`, so everyone signs in through Supabase;
`?signin=passcode` is an emergency way back for one phone until 5 Jan 2027 (SB-L, confirmed).
The Sheet stays as a backup. Security Advisor checked (5 Dec): only expected notes, plus leaked
password protection, which needs the Pro plan (SB-M). The owner's by-hand checks and the first
edits-sync from Supabase passed (6 Dec). "Forgotten your password?" is now a link that emails the
owner with the reset steps (SB-N). Left: on 5 Jan 2027, drop the way back (SB-L).

**Next.**

1. Editors review the 9 new Complex scenarios. Ideas not yet written: anaphylaxis needing IV
   adrenaline in a patient on a beta blocker, with chest pain; beta-blocker and calcium channel
   blocker overdose (adrenaline over metaraminol, no glucagon); headache, then a falling GCS and
   an RSI decision. Jobs on the SharePoint page can be ideas. Open: whether a
   new ICP scenario replaces a crash in the ICP benchmark set.
2. After the Supabase move: the security checklist (feature 27, `docs/security.md`). Its "now"
   items (MFA, protecting `main`) can be done any time.
3. Possible: filter the cards by the learner's level; a "Do first" field (SC-T) in place of the
   note in `bus-v-pedestrians`' intention; the bank of overdoses by medicine class.

Open owner questions: 8.3 items 1 and 2.

**Known gaps and possible follow-ups.** The `demo` tracker is shared by every visitor, so marks
mix (it could be read-only). A score only compares well when the same mentor rates consistently. Possible: a best score for
Pick the guideline; changing its second or third guideline; scenario recommendations; adding or
removing patients of a scenario on the editor page; tap-editing a new scenario's treatment and
later vitals.
