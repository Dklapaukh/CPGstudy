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
| 19   | Scenarios (Verbal scenarios since 18 Dec 2026, SK-AM): 40, filters, Finish and debrief, editor page | Built 19 Nov 2026 (SC-A to SC-D)         |
| 20   | Reviewing scenarios on the editor page; levels each suits       | Built 24 Nov 2026 (SC-H, SC-I)           |
| 21   | Scenario levels, openings, variation cards and competency ratings, `docs/scenario-variations.md` | Built 26 Nov 2026 (SC-N to SC-P, SC-R, SC-U); SC-Q dropped |
| 22   | Level benchmark and "move on" sets, 5 scenarios per learner level (SC-L) | Built 26 Nov 2026; numbered levels, two up next 3 Dec 2026 (SC-W, SC-X) |
| 23   | Anonymised jobs: kept outside the app (SharePoint page and work form), `docs/anonymised-jobs.md` | Built 26 Nov 2026; Option C 28 Nov 2026 (AJ-L) |
| 24   | Streak days off: 4:4, 3:3, custom cycle or weekday roster and days marked off; shift asked at sign-up, `docs/streak-and-stats.md` | Built 29 Nov 2026 (ST-J to ST-L); custom rosters live 11 Dec 2026 (ST-M to ST-O) |
| 25   | Backend moved to Supabase with real sign-in, `docs/supabase.md`  | Live 5 Dec 2026; Apps Script removed 7 Dec (SB-O) |
| 26   | Read-only demo: nothing marked in it is kept (C8, `docs/backend.md`) | Built 29 Nov 2026 |
| 27   | Security checklist for staff details and documents, `docs/security.md` | Supabase items, MFA, protected `main` and secret scanning done 8 Dec 2026; escaping review, Content Security Policy and `npm-audit` check live 11 Dec 2026 (SEC-D to SEC-G); documents bucket with the first document feature (SEC-F) |
| 28   | UX and microinteractions, six phases, `docs/motion.md`           | All six phases released 8 Dec 2026                        |
| 29   | Navigation sections: bottom tabs Guidelines · Activities · Skills · Mentoring, `docs/navigation.md` | Built on `dev` 8 Dec 2026 (NV-A to NV-O) |
| 30   | Skills log and tracker (the Skills tab): jobs, scenarios and manikin practice; supervision levels, mentor skill checks, practice targets, numbers, guidelines not met, optional learning log; mentoring debriefs written on the log form into both logs; guidelines used and guidelines to learn; who did each skill, jobs offered to the second person with an optional debrief, `docs/skills-log.md` | Built on `dev` 17–21 Dec 2026 (SK-A to SK-AU; `skill_check` kind and `shared_jobs` on the live Supabase); Focus home layout chosen; waits for "release" |
| 31   | Mentoring space (the Mentoring tab), `docs/mentoring.md`         | Live 11 Dec 2026 (MS-A to MS-AF); a screen of the app instead of its own page (MS-AH, MS-AI) built 22 Dec 2026, in a pull request into `dev` |
| 32   | Whole-app check fixes: shared links on a first visit, report names every screen, lead-in quiz cards, search Best matches (AC-A to AC-D) | Live 12 Dec 2026 |
| 33   | Guideline of the day: the same random guideline for everyone each day; its headings, then the whole guideline quiz (the streak counts only a finished quiz); optional web push 2 hours (or a chosen time) into a shift, and on chosen days off, with an iPhone Home Screen prompt; team totals later, `docs/guideline-of-the-day.md` | Live 14 Dec 2026 (GD-A to GD-E, GD-24); reminder running since 14 Dec; chosen shift time and Turn on spinner (GD-42 to GD-45) live 14 Dec (the deployed sender already uses the chosen time); GD-F later |
| 34   | Settings › General restyled to option A, "Clinical clean", of the "Settings redesign options" canvas: section headings over cards, icon rows with their values, Theme and Text size buttons, an always-open Account card, light and dark, `docs/list-and-settings.md` | Live 14 Dec 2026 (SR-A to SR-F) |
| 35   | Reviewed related guidelines: AI-drafted, reviewed lists with labelled links (Used together, Can look like this, Similar), a medicines row, any length, `docs/related-guidelines.md` | Calibration set agreed (RL-A to RL-AV) and batch drafting agreed (RL-AW to RL-AZ, 20 Dec 2026); app side built 20 Dec 2026 (RL-BA to RL-BM): the editor page's Related lists review, the daily sync into `content/related-reviewed.js` and the reviewed card; waiting for the owner on the preview; drafting batches 1 to 20 goes on in `content/related-drafts/` |
| 36   | Custom verbal scenarios and run codes: Write your own on the editors' form (made-up tick, Suggest it for the bank), Your own list; anyone runs a scenario for anyone with the learner's 30-minute code; editors add suggestions to the bank with their levels, `docs/custom-scenarios.md` | Built on `dev` 21 Dec 2026 (CS-A to CS-G); tables in Supabase 21 Dec 2026; waiting for the owner on the preview |
| 37   | New design direction: prototypes A Handbook, B Instrument, C Country; moving answers in the tests (8.6) | No direction chosen yet (owner, 22 Dec 2026: more brainstorming); phases proposed, waiting for the owner; the app is unchanged |

