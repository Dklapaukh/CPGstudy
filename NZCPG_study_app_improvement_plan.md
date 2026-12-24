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
| 30   | Skills log and tracker (the Skills tab): jobs, scenarios and manikin practice; supervision levels, mentor skill checks, practice targets, numbers, guidelines not met, optional learning log; mentoring debriefs written on the log form into both logs; guidelines used and guidelines to learn; who did each skill, jobs offered to the second person with an optional debrief, `docs/skills-log.md` | Built on `dev` 17–21 Dec 2026 (SK-A to SK-BL; `skill_check` kind and `shared_jobs` on the live Supabase); Focus home layout chosen; waits for "release" |
| 31   | Mentoring space (the Mentoring tab), `docs/mentoring.md`         | Live 11 Dec 2026 (MS-A to MS-AF); a screen of the app instead of its own page (MS-AH, MS-AI) built 22 Dec 2026, in a pull request into `dev` |
| 32   | Whole-app check fixes: shared links on a first visit, report names every screen, lead-in quiz cards, search Best matches (AC-A to AC-D) | Live 12 Dec 2026 |
| 33   | Guideline of the day: the same random guideline for everyone each day; its headings, then the whole guideline quiz (the streak counts only a finished quiz); optional web push 2 hours (or a chosen time) into a shift, and on chosen days off, with an iPhone Home Screen prompt; team totals later, `docs/guideline-of-the-day.md` | Live 14 Dec 2026 (GD-A to GD-E, GD-24); reminder running since 14 Dec; chosen shift time and Turn on spinner (GD-42 to GD-45) live 14 Dec (the deployed sender already uses the chosen time); GD-F later |
| 34   | Settings › General restyled to option A, "Clinical clean", of the "Settings redesign options" canvas: section headings over cards, icon rows with their values, Theme and Text size buttons, an always-open Account card, light and dark, `docs/list-and-settings.md` | Live 14 Dec 2026 (SR-A to SR-F) |
| 35   | Reviewed related guidelines: AI-drafted, reviewed lists with labelled links (Used together, Can look like this, Similar), a medicines row, any length, `docs/related-guidelines.md` | Calibration set agreed (RL-A to RL-AV) and batch drafting agreed (RL-AW to RL-AZ, 20 Dec 2026); app side built 20 Dec 2026 (RL-BA to RL-BM): the editor page's Related lists review, the daily sync into `content/related-reviewed.js` and the reviewed card; all 179 lists approved as a group 22 Dec 2026 (RL-BO; medicine pages by indication and contraindication, RL-BP), on the preview, waiting for "release" |
| 36   | Custom verbal scenarios and run codes: Write your own on the editors' form (made-up tick, Suggest it for the bank), Your own list; anyone runs a scenario for anyone with the learner's 30-minute code; editors add suggestions to the bank with their levels, `docs/custom-scenarios.md` | Built on `dev` 21 Dec 2026 (CS-A to CS-G); tables in Supabase 21 Dec 2026; waiting for the owner on the preview |
| 37   | New design direction (8.6): prototypes, then one look for everything outside the guidelines, with moving navigation and answers | Look chosen for Guidelines, Activities and the Medicines quiz 22 Dec 2026 (DD-O to DD-R); Phase 2 (the guideline's line) on `dev`, accepted 23 Dec 2026 (DD-T, DD-U); Phase 3 (push the land up) on `dev` with the owner's notes built (DD-Z to DD-AB), waiting for the owner on the preview (8.4 item 47) |
| 38   | "Draw up the dose": a syringe activity of its own, separate from feature 37 (DD-F, DD-G) | Built on `dev` 22 Dec 2026 (DU-A to DU-J, `docs/draw-up.md`); owner's notes built 23 Dec, waiting for the owner on the preview (8.4 item 44) |
| 39   | New name, "Up to Scratch" (study and skills for paramedics), and a new logo; the rest of the look stays (HO-D, HO-E), `docs/logo.md` | Both on `dev` 24 Dec 2026: the logo is the rat in sunnies, front on, in the streak rat's colours, and is not used inside the app (LG-A to LG-D); both go out with the release (8.4 item 57) |
| 40   | "Get the app": one button installs the app from the website, a picture guide on iPhones, `docs/get-the-app.md` | Built on `dev` and checked by the owner 24 Dec 2026 (GA-A to GA-K), waiting for "release" |

### 8.2 Decisions

Each feature's decisions are listed at the end of its doc, under the codes used in code
comments: list and queue (L to S, R4, R8) in `list-and-settings.md`; PDF and updates (D, I, T to
V, Y, R13) in `content-updates.md`; medicines quiz (E, Z1 to Z22, GM-A) in `medicines-quiz.md`;
guideline quiz (Z12 to Z16, PG-) in `guideline-quiz.md`; MT- in `medicine-test.md`; DU- in `draw-up.md`; MV-, SC-G in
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
  self-locking, no wings), shown whole and in its real proportions, from a photo where there is one. Made with the `skill-picture` skill (`.claude/skills/`), which has the steps, the tools in
  `scripts/skill-icons/` and the list of the owner's equipment.

### 8.3 Open decisions (owner)

Feature 37, before Phase 4 (not needed for Phases 2 and 3):

1. **The looks of Skills, Mentoring and any other screen** outside Guidelines and Activities (DD-O): they need
   more work and may each have their own theme. Options to be drawn in a third prototype round.

Skills log (feature 30):

2. **"Assessor or mentor" on a Simulation.** It only keeps a yes or no with the entry: nothing reads it, nobody
   is told and no skill is confirmed. Now that the supervisor can be named (SK-BI) it says nothing more.
   - Option A (recommended): remove the switch; older entries keep it in their data, unshown.
   - Option B: keep it as it is.

