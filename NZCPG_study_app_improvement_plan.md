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
| 41   | Notifications about shared jobs and debriefs | `notifications`, on the branch `linked-jobs` | Built 25 Dec 2026, waiting for the database change (8.4 item 64) |
| 42   | Resume an unfinished round: Guideline quiz, Medicine test, Pick the guideline and Draw up the dose, now in memory only (`src/state.js`); `src/keptDrafts.js` is the pattern | | Started 25 Dec 2026: design questions asked (8.3) |
| 43   | Every text box clear of the keyboard: `typeIn` (`src/aboveKeyboard.js`), now used only by the skills log | | Not started |
| 44   | The screen stays awake during a verbal scenario | | Not started |
| 45   | The same settings cog in every activity, sharing its values with Settings | | Not started; 2 or 3 pictures for the owner first |
| 46   | Activities alike: check each for Next staying in one place, and for starting, ending, showing answers and going back the same way | | Not started; the differences are listed for the owner before anything changes |

### 8.2 Decisions

Each feature's decisions are at the end of its doc, under the codes used in code comments (more than one doc
when a decision touches several):

| Code | Doc in `docs/` |
| ---- | -------------- |
| L to S, R4, R8, RG-, SR-, UR-, AC-D | `list-and-settings` |
| D, D2, I1, I3, T to V, Y, R13 | `content-updates` |
| E, Z1 to Z11, Z17 to Z28, GM-, PL- | `medicines-quiz` |
| Z12 to Z16, PG-, GQ-, AC-C | `guideline-quiz` |
| MT- / DU- | `medicine-test` / `draw-up` |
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