### 8.2 Decisions

Each feature's decisions are listed at the end of its doc, under the codes used in code
comments: list and queue (L to S, R4, R8) in `list-and-settings.md`; PDF and updates (D, I, T to
V, Y, R13) in `content-updates.md`; medicines quiz (E, Z1 to Z22, GM-A) in `medicines-quiz.md`;
guideline quiz (Z12 to Z16, PG-) in `guideline-quiz.md`; MT- in `medicine-test.md`; MV-, SC-G in
`manager.md`; ED-, SC-D in `editor.md`; ST- in `streak-and-stats.md`; SB- in `supabase.md`; SEC- in `security.md`; SC- in `scenarios.md`;
SC-K, SC-N to SC-U in `scenario-variations.md`; NV- in `navigation.md`; AJ- in `anonymised-jobs.md`; CS- in `custom-scenarios.md`; C2, C4, C5 in `backend.md`.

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
  self-locking, no wings), shown whole and in its real proportions, from a photo where there is one. Rendered by `scripts/skill-icons/icons.py`, whose helpers and lighting every new one
  reuses; saved at 144 px as `icons/skills/<skill id>.png` and listed in `version.json`.

### 8.3 Open decisions (owner)

New design direction (feature 37, 8.6), asked 22 Dec 2026. "(R)" is Claude's recommendation.

1. **Getting around.** A (R): the list only; tabs, sections, filters and search stay as today, and
   movement is used only to answer questions. B: the list first, with the dial or the hills as an
   optional second view behind a button on Guidelines. C: the list plus Handbook's thumb edge, a
   strip down the right side for jumping to any of the 180 guidelines.
2. **Choosing the look.** A (R): one more prototype round, with the same list, search and questions
   in four looks: Handbook, Instrument, Country, and a pair (Instrument for medicines, Country for
   guidelines). B: Handbook now, everywhere, with Instrument and Country drawing only inside the
   moving questions. C: build the pair now, without another round.
3. **Where the syringe goes.** A (R): its own activity first, "Draw up the dose", about 35 injected
   doses from 16 medicines; the Medicine test and its best scores do not change, and it can move
   into the test later. B: inside the Medicine test, in place of the four choices for those doses;
   scores become harder to get and old bests are not comparable. C: inside the Medicine test for
   every single-amount dose (about 60), tablets and nebulisers included.
4. **What the syringe is marked in.** A (R): the dose's own unit only (mg, mcg, units), no volume.
   B: the dose, with the volume beside it only where the guideline gives one ready-to-use strength
   and no dilution. C: ml only, so the volume must be worked out from the ampoule; a clinician
   checks each medicine's strength and dilution first.
5. **Which questions you push up to answer.** A (R): number questions with four short answers;
   longer answers, tick-all and ordering stay as they are. B: every question with one right answer,
   longer ones as full-width rows you push. C: none; tick boxes stay, and sliding along the row
   you tick says how sure you are.