From the owner's phone tests of 25 Dec 2026, answered the same day (option A for each):

3. **A job already shared stays linked: agreed, not built.** A change offers the other person "Dana changed this job: update
   yours?", and a supervisor adding the job counts as confirming what they supervised. Changes `shared_jobs` and its functions,
   which the live app uses, so it waits for the owner's yes to the database change (8.4 item 64).
4. **Notifications on the phone: agreed, not built.** One for each job shared, debrief to confirm or "Not mine", on phones where
   notifications are on, with a switch in Settings. Needs a new table and a new sender in Supabase (8.4 item 64).
5. **The log form gets its own colour and header, and an "Entry saved" screen: agreed.** Drawn for the owner 25 Dec 2026;
   built once they have approved the drawing (8.4 item 65).

Later, no answer needed yet: a more compact Settings, and a better layout for Download my data.

### 8.4 Owner's to-do list

Everything the owner does by hand, in one place (rule 6). Claude removes an item once the owner
says it is done.

49. Done 23 Dec 2026: the five questions from the second round answered (8.7).
50. Done 23 Dec 2026: the owner approved the Medicine test list and publishing groups 1 and 2 of the fixes (8.7).

51. A month after the release: delete the safety copy. Supabase › SQL Editor › New query, paste
    `drop schema safety_2026_12_23 cascade;` and press Run. Or ask Claude to.

52. The address (uptoscratch.org.nz, 24 Dec 2026). Done: the token, the account number and the return addresses for sign-in; the
    preview is at https://preview.uptoscratch.org.nz since 24 Dec. Left:
    (a) Done 24 Dec 2026: the name on Google's Branding page.
    (b) Done 24 Dec 2026: Google sign-in works on the new preview, and it installs as an app on the owner's Galaxy S22.
    (c) After the release: Site URL to `https://uptoscratch.org.nz/`; on Google's Branding page, if they are filled in, Application
    home page to `https://uptoscratch.org.nz/` and Privacy policy link to `https://uptoscratch.org.nz/privacy.html` (add
    `uptoscratch.org.nz` under Authorised domains, keep the Supabase one); then make the repo private straight away (HO-F).
58. Sign-up emails (F7); Resend is Claude's pick (free up to 100 emails a day). **Leave "Confirm
    email" off until the release:** the live app has no screen for the code, so new people could not get in.
    (a) resend.com: make a free account. Domains › Add domain `uptoscratch.org.nz` › Sign in to Cloudflare › Authorize; wait
    for "Verified". (b) API Keys › Create API key: name `Supabase`, "Sending access", that domain; copy it. Never paste it in a
    chat. (c) Supabase › cpg-study-app › Authentication › Emails › SMTP Settings: turn on custom SMTP; sender
    `no-reply@uptoscratch.org.nz`, name `Up to Scratch`; host `smtp.resend.com`, port `465`, username `resend`, password the
    key; Save. (d) Same page, Templates › Confirm signup: subject `Your Up to Scratch code`; body
    `<p>Your code is <b>{{ .Token }}</b>. Type it in the app to finish making your account.</p>`; Save.
    Then tell Claude "emails ready": Claude adds Resend to the privacy page and tests a sign-up with you on the preview, with
    "Confirm email" on for those few minutes only. It goes on for good after the release, before the app is shared widely.
54. Done 24 Dec 2026: the owner said yes to all three; all are live (8.7).
59. On the new preview, https://preview.uptoscratch.org.nz, on your phone, signed in: (a) Done 24 Dec 2026: it opens in
    flight mode. (b) Still to do: Settings › Guideline of the day reminder: turn it on there and check one arrives.
    No phone set up now has ever been sent one, and the only one has reminders off (24 Dec 2026). One turned on in the old app: turn
    it off there first, or it goes on coming from the old address.
55. Done 24 Dec 2026: "1A, 2A, 3A, 4 exclude fentanyl for RSI from the drawing up activity, 5 A, 6 B is correct", with "here
    the consult is for dissociation to traction the femur", which the scenario line now says. On `dev` (DU-L to DU-N, Z28).
56. **Due now, before the repo goes private** (that switches the old address off): tell the one regular user to open the old app once with signal, so nothing is waiting to upload; and copy
    down any patient details you logged on the preview, as they stay on the old address.

60. Done 24 Dec 2026: "Get the app" on a computer and the owner's phone "worked well"; the guidelines now line up with the
    cards above them (GA-K).
61. Done 24 Dec 2026: "worked perfectly on an up to date iPhone 18". Not tried: an iPad, or an iPhone on older software.

57. The new logo (`docs/logo.md`), before the release: (a) open the preview in a computer's browser: its tab shows the rat in
    sunnies. (b) If you can, add the preview to the Home Screen of a phone that has never had it: the rat in sunnies, with
    "Up to Scratch" in full under it. Never remove an old icon to do this (the warning in item 37). (c) Search the trade mark
    register at iponz.govt.nz for "Up to Scratch" and for a rat in sunglasses; tell Claude about anything close.

53. On the preview, signed in, on a phone (group 5): (a) Settings › Account › Download my data: the page opens and reads
    well; (b) Change password, if you use one; (c) Activities › Draw up the dose: the syringe marks look like yours, and a
    1 ml syringe can still be set; (d) the Medicines quiz in dark mode: marks and bars are easy to see.