Feature 42, before it is built (Claude's pick first):

2. **End or Back part way through a round:** (a) End asks "Keep it for later?", with Keep for later, End and Keep going; (b) as
   now, End throws the round away, and only a closed app is resumed.
3. **Where a waiting round shows:** (a) on its activity's own row ("Carry on: question 6 of 14") and at the top of its start
   screen; (b) the same, and a card at the top of Activities (pictures first); (c) its start screen only.
4. **Starting another round of that activity:** (a) ask first, naming the one that would go; (b) replace it without asking.
5. **How long it waits:** (a) 7 days; (b) until midnight; (c) until it is finished or ended.

Later, no answer needed yet: a more compact Settings, and a better layout for Download my data.

### 8.4 Owner's to-do list

Everything the owner does by hand, in one place (rule 6). Claude removes an item once the owner
says it is done, and trims the finished parts of the rest. Numbers are never reused: the next new item is 68.

**Due now**

- **56.** **Due now, before the repo goes private** (that switches the old address off): tell the one regular user to open the old app once with signal, so nothing is waiting to upload; and copy
    down any patient details you logged on the preview, as they stay on the old address.
- **52.** The address (uptoscratch.org.nz, 24 Dec 2026). **Due now**, after item 56:
    (c) Site URL to `https://uptoscratch.org.nz/`; on Google's Branding page, if they are filled in, Application
    home page to `https://uptoscratch.org.nz/` and Privacy policy link to `https://uptoscratch.org.nz/privacy.html` (add
    `uptoscratch.org.nz` under Authorised domains, keep the Supabase one); then make the repo private straight away (HO-F).
- **64.** **Due now: the database change** (the owner said yes, twice, 25 Dec 2026). Claude tried both times, but Supabase's approval box
    was not shown in the Claude phone app and cancelled itself, so nothing has changed. The way round it, by hand:
    (a) supabase.com › cpg-study-app › SQL Editor › New query: paste the whole of `2026-12-25-1-linked-jobs.sql` and press Run. (b) New query again: the same with
    `2026-12-25-2-notices.sql`. Each may warn of a "destructive" operation: it only replaces its own rules, and deletes no data. (c) Tell
    Claude "both are run". The files are in `supabase/changes/` on the branch `linked-jobs`, tested on a copy. The app side of shared
    jobs, kept debriefs (SK-BX, SK-BY) and notifications (feature 41) waits on that branch, never on `dev` before the
    change: the preview uses the live database, and jobs added there would be lost. Claude then: check both, deploy `job-notices` (verify_jwt off),
    merge the branch into `dev` (keep SK-CA to SK-CF's log form; its new decisions go in `docs/skills-log-decisions.md`), then try one notification.
- **58.** Sign-up emails (F7); Resend is Claude's pick (free up to 100 emails a day). **Leave "Confirm
    email" off until Claude has tested it with you:** new people could not get in if the emails did not arrive.
    (a) resend.com: make a free account. Domains › Add domain `uptoscratch.org.nz` › Sign in to Cloudflare › Authorize; wait
    for "Verified". (b) API Keys › Create API key: name `Supabase`, "Sending access", that domain; copy it. Never paste it in a
    chat. (c) Supabase › cpg-study-app › Authentication › Emails › SMTP Settings: turn on custom SMTP; sender
    `no-reply@uptoscratch.org.nz`, name `Up to Scratch`; host `smtp.resend.com`, port `465`, username `resend`, password the
    key; Save. (d) Same page, Templates › Confirm signup: subject `Your Up to Scratch code`; body
    `<p>Your code is <b>{{ .Token }}</b>. Type it in the app to finish making your account.</p>`; Save.
    Then tell Claude "emails ready": Claude adds Resend to the privacy page and tests a sign-up with you with "Confirm email"
    on. If the code arrives it stays on for good; if not, it goes off again. Do this before the app is shared widely.

**Your checks on the live app**

- **62.** The checks left (T5, T7 to T9: items 2, 29, 32, 35 to 40, 44, 46, 47, 53, 57) are done after the release with a small group
    (owner, 24 Dec 2026), on the live app at https://uptoscratch.org.nz. Use made-up jobs.
    Send Claude the notes.
    Tested 25 Dec 2026: sharing on two phones, debriefs, Draw up the dose, both quizzes, medicine cards, Mentoring, Settings, demo; the
    faults found are fixed and live (SK-BN to SK-BT, GD-46, NV-U, DD-AC, MS-AL). Left:
    logging over a few shifts and a newcomer (36, T7, T8), items 56 and 57.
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
    "Up to Scratch" in full under it. Never remove an old icon to do this (the warning in item 37). (c) Search the trade mark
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
    Guideline of the day reminder > Shift reminder.
- **30.** Optional, any time: correct a related list in the editor page (Related lists); a review saved there
    replaces the approved draft the morning after.

**When they come up**

- **7.** Give the two Anonymised jobs addresses (AJ-L): the SharePoint page and the Add a job work
   form. Until then `ANONYMISED_JOBS_URL` and `ADD_JOB_FORM_URL` in `src/constants.js` are
   placeholders, so the jobs button and link stay hidden.
- **8.** Ask editors to review the 9 Claude-drafted scenarios listed in `docs/scenarios.md`.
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

**Probably finished: say "remove them" once you agree**

The owner's tests of 25 Dec 2026 (item 62) seem to cover these, or later changes have replaced what they describe.

- **2.** Streak days off (feature 24) and the read-only demo (feature 26) on a phone.
- **29.** On the live app (https://uptoscratch.org.nz), signed in, on a phone, the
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
      second row).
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
    Say "that works", or what to change.
- **32.** On the live app (https://uptoscratch.org.nz), signed in, with a second
    person (or a second account in another browser): Activities › Verbal scenarios. (a) **+ Write
    your own**: fill in the form, tick "It's made up", keep "Suggest it for the bank" ticked,
    Save and run it, then Finish and save a run. (b) On the other phone, **Show my code**; on
    the first, run any scenario, Finish, **Save this run to › Someone else**, type the code (it
    says "Saving to <name>.") and save; the run shows on the other phone after its next sync.
    (c) On the editor page (live), **Suggested by staff**: open yours, tick a level and **Add
    to the bank**. Say "that works", or send notes.
- **35.** (Who did a skill has changed since: see 37.) On the live app (https://uptoscratch.org.nz), signed in, on a phone, with a
    second person on the live app too: (a) + Log: no numbers on titles, clay edges and names,
    switches slide both ways, age, sex and the other bars slide; Outcome and How start open and
    fold once you pick; Find a medicine fills the page. (b) "Add the second person": your shift
    colour is listed by name; pick someone, add a skill, set Done by, open Debrief notes, turn on
    "Share with", type a note, Save (SK-AT; left off, the notes stay in your log). (c) On their phone: the Skills tab has a dot; "Check and add" shows the job with
    the debrief; Save. (d) The same with your linked mentor or mentee: it says it goes into both
    logs and Mentoring › Debriefs, and is there without accepting. (e) Mentoring › Debriefs, "+ Add
    a debrief": the same form. (f) "Share the sign-up link" opens the phone's share sheet. Say
    "that works", or send notes.
- **37.** On the live app, signed in on a phone (SK-AW, NV-R, SR-H; pull request #11, merged 22 Dec 2026):
    (b) + Log a Job, add two people, add a skill, set each person's part, Save; find it under All
    entries by a name. (c) On their phones: "Check and add" shows the job as they saw it. (d) Use the
    phone's Back from the form, a search page, a quiz and a Mentoring section. (e) The icon on your Home
    Screen keeps its old name until it is removed and added again. **Warning: removing the icon can
    delete patient details for good.** The patient details of your logged Jobs are stored only on that
    phone, so nobody can get them back. If you have logged any, leave the icon as it is: only its name
    is old. Say "that works", or send notes.
- **38.** Mentoring in the app (MS-AH, MS-AI), already merged into `dev`. On the live app, signed in, on a phone: (a) open the app, wait a couple of seconds, tap Mentoring: it shows at once.
    (b) Open two or three sections and use the phone's Back. (c) To discuss, "+", type a word, tap
    another tab: it asks "Leave without saving?"; Keep writing keeps it. (d) Open an old
    link, https://uptoscratch.org.nz/mentoring.html#goals: Goals opens in the app.
    (e) If you mentor someone, ask them to open theirs too. Say "that works", or send notes.
- **44.** On the live app: (a) Activities › Draw up the dose › Rocuronium: pull the plunger to the top mark in one
    go. (b) Play "10 mixed doses" and check the preparation choices, above all where the note says "The
    guideline gives no dilution for this dose": Adenosine, Calcium, Levetiracetam, Lignocaine IO, Rocuronium,
    Tranexamic acid IV. Say if you prepare any of them differently. (c) Medicines quiz › Practise one
    medicine › Morphine, then Midazolam (level ICP or CCP): read Morphine's IV and IM/SC dose cards (now from its own
    page) and Midazolam's Analgesia for Acute Pain card.
- **47.** On the live app, on a phone: (a) Medicines quiz › Start, on Moving: tapping the land does nothing; push it.
    Then Settings › Study › Answer by › Tapping: say how sure you are, then Again, Hard, Good or Easy.
    (b) Guideline quiz: "Which number is right?" is plain buttons. After one answer press "‹ Back" at the top
    left, Keep going, then the phone's own Back: both ask "End now?". (c) Skills: the blocks, the Most
    used / Least used toggle. (d) Skills › + Log › Simulation › Add who supervised or took part: add
    someone, set "Did it, supervised by …", and save. Then say "Phase 3 is good", or what to change.
- **53.** On the live app, signed in, on a phone (group 5): (a) Settings › Account › Download my data: the page opens and reads
    well; (b) Change password, if you use one; (c) Activities › Draw up the dose: the syringe marks look like yours, and a
    1 ml syringe can still be set; (d) the Medicines quiz in dark mode: marks and bars are easy to see.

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

8. **A test database for the preview** (owner chose this 25 Dec 2026; nothing made yet, waiting for the
   owner's yes to the plan). A second free Supabase project, so database changes are tried away from
   the live data. Steps: (a) make the project in Sydney and load `supabase/schema.sql`; (b) the
   published preview uses its address, set by `scripts/build-site.js`, with a test that the live app never
   does; (c) the owner makes new accounts on the preview; (d) try the `linked-jobs` change there
   first (8.4 item 64). From then on a release starts by running its database changes on the live
   one, with the owner's yes. It sleeps after a quiet week and has to be woken.

Smaller releases: the owner prefers fewer, larger ones, so users see fewer changes; to be weighed per release.

### 8.6 New design direction (feature 37)

Phases 1 to 3 are live; their record, with every DD- decision, is `docs/design-direction.md`. Phase 4 is next: the
looks and CPG colours in light and dark, Handbook for Activities and Country for the Medicines quiz, then the other
screens once chosen (8.3). No moving part in regular lists (DD-P).

### 8.7 Checks before the release of 24 Dec 2026

Done and released; the record (reviews R, tests T, findings F) is `docs/release-checks.md`. Still open:

- The owner's tests with a small group (T5, T7 to T9): 8.4 item 62.
- Emails are not checked until sign-up emails are on (F7): 8.4 item 58.
- No database backups until usage justifies Supabase Pro (F4, the owner's choice).
- The rest of the code tidy-up (F28): 8.5 item 4.
- Two small faults (T11): typing in Mentoring is lost if the sign-in itself ends; the second phone of a deleted account
  gives a misleading message for up to an hour.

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

**Now (25 Dec 2026).** Features 1 to 40 are live at https://uptoscratch.org.nz since the release of
24 Dec 2026 (8.1), except: Anonymised jobs (23) wait for two addresses (8.4 item 7), and the looks of
feature 37 (Phase 4) are not built. The owner's last checks are done on the live app with a small group
(8.4 item 62).

- **Released 25 Dec 2026:** the log form's new look and "Entry saved" (SK-BV, SK-CA to SK-CF), Memorable quotes (SK-BW, SK-BZ),
  the fixes from the owner's phone tests, and the demo's account ask. The owner's checks (8.4 items 65, 67) are now on the
  live app. Nothing else waits on `dev`.
- **On the branch `linked-jobs`:** shared jobs that stay linked, debriefs kept when a link goes (SK-BX,
  SK-BY) and job notifications (feature 41), built and tested, waiting for the database change (8.4 item 64).

**Next, in order.**

- Check https://uptoscratch.org.nz, then 8.4 items 56 and 52 (c), the repo private last.
- Sign-up emails (8.4 item 58), before sharing widely. The release was a quiet one: only the regular user
  is told until "Confirm email" (SEC-B) and database backups are sorted (GA-D). Then try Microsoft
  sign-in again (SB-Q).
- The test database (8.5 item 8), then the `linked-jobs` branch.
- Features 42 to 46 (8.1), one chat each: 42 first, waiting for the owner's answers (8.3).

**Later, or waiting** (numbers kept).

1. About 5 Jan 2027: the owner reruns the study baseline query (8.4 item 6); compare with the 0s of
   8 Dec 2026.
2. Editors review the 9 new Complex scenarios (`docs/scenarios.md`). Ideas not yet written: anaphylaxis needing IV
   adrenaline in a patient on a beta blocker, with chest pain; beta-blocker and calcium channel
   blocker overdose (adrenaline over metaraminol, no glucagon); headache, then a falling GCS and
   an RSI decision. Open: whether a new ICP scenario replaces a crash in the ICP benchmark set.
3. From 5 Jan 2027: delete the Google Sheet and its backup copy (8.4 item 13).
4. Security checklist (feature 27). Left: the privacy items (owner) and the documents bucket with the
   first document feature (SEC-F). 8.5 items 1 and 4 any time, each its own chat.
5. Mentoring space: the owner's check (8.4 item 38). Possible later: reminders for goal dates.
6. Possible: filter the cards by the learner's level; a "Do first" field (SC-T); the bank of
   overdoses by medicine class.
7. Guideline of the day: team totals in the manager view (GD-F).
9. Skills log: the owner's checks (8.4 items 29, 35 to 37, 39, 40, 46). Later: "Still planned" in
   `docs/skills-log.md`, and the skills list, nudge periods and suggested targets on the reworked editor
   page (8.5 item 7).
10. Custom verbal scenarios and run codes: the owner's check (8.4 item 32). Possible later: a QR code for
    the run code (CS-C), changing a written scenario.
11. New design direction (feature 37, 8.6): the owner's check of Phase 3 (8.4 item 47). Phase 4 (the looks
    and CPG colours) next: the looks of Skills and Mentoring are chosen first (8.3).
12. Draw up the dose: the owner's check (8.4 item 44).

Open owner questions: 8.3 (features 37 and 42) and 8.5 item 8 (the test database).