6. **What "how sure" does.** A (R): the finish screen lists "certain, but wrong" first, then
   guesses; nothing new is saved. B: as A, and anything wrong or guessed is asked once more at the
   end of the round, not counted in the score. C: it is saved and decides when a question comes
   back on later days; this needs a new schedule for these quizzes and new saved data.
7. **People who want it simple.** A (R): Settings › Study has "Answer by: Moving or Tapping",
   starting on Moving; Tapping gives today's plain choices. B: the same setting, starting on
   Tapping. C: no setting; every moving question also has buttons.
8. **The motion rule (MO-E: motion kept to a minimum while learning).** A (R): changed to allow
   movement you make yourself to answer; the app's own movement stays minimal and the rat's games
   stay on finish screens. B: dropped, so quizzes can be playful throughout. C: kept as it is,
   with moving answers only in separate activities.
9. **See the line.** A (R): after an answer, a strip at the bottom shows the guideline's line;
   pull it up (or tap it) and the page rises, open at that line. B: a "See the line" button that
   does the same. C: the page rises by itself after a wrong answer; a button after a right one.

### 8.4 Owner's to-do list

Everything the owner does by hand, in one place (rule 6). Claude removes an item once the owner
says it is done.

**Before the next release (try on the preview, https://dklapaukh.github.io/CPGstudy/preview/)**

1. Done 8 Dec 2026: the owner tried UX Phases 2 to 6 on the preview, found nothing to fix, and
   released them.
2. Streak days off (feature 24) and the read-only demo (feature 26) on a phone.
3. Done 9 Dec 2026: the owner signed in with Google on a phone; the live app recorded a 2-day streak.

**New design direction (feature 37)**

38. Answer the nine questions in 8.3 (a reply like "1A 2A 3A" is enough) and say whether the phases in
    8.6 are agreed. Nothing in the app changes until then.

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

**Reviewed related guidelines (feature 35)**

30. Once the app side is on the preview: open the editor page on the preview
    (https://dklapaukh.github.io/CPGstudy/preview/editor.html), sign in, open "Related lists",
    then "3.9 Supraventricular Tachycardia". Check it reads well on your phone: close calls first,
    the card as learners will see it, the quoted words under each tile, Keep / Change / Remove,
    "Left out by the draft" and the verdict. Reviews saved there go into the live `edits` table but
    reach learners only after "release" (the live app's daily copy ignores them until then; until
    then the live editor page also lists each saved review under "Needs review" as a removed
    question: ignore those rows, they go with the release). Review
    lists whenever convenient (RL-AX); after the release, each agreed list shows on its guideline
    the next morning.

**Custom verbal scenarios and run codes (feature 36)**

31. Done 21 Dec 2026: with the owner's yes, Claude added `run_codes` and `custom_scenarios`
    and their functions to the live Supabase (migration
    `feature36_run_codes_and_custom_scenarios`); nothing the live app uses changed.
32. Then on the preview (https://dklapaukh.github.io/CPGstudy/preview/), signed in, with a second
    person (or a second account in another browser): Activities › Verbal scenarios. (a) **+ Write
    your own**: fill in the form, tick "It's made up", keep "Suggest it for the bank" ticked,
    Save and run it, then Finish and save a run. (b) On the other phone, **Show my code**; on
    the first, run any scenario, Finish, **Save this run to › Someone else**, type the code (it
    says "Saving to <name>.") and save; the run shows on the other phone after its next sync.
    (c) On the editor page (preview), **Suggested by staff**: open yours, tick a level and **Add
    to the bank**. Say "release" when happy, or send notes.

**Skills log (feature 30)**

37. On the preview, signed in on a phone (SK-AW, NV-R, SR-H; pull request #11, merged 22 Dec 2026):
    (a) replaced by 38.
    (b) + Log a Job, add two people, add a skill, set each person's part, Save; find it under All
    entries by a name. (c) On their phones: "Check and add" shows the job as they saw it. (d) Use the
    phone's Back from the form, a search page, a quiz and a Mentoring section. (e) The icon on your Home
    Screen keeps its old name until it is removed and added again. **Warning: removing the icon can
    delete patient details for good.** The patient details of your logged Jobs are stored only on that
    phone, so nobody can get them back. If you have logged any, leave the icon as it is: only its name
    is old. Say "release" when happy.
38. Mentoring in the app (MS-AH, MS-AI). First merge the pull request "Mentoring opens inside the
    app" into `dev`: open it on GitHub, check it says "All checks have passed", press "Merge pull
    request", then "Confirm merge"; the preview updates a few minutes later. Then on the preview,
    signed in, on a phone: (a) open the app, wait a couple of seconds, tap Mentoring: it shows at once.
    (b) Open two or three sections and use the phone's Back. (c) To discuss, "+", type a word, tap
    another tab: it asks "Leave without saving?"; Keep writing keeps it. (d) Open an old
    link, https://dklapaukh.github.io/CPGstudy/preview/mentoring.html#goals: Goals opens in the app.
    (e) If you mentor someone, ask them to open theirs too. Say "release" when happy.
34. Done 21 Dec 2026: with the owner's yes, Claude added `shared_jobs` and its functions to the live
    Supabase (migration `skills_shared_jobs_and_crew_by_shift`), and put every account in the owner's
    team; nothing the live app uses changed.
35. (Who did a skill has changed since: see 37.) On the preview (https://dklapaukh.github.io/CPGstudy/preview/), signed in, on a phone, with a
    second person on the preview too: (a) + Log: no numbers on titles, clay edges and names,
    switches slide both ways, age, sex and the other bars slide; Outcome and How start open and
    fold once you pick; Find a medicine fills the page. (b) "Add the second person": your shift
    colour is listed by name; pick someone, add a skill, set Done by, open Debrief notes, turn on
    "Share with", type a note, Save (SK-AT; left off, the notes stay in your log). (c) On their phone: the Skills tab has a dot; "Check and add" shows the job with
    the debrief; Save. (d) The same with your linked mentor or mentee: it says it goes into both
    logs and Mentoring › Debriefs, and is there without accepting. (e) Mentoring › Debriefs, "+ Add
    a debrief": the same form. (f) "Share the sign-up link" opens the phone's share sheet. Say
    "release" when happy, or send notes.
36. On the preview, on a phone (SK-AU): (b) + Log › Choose skills and techniques: no icons; search "valsalva"; open Birth and newborn
    and Medical and assessment and check the names read as your crews would say them. (c) Run Birth
    in the bathroom, Finish, save, "Log it in Skills": no dystocia, breech or cord prolapse filled
    in. Say "release" when happy, or what to change.
29. On the preview (https://dklapaukh.github.io/CPGstudy/preview/), signed in, on a phone, the
    changes from your preview notes (SK-AF to SK-AN, AC-J):
    - Activities shows "Verbal scenarios"; the Skills form's switch reads Job · Simulation ·
      Verbal scenario (SK-AM).
    - + Log a Job, add IO: "Guidelines used · 1" and "Guidelines to learn · 0", both folded. Open
      Guidelines used, tap "Learn this too" on 3.14; open Guidelines to learn, "Add a guideline to
      learn", pick one you did not use: it shows without "Used". Save, then check both are in
      Learn next; reopen the entry and both lists are still there (SK-AL).
    - Open guideline 1.6: below the notes, "Verbal scenarios with this guideline" shows three
      and "5 more"; tap one and it opens (AC-F).
    - No more job titles (AC-J): Settings › Study reads "ATP you're studying to". Set it to
      EMT, then + Log a Job and "Find a medicine": only EMT medicines are offered. The form has no
      Role; tap "Working under supervision" and each skill offers Observed · Did it with direct
      help · Did it, supervised · Did it on my own · I supervised it (only the last when off).
      The next Job starts with the switch as you left it.
    - SK-AN: "Choose skills ›" opens straight onto search and the folded groups, with no Recent
      group. Add Adrenaline for Anaphylaxis: it shows only the name and indication and an "Add a
      note (optional)" box; no dose, Repeated, Authorisation needed or effect. Type a note, save,
      reopen the entry: the note is still there.
    - Skills tab: the Focus layout only (no switch, no Done/Practised/Talked through totals):
      Next up, Recent, then the menu rows, each opening a page with "‹ Skills".
    - + Log › Choose skills: the groups start folded. No "Clinical
      desk called" under Patient. "Additional notes" at the bottom (every entry type): type
      something, save, reopen the entry and check it is still there.
    - + Log a Job: the patient comes first, each choice on one row (tap Child: Years shows on a
      second row). Choose skills: what you logged recently is under Recent at the top.
    - Find a medicine: type "fent", the list shows names only; tap Fentanyl and check the
      indications are the CPG's (Moderate to severe pain…); pick one and check the dose chips.
      Try Aspirin (Myocardial ischaemia, STEMI) and Adrenaline.
    - Guidelines › Add a guideline: the sections are folded; open one, or search to open matches.
      The same in Learn next and the quizzes.
    - Run a verbal scenario, Finish with a guideline ticked as struggled, save, "Log it in
      Skills": Guidelines to learn already has it; Save: you land back on What next with
      "✓ Logged in Skills".
    - Learning log › + Add: pick two domains.
    - Debriefs into the skills log (SK-AK; needs a mentor and a mentee, or a second account):
      as one of the pair, Mentoring › Debriefs › "+ Add a debrief" opens the Skills log form
      "Debrief with …". Set who was on care, add two skills and set "Done by" to each of you,
      write a note, Save debrief: you land back in Debriefs and the card shows the skills and who
      did them. In your Skills tab the entry says "Debrief with …". Add a guideline to learn on
      the debrief and save: it is in your Learn next and, after their app syncs, in the other
      person's too (AC-H). The card shows "Guidelines used" and "Guidelines to learn", and "Add
      them to Learn next: …'s · Mine · Both" still works.
    - As the other person: the Skills tab has a dot and the home asks "… logged a debrief with
      you": the skills you did are as written, the other's as supervised (mentor) or observed
      (mentee). "Add patient details ›", fill some in, Save: the ask goes.
    - As the mentor, on a debrief the mentee wrote: Confirm; the mentee's entry then says
      "Confirmed by your mentor ✓". Delete a debrief: it goes from both Skills tabs.
    Say "release" when happy, or what to change.

**Guideline of the day (feature 33)**

19. Optional, any time: leave guidelines out of Guideline of the day (GD-20, GD-22). Every one
    is in until then. Open the Claude Sheet "Guideline of the day: pick the guidelines"
    (https://claude.ai/artifact/FXU5Qd3pCcttoLaKiZZeTq), tick "Leave out" for each one to drop,
    then tell Claude "the guideline list is done"; Claude reads the ticks.
20. Done 14 Dec 2026: the reminder is set up in Supabase and GD-42 to GD-45 were released the
    same evening. The `guideline-reminder` Edge Function (version 2) already sent at the chosen
    time; it was redeployed anyway (version 3, owner's yes) so it matches the repo file for file,
    and its 22:00 run succeeded. Optional: on your next shift, check it arrives at the
    time chosen in Settings > Guideline of the day reminder > Shift reminder.

**Released 14 Dec 2026 (evening)**

27. Done 14 Dec 2026: the owner said "release"; the chosen reminder time and Turn on spinner
    (GD-42 to GD-45) and the end of old passcode claims (SB-P) went live.
28. Done 14 Dec 2026: with the owner's yes, Claude removed `claim_old_passcode` and the
    `legacy_*` and `claim_attempts` tables from the live Supabase (migration
    `sb_p_end_old_passcode_claims`); everyone's entries and history are untouched.

**Released 14 Dec 2026**

21. Done 14 Dec 2026: the owner checked the guideline page and Related guidelines card (old item
    26) on the preview and released everything on `dev`: Guideline of the day (feature 33),
    the Settings restyle (feature 34), UX review Phases 1 to 4 (old items 21 to 25, UR-A to
    UR-V), Z23 and RG-A to RG-H.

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

7. **Rework the editor page** (owner, 17 Dec 2026). `editor.html` edits quiz questions only;
   it needs a settings area for app-wide content that editors own, starting with the skills
   log's skills list and nudge periods (SK-N, SK-O, now in `content/skills-log.js`). Plan the
   rework (layout, what else moves there, saving through `edits` like the quiz edits) in its own
   chat with the `new-feature` skill.

Done in the same review: the slowest test (`no tick option is a point cut off…`) checks every
option once, about 10 s to under 1 s; this file and `CLAUDE.md` trimmed; the owner's to-do list
gathered in 8.4 (rule 6). Owner on smaller releases: fewer, larger releases preferred so users
see fewer changes; to be weighed per release.

### 8.6 New design direction (feature 37)

Prototype: the owner's private artifact "CPG study design directions"
(https://claude.ai/artifact/7TaztxDsayX2G5ZBmSAU1w): `handbook.js` = A, `instrument.js` = B,
`country.js` = C, `shared.js` = common parts.

- **A Handbook:** today's layout, ruled lines, a thumb edge of 180 page edges.
- **B Instrument:** a weighted dial home, draw up the dose in a syringe, the rat on the wheel.
- **C Country:** hills and water; push the land up to answer and say how sure you are.

**The owner's words (22 Dec 2026)**

- My choice: "I'm not sure yet. I think we need to do more brainstorming"
- Felt good: "I liked that option A was clean, the ticks and the return symbol were clear. I liked
  the mechanics for all three, B and C were particularly fun but I felt they were too hard to
  navigate. Visually i liked B and C but felt that it was hard to judge the aesthetics until
  functionality was improved. I liked the idea of the syringe as a test tool a lot but it would
  change how the tests work, i do think its worth at least testing. I really liked how B and C had
  the scroll up to show the line from the guideline"
- Annoying: "I think navigation is the biggest annoyance in that it feels impractical. I think the
  movement features adding to the test are good. Some people may prefer a simpler anki set up but
  having movement dynamics I think adds the fun of gamification without impacting the practical/
  idea that this is work"

**Decisions**

- DD-A (owner): no direction is chosen yet; more brainstorming first.
- DD-B (owner, the prototype's shared rule): app colours come from the CPG pages, green #00693C for
  guidelines and blue #0B70B2 for medicines. Claude: this will replace NV-Q's purple (medicines)
  and blue (guidelines) when the colours are built; other tabs' colours are not decided.
- DD-C (owner): liked, so carried forward: A's clean layout, ticks and return symbol; movement as
  part of the test; the page rising to the guideline's line (B, C); trying the syringe.

**Rejected, and why**

- The owner rejected none of the three outright. B and C were "too hard to navigate".
- Claude's reading, to be confirmed by 8.3 question 1: the dial (B) and the hills (C) are set aside
  as the main way to find a guideline. The dial shows one guideline at a time and the hills name one
  at a time, so neither can be scanned like a list, and C has no tabs.
- Not rejected: the looks of B and C, which could not be judged fairly on that navigation.
- The owner did not mention A's thumb edge (question 1C) or the rat on the wheel.

**Phases (proposed 22 Dec 2026, not agreed; written for the recommended answers in 8.3)**

1. **Prototype round 2** (the artifact only): one shared list, tabs and search, the same questions
   in each look, the syringe, push up, the pull-up line and Tapping. The owner picks the look.
2. **See the line and clear marks** (first app change): the tick and return symbols, and the
   pull-up line in the Guideline quiz and Medicine test. Useful whichever look wins.
3. **Draw up the dose**: the syringe activity, "Answer by" in Settings, the changed motion rule.
   Stays on the preview until the owner decides whether it is kept, moved into the test or dropped.
4. **Push up to answer**: four-choice number questions, how sure, and the finish list.
5. **The chosen look and CPG colours**: Guidelines, guideline pages, Activities, quizzes and finish
   screens, in light and dark. Skills and Mentoring keep their look until the owner says otherwise.

Every phase: one chat, tried on the preview; every moving answer also works by buttons, keyboard and
screen reader, and with less motion. `dev` already holds features 30, 35 and 36 waiting for
"release"; best released before Phase 2, or the first design changes go live with them.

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

**Now (14 Dec 2026).** Features 1 to 26 are live on `main`; everyone signs in through Supabase
(feature 25, `docs/supabase.md`). Released 8 Dec 2026 after the owner's review on the preview:
UX Phases 2 to 6 (navigation NV-A to NV-O, motion MO-A to MO-K, GM-B, GM-C, PG-J, CM-A;
`docs/navigation.md`, `docs/motion.md`) and the 8.5 review changes, so the UX plan (feature 28)
is live. Study baseline recorded: all 0 (8.4 item 6). Anonymised jobs (23) wait for the two
addresses. Released 11 Dec 2026 after the owner's checks on the preview: the mentoring space
(feature 31, `docs/mentoring.md`, MS-A to MS-AF), with Continue with Microsoft taken off again
(SB-Q). Released 11 Dec 2026 (evening): custom rosters (feature 24, ST-M to ST-O: a custom
cycle or days of the week, the Settings group renamed "Roster") and the Content Security Policy
with the `npm-audit` check (feature 27, SEC-D, SEC-E). Released 12 Dec 2026: the
whole-app check fixes (feature 32, AC-A to AC-D). Released 14 Dec 2026 after the owner's
check on the preview: Guideline of the day (feature 33; the reminder waits for 8.4 item 20),
the Settings restyle (feature 34), the UX review (UR-A to UR-V, record in
`docs/list-and-settings.md`), Z23 and the Related guidelines card (RG-A to RG-H). Released
14 Dec 2026 (evening): the chosen reminder time and Turn on spinner (GD-42 to GD-45) and the
end of old passcode claims (SB-P), with the old tables removed from Supabase.

**Next.**

1. About 5 Jan 2027: owner reruns the study baseline query (8.4 item 6); compare with the 0s
   recorded at the release.
2. Editors review the 9 new Complex scenarios (`docs/scenarios.md`). Ideas not yet written: anaphylaxis needing IV
   adrenaline in a patient on a beta blocker, with chest pain; beta-blocker and calcium channel
   blocker overdose (adrenaline over metaraminol, no glucagon); headache, then a falling GCS and
   an RSI decision. Open: whether a new ICP scenario replaces a crash in the ICP benchmark set.
3. 5 Jan 2027: delete the Google Sheet and its backup copy (8.4 item 13). Old passcode claims
   already ended (SB-P, released 14 Dec 2026, tables removed).
4. Security checklist (feature 27): Content Security Policy and `npm-audit` check live 11 Dec
   2026. Left: the privacy items (owner) and the documents
   bucket with the first document feature (SEC-F). 8.5 items 1 and 4 any time, each its own chat.
5. Mentoring space: live 11 Dec 2026. Now a screen of the app that opens at once (MS-AH, MS-AI, 22 Dec
   2026), in a pull request into `dev`: the owner merges it, then checks it (8.4 item 38). Possible later: reminders for goal dates. The manager
   page changes (MV-N to MV-S, `docs/manager.md`) were released 11 Dec 2026 (late evening).
6. Possible: filter the cards by the learner's level; a "Do first" field (SC-T); the bank of
   overdoses by medicine class.
7. Guideline of the day (feature 33, `docs/guideline-of-the-day.md`): live 14 Dec 2026; the reminder runs (set up 14 Dec 2026);
   the chosen shift time (GD-42, GD-43) and the Turn on spinner and next-reminder line (GD-44, GD-45) are live
   (14 Dec 2026, evening), and the sender in Supabase matches the repo (version 3). GD-F (team totals in the manager view)
   later.

8. Reviewed related guidelines (feature 35, `docs/related-guidelines.md`): calibration done and
   batch drafting agreed 20 Dec 2026 (RL-AW to RL-AZ). App side built 20 Dec 2026 (RL-BA to RL-BM):
   the editor page's Related lists section (batches with progress, each draft reviewed item by item,
   saved as `related|<id>` in the `edits` table), the daily sync writing agreed lists to
   `content/related-reviewed.yaml` and `.js`, and the reviewed Related guidelines card (no list is
   reviewed yet, so every card still shows the automatic five). Waiting for the owner on the
   preview; the sync's new files reach `main` only with "release". Next: the rest of the batches in
   `content/related-drafts/` (rebuild `drafts.js` after each), the seven worked examples written in
   the draft format as batch 0 (RL-BD), then the owner's review.

9. Skills log (feature 30, `docs/skills-log.md`): built on `dev` 17 Dec 2026 (form A, tracker C,
   SK-L to SK-V), then the same day the additions from the logbook research (SK-W to SK-AE:
   supervision levels, mentor skill checks, practice targets, numbers, Not met yet, Repeat last,
   the identifying-text check and the optional learning log); waiting for the owner on the
   preview; then the owner's preview notes the same day (SK-AF to SK-AH: patient first, one-row
   patient fields, recent skills on the skills page, medicine indications from each drug's
   guideline, folded guideline lists, several learning domains, back to What next after logging
   a scenario); the owner chose the Focus home layout (SK-AI) and asked for folded skill groups,
   an icon per skill, no clinical desk, synced Additional notes and no totals (SK-AJ, 18 Dec);
   then mentoring debriefs written on the log form into both people's logs, done by either,
   patient details asked of the second person, a mentor's save or Confirm confirming (SK-AK,
   18 Dec); then Guidelines used and Guidelines to learn, kept with entries and debriefs (SK-AL),
   Scenarios renamed Verbal scenarios everywhere (SK-AM) and a whole-app consistency check
   (18 Dec); the owner's answers to the check (20 Dec: AC-F verbal scenarios on guideline pages,
   AC-H debrief guidelines to learn for both, AC-J the ATP you're studying to in place of job
   titles); then no Recent skills group and medicines as name, indication and an optional note,
   no doses (SK-AN, 20 Dec); the log form in layout A and the Skills tab's one look, slate colours with academic shapes (SK-AO, SK-AP,
   21 Dec); then the owner's form notes (SK-AQ: Supervised and Mentoring switches, who did each
   skill, supervising counts as done and witnessing as practice, outlined notes, indications with
   the guidelines' arrow, picker pages, the lesson for the team) and a second person on a Job
   (SK-AR: found by name or whole email, a sign-up link, offered their copy to add), and the
   notes on those (SK-AS: one form for jobs and debriefs, a folded Debrief section on every Job
   (SK-AT), shift-colour search, in-line lists that start open, sliding bars): then 35 techniques
   from the guidelines, the name Skills and techniques and no card icons (SK-AU, 22 Dec);
   then realistic pictures, laryngoscopy and IV cannulation first (SK-AX; style in 8.2):
   on `dev`, waiting for 8.4 items 35 and 36 and "release"
   (8.4 item 29). Later: "Still planned" in its doc, and the skills list, nudge periods
   and suggested targets on the reworked editor page (8.5 item 7).
   Then the owner's 22 Dec 2026 list (SK-AW, with NV-R, NV-S, SR-H): pull request #11, merged into
   `dev` 22 Dec 2026; waiting for the owner on the preview (8.4 item 37) and "release".

10. Custom verbal scenarios and run codes (feature 36, `docs/custom-scenarios.md`): built on
    `dev` 21 Dec 2026 (CS-A to CS-G): Write your own, run codes and the editor page's Suggested
    by staff. Tables added to Supabase 21 Dec 2026 (8.4 item 31). Waiting for the owner's check on the
    preview (8.4 item 32). Possible later: a QR code for the run code (CS-C), changing a written scenario.

11. New design direction (feature 37, 8.6): the owner's feedback on the three prototypes is recorded
    and no direction is chosen. Next: the owner answers 8.3 and agrees the phases (8.4 item 38),
    then Phase 1, a second prototype round. No app change before that.

Open owner questions: 8.3, questions 1 to 9 (feature 37).