62. The checks left (T5, T7 to T9: items 2, 29, 32, 35 to 40, 44, 46, 47, 53, 57, 59) are done after the release with a small group
    (owner, 24 Dec 2026), on the live app at https://uptoscratch.org.nz where an item says "the preview". Use made-up jobs.
    Send Claude the notes.
    Tested 25 Dec 2026: sharing on two phones, debriefs, Draw up the dose, both quizzes, medicine cards, Mentoring, Settings, demo; the
    faults found are fixed on `dev` (SK-BN to SK-BT, GD-46, NV-U, DD-AC, MS-AL). Left:
    a reminder arriving (59, one due 8 am 25 Dec), logging over a few shifts and a newcomer (36, T7, T8), items 56 and 57.
    Done 25 Dec 2026: verbal scenarios and run codes ("works"), and the first fixes on the preview ("looks good").
64. **Yes or no from the owner:** may Claude change the live database for shared jobs that stay linked and for phone notifications
    (8.3 items 3 and 4)? Also for a debrief to reach the other person's Skills when the link is removed before they opened the
    app (SK-BU). Claude keeps the released app working, tests in a throwaway copy first and lists the exact changes in the chat.
65. Look at the drawing of the new log form (https://claude.ai/artifact/9MWYU9s93s812UTs4F5UyL) and say "build it" or what to change.
66. On the preview, on your phone: (a) Verbal scenarios: "Running one for someone else?" is at the top; choose Someone else, type
    their code, run one: Finish already has their name. (b) With a made-up mentoring link that has a debrief: Settings › Mentors ›
    Remove; the job is still in Skills, opens, and has who did what and the notes. (c) Signed out, in the demo: + on a related
    guideline, and saving a log entry, each ask you to make an account.
67. On the preview, on your phone: Skills › log a job, add a skill, open Memorable quotes, add two with who said them, Save. Then
    Skills › Memorable quotes: both are listed, and tapping one opens the job (SK-BW).
63. Done 24 Dec 2026: the reminder sender in Supabase is updated (version 5), with the new contact address. Its `constants.js`
    there holds only the 22 settings the sender uses, with the repo's values, so it no longer matches the repo file for file.

**Checks from before the release of 24 Dec 2026 (now done as item 62 says)**

1. Done 8 Dec 2026: the owner tried UX Phases 2 to 6 on the preview, found nothing to fix, and
   released them.
2. Streak days off (feature 24) and the read-only demo (feature 26) on a phone.
3. Done 9 Dec 2026: the owner signed in with Google on a phone; the live app recorded a 2-day streak.

**New design direction (feature 37)**

38. Done 22 Dec 2026: the owner tried prototype round 2 and answered (DD-O to DD-R).
43. Done 23 Dec 2026: the owner tried Phase 2: likes the guideline's line; statuses go back to dots (DD-U).
45. Done 23 Dec 2026: the owner tried Phase 3; notes built (DD-Z to DD-AB, NV-T, SK-BI to SK-BK).
47. On the preview, on a phone: (a) Medicines quiz › Start, on Moving: tapping the land does nothing; push it.
    Then Settings › Study › Answer by › Tapping: say how sure you are, then Again, Hard, Good or Easy.
    (b) Guideline quiz: "Which number is right?" is plain buttons. After one answer press "‹ Back" at the top
    left, Keep going, then the phone's own Back: both ask "End now?". (c) Skills: the blocks, the Most
    used / Least used toggle. (d) Skills › + Log › Simulation › Add who supervised or took part: add
    someone, set "Did it, supervised by …", and save. (e) Say whether to remove "Assessor or mentor" (8.3).
    Then say "Phase 3 is good", or what to change.

**Draw up the dose (feature 38)**

41. Done 23 Dec 2026: the owner tried it; notes built (DU-I, DU-J), DU-F confirmed.
42. Done 23 Dec 2026: Morphine card fixed, Midazolam card added (Z24, Z25).
44. On the preview: (a) Activities › Draw up the dose › Rocuronium: pull the plunger to the top mark in one
    go. (b) Play "10 mixed doses" and check the preparation choices, above all where the note says "The
    guideline gives no dilution for this dose": Adenosine, Calcium, Levetiracetam, Lignocaine IO, Rocuronium,
    Tranexamic acid IV. Say if you prepare any of them differently. (c) Medicines quiz › Practise one
    medicine › Morphine, then Midazolam (level ICP or CCP): read Morphine's IV and IM/SC dose cards (now from its own
    page) and Midazolam's Analgesia for Acute Pain card.
    The release waits for the agreed tests (section 13).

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

30. Done 22 Dec 2026: the owner approved all 179 drafted lists (batches 0 to 20) as a group, without
    an item-by-item review (RL-BO, RL-BP). They are on the preview and go live with the next "release".
    Optional, any time: correct a list in the editor page (Related lists); a review saved there
    replaces the approved draft the morning after (after the release).

**Custom verbal scenarios and run codes (feature 36)**

31. Done 21 Dec 2026: with the owner's yes, Claude added `run_codes` and `custom_scenarios`
    and their functions to the live Supabase (migration
    `feature36_run_codes_and_custom_scenarios`); nothing the live app uses changed.
32. Then on the preview (https://preview.uptoscratch.org.nz), signed in, with a second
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
38. Mentoring in the app (MS-AH, MS-AI), already merged into `dev`. On the preview, signed in, on a phone: (a) open the app, wait a couple of seconds, tap Mentoring: it shows at once.
    (b) Open two or three sections and use the phone's Back. (c) To discuss, "+", type a word, tap
    another tab: it asks "Leave without saving?"; Keep writing keeps it. (d) Open an old
    link, https://preview.uptoscratch.org.nz/mentoring.html#goals: Goals opens in the app.
    (e) If you mentor someone, ask them to open theirs too. Say "release" when happy.
34. Done 21 Dec 2026: with the owner's yes, Claude added `shared_jobs` and its functions to the live
    Supabase (migration `skills_shared_jobs_and_crew_by_shift`), and put every account in the owner's
    team; nothing the live app uses changed.
35. (Who did a skill has changed since: see 37.) On the preview (https://preview.uptoscratch.org.nz), signed in, on a phone, with a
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
29. On the preview (https://preview.uptoscratch.org.nz), signed in, on a phone, the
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
    Say "release" when happy, or what to change.

39. On the preview, signed in, on a phone (SK-AY): (a) + Log a Job: Medicines has only "Find a
    medicine", no Recent; the same when you open a debrief. (b) With five or more Jobs logged, open
    Choose skills, then Find a medicine: up to three Favourites are at the top of each. (c) Type in
    the search: Favourites goes, and only matches show. Say "release" when happy.
40. Pictures checked 22 Dec 2026: all sixteen approved. Left to check on the preview, on a phone
    (SK-AZ): + Log a Job, Choose skills and techniques, Airway and breathing. Cricothyroidotomy and
    Needle chest decompression now stay inside their cards. Say "names fit" to close this item.

46. On the preview, signed in, on a phone (SK-BF): Skills, below Recent activity, "Your log". (a) Switch
    between Medicines, Skills and Guidelines, and Most used and Least used. (b) Search a drug, tap it: jobs,
    dates, what it was given for and its entries; the phone's Back returns to the table. (c) Mark a
    guideline Done: Reviewed shows today; mark it To revisit: the date stays. Send notes, or say
    "the tracker home is fine" to move on to the tests.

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
10. Done 23 Dec 2026: the PDF exported 22.12.2026 has the whole Morphine 14.32 page.
48. Done 23 Dec 2026: the owner approved the redrafted 1.12 related list (RL-BR).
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
(https://claude.ai/artifact/7TaztxDsayX2G5ZBmSAU1w): round 2 is `round2.js` (screens), `looks.js`
(the six looks) and `round2.css`; round 1 opens from its settings (`handbook.js`, `instrument.js`,
`country.js`); `shared.js` = common parts.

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

**The owner's answers (22 Dec 2026, evening)**, to nine questions whose full options are in this
file's git history (commit 9099dc1):

- DD-A (owner): no look chosen yet; "2 - A, i Think it might be valuable to look at other design ideas
  as well". A second prototype round comes first, with new looks beside the first three.
- DD-B (owner, the prototype's shared rule): app colours come from the CPG pages, green #00693C for
  guidelines and blue #0B70B2 for medicines. Claude: this replaces NV-Q's purple (medicines) and blue
  (guidelines) when the colours are built.
- DD-C (owner): carried forward from round 1: A's clean layout, ticks and return symbol; movement as
  part of the test; the page rising to the guideline's line.
- DD-D (owner, 1A): "I'm open to exploring different ideas for navigation in parts of the app outside
  of the guidelines - i think its important those stay the same as the official app". So the
  Guidelines tab keeps today's list, sections, filters and search, and guideline pages keep the
  official CPG look, whichever look is chosen.
- DD-E (owner, on the phases): "I agree but I'd like to look at more at how we can integrate the ideas
  used in navigation through other parts of the app".
- DD-F (owner, 3A): the syringe is its own activity: "adding a new activity would be easy to do now in
  that we could do it without changing anything else. i think i'd like to add that separately to the
  rest of this work". It is feature 38; the Medicine test and its best scores do not change.
- DD-G (owner, 4B): marked in the dose with the volume beside it, "only … for doses where you can
  figure out the volume from the guideline. I can give you our medications preparations as needed if
  not in the guidelines".
- DD-H (owner, 5A): push up answers number questions with four short answers; longer answers, tick-all
  and ordering stay as they are.
- DD-I (owner, 6): "if i've understood correctly the how sure is only worth it for the anki style
  medicines quiz anyway? unless we apply anki style questions to other things". Yes: only the
  Medicines quiz brings cards back on later days, so number questions do not ask how sure.
- DD-J (Claude, from DD-I and DD-L, to be tried in the prototype): in the Medicines quiz the push says
  how sure you are before the answer shows; then "Missed it" is Again, and "Got it" is Hard, Good or
  Easy by the height pushed (a guess, fairly sure, certain). Nothing new is saved. Tapping keeps
  Show answer and today's four ratings.
- DD-K (owner, 7A): Settings › Study gets "Answer by: Moving or Tapping".
- DD-L (owner, 7A): it starts on Moving: "i suspect itll generate a more honest reflection of confidence".
- DD-M (owner, 8A): MO-E changes: movement you make yourself to answer is allowed while learning; the
  app's own movement stays minimal and the rat's games stay on finish screens.
- DD-N (owner, 9A): after an answer a strip shows the guideline's line; pull it up or tap it and the
  page rises, open at that line.

**After prototype round 2 (22 Dec 2026)**

- DD-O (owner): "The original three look good. I liked handbooks layout of activities although the sidebar i
  think would be better withheld"; asked if that was the choice: "For now I just think handbook looks
  good for The guidelines and activities. Country I liked just for the medicine quiz. I think we'll
  need to do more work for the other screens and they may need different themes". So: Handbook,
  without the page edges, for Guidelines (still as the official app, DD-D) and Activities; Country for
  the Medicines quiz; Skills, Mentoring and the rest are open (8.3).
- DD-P (owner): moving parts only inside an activity: "I think its really only helpful within an activity.
  In any regular screen the moving part is just a little distracting as much as I enjoy the
  fluidity." Activities, Choose a medicine, Skills and Mentoring are plain lists.
- DD-Q (owner, on the Medicines quiz push): "Country is the most fun". Claude: so the push stays as in
  DD-J (how sure you are before the answer), drawn as Country's land.
- DD-R (Claude, from DD-O): number questions in the Guideline quiz push up Handbook's cards, as Country
  is just for the Medicines quiz. Phase 2 started, as its two quizzes are Activities.
- DD-S (Claude, from DD-C, built): quiz answers use one box, with a tick (right) or a cross (wrong), and it is
  the box to tick in the Medicine test. Its use for statuses was rolled back (DD-U).
- DD-T (Claude, for DD-N, built): the strip shows after every question with choices in the Guideline quiz
  and every Medicine test question, right or wrong. Not after an ordering round, which already
  shows the guideline's order. On "tick all that apply" it leads with a point that was missed, and
  the page marks every right one. No strip when an editor's words are not on the page.
  The owner, 23 Dec 2026: "I like the guideline line in the quizzes".
- DD-U (owner, 23 Dec 2026): "roll the complete/ needing review check boxes back to the previous": To
  revisit and Done are coloured dots in the lists again, and the buttons are as before (MO-C).

**Phase 3 (23 Dec 2026)**

- DD-V (owner, 23 Dec 2026, "Yes, change it now"): the Guidelines tab's section cards are one full-width
  list with dividers; the folding and the coloured status dots stay. Its colours wait for Phase 4.
- DD-W (owner, 23 Dec 2026, "Push up there too"): Practise one medicine uses the same push, then Missed it or
  Got it; still nothing is saved.
- DD-X (owner, 23 Dec 2026, "On this phone only"): "Answer by" is kept on each phone, like Theme.
- DD-Y (Claude, built): a tapped card is chosen, then confirmed with Answer, so a slip while pushing answers
  nothing. Number answers too long to fit under a card stay as buttons. Got it goes straight to the next
  card as before, so the prototype's snow is not shown. The drawings are SVG and take the activity's
  colour, so Phase 4's colours reach them by themselves.

**The owner's notes on Phase 3 (23 Dec 2026: "I really like the phase 3 changes")**

- DD-Z (owner): "When moving is selected we shouldn't be able to tap an answer as well. If tapping is
  selected let's keep the standard anki layout but ask for the confidence first the way that moving
  does". Replaces DD-J's "Tapping keeps Show answer". Claude: with Tapping, A guess, Fairly sure or
  Certain shows the answer, then the usual Again, Hard, Good and Easy; what you said is shown but does not
  change the dates. With Moving, a button for each line stays for the keyboard and screen readers, seen
  only while the keyboard is on it.
- DD-AA (owner): "The guideline quiz doesn't really work with the moving so let's roll it back to how it was
  before". Number questions are plain buttons whatever "Answer by" says; Handbook's cards are gone
  (replaces DD-H, DD-R and DD-Y's tapped card).
- DD-AB (owner): the guidelines in the Guidelines tab are indented under their section's name, and the
  Settings cog has no pill.

**Rejected, and why**

- Pushing up cards to answer number questions (DD-AA, tried on the preview).
- Tick and return-arrow boxes for To revisit and Done (DD-U, tried on the preview).
- Kit bag, Strip and The pair (DD-O); moving parts beside regular lists: the page edges, dial, hills,
  zip and strip (DD-P). Instrument: not chosen for any screen so far; its syringe is feature 38.

- The dial and the hills as the way to find a guideline (DD-D): "too hard to navigate", and guidelines
  stay like the official app. The ideas themselves are kept for other parts of the app (DD-E).
- How sure on number questions (DD-I): nothing there would use it.
- The syringe inside the Medicine test, and a volume where the guideline does not give one (DD-F, DD-G).
- Handbook or the pair straight away, without another round (DD-A).

**Phases (agreed by the owner 22 Dec 2026, with DD-E)**

1. **Prototype round 2** (the artifact only). Done 22 Dec 2026 (DD-O to DD-R).
2. **See the line and clear marks** (first app change). Built on `dev` 22 Dec 2026 and
   accepted 23 Dec 2026, without the status boxes (DD-S to DD-U).
3. **Push up to answer.** Built on `dev` 23 Dec 2026 (DD-V to DD-Y) and changed from the owner's notes the
   same day (DD-Z to DD-AB): the Medicines quiz push (Country's land), "Answer by" and the changed
   motion rule. Waiting for the owner on the preview (8.4 item 47).
4. **The looks and CPG colours**, in light and dark: Handbook for Activities, Country for the Medicines
   quiz, then the other screens once chosen (8.3). No moving part in regular lists (DD-P).

Every phase: one chat, tried on the preview; every moving part also works by buttons, keyboard and
screen reader, and with less motion. `dev` already holds features 30, 35 and 36 waiting for
"release"; best released before Phase 2, or the first design changes go live with them.

**Feature 38, Draw up the dose**: built 22 Dec 2026, `docs/draw-up.md`.

### 8.7 Checks before the Cloudflare move (agreed with the owner, 23 Dec 2026)

New features are paused until the release, feature 37 Phase 4 included. Order: reviews (R), the owner
chooses what to fix, fixes, tests (T), Cloudflare, tests at the new address (N), release. A review changes
nothing by itself: its findings go to the owner in one list, each "Fix now", "Later" or "Leave".
Use test accounts and made-up jobs only: the preview uses the live Supabase. Claude asks before
creating test accounts there and removes them afterwards.

**Reviews (Claude, unless named)**

- R1 Wording and design: every label, message and button listed, every screen pictured in light and dark;
  different names for one thing, and anything that does not match its section.
- R2 Intuitive: taps for each common task, dead ends, empty screens and error messages.
- R3 Privacy: `privacy.html` against the code and database. Known: fonts load from Google, which so sees
  each user's internet address, and the page does not say so; keep the fonts in the app. Deleting an account
  removes everything the page promises.
- R4 Technical standards: security (OWASP), accessibility (WCAG 2.2 AA), speed on weak signal (8.5 item 1),
  offline. Known: the app never asks the phone to protect its saved data (`navigator.storage.persist`).
- R5 Readable code: a fresh reviewer follows features from the code and docs alone, against section 10;
  long files (`src/events.js`, `src/views/skillsView.js`, `src/editor/main.js`).
- R6 Processes: unused code, repeated tests, overlapping docs, the length of this plan, GitHub Actions use.
- R7 No AI in the running app: none found 23 Dec 2026; add a check that keeps it so.
- R8 Recovery: restore a backup of the database somewhere separate; go back a version without losing data.
- R9 Easy improvements noticed in R1 to R8, for the owner to choose from.
- R10 Outside auditor: a fresh agent given only the preview, `privacy.html` and the code, not this plan, the
  docs' decisions, earlier chats or the findings of R1 to R9. It uses the app as a newcomer, then audits it for
  privacy, security, clinical safety and quality, with evidence for each finding. It changes nothing. Claude
  checks each finding, then merges the two lists, marking what only the auditor found and any disagreement.

**Tests (T1 to T6 and T11 must pass before Cloudflare; T7 to T10 may leave small faults for later)**

- T1 `npm run check` passes on `dev` (Claude).
- T2 Every dose and answer in Draw up the dose, the Medicines quiz and the Medicine test against the guideline
  text (Claude); anything unclear and the undiluted preparations, 8.4 item 44 (owner). A changed dose
  updates or flags every quiz and scenario that uses it (Claude).
- T3 Who sees what: learner, mentor, manager, editor and stranger each try what they should not see; patient
  details never leave the phone (Claude).
- T4 A copy of an account from the live version opens on `dev` with nothing lost (Claude).
- T5 Two people, two phones: jobs, debriefs, run codes; also declining, editing after sharing, deleting and
  both editing at once (owner and a second person; 8.4 items 29, 32, 35, 37, 38).
- T6 A job logged in flight mode, the app closed, reopened and reconnected: nothing lost or doubled (Claude
  automated, owner on a phone).
- T7 A few days of made-up jobs on shift: under two minutes, one-handed (owner; 8.4 items 36, 39, 40, 46).
- T8 A newcomer does three tasks unaided while the owner watches (owner).
- T9 iPhone and Android: push and syringe gestures, Back, large text, dark mode (owner; 8.4 items 2, 44, 47).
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

**The owner's answers to the second round (23 Dec 2026)**

- F6 names: "their team which is equivalent to their shift. I as the owner can access everyone as if I was their manager
  email". So: mentors, mentees, your manager or team, and your shift colour, as `crew_people` does; the owner finds
  everyone and everyone finds the owner; anyone else by their whole email.
- Safety copy: a locked copy inside Supabase before any database change, deleted a month after the release.
- F1, F2, F15, F38, F3: straight to the live app once tested, after the owner reads the quiz list.
- F28: only the shared save code now; the rest after the release.
- Claude may look at the live Supabase, read only. Claude asks before changing it or making test accounts.
- F4 stays: no Supabase Pro until usage grows.

**Progress of the fixes**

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

**Progress of the tests (23 Dec 2026)**

- T1 passes. T2 done: every dose and answer checked by an agent; one dangerous error (adrenaline 3 mg and 5 mg without "from
  anaphylaxis"; its quiz card is live) and six smaller fixed on `dev`; what was unclear is answered and built (8.4 item 55).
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
- 8.4 item 54 done 24 Dec 2026: publishing change and adrenaline card on `main`, `add_scenario_run` on the live Supabase
  (migration `scenario_run_saved_once`). The app is renamed Up to Scratch on `dev`. The reminder sender needs redeploying at the
  release (its contact address changed; ask first).
- N on the preview (24 Dec 2026): only the app's files are public (15 private ones refused), all 216 files match their
  fingerprints, security headers on, sign-in may return there. Left: 8.4 item 59 (owner).
- Released 24 Dec 2026; the owner does T5 and T7 to T9 afterwards with a small group (8.4 item 62). Next steps: section 13.
- Left from the release: check the new address, Site URL,
  then the repo private (GitHub's free plan then drops the protection on `main`).
- F3 also covers the ventilator table (9.7), whose three lung types had lost their headings, and the croup,
  bronchiolitis and status tables.

**The live Supabase, looked at read only (23 Dec 2026)**

- It matches `supabase/schema.sql` on `dev`. Two functions (`add_mentee_run`, `recommend_scenario`) are older copies that
  do the same thing; they come up to date with the next database change. 10 accounts, 116 entries, no shared job yet.
- Free plan, so no backups to restore. Its own security check lists nothing new: checking new passwords against known
  leaks is off, and the rest is how the app is meant to work.
- Everyone's name is already found only by shift colour, manager or mentor. For F6 what is left is that the owner finds
  everyone, not only people in nobody's team.

**Findings (reviews R1 to R10, done 23 Dec 2026)**

Most important first. Who: C = Claude, A = the outside auditor (each checked by Claude), both. "Live" = already on the
live app. Size: S, M, L. This file is public, so security items are named without detail until fixed. Not done: anything
on the live Supabase (its plan, backups, sign-in settings, Security Advisor) and restoring a real backup; both need
the owner's yes.

| F | Finding | Who | Suggested fix | Size | Claude's pick |
| - | ------- | --- | ------------- | ---- | ------------- |
| 1 | Medicine test marks true points wrong (Tramadol, "Age less than one year": every test). Live | A | Rule out wrong options that are true for the medicine; the owner reads the list; a test | M | Fix now |
| 2 | Guideline quiz puts a guideline's own steps under "Not in this guideline" (Seizures, midazolam IV: 1 in 4 plays; 12 guidelines word for word, up to 43 loosely). Live | A | Compare with every line of the guideline; a test | S to M | Fix now |
| 3 | Dose tables lost their column headings (9.3 RSI, 14.12, 14.45, 3.4); the RSI table is cut off with no hint to scroll. Live | A | Real heading rows from the converter; fail the check without them | M | Fix now |
| 4 | No backup of the database that we know of; the Sheet (deleted from 5 Jan) is older than Supabase | both | Options in the chat of 23 Dec: Pro plan, or a weekly private copy; then a real restore | S to M | Fix now |
| 5 | A security fault in the shared-job form (`dev` only) | A | A small code fix, with a test | S | Fix now |
| 6 | Staff names: who can find whom is too open | both | Mentors, mentees and teams the owner set; others by whole email | S | Fix now |
| 7 | Email addresses are not checked (SEC-B, accepted 6 Dec, before jobs were shared by email) | both | Confirm email, with the Cloudflare move | M | Fix now, at the move |
| 8 | Poor signal: 24 s blank although the phone has a copy (flight mode 0.3 s); just after a release, old and new files can mix and the app stays blank. Live | both | Open the kept copy first, fetch the new version whole, then switch | M | Fix now |
| 9 | Privacy page: no link to it anywhere; leaves out Google Fonts, assigned mentors, what mentors and managers can add, published editors' names, reminder services, hosting, who to contact, how long data is kept | both | Link from sign-up, sign-in and Settings; correct it; fonts kept in the app | S to M | Fix now |
| 10 | Patient details stay hidden on a phone when their entry is deleted on another phone (the box says "every phone"), or the account is deleted | C | Remove details with no entry; clear them with the account | S | Fix now |
| 11 | A half-written job is lost when the phone reloads the app | C | Keep the draft on the phone until saved | S | Fix now |
| 12 | The app never asks the phone to protect saved data; Safari can clear it after 7 days unused | both | `navigator.storage.persist()`; say so on the page and the form | S | Fix now |
| 13 | Two open windows: unsent work from one is lost | A | Merge waiting changes when saving | M | Fix now |
| 14 | The move: patient details, unsent work, sign-ins, reminders and Home Screen icons do not follow to a new address, and GitHub Pages stops when the repo goes private on the Free plan | C | Keep the old address up with a "moved" page first; check Actions minutes and branch protection on a private repo | M | Fix now, at the move |
| 15 | Dose cards with misleading names: Suxamethonium – Dose is the 3 mg/kg exception; "Other dose" names no indication. Live | A | Name each by its indication | S | Fix now |
| 16 | PDF updates (D2) and editors' changes publish with nobody reading them | A | Hold a PDF update when a dose or number changes | S | Fix now |
| 17 | No "study only" notice on quizzes, Draw up the dose, scenarios or Skills | both | One line on each | S | Fix now |
| 18 | Keyboard and screen reader: focus is lost and results are not read out; dark-mode reds, blues and greens too faint | both | Keep focus, announce, stronger colours (guideline headings stay official) | M | Fix now |
| 19 | "Confirmed by your mentor" on a skill check is not fully protected | both | The same rule as debriefs | S | Fix now |
| 20 | Managers' and mentors' data includes each skills entry's id and time (not its content) | both | Leave those rows out | S | Fix now |
| 21 | No AI in the app (R7) | C | A check that fails if an AI address or library appears | S | Fix now |
| 22 | The whole repo is published with the app | both | Publish only the app's files | S | Fix now, at the move |
| 23 | No Change password, Download my data or Delete my account | A | Add them in Settings | M | Later |
| 24 | No limits on offers, entries or reminder addresses | A | Limits in the database | M | Later |
| 25 | Syringe marks no real syringe has (3 ml marked every 0.25 ml) | A | Real markings, checked in T2 | M | Later |
| 26 | Different names for one thing: Learn next / Guidelines to learn; Done / complete; mastered / Locked in; the staff pages' titles; grey main buttons look off | C | One name each, with feature 37 Phase 4 | S | Later |
| 27 | Newcomers: "push the land" unclear, demo notice only on Guidelines, demo says "Saved", search order, "ATP" | A | Small wording fixes | S | Later |
| 28 | Code and processes: 2 unused functions, an old trial look, 43 long-function warnings, files over 1,000 lines, 28 "Done" items here, retired docs | C | A tidy-up chat after the release | M | Later |

Sound: other people's entries, roles, notes and passwords could not be reached on a copy of the database; patient
details are never sent; going back to the live version and forward again lost nothing; a backup and restore rehearsed on
made-up data came back the same; 675 tests pass; no known package problems; no wrong dose, unit or route found in Draw up the dose.

**Second round (23 Dec 2026): an independent reviewer of the code and plan, and an independent edge-case tester**

Each serious point checked by Claude. R = the reviewer, E = the edge-case tester. All are Claude's "Fix now" unless
said. Most edge cases in T11 were run on the app as it was; T11 still runs again on the fixed app.

| F | New finding | Who | Suggested fix | Size |
| - | ----------- | --- | ------------- | ---- |
| 29 | After one person signs out, some of their things stay for the next person on that phone | E | Reload the page at sign-out; a test with two people | S |
| 30 | Double taps: two debriefs or confirm requests are saved, an answer is skipped, a mark is undone, two items go | E | One id per form, "Saving…", ignore taps just after a screen changes | M |
| 31 | A full phone: Skills says "Saved." when the job was not kept; sign-in can be lost | E | One warning wherever the app saves; say "kept" only when it was | M |
| 32 | A job with a lot in it passes 5,000 characters, never uploads, and the person is not told | E | Check the length at Save and say what to shorten | S |
| 33 | Two phones, or a mentor and a learner, wipe each other's changes (Learn next, streak days, the same job or goal). Live | E | Merge lists and days; warn when a job or goal changed since it was opened | M to L |
| 34 | If a guideline update renumbers pages, notes and Done marks land on the wrong guideline | E | Hold any update where a number's title changes; move people's marks with it | M |
| 35 | Shared jobs: added twice, still offered after being deleted, a failed share never sent, names missing until a restart | both | Keep unsent answers and shares on the phone; the copy's id made from the offer | M |
| 36 | A phone with a fast clock keeps old text and overwrites newer text. Live | E | Use the server's time for saved items | M |
| 37 | One item the database refuses stops everything else uploading. Live | both | After a refusal send one by one and name the one that failed | S |
| 38 | "Update now" can finish on the old copy when the signal is slow. Live | R | Accept only files from the internet | S |
| 39 | Small: guideline of the day an hour out on clock-change mornings and stale overnight; odd job dates accepted; long mentoring text cut silently; a mentor code's lost reply | E | One small fix each | S |

**Corrections to the fixes for F1 to F28**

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

**Order of the fixes**

1. Wrong teaching: F1, F2, F15, F38, then F3. 2. F16, F34, before the next guideline PDF. 3. Saved data together:
F29, the shared save function, F13, F37, F36, F33, F11, F31, F32, F10, F12. 4. Sharing and the database together: F5,
F6, F19, F20, F35, F30, F24. 5. Screens: F9, F17, F18, F21, F23, F25, F26, F27, F39. 6. F8. 7. The move: F7, F14, F22.

**Added to the tests and the release**

- T4 also: from today's live version, with its kept copy, on a real phone. T6 also: slow signal (5 to 10 s).
- N also: return addresses for sign-in, password reset, the daily PDF and editors' jobs, the preview's address, old
  reminders switched off, a rehearsed way back.
- **Going back after a bad release:** put the last good version back at Cloudflare and pause the daily jobs first. Do
  not undo it on `main`: `sync-dev` would carry the undo into `dev` and take the new work out.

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

**Agreed order (owner, 23 Dec 2026).** Keep to it; new features are paused until the release.
(1) Redesign the Skill tracker home: built on `dev` 23 Dec 2026 (SK-BA to SK-BM), waiting for the
owner (8.4 items 46 and 47). (2) The reviews, fixes and tests in 8.7,
before any release: reviews done, the owner's choices and the fixes' progress are in 8.7; all seven groups of fixes are on `dev` and Claude's tests are done; the owner's are left. (3) Move hosting to Cloudflare and make the repo
private, at `uptoscratch.org.nz` with the new name and logo (feature 39), and check there. (4) Release (SK-BE).

**Changed (owner, 24 Dec 2026):** "Get the app" (feature 40), a redesign of the demo and sign-in so they lead people to
install, comes before (4), the release. Email confirmation (item 58) comes after the release, then Microsoft sign-in is
tried again (SB-Q). The release is a quiet one: tell only the regular user, and share widely once "Confirm email" (SEC-B)
and database backups are sorted (owner, 24 Dec 2026, GA-D). Feature 40 is on `dev`, checked by the owner on a computer,
Android and an iPhone (24 Dec 2026, GA-J). **Released 24 Dec 2026**: the owner chose to do the checks
left, T5 included, after the release with a small group (8.4 item 62). Next, in order: check https://uptoscratch.org.nz, items 56 and
52 (c) (repo private last), then 58 before sharing widely.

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
   2026), merged into `dev`, waiting for the owner on the preview (8.4 item 38). Possible later: reminders for goal dates. The manager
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
   `content/related-reviewed.yaml` and `.js`, and the reviewed Related guidelines card for each
   agreed list. All 179 lists (batches 0 to 20) are
   drafted and approved as a group (22 Dec 2026, RL-BO, RL-BP: medicine pages link only their
   indications and contraindications), on the preview, waiting for "release".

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
   then realistic pictures, sixteen so far (SK-AX; style in 8.2):
   on `dev`, waiting for 8.4 items 35 and 36 and "release"
   (8.4 item 29). Later: "Still planned" in its doc, and the skills list, nudge periods
   and suggested targets on the reworked editor page (8.5 item 7).
   Then the owner's 22 Dec 2026 list (SK-AW, with NV-R, NV-S, SR-H): pull request #11, merged into
   `dev` 22 Dec 2026; waiting for the owner on the preview (8.4 item 37) and "release". Then no recent medicines, and favourites after five Jobs (SK-AY,
   22 Dec 2026; 8.4 item 39).

10. Custom verbal scenarios and run codes (feature 36, `docs/custom-scenarios.md`): built on
    `dev` 21 Dec 2026 (CS-A to CS-G): Write your own, run codes and the editor page's Suggested
    by staff. Tables added to Supabase 21 Dec 2026 (8.4 item 31). Waiting for the owner's check on the
    preview (8.4 item 32). Possible later: a QR code for the run code (CS-C), changing a written scenario.

11. New design direction (feature 37, 8.6): Phase 2 (the guideline's line) is on `dev`, accepted by the
    owner 23 Dec 2026. Phase 3 (push the land up, DD-V to DD-AB) done on `dev`, waiting for the owner on
    the preview (8.4 item 47); Phase 4 (the looks and CPG colours) next:
    the looks of Skills and Mentoring are chosen before Phase 4 (8.3).
12. Draw up the dose (feature 38, `docs/draw-up.md`): built on `dev` 22 Dec 2026, the owner's
    preview notes 23 Dec (DU-I, DU-J, Z24, Z25); waiting for the owner on the preview (8.4 item 44) and "release".

Open owner questions: 8.3 (features 37 and 30).
