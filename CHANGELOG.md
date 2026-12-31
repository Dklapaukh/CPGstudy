# Change log

Newest first. One entry of at most two lines per change; the detail is in `docs/` and the git
history. Entries before 19 Nov 2026 name README sections; each is now a file in `docs/` (see the README list).

## Unreleased

- 2027-01-01: Guideline quiz: a heading question that ends in a colon shows the lines under it (GQ-H); no oral steroid question beside the steroid
  one, in asthma and COPD (GQ-I).
- 2027-01-01: Guideline quiz: "Under which headings does this guideline give this instruction? Tick all that apply" (GQ-E, GQ-F). 177 questions, up
  from 82, 50 of them as the owner answered (GQ-G). A PDF update that changes one of these guidelines waits for the owner.

## Release 2026-12-29, fourth (walkthrough; scenario runs as requests; notifications offered; fairer Guideline quiz)

- 2026-12-29: The installed app offers notifications once, just after signing in, or as it next opens for people already signed in (NT-H,
  `docs/notifications.md`). The phone's Back works after signing in from the demo.
- 2026-12-29: A walkthrough of the app, offered at the top of the demo ("New here? Take the tour"): nine cards with real screens, ending in Get the
  app (feature 60, WT-H, `docs/walkthrough.md`).
- 2026-12-29: The walkthrough's cards say about half as much, and the flashcards card names spaced repetition (WT-G).
- 2026-12-29: Verbal scenarios: a run for someone else is sent to them by name or email, and goes in their record once they add it, in place of
  the 6-letter run code (feature 58, CS-I, CS-J, `docs/custom-scenarios.md`). Needs a database change.
- 2026-12-29: Guideline quiz: "Which situation is this action for?" is no longer asked when another situation is right too (113 of 195 left
  out, GQ-B); a guidelines update that brings unchecked ones waits for the owner (GQ-C, `docs/guideline-quiz.md`).

## Release 2026-12-29, third (scores are private; flashcards learnt at 21 days; OPA and NPA pictures)

- 2026-12-29: Scores are private: mentors, managers and the owner see what was done, never a quiz score or scenario rating; the demo, the start of
  each activity, Settings and the privacy page say so (feature 59, MV-T, MV-U, `docs/manager.md`). Needs a database change.
- 2026-12-29: The manager page counts a flashcard as learnt once it comes back 21 or more days later, not 1 (MV-V); the OPA and NPA
  pictures are on the skill cards (SK-CV).

## Release 2026-12-29, second (Draw up the dose: medicine and saline, route tag, either hand; the old site retired)

- 2026-12-29: The old site on GitHub Pages is retired, with no redirect: its publishing jobs and the code only it needed are gone;
  Cloudflare is the only place the app is published (HO-I, `docs/hosting.md`).
- 2026-12-29: Draw up the dose says how much in the syringe is medicine and how much saline, tags the route, has clear fluid (yellow
  antibiotics), and puts the magnifier clear of the hand, right or left (feature 38, DU-AE to DU-AG).

## Release 2026-12-29 (who is working on a job, first and last names, Draw up the dose by hand, OPA and NPA)

- 2026-12-29: Draw up the dose shows the ml in the syringe or given; a bag is labelled with what was put in it, and a new syringe after it is
  optional (feature 38, DU-AC, DU-AD, `docs/draw-up.md`).
- 2026-12-29: Draw up the dose: cefazolin, ceftriaxone, and adrenaline and ketamine from a bag are done by hand; hydrocortisone is no longer
  asked (feature 38, DU-W to DU-AB, `docs/draw-up.md`).
- 2026-12-28: Draw up the dose: adenosine, adrenaline, amiodarone, atropine, droperidol, magnesium and oxytocin look like the real ones, and
  the 20 ml saline is bigger than the 10 ml (feature 38, DU-U, DU-V, `docs/draw-up.md`).
- 2026-12-28: Draw up the dose is done by hand: pick a syringe marked in ml, tap ampoules onto the needle, dilute and give; each part is marked.
  Pre-filled syringes stay as they were (feature 38, DU-O to DU-T, `docs/draw-up.md`).
- 2026-12-28: Adding people to a job lists the shift working at its time first, as cards with their shift colour, from a solid button; accounts have
  first and last names, and editors go by first name (feature 57, SK-CW, SK-CX, `docs/skills-log.md`). Needs a database change.
- 2026-12-28: Skills log: oropharyngeal airway (OPA) and nasopharyngeal airway (NPA) can be logged; their pictures are drafted (SK-CV).

## Release 2026-12-28 (entries lock after 24 hours, no NHI numbers, one-tap accept, All entries' views, debrief questions)

- 2026-12-28: Editors can change the default debrief questions on the editor page; pairs with their own structure keep it (feature 56,
  MS-AO, `docs/editor.md`).
- 2026-12-28: Skills home and All entries show which entries are locked: a padlock in place of the tick, or until when one can be changed (SK-CU).
- 2026-12-27: A job shared with you can be added in one tap, on Skills or on an Android notification without opening the app (feature 55,
  SK-CT, NT-G, `docs/notifications.md`). Needs a database change and the `job-notices` sender deployed again.
- 2026-12-27: Skill tracker, All entries: a List with a heading for each day, or a Calendar of one month whose days open below it
  (SK-CS, `docs/skills-log.md`).
- 2026-12-27: Log a job and Add a debrief open from the app's icon on Android; mentors get a set-up card; Our debrief structure is a card,
  and Mentoring's plain-text controls and Download my data are outlined buttons (feature 54, SK-CR, MS-AN).
- 2026-12-27: An NHI number typed in any note stops the save until it is taken out, and is never kept in a half-written form; the
  database refuses them too (feature 53, NH-A to NH-F, `docs/nhi-block.md`). Needs a database change.
- 2026-12-27: The owner's weekly private backup of the database, locked with a passphrase, and putting one back (feature 52, BK-A to BK-D).
  Security notes: two-factor sign-in is on for Resend.
- 2026-12-27: Skills log: an entry locks 24 hours after it is first saved, then is only read or deleted; a shared job or debrief locks
  for everyone at once, your own patient details and private notes a day after it reached you (feature 51, SK-CQ). Needs a database change.

## 2026-12-27 (straight to `main`: the privacy page only, with the owner's yes)

- 2026-12-27: Privacy page: the owner's weekly private copy of the database, locked with a passphrase and kept 8 weeks (BK-A, BK-B).
- 2026-12-27: Privacy page: Resend sends the code that checks a new account's email, and keeps it in the United States for about a month (F7).
- 2026-12-27: Notes: sign-up emails and "Confirm email" are on and tested; the repository stays public (HO-H).

## Release 2026-12-26, third (shared records, private notes, shift colours, the log form's cards, compact Settings)

- 2026-12-26: Log form: a button left over on its own row, such as + Private note, fills the row (SK-CP).
- 2026-12-26: Shift colours: a "Not right" lasts whatever colour is chosen next, whoever that person confirmed waits again, and the
  owner sees who confirmed someone by email too (SK-CN).
- 2026-12-26: A shared job is one record both people add to: later notes, quotes, skills and the rest are offered to the other, and taking them
  never loses your own. New: Private notes, never shared, in an orange box with a padlock (SK-CO, SK-CP).
- 2026-12-26: Sharing: "Not mine" empties a job, and a shift colour lists people only once the
  owner, a manager or a colleague confirmed on it confirms it; someone found by email stays in your list (SK-CL, SK-CN, plan 8.9). Needs database changes.
- 2026-12-26: Notifications end on the phone at every sign-out and at a password reset; at most 30 an hour from one person; the sender gives
  up after 5 seconds and sends only to known push services (NT-E, NT-F, SEC-H).
- 2026-12-26: Log form: each skill, medicine and guideline added is a card, and Add note and Working impression are filled boxes with
  their name inside (SK-CK).
- 2026-12-26: The log form has a section for each kind of thing done, all folding, and can be pulled down (feature 50, SK-CJ). Close or
  Back on an unfinished entry asks: save it as it is, keep a draft, keep writing or delete; an empty one just goes.
- 2026-12-26: The notification switches slide as they are tapped and save behind that; the knob pulses only when saving is slow, and goes
  back if it fails. A tap moves only the switch, with no blue flash on the row (SR-M).
- 2026-12-26: Settings fits one screen: four rows open their own screens, and each kind of notification has its own switch (feature 49, SR-L,
  NT-D). Skills to keep up and clearing patient details are on the Skill tracker. Needs a database change at the release (plan 13).
- 2026-12-26: Guidelines: the section list lines up with the text in the cards above, and the rat sits on the background like the cog.
  Mentoring: "I'm a mentor" is blue and "I'm a learner" sand (plan 8.8 step 1).

## Release 2026-12-26, second (linked jobs, kept debriefs, notifications, the two Mentoring cards)

- 2026-12-26: Notes only: the owner's preview tests of features 30, 31 and 41 all passed; the release steps are in plan 8.5 item 8 (f).
- 2026-12-26: A debrief that arrives after its mentoring link was removed says so on Skills (SK-CH); a mentor's debrief notifies the
  mentee (NT-C); Start mentoring is two cards, "I'm a mentor" and "I'm a learner", that open to the code or its box (MS-AM).
- 2026-12-26: Notifications reach phones that signed up under an earlier key: the app signs them up again as it opens. The sender logs why
  a push was refused, and when its two keys are not a pair (feature 41).
- 2026-12-26: Notifications about jobs and debriefs are sent: Supabase refused the step that collects them (`take_notices`). Found on
  the preview; a test now checks for it.
- 2026-12-26: A box counts down its last 100 characters, and a comment on a guideline point stops at the room left in the notes, which
  longer comments kept from syncing (feature 48, TL-A, TL-B).
- 2026-12-26: The preview's notifications have their own key pair, apart from the live app's (`docs/supabase.md`).
- 2026-12-26: A shared job stays linked: a change is offered to the other person, and a supervisor adding it confirms it (SK-BX). A debrief
  still arrives after its mentoring link is removed (SK-BY). Notifications on the phone about shared jobs and debriefs (feature 41).
- 2026-12-26: The preview uses a test database of its own, so database changes are tried away from the live data; a test checks that
  the live app never uses it (`docs/supabase.md`).

## Release 2026-12-26 (activities work alike, unfinished rounds, clear of the keyboard, screen stays awake)

- 2026-12-26: From the owner's checks: no settings cog in activities (SR-K); Missed it and Got it show only after the answer (NV-AA); the
  phone also ticks as a piece is placed in Pick the guideline, and the tick is a little longer (MO-M).
- 2026-12-25: The checks test accessibility, tap areas, layout shift and tap speed in a real Chrome (feature 47). Faults found and fixed: blue links
  too dark in dark mode, two small tap areas, button names for voice control, a slow start to Pick the guideline.
- 2026-12-25: The five quizzes, tests and rounds work alike: Next, Check and the ratings stay in one bar at the foot, End is away from
  them, and the top link, words and tap sizes match (feature 46, NV-X to NV-Z).
- 2026-12-25: Pushing up to answer gives one light tick as a finger passes a line, on Android only (MO-M).
- 2026-12-25: A round keeps the ATP it began with; a change applies from the next one (feature 45, SR-J).
- 2026-12-25: The phone's screen stays awake while a verbal scenario or its Finish form is open, until 30 minutes without a touch
  (feature 44, SC-Z).
- 2026-12-25: Any box you write in slides up if the phone's keyboard covers it, and the guideline comment panel sits above the
  keyboard (feature 43, MO-L).
- 2026-12-25: Notes only: the owner's answers for features 43 to 47 recorded (MO-L, MO-M, SC-Z, SR-I, NV-X to NV-Z), and the plan updated.
- 2026-12-25: Notes only: how the activities differ (`docs/activity-differences.md`), and the owner's questions for features 44 to 47.
- 2026-12-25: Notes only: unfinished rounds accepted by the owner; where moving is the point, a setting that swaps to buttons is enough.
- 2026-12-25: On a job, two people can no longer each be chosen as supervised by the other for the same skill (SK-CG).
- 2026-12-25: Notes only: the UX checklist names the matching online standards and has four targets; feature 47 (automatic tests of
  them) added to the plan; notes-only changes may go straight to `main`.
- 2026-12-25: An unfinished Guideline quiz, Medicine test, Pick the guideline or Draw up the dose round is kept on the phone for 7
  days: carry on from Activities, or Keep for later when you press End (feature 42, UF-A to UF-H).
- 2026-12-25: Notes only: nine finished checks removed from the owner's list; the `linked-jobs` database change is tried on a
  test database first (plan 8.4 item 64, 8.5 item 8).
- 2026-12-25: Notes only: the plan is shorter, with the design and release-check records in `docs/design-direction.md` and
  `docs/release-checks.md`; the owner's list is regrouped, the README list grouped, and out-of-date docs corrected.
- 2026-12-25: Notes only: a UX principles checklist (`docs/ux-principles.md`) and features 42 to 46 added to the plan. The app is
  unchanged.

## Release 2026-12-25 (the log form's new look, Memorable quotes, fixes from the phone tests)

- 2026-12-25: On the log form, What you did is a row for each kind (skills, medicines, guidelines, Learn next) with what you added
  under it, and + Quote reads + Memorable quote (SK-CF).
- 2026-12-25: The log form and its search pages have an Apple-style look: divided rows with no outlines, soft buttons, date and time as
  pills, and a green Save. The questions, wording, order and saving are unchanged (SK-CE).
- 2026-12-25: Way of working only: a shorter plan, the skills log's decisions in their own file, set-up run by hand after cloning,
  and notes-only pushes skip the tests and publishing (`CLAUDE.md`). The app is unchanged.
- 2026-12-25: The log form is a tenth shorter again, with slightly wider side margins, and a Simulation no longer asks "Assessor or
  mentor"; older entries keep their answer, unshown (SK-CD).
- 2026-12-25: The checks take about 100 seconds, not 4 minutes: finished tests no longer wait on long timers, and two files run at
  once. Small changes have a shorter way of working (`CLAUDE.md`). Straight to `main`; the app is unchanged.
- 2026-12-25: The log form is about a fifth shorter, with smaller headings and less space; a note, debrief or quote box now slides up
  above the keyboard when its button is tapped (SK-CC).
- 2026-12-25: The log form is one white sheet: no boxes, dashed buttons two across to add things, Close on the left, green for what is
  chosen, and it slides up and down (SK-CB).
- 2026-12-25: The log form is plain and high contrast with the Skills slate as its only colour, and shorter: four sections, optional
  notes folded behind a plus, Save beside what is not saved yet (SK-CA).
- 2026-12-25: Memorable quotes no longer asks who said it, and opens with a plus instead of an arrow; quote marks typed inside a
  quote are kept (SK-BZ).
- 2026-12-25: The log form has a Memorable quotes section (up to five), shared with the job like notes;
  the Skills tab has a page of them all (SK-BW).
- 2026-12-25: The log form has its own clay colour and header, says what is not saved yet, and ends on an "Entry saved" screen (SK-BV).
- 2026-12-25: The demo asks for an account to save a log entry or use Learn next; reading, quizzes and scenarios stay open (GA-L).
- 2026-12-25: Removing a mentor or mentee deletes their debriefs, but the jobs stay whole in Skills and open as usual (SK-BU).
  Verbal scenarios starts with who you are running it for: you, a mentee or someone else's code (CS-H).
- 2026-12-25: The reminder tells you when this phone isn't set up for it, and turning it off is for one phone (GD-46). Back never
  ends a quiz once "End now?" shows (NV-U); Quiz settings are on the Medicines quiz's own screen (DD-AC).
- 2026-12-25: Skills log, from the owner's phone tests: today's crewmate is filled in, supervisors are marked by themselves, any
  guideline used can go, all medicines can be logged, "Not mine" tells the writer, one ask per debrief (SK-BN to SK-BT, MS-AL).
- 2026-12-24: The reminder sender in Supabase gives the new address as its contact (version 5; 8.4 item 63). No app change.

## Release 2026-12-24 (Up to Scratch, Skill tracker, mentoring in the app, Get the app, the 8.7 fixes)

- 2026-12-24: Released, at the new address uptoscratch.org.nz; the owner's last checks are done afterwards with a small group (8.7).
- 2026-12-24: On the Guidelines tab, the guidelines in an open section line up with the cards above them (GA-K); the owner's checks
  of "Get the app" on a computer, Android and an iPhone 18 are recorded (GA-J).
- 2026-12-24: "Get the app": one Install button on Android and computers, a picture guide on iPhone and iPad, new demo banner,
  sign-in and Make an account screens, and a card in Settings until it is installed (feature 40, `docs/get-the-app.md`).
- 2026-12-24: Plan: the "Get the app" flow is confirmed (GA-B), the release is a quiet one (GA-D), and opening offline works.
- 2026-12-24: Plan: "Get the app" (feature 40) now comes before the release, email confirmation after it (GA-C).
- 2026-12-24: The preview is at preview.uptoscratch.org.nz, checked there; Cloudflare no longer adds its visitor-counting script to
  the pages (HO-G). Google's sign-in page names Up to Scratch (8.4 item 52).
- 2026-12-24: The owner's dose answers: magnesium for asthma is right diluted or not, no fentanyl for RSI in Draw up the dose, atropine
  1.2 mg for organophosphate poisoning there and in the Medicines quiz, and a clearer Remutaka ketamine card (T2).
- 2026-12-24: New logo, the rat in sunnies: iPhone, Android and browser tab icons on every page, and a one-colour symbol for
  Android reminders. It is not used inside the app (feature 39, `docs/logo.md`).
- 2026-12-24: The app is named "Up to Scratch"; publishing is set for uptoscratch.org.nz and preview.uptoscratch.org.nz.
- 2026-12-24: Live: the adrenaline cardiac arrest card names arrest from anaphylaxis above 3 mg and 5 mg (T2), and a scenario
  run sent twice is saved once in the database. Only the app's files are published, so the preview opens offline (F8).
- 2026-12-24: Plan: the new name and address (Up to Scratch, uptoscratch.org.nz), its logo (feature 39) and "Get the app"
  straight after the release (feature 40, `docs/get-the-app.md`).
- 2026-12-23: Edge cases: an unfinished entry is never lost without asking, a slow debrief never takes over the screen, trying
  again after a lost reply saves once, one refused share no longer blocks the rest, and nine smaller ones (T11).
- 2026-12-23: Every dose checked against the guidelines: doses for one situation now say which (adrenaline 3 mg and 5 mg are only
  for arrest from anaphylaxis), and a medicine's second dose is never marked wrong (T2).
- 2026-12-23: Making an account with an email can ask for a code sent to it, once emails are switched on in Supabase (F7);
  Cloudflare publishing is ready and starts when the account details are saved.
- 2026-12-23: The app opens at once from the copy on the phone; a new version is fetched whole in the background and used
  the next time it opens, or from a small bar. Only the app's own files are published (F8, F22).
- 2026-12-23: Settings has Change password, Download my data and Delete my account; a mentoring partner can save the shared
  record for 30 days after the other person leaves (F23).
- 2026-12-23: Keyboard and screen reader: the focus stays put after each change and results are read out; stronger lines
  and marks in the dark (F18).
- 2026-12-23: Fonts are kept in the app, not fetched from Google; the privacy page is corrected and linked from sign-in,
  Make an account and Settings; a test keeps AI services out of the app (F9, F21).
- 2026-12-23: Clearer names and words, a study-only line on every activity, the demo notice on every tab, syringes with
  real markings, and small date, text-limit and mentor-code fixes (F17, F25, F26, F27, F39).
- 2026-12-23: Sharing: jobs and answers sent offline wait on the phone and arrive once; a bad part of a shared job is left
  out; double taps are ignored; changing a confirmed entry takes the confirmation off (F5, F19, F30, F35).
- 2026-12-23: Live database, after a locked safety copy: the owner finds everyone, only a mentor confirms, the Skill
  tracker is out of others' numbers, and limits (F6, F19, F20, F24).
- 2026-12-23: Saved data is safe with two phones, two windows, a wrong clock, a full phone or an item the database refuses;
  nothing is left for the next person after a sign-out (F29, F13, F37, F36, F33, F31).
- 2026-12-23: Half-written forms survive a reload; an entry too long says what to shorten; patient details go with an entry
  deleted elsewhere, and Settings can clear them all; the phone is asked to protect them (F11, F32, F10, F12).
- 2026-12-23: Suxamethonium is no longer used: gone from every activity and from the Skill tracker's medicines; its
  guideline page stays as in the PDF (Z27).
- 2026-12-23: A guideline update waits for the owner when a dose, number, title or the numbering changed, and marks stay
  with a renumbered guideline; the owner is emailed the editors' changes (F16, F34). Live 23 Dec 2026.
- 2026-12-23: Wrong teaching fixed: Medicine test answers checked by hand, no step of its own as a wrong card, table
  headings back, clear dose names, "Update now" always gets the new files (F1, F2, F3, F15, F38). Live 23 Dec 2026.
- 2026-12-23: Plan: an independent review of the code and plan and an edge-case test added F29 to F39, corrected the
  suggested fixes and set their order (8.7). No app change.
- 2026-12-23: Plan: reviews R1 to R10 done, 28 findings listed in 8.7 for the owner to choose from; 8.7 moved out of the
  features table. No app change.
- 2026-12-23: Plan: the agreed reviews and tests before the Cloudflare move, with an outside auditor and an edge-case
  tester (8.7); new features paused until the release.
- 2026-12-23: Skills log form: the Medicines and Guidelines headers carry the capsule and open book used for them
  elsewhere in the app (SK-BL).
- 2026-12-23: Mentoring is teal, to tell it from the Skill tracker, whose header stays charcoal (MS-AJ, SK-BM).
- 2026-12-23: Guidelines from the PDF exported 22.12.2026 (1.7, 1.11, 4.11, 12.6, 14.32): Morphine's dose cards come
  from its own page; 1.12's related stroke tile redrafted and approved (RL-BR).
- 2026-12-23: Log a Simulation: add who supervised or took part, with who did, supervised or witnessed each skill; they
  are offered their copy as on a Job (SK-BI).
- 2026-12-23: Skill tracker: each section is a block with a coloured name band, square corners throughout, sliding bars;
  Most used / Least used is a two-way toggle and Longest ago is gone (SK-BJ, SK-BK).
- 2026-12-23: Back during a round: "‹ Back" at the top left and the phone's Back both do what End does, also when it was
  opened from a guideline or Today's study (NV-T). The Settings cog has no pill; guideline rows sit in a little.
- 2026-12-23: Medicines quiz: Moving is push only; Tapping asks how sure first, then Again, Hard, Good or Easy (DD-Z).
  Guideline quiz number questions are plain buttons again (DD-AA).
- 2026-12-23: Privacy page matches the app: patient details stay on the phone, who sees the skills log and
  mentoring space, and what shift reminders keep.
- 2026-12-23: Skill tracker home: "Your log", a searchable table of medicines, skills and guidelines with a page each,
  replaces All skills and Guidelines (SK-BF); a Done date outlasts To revisit (SK-BG); review intervals, off (SK-BH).
- 2026-12-23: Push up to answer: cards for number questions, the land for how sure you are in the Medicines quiz;
  Settings › Study › Answer by, Moving or Tapping (feature 37 Phase 3, DD-H to DD-M, DD-W to DD-Y).
- 2026-12-23: Draw up the dose: real syringe sizes that fill to the top, in one pull on short phones too; the
  preparation is asked for every dose, diluted or not (DU-I, DU-J).
- 2026-12-23: Medicines quiz: the Morphine card for acute pain shows its doses; Midazolam gains one, for ICP and
  CCP (Z24, Z25).
- 2026-12-23: Plan: the agreed order (Skill tracker home, tests, Cloudflare, release) and the home's decisions so far
  (SK-BA to SK-BE); its layout is open (8.3).
- 2026-12-23: Medicine test: a wrong option never matches a right one apart from punctuation (MT-K). Guidelines tab:
  the sections are one full-width list with dividers; folding and status dots as before (DD-V).
- 2026-12-23: To revisit and Done are coloured dots and plain buttons again, as before the tick and arrow boxes (DD-U).
- 2026-12-22: After an answer in the Guideline quiz or Medicine test a strip shows the guideline's line; pull it up or tap
  it to read the page at that line (DD-N, DD-T, `src/guidelineLine.js`, `src/views/lineSheet.js`).
- 2026-12-22: Marked quiz answers carry a tick or cross box (DD-S); design decisions from prototype round 2
  recorded (DD-O to DD-R).
- 2026-12-22: New activity, Draw up the dose: choose the preparation, then pull a syringe to the adult dose;
  mixed or one medicine, misses come back, best score kept (feature 38, DU-A to DU-H, `docs/draw-up.md`).
- 2026-12-22: Choosing skills: long names such as Cricothyroidotomy and Needle chest decompression stay inside their
  cards, breaking with a hyphen only where they must (SK-AZ).
- 2026-12-22: Choosing skills: pictures for needle and finger decompression, cricothyroidotomy, ventilation, chest seal,
  stoma care and PICC line, sixteen in all (SK-AX).
- 2026-12-22: Related guidelines on medicine pages: only what their Indications and Contraindications name, as two
  groups of tiles; the 44 medicines left are drafted and approved as a group (RL-BP).
- 2026-12-22: Related guidelines card: a list with one tile reads "Finish this one to complete the <n> set".
- 2026-12-22: Docs: design prototype round 2 published (six looks), waiting for the owner (plan 8.3, 8.4 item 38, 8.6).
- 2026-12-22: Related guidelines: the owner approved the 135 drafted lists as a group; every condition guideline and
  Naloxone now show theirs (RL-BO).
- 2026-12-22: Skills log: no recent medicines on the job form; after five jobs, the three most used skills and medicines
  lead their pages as Favourites (SK-AY).
- 2026-12-22: Choosing skills: pictures for PEEP, i-gel, CPAP, intubation, BVM, IO access and the tourniquet (SK-AX).
- 2026-12-22: Working method: `skill-picture` skill and `scripts/skill-icons/` (studio, a file per device, render, add);
  seven more devices modelled from the owner's photos (SK-AX).
- 2026-12-22: Docs: design direction answers and agreed phases (DD-A to DD-N, plan 8.6); "Draw up the dose" is its own
  feature 38; no app change.
- 2026-12-22: Docs: feedback on the three design prototypes, open questions and proposed phases (plan 8.3, 8.6,
  feature 37); no app change.
- 2026-12-22: Choosing skills: realistic pictures on the Laryngoscopy and IV cannulation cards, the first of a set (SK-AX).
- 2026-12-22: Jobs take several people; each skill says who did it, their one supervisor and who witnessed it, and each
  person with an account is offered their own copy (SK-AW).
- 2026-12-22: Skill tracker: own header, used/simulated table of every skill, entry search, Guidelines page, last three
  jobs; Repeat last, the streak and the learning log gone (saved entries kept) (SK-AW).
- 2026-12-22: Mentoring is a screen of the app and opens at once, read ahead after the first screen; old links redirect;
  leaving a half-typed form asks first, and the report link shows (MS-AH, MS-AI).
- 2026-12-22: Back returns to the previous screen everywhere (NV-R).
- 2026-12-22: Renamed the Study and Skills Tracker (NV-S); Settings: "Bring back Done guidelines", Roster in Account,
  Practice targets in Study (SR-H).
- 2026-12-22: Skills is titled "Skills and techniques" (tab unchanged), with 35 techniques added from the guidelines and no
  card icons; a scenario's entry leaves out those only sometimes needed (SK-AU).
- 2026-12-21: Every Job has a folded, optional Debrief section, with "Share with" for a second person (SK-AT); fixed the
  Outcome row's overlapping text, the gap under "All medicines" and the off-centre plus on Mentoring's Debriefs card.
- 2026-12-21: Skills log: one form for jobs and debriefs, with "Add a debrief" for any second person; the search lists
  your shift colour; `shared_jobs` added to the live Supabase, everyone in the owner's team (SK-AS, 8.4 item 34 done).
- 2026-12-21: Skills log form: Outcome in line, it and How start open; switches and bars slide; medicines fill the
  page; clay edges and chosen names; no section numbers; the lesson's text in its box (SK-AS).
- 2026-12-21: Docs: skills log SK-AQ and SK-AR, behaviour checklist, plan 8.4 items 34 and 35.
- 2026-12-21: Skills log: add the second person on a Job (linked people by name, anyone by whole email, sign-up link);
  they're offered their copy and add it or not (`shared_jobs`, not yet on the live Supabase).
- 2026-12-21: Skills log Job: who did each skill; on care opens Supervised, offsider opens Mentoring; a skill you
  supervised counts as done, one witnessed as practice marked witnessed.
- 2026-12-21: Skills log form: one outlined box for every typed note ("Add note"), indications under the name with
  the guidelines' arrow, medicine and guideline searches as pages, smoother switches, "Lesson for the team?".
- 2026-12-21: Skills tab's one look: Clinical slate's colours and type with the Academic logbook's shapes;
  the other trial looks' styles removed (SK-AP).
- 2026-12-21: Skills log form in layout A: bars, switches and stacked lists, no chip rows (SK-AO); four trial
  looks for the Skills tab on the preview via `?skills-look=` (SK-AP).
- 2026-12-21: Feature 36: `run_codes` and `custom_scenarios` added to the live Supabase (plan 8.4 item 31 done).
- 2026-12-21: Feature 36 docs: `docs/custom-scenarios.md` (CS-A to CS-G), privacy page, plan 8.4 items 31 and 32.
- 2026-12-21: Feature 36: editor page "Suggested by staff": each suggested scenario opens filled in; tick its levels and
  Add to the bank (saved as `scenario|<id>` under the same id) or Not for the bank (CS-D).
- 2026-12-21: Feature 36: Verbal scenarios › Write your own: the editors' full form, an "It's made up" tick and Suggest it
  for the bank; it opens to run and is listed under Your own (CS-A; `custom_scenarios` table).
- 2026-12-20: Feature 35: batch 0 (the seven agreed worked examples in the draft format) drafted.
- 2026-12-20: Feature 35: batch 15 (chapter 1 general and operational) drafted.
- 2026-12-20: Feature 35: batch 14 (end of life and assessment; 7.2 medicines row emptied as for 14.33) drafted.
- 2026-12-20: Feature 35: batch 13 (other presentations and patient groups) drafted.
- 2026-12-20: Feature 36: anyone can run a verbal scenario for anyone: the learner shows a 30-minute code (Verbal
  scenarios › Show my code), the runner picks Save this run to › Someone else and types it (CS-B; `run_codes` table).
- 2026-12-20: Feature 35: batch 12 (mental health and consent) drafted.
- 2026-12-20: Feature 35: batch 11 (environment, bleeding and fluid loss) drafted.
- 2026-12-20: Feature 35: batch 10 (birth and pregnancy) drafted.
- 2026-12-20: Skills log (SK-AN): no Recent group on Choose skills; a medicine is its name and indication
  with an optional note, no dose, repeat, authorisation or effect.
- 2026-12-20: Feature 35: batch 9 (neurology) drafted.
- 2026-12-20: Feature 35: the drafts module is built only from committed draft files.
- 2026-12-20: Feature 35: a PDF update that removes words a reviewed list quotes only warns; the daily sync drops the list (RL-BN).
- 2026-12-20: Feature 35: editor page Related lists: batches with progress, each draft reviewed item by item (Keep, Change,
  Remove), saved as `related|<id>`; the daily sync writes agreed lists to `content/related-reviewed.*`.
- 2026-12-20: Feature 35: a guideline with a reviewed list (`content/related-reviewed.js`, empty for now) shows it in its
  Related guidelines card: labelled tiles with reasons, medicine chips, Not given and reversal lines.
- 2026-12-20: Feature 35: batch 8 (infection) drafted.
- 2026-12-20: Feature 35: batch 6 (limbs, wounds and pain) drafted.
- 2026-12-20: Feature 35: batch 7 (airway, oxygen and dissociation) drafted.
- 2026-12-20: Feature 35: batch 5 (poisoning, metabolic and behaviour) drafted.
- 2026-12-20: Feature 35: batch 2 (chest pain and shock) drafted.
- 2026-12-20: Feature 35: batches 3 (breathing and allergy) and 4 (major trauma) drafted.
- 2026-12-20: Feature 35: batch 1 (dysrhythmias) drafted: 3.7, 3.9, 3.10, 3.19, 3.11, 3.12, 3.15, 3.17.
- 2026-12-20: Feature 35: drafts split into one file per batch (`content/related-drafts/`), with
  `scripts/check-related-drafts.js` to check one file while drafting.
- 2026-12-20: Feature 35: batch drafting agreed (RL-AW to RL-AZ); first draft 3.9 in `content/related-drafts.yaml`,
  with a test that every quoted reason is still in its guideline (`scripts/relatedCheck.js`).
- 2026-12-20: Feature 35 docs: 14.33 Naloxone worked example completes the calibration set; principle 8 for medicine pages
  (Used in, few tiles, Not given in, Reverses; RL-AR to RL-AV).
- 2026-12-20: Docs for AC-J (skills-log.md, list-and-settings.md, medicine-test.md); plan 8.4 item 29 updated.
- 2026-12-20: No more job titles (AC-J): Settings asks the ATP you're studying to, which sets the Skills log's medicines
  and doses too; a Job has "Working under supervision" for the supervision steps.
- 2026-12-20: Feature 35 docs: 1.18 Analgesia for Acute Pain worked example (seven tiles); limits on lines for chips, a
  reversal line (naloxone) and medicine-use contrasts (RL-AM to RL-AQ).
- 2026-12-20: Docs for AC-E to AC-H (list-and-settings.md, skills-log.md); plan 8.3 empty; 8.4 item 29 gains the checks.
- 2026-12-20: Owner's answers to the app check: a guideline page lists its verbal scenarios (AC-F); a debrief's guidelines
  to learn go to both people's Learn next (AC-H); Graduate and Supervised use the EMT column, first role from ATP (AC-E).
- 2026-12-20: Feature 35 docs: 5.5 Poisoning from Medicines worked example (eight tiles); contraindications written
  elsewhere get a "Not given here" line (RL-AI to RL-AL).
- 2026-12-18: Docs for SK-AL, SK-AM and the app check (AC-I); four open questions from the check in plan 8.3
  (AC-E to AC-H); plan 8.4 item 29 gains the new preview checks.
- 2026-12-18: App check: Mentoring says Learn next (and its limit of 10); a verbal scenario's struggled guidelines
  prefill the Skills entry's Guidelines to learn; small wording and link-button fixes.
- 2026-12-18: Scenarios are now "Verbal scenarios" everywhere they are named (study app, Skills type, mentoring,
  manager and editor pages), to tell them apart from manikin simulations; links unchanged.
- 2026-12-18: Skills log: Guidelines used and Guidelines to learn (SK-AL), any guideline to learn alone or a used one
  too; kept with the entry and the debrief; Mentoring's buttons add them to Learn next.
- 2026-12-18: Debriefs on the Skills log form (SK-AK): saved for both, each into their own skills log, done by
  either; the other is asked for patient details; a mentor's save or Confirm confirms.
- 2026-12-18: Skills (SK-AI, SK-AJ): Focus is the only home layout, no totals; skill groups start folded, an icon
  per skill; no clinical desk; synced Additional notes on every entry.
- 2026-12-17: Feature 30 docs: SK-AF to SK-AI, plan 8.4 item 29 rewritten for the preview check.
- 2026-12-17: Skills home: three layouts to try on the preview (SK-AI): Tabs, Tiles and Focus, switched at the
  top of the Skills tab.
- 2026-12-17: Guideline lists fold by section (SK-AH; a search opens them); a learning log entry takes one or more
  domains.
- 2026-12-17: Skills medicines (SK-AG): drug names only, then the indications from the drug's own guideline; the
  doses of each route to tap.
- 2026-12-17: Skills form (SK-AF): the patient first, each patient field on one row, recent skills first on the
  skills page (off the form); logging a scenario goes back to its What next.
- 2026-12-17: Skills log additions (SK-W to SK-AE): how a skill was done, mentor skill checks, practice targets,
  your numbers, guidelines not met yet, Repeat last, an identifying-text check and an optional learning log.
- 2026-12-17: Skills log: Offsider means mentoring; skills chosen on a page of cards with icons; medicines
  searched drug first, then the indication; the Guidelines section starts folded (SK-E, SK-T to SK-V).
- 2026-12-17: Feature 30 documented (`docs/skills-log.md`, SK-L to SK-S); plan 8.5 item 7: rework the
  editor page to edit the skills list and nudge periods.
- 2026-12-17: Feature 30 built: the Skills tab, a one-screen entry form (Job, Simulation, Scenario) with
  CPG doses filled in, and a needs-attention-first tracker; scenarios offer "Log it in Skills".
- 2026-12-17: Feature 30: SK-Q1 answered, option C (SK-K): Job entries sync skills, medicines and
  guidelines; patient details stay on the phone. No app change yet.
- 2026-12-17: Feature 30 planned: skills log for jobs, scenarios and manikin practice (SK-A to
  SK-J, `docs/skills-log.md`); SK-Q1 open. No app change yet.
- 2026-12-15: Feature 35: the medicines row lists every medicine given, including oxygen and 0.9% sodium
  chloride, marked "no medicine page" where there is none (RL-AH). No app change yet.
- 2026-12-15: Feature 35: 4.4 Burns list agreed (eight tiles, "Not given here" magnesium and steroids);
  principles cut from fourteen to seven (RL-AB to RL-AG). No app change yet.
- 2026-12-15: Feature 35: 2.1 Asthma list agreed (eight tiles); "Not given here" line replaces "Don't give"
  chips; principle 12 boundary and principle 14, with evidence (RL-U to RL-AA). No app change yet.
- 2026-12-15: Feature 35: 3.14 list revised (Hypothermia and Paediatric doses added); rarity, reference
  tables, medicines row and either-guideline reasons settled, with evidence (RL-P to RL-T).
- 2026-12-14: Feature 35: 3.14 Cardiac Arrest related list agreed (six tiles) as the second worked
  example, with principles 8 to 13 (RL-I to RL-O); no app change yet.
- 2026-12-14: Feature 35 planned (reviewed related guidelines, RL-A to RL-H); no app change yet.
- 2026-12-14: Plan 8.4 item 20: no reminder sender redeploy needed; the deployed Edge Function
  already sends at the chosen shift time (GD-42, GD-43).

## Release 2026-12-14, evening (reminder time and Turn on spinner, old passcode claims ended)

- 2026-12-14: Reminder Turn on/off shows a spinner with "Turning on…"/"Turning off…" and can't be
  tapped twice (GD-45); once on, it says when the next reminder comes (GD-44).
- 2026-12-14: Old passcode claims ended (SB-P, brought forward): the old passcode step, its Settings
  button, `claim_old_passcode`, the `legacy_*` tables and the Sheet copy script are gone.
- 2026-12-14: Guideline of the day reminder: choose how long into each shift it comes, 30 min to
  4 hours (default 2), never after 23:30 (GD-42, GD-43).

## Release 2026-12-14 (Guideline of the day, Settings restyle, UX review, Related card)

- 2026-12-14: Related card: thick outline, thin tile outlines, full titles, + beside the number
  (RG-H). Guideline arrows sit level with the middle of each point (RG-G).
- 2026-12-14: Related card is white with coloured outlines, Done tiles filled and square (RG-E); a
  related ✓ fills like Done and tapping it takes the guideline off Learn next (RG-F).
- 2026-12-14: Related guidelines is a green "Up next" card: set tiles with round number chips and a
  Done ring (RG-A to RG-C). Guideline points' arrows lose their circles (RG-D).
- 2026-12-14: Guideline page: To revisit, Done and Quiz this guideline only after the text, none
  under the title (UR-U, UR-V). Paramedics get the Midazolam Eclampsia dose card (Z23).
- 2026-12-13: Theme follows the phone until chosen; AI notice only on sign-in, Settings and guideline
  pages; Scenarios level chips wrap; End is the one way out of a running quiz (UR-Q to UR-T).
- 2026-12-13: Sign-up: named "CPG Study", short Google note with "Why?", shift optional, Show on
  passwords, clearer header text in dark mode. Plain pop-ups now the app's own box (UR-M to UR-P).
- 2026-12-13: Search: a guideline found by its text shows the matching line with the words marked
  (UR-K); tapping it opens the guideline at that line, highlighted for 2 s (UR-L).
- 2026-12-13: Medicine test: a point's conditions show as "»" bullets under it (UR-I), and wrong
  answers are picked of similar length, so the longest is rarely the right one (UR-J).
- 2026-12-13: The Learn next screen has its title and the tab bar, and "Add a guideline" opens a
  picker (search or sections) to add any guideline, also when the list is empty (UR-H).

- 2026-12-13: Related guidelines add to Learn next with a small + icon (a ✓ once added); "Add all"
  is a small button by the heading (UR-G).

- 2026-12-13: A guideline's notes box stays closed behind "Add a note" until there is a note, and
  "Updated" and "Saved" show only under a note (UR-E, UR-F).

- 2026-12-13: A guideline's Review and Complete are now To revisit and Done, also under the title;
  tapping the chosen one clears it, and every change offers Undo for 5 seconds (UR-D).

- 2026-12-13: Ending a Medicines quiz session early shows a plain summary (cards done, left for later);
  the per-day amounts moved to Settings › Study, with a link from the quiz (UR-B, UR-C).

- 2026-12-13: New reminder key pair: the app's public push key is replaced; the private half is
  the `VAPID_PRIVATE_KEY` Edge Function secret (GD-E, plan 8.4 item 20).

- 2026-12-13: The app opens without signal after its first visit and can be installed: it loads
  from the internet first and uses the copy on the phone only offline or after 4 s (UR-A).

- 2026-12-13: The reminder says to tap Allow before asking; when notifications are blocked it shows
  where to allow them for your phone, then turns on by itself once they are (GD-39 to GD-41).

- 2026-12-13: Sign-up asks your practice level after your shift (it sets which medicines and doses
  you are tested on), also after a first Google sign-in (PL-C).

- 2026-12-13: Practice level (ATP) in Settings › General › Study; "Test this medicine" asks for it
  once if you never chose one, then starts the test (PL-A, PL-B).

- 2026-12-13: Settings › General in the "Clinical clean" look (SR-A to SR-F): headed cards, icon
  rows with their values, Theme and Text size buttons and an always-open Account card.

- 2026-12-13: A guideline shows "Saved" only after you change something on it, and no "press Review
  or Complete" instructions under the buttons.

- 2026-12-13: A medicine's test offers every level's test with its card count when your level misses
  cards, and offers them again under "Test again" (MT-J).

- 2026-12-13: "Test this medicine" shows at every level, offering a short or full test when the level
  misses cards; no subtitle on it or line under the guideline of the day (MT-I).

- 2026-12-13: A medicine guideline has "Test this medicine" below its notes, which starts its
  Medicine test and leads back to the guideline (MT-H).

- 2026-12-13: Guideline of the day also replaces the Guidelines tab's ring and Random button until
  done; medicines are back in, done by marking or their Medicine test (GD-37, GD-38).

- 2026-12-13: Guideline of the day takes Today's study's place until done (marked or its quiz
  finished), opens the guideline, and leaves out the medicines (GD-33 to GD-36).

- 2026-12-12: Guideline of the day built (GD-A to GD-E, GD-24 to GD-32 recorded); reminder waits for
  the owner's Supabase steps (plan 8.4 item 20).

- 2026-12-12: Guideline of the day GD-E: `push_subscriptions` table, the `guideline-reminder` Edge
  Function (same rules as the app, empty VAPID push) and its 15-minute `pg_cron` schedule.

- 2026-12-12: Guideline of the day GD-D: "Remind me during my shift" in Settings (each roster's
  shift times, part time, each weekday's shift, chosen days off at a chosen time).

- 2026-12-12: Tidy-up: the pure roster rules moved from `src/daysOffState.js` to `src/roster.js`
  (no change in behaviour), so the reminder Edge Function can use them.

- 2026-12-12: Guideline of the day GD-C: web app manifest and icons (Add to Home Screen), a
  service worker that only shows reminders, and the iPhone prompt rules.

- 2026-12-12: Guideline of the day GD-B: the card at the top of Activities (outline, Read the
  guideline, the whole quiz or "I've read it", offer or swap if reviewed lately), saved per day.

- 2026-12-12: Guideline of the day GD-A: the daily pick (06:00 NZ, shuffled runs with no repeats
  until every guideline has had its turn), the 2-week offer and the list of all 180 guidelines.
- 2026-12-12: Planned Guideline of the day (feature 33, `docs/guideline-of-the-day.md`), owner's
  decisions GD-7 to GD-23 recorded (random daily pick, reminders on chosen days off); ready to build.

## Release 2026-12-12 (whole-app check fixes)

- 2026-12-12: Whole-app check: a shared link opens its screen on a first visit; reports name every screen;
  lead-in quiz cards ("For pain:") list the lines under them; search shows Best matches first (AC-A to AC-D).

## Release 2026-12-11 (manager page: home, Command look, Set their study)

- 2026-12-11: Manager page home with cards (Team, Overall, Mentors, Reset); managers add to Learn next and
  recommend scenarios (shown atop Scenarios until run); the owner deletes accounts; Learn next holds 10 (MV-S).

- 2026-12-11: Manager page: the owner gives roles and teams on each person's page (People and roles is gone);
  the team page's Scenarios section is gone (MV-R).

- 2026-12-11: Manager page: the Command look (navy side panel, IBM Plex), sections as cards and a card per
  person on a phone; the owner sees everyone's progress (MV-O to MV-Q).

- 2026-12-11: Manager page for managers and the owner only: mentees outside the team are no longer shown and
  the mentoring space's "Full progress" link is gone; the owner can link any two people as mentors (MV-N).

## Release 2026-12-11 (custom rosters, Content Security Policy)

- 2026-12-11: Settings group "Streak days off" is now "Roster"; custom and weekday rosters tap the days on, each
  day saying On or Off as well as its colour (ST-O).
- 2026-12-11: Streak days off: custom rosters, a cycle of 2 to 16 days with the days off tapped, or days
  of the week off; sign-up offers "Custom roster (set it up later)" (ST-M, ST-N).
- 2026-12-11: Security (feature 27): a Content Security Policy in every page (scripts only from the app,
  requests only to Supabase) and a separate `npm-audit` check that warns without blocking (SEC-D, SEC-E).

## Release 2026-12-11 (mentoring space)

- 2026-12-11: Mentoring tab for everyone: with nobody linked it opens "Start mentoring" (show a code
  or type your mentor's); on the demo it says an account is needed (MS-AF).
- 2026-12-11: Mentoring: "Save a summary" makes a printable page of everything shared (not My notes);
  Remove in Settings points to it first (MS-AE).
- 2026-12-11: Mentoring: "New" on sections the other person changed since you opened them, and a dot
  on the Mentoring tab; remembered on each phone or computer (MS-AC).
- 2026-12-11: Mentoring: a run saved to a mentee adds a line to the pair's Timeline; runs opened from
  the space offer "‹ Back to Mentoring" (MS-AD).
- 2026-12-11: Continue with Microsoft taken off the preview again; sign-in stays Google or email (SB-Q).
- 2026-12-11: Mentoring: each section's icon in its own colour (MS-AB); Settings opened from it leads back to
  Mentoring, and "Update now" refreshes the mentoring page too (MS-AA).
- 2026-12-11: Mentoring: the study app's Settings cog in place of Refresh and Sign out (the space reads again on
  return); phone cards two to a row again; the Scenarios card says "N of M run" (MS-Z).
- 2026-12-11: Mentoring: Charcoal header and the Overview as phone home kept; pickers gone (MS-X).
  A form's problem no longer clears what was typed, such as a structure's rows (MS-Y).
- 2026-12-11: Mentoring: Navy kept; five header colours and three phone navigations (Overview home, Home grid,
  Menu) in place of the sliding tabs, to try on the preview (MS-W, MS-X).
- 2026-12-11: Mentoring: the Overview keeps the List look; section icons from the study app; three overall designs to
  try with "Try a design" (MS-V, MS-W).
- 2026-12-11: Faster feature chats: a session-start hook readies `dev` and packages; a `new-feature` skill; run only
  the tests being worked on while building (plan 8.5 item 6).
- 2026-12-11: Mentoring: Overview cards open their section with a "+" to add; three Overview looks to try; Scenarios
  levels and a recommended scenario; structure rows with sub-steps (MS-S to MS-V).
- 2026-12-11: Mentoring space after the owner's notes: Timeline, Scenarios and Structure sections, broad or SMART
  goals, answers to things to discuss, debrief guidelines picked and added to "to learn", slate colours (MS-L to MS-R).
- 2026-12-11: Mentoring is the third tab for anyone with a mentor or mentee, and shows on the mentoring
  page too (MS-K).
- 2026-12-11: Mentoring space (`mentoring.html`, feature 31): a shared page per mentor and mentee with goals,
  sessions, debriefs, resources, things to discuss and mentor notes; Remove now asks first (MS-A to MS-J).

## 2026-12-11 (straight to `main`; nothing changes for users)

- 2026-12-11: Tests for two phones syncing, offline changes sent when signal returns, and folding headings
  with Previous/Next (checklist items no longer by hand); plan section 14 moved into `docs/motion.md`.

## Release 2026-12-10 (subscripts)

- 2026-12-10: SpO₂, ETCO₂ and cmH₂O show their 2 in place instead of on its own line (32 guidelines); the
  PDF converter now joins subscripts and `pdf-rebuild.json` is re-recorded.

## Release 2026-12-10 (Appearance settings)

- 2026-12-10: Settings > Appearance: theme (Light, Dark, Match my phone), text size and font, under a plain
  heading instead of an accordion (MV-N).

## Release 2026-12-10 (afternoon)

- 2026-12-10: Database fix: a scenario run with a competency left blank made every upload from that phone fail
  ("cannot cast jsonb null"); scoring now skips blanks (`private.scenario_runs`).
- 2026-12-10: A mentor can run a scenario for their mentee on their own phone: Finish has "Save this run to"
  (MV-M; `add_mentee_run` added to Supabase 10 Dec). Settings groups and the mentee page are accordions (MV-L).
- 2026-12-10: Manager view person page simplified: Progress tiles, their scenarios (run, and not run yet), the
  rest under "More detail"; "open all the scenarios" removed, it showed the mentor's own (MV-K).

## Release 2026-12-10

- 2026-12-10: What next? after a scenario run also offers Run it again (SC-Y).
- 2026-12-10: Activity families get their own colour (medicines purple, guidelines blue, scenarios
  orange) on Activities and in each activity's screens; Activities rows grouped by family (NV-Q).
- 2026-12-10: Saving a scenario run now asks What next?: the next scenario up, All scenarios or
  Activities home, instead of leaving you on the same scenario (SC-Y).
- 2026-12-10: Manager view: a person's scenarios open in the study app (new tab), with a link to all
  scenarios; manager and editor pages get a "Study app" button in the header (MV-J).
- 2026-12-09: "Quiz this guideline" gets the book icon: a small tile under the title, a card like the
  Activities rows below the notes (NV-P).

## Release 2026-12-09

- 2026-12-09: General check (tests, phone screens in light and dark, ~550 random taps: no errors). Search box gets a
  screen-reader label; `npm audit fix` patches cross-spawn and minimatch (build tools only, not shipped).

## Release 2026-12-08

- 2026-12-08: Release: owner reviewed UX Phases 2 to 6 on the preview; study baseline recorded as all 0
  (plan 8.4 item 6, section 14).
- 2026-12-08: Phases 5 and 6 done: decisions GM-B, GM-C, NV-O, PG-J, CM-A, MO-J, MO-K in their docs; plan 13 and 14,
  behaviour checklist; the study baseline query is plan 8.4 item 6 for the owner.
- 2026-12-08: PDF updates merge themselves and start `checks` on `main` when `npm run check` passes and nothing is
  flagged (formatting, new or removed guidelines, practice levels); otherwise they wait (D2, plan 8.5 item 3).
- 2026-12-08: Guideline pages: the 💬 shows only on a point once it is tapped (one at a time) and on points with a
  comment; it stays reachable by keyboard and screen reader (plan 14 item 23, CM-A).
- 2026-12-08: Guideline quiz and Pick the guideline's "Change guideline": a search box over guidelines grouped by
  section, Learn next first; a tap starts it (plan 14 item 22, PG-J).
- 2026-12-08: Dropdowns look like the app's own fields (border, rounded corners, chevron, dark mode) and still open
  the phone's own picker (plan 14 item 20, MO-K).
- 2026-12-08: Activities: a "Today's study" button starts the Medicines quiz while cards wait, then a guideline quiz
  for each Learn next guideline, then a random guideline (plan 14 item 18, NV-O).
- 2026-12-08: Medicines quiz: a finish screen (the rat hops once, numbers count up, ratings, newly mastered, due
  next) and "Next:" milestones with a folded "Each medicine" list (plan 14 items 17, 19; GM-B, GM-C, MO-J).
- 2026-12-08: Security checklist: owner turned on GitHub and Supabase MFA and protected `main`; then Google MFA and
  secret scanning; the security part of the owner's list is done (plan 8.4).
- 2026-12-08: Working method (plan 8.5): `sync-dev` workflow merges `main` into `dev`; the slowest test checks every
  tick option once (10 s to under 1 s); the audit skips AU-C; owner's to-do list in plan 8.4; plan trimmed.
- 2026-12-08: Pick the guideline leaves out subheadings, lead-ins, cut-off lines, table rows and short names such as COPD
  (PG-I). Medicines quiz: no card flip, the answer only fades in (MO-I, motion sickness).
- 2026-12-08: Phase 4 done: decisions MO-E to MO-H in `docs/motion.md`, with the owner's rule of little motion while
  learning; plan section 14 and the behaviour checklist updated.
- 2026-12-08: Dragging: the card lifts, the list it will land in lights up, and it settles into place; cards moved
  with the arrows and Pick the guideline pieces glide to their new place (plan 14 item 16, MO-H).
- 2026-12-08: Marked answers: a right one pops and its ✓ is drawn, a wrong pick shakes once, then the missed answer
  pulses; after Check, cards and pieces mark one after another (plan 14 item 14, MO-F).
- 2026-12-08: Medicines quiz cards sit in a card that turns over to show the answer; the next card only fades in.
  Test verdicts and Next rise into place. Little motion while learning (plan 14 items 12, 13, MO-E).
- 2026-12-08: Every quiz shows a thin progress bar under its title that fills as you go; the "question 3 of 10"
  line stays. In the Medicines quiz an Again card is not counted as done (plan 14 item 15, MO-G).
- 2026-12-08: Working method: `ux-phase` skill runs each UX plan phase; a phase's design questions are asked
  at its start in one message; Phases 5 and 6 share one chat (plan section 14).
- 2026-12-08: Review and Complete fill with colour, Complete draws a tick; Complete offers "Add a note?", Review still
  opens the notes. Add to Learn next shows "✓ Added" and the home count bumps once (plan 14 items 10, 11). Phase 3 done.
- 2026-12-08: Motion groundwork (shared timings, one reduced-motion rule, `src/motion.js` for animating across
  redraws) and press feedback, scale 0.97 for 100 ms, on everything tappable (plan section 14 item 9).
- 2026-12-08: Pick the guideline: one box per guideline, headed by its number and name, tapped or dragged onto;
  "Change guideline" in the first box (NV-N, plan section 14 item 8). Phase 2 done.
- 2026-12-08: End on a Guideline quiz, Medicine test or Pick the guideline round with answers asks "End now?"
  with Keep going first (NV-M, plan section 14 item 7).
- 2026-12-08: The five-guideline list is called "Learn next" everywhere (was To learn, Guidelines to learn
  and queue; NV-L, plan section 14 item 6).

## Released

- 2026-12-08: Preview: work goes to `dev`, published at /CPGstudy/preview/ with its own saved data and a
  "Preview" label; `main` goes live only on the owner's "release" (`CLAUDE.md`, `checks.yml`).
- 2026-12-08: Tidy-up: removed the unused scenario theme filter, `staffRead`, a CSS class and the manager page's Sheet
  message; docs, comments and the privacy page now name Supabase, not the Sheet; plan 8.4 and security checklist updated.
- 2026-12-08: Navigation (feature 29): tab bar Guidelines · Activities; quizzes listed in Activities, Back returns there;
  "Quiz this guideline" links; jobs hidden while placeholders; `scripts/screenshots.js` for 390 px pictures.
- 2026-12-07: Settings: dark mode first, account last; review days open from a button (no turning it while
  scrolling); staff page links for roles. Manager page: owner's People and roles; Mentors under the team table.
- 2026-12-07: Removed the passcode screens, `?signin=`, the Apps Script backend (`backend/Code.gs`) and the passcode
  modes of the manager and editor pages (SB-O); the screen tests now run on the fake Supabase.
- 2026-12-06: Old passcode claims also stop at 30 wrong passcodes an hour across all accounts (SB-P); the app is
  published only after its checks pass (SEC-C). Pre-takeover accepted for now (SEC-B).
- 2026-12-06: Workflows install with `npm ci`; the database schema check runs on every push.
- 2026-12-06: Google sign-in uses PKCE, so a link can no longer sign someone in to another person's account.
- 2026-12-06: New scenario ids are at most 27 characters, so learners' run records are saved to their account.
- 2026-12-06: The study app only syncs with the account its tracker belongs to; if another signs in on the
  browser (manager or editor page), it asks to sign in again.
- 2026-12-06: A busy or failing sign-in server no longer signs people out; a forced sign-out keeps unsent changes
  on the phone until the same account signs in again.
- 2026-12-06: Notes stop at 5000 characters; a longer one stays queued with a warning instead of being dropped.
- 2026-12-06: Medicine test: a point with conditions under it is asked whole, one condition per line
  (MT-G; 9 points across 7 medicines were cut off). UX plan Phase 1 done.
- 2026-12-06: UX and microinteractions plan added (plan section 14, feature 28); section 13 shortened;
  no shortened quizzes (UX-A); Phases 2 to 6 wait for the owner's OK on screenshots.
- 2026-12-06: "Forgotten your password?" is a link: it emails the owner who needs a reset, with the steps (SB-N).
  The owner's by-hand checks and the first edits-sync from Supabase passed.
- 2026-12-05: Security Advisor checked: only expected notes, plus leaked password protection (Pro plan only, SB-M);
  schema unchanged. SB-L confirmed until 5 Jan 2027. Owner's by-hand checks listed in `docs/supabase.md`.
- 2026-12-05: Switch-over: `SUPABASE_SIGN_IN_FOR_EVERYONE` is `true`, so everyone signs in through Supabase (SB-I).
- 2026-12-05: Google buttons show Google's "G"; `?signin=passcode` stays as a way back after the switch-over (SB-L);
  the final copy (with Edits) made from the four tabs.
- 2026-12-05: Sign-in screens: one white "Continue with Google", one green email button, text links between screens;
  a passcode with nothing saved says so; the demo banner says "I already have an account".
- 2026-12-05: SB-K: Google keeps showing the Supabase address, with the note; a custom domain later if the app earns.
- 2026-12-05: A note under each Google button says Google will show the Supabase address and that it's safe.
- 2026-12-05: Supabase manager, editor and mentor parts and the owner's password reset (run `supabase/schema.sql`
  again); sign-in refusals now show; the copy script also copies the Edits tab.
- 2026-12-05: Supabase sign-in built (Google or email, name and shift, old passcode step, syncing) behind
  `?signin=supabase` (SB-I); `scripts/sheet-to-supabase.js` copies the Sheet.
- 2026-12-05: Database helpers moved to a private schema after the Security Advisor check; run `supabase/schema.sql` again.
- 2026-12-05: Supabase database written (`supabase/schema.sql`: tables, privacy rules, history, mentors, old passcodes) and checked.
- 2026-12-05: Privacy page (`privacy.html`), needed by Google sign-in and the NZ Privacy Act.
- 2026-12-05: Sign-in decided (SB-H): Google, plus email and password; mentors linked by a one-time code.
- 2026-12-05: Microsoft sign-in dropped for personal email (SB-G); its test page removed.
- 2026-12-04: Sign-in test page (`signin-test.html`) to check work Microsoft sign-in through Supabase before building it.
- 2026-12-04: Supabase project created (Sydney); its address and publishable key are in `src/constants.js`, not used yet.
- 2026-12-04: Backend redeployed by the owner (read-only demo now on the server). Microsoft sign-in to be tested directly (SB-F).
- 2026-12-03: **Scenarios as levels** (SC-X): learners see Level 1 to 5 (editors keep practice levels) and at most
  two scenarios not yet run, the benchmark set first; done ones folded; no full list.
- 2026-12-03: **Simpler Scenarios list** (SC-W): Level and Theme dropdowns, Complexity and Patients (Single, Multiple)
  chips; Delegation is no longer a tag; a level shows its benchmark set first, then all else that suits it.
- 2026-12-03: **MFA how-to** (`docs/security.md`): plain steps for MFA, protecting `main` and secret
  scanning; now step 0 of the Supabase steps.
- 2026-12-03: **Security checklist** (feature 27, SEC-A, `docs/security.md`): planned, after the
  Supabase move.
- 2026-11-29: **Read-only demo and shift at sign-up** (C8, ST-L; backend, deploy needed): demo marks are never
  kept or uploaded; Make an account asks for the shift; days off up to 25 at a time.
- 2026-11-29: **Streak days off** (ST-J, ST-K): Settings > General sets a 4:4 shift or 3:3 cycle day and marks leave;
  days off neither add to nor break the streak. Supabase move planned (`docs/supabase.md`).
- 2026-11-28: **Anonymised jobs, Option C** (AJ-L; backend, deploy needed): the app holds no job data; the Quiz button and Add
  a job link open SharePoint and a work form (placeholder URLs); Add a job form, job sections, Drive code and photos removed.
- 2026-11-28: **Faster syncs** (backend, deploy needed): lock only for writes, a save reads the Data tab once
  and batches writes, load/save take `since` (the app sends its newest t); unused SCENE_LOADS removed.
- 2026-11-27: **Jobs kept in Drive** (AJ-K): a subfolder per job with photos, data and a Google Doc (backend,
  deploy needed); per-patient Assessment (10,000) and Follow up; long boxes 2,000; counter at 500 left.
- 2026-11-27: **Anonymised jobs**: each learning-point line is its own lesson; no presentation or scene load
  tags on jobs; "What happened next" without "(for the mentor)".
- 2026-11-27: **Add a job form**: History up to 1800 characters and Assessment up to 800; a scenario's
  story now keeps up to 4000 (other boxes stay at 2000).
- 2026-11-27: **Add a job form**: the photo button says "Add a photo" (it opens the phone's picker, which may not offer the camera).
- 2026-11-26: **Add a job form**: Follow up box after Guidelines used; BP as two ordinary vitals (BP sys, BP dia),
  three vitals to a row; no example text in Dispatch notes; History keeps an anonymity reminder.
- 2026-11-26: **Anonymised jobs** intro shortened: "Interesting jobs staff went to, anonymised. Can be used as ideas for scenarios."
- 2026-11-26: **Add a job form** (AJ-J): Dispatch notes, History and Assessment boxes; no presentation,
  scene load or debrief points; number pad for vitals; guideline search; Learning points; Send.
- 2026-11-26: **9 new Complex scenarios** (Claude's drafts, 0 reviews): 4 for ICP (one also for Paramedic)
  and 5 for Paramedic, one per rung of the complexity ladder or more. 49 scenarios.
- 2026-11-26: **Anonymised jobs** (Quiz tab, editor page; AJ-A to AJ-I). Approved staff jobs go to a sixth
  Quiz button with lessons learnt and recording links, not to Scenarios; Add a job link moved there.
- 2026-11-26: **Benchmark sets** (Scenarios list and editor page, SC-L). 5 scenarios per learner
  level in a Benchmark set dropdown; editors change them in their own section. ICP on after-the-party.
- 2026-11-26: **Competency ratings** (debrief, manager page, backend; SC-R). Six competencies rated every
  run, the learner's level saved; outcomes shown as "What this scenario emphasises". Redeploy.
- 2026-11-26: **Ways to vary it** (scenario screen and editor page, SC-N). 109 variation cards,
  drafted from the review notes, folded for the mentor; editors change them one per line.
- 2026-11-26: **Scenario levels and openings** (app, SC-O, SC-P). "Presentation" is now Common,
  Undifferentiated or Complex; every scenario re-tagged and given a new opening and facts to give.
- 2026-11-26: **16 scenarios rewritten** (content, SC-P). The 7 marked Small changes and every
  in-line comment: new openings, "give if asked" facts, CPG-correct medicines and destinations.
- 2026-11-26: **"Give if asked" facts** (scenario screen and editor page, SC-P). An optional,
  folded mentor list under the story for what the learner should find out by asking.
- 2026-11-26: **Scenario editing back on** (editor page, SC-U). Level 2 named Undifferentiated
  presentation; the levels ticked in reviews are now in `content/scenarios.js`.
- 2026-11-26: **Scenario design decided** (no app change; SC-N to SC-T). Three levels, new openings,
  variation cards in place of the generator (`docs/scenario-variations.md` replaces the generator doc).
- 2026-11-26: **Daily copy fixed** (test only). A scenario test now allows the "Suits …" pill that
  editors' levels add, which had failed edits-sync on 25 and 26 Nov.
- 2026-11-25: **Scenario editing paused** (editor page only, SC-M). `SCENARIO_EDITING_ENABLED`
  hides scenario edit controls and blocks scenario saves; reviews and comments unchanged.
- 2026-11-24: **Lookup commands** (no app change). `npm run guideline` and `npm run scenario`
  print one guideline or one scenario with its reviews; `package-lock.json` is now committed.
- 2026-11-24: **Guiding docs tidied** (no app change). Decisions moved from plan 8.2 to the end
  of each `docs/` file; closed plan items removed; one backend redeploy section in `backend.md`.
- 2026-11-24: **Plan: benchmark and per-level scenario sets noted** (SC-L, feature 22; no
  code change). To do once the scenarios are refined.
- 2026-11-24: **Review card: levels not ticked** (editor page only). Under "Suits these
  levels" the card now asks "How could it be changed to suit the levels not ticked?" with a
  free-text box (`otherLevels`, saved with the review only), in place of the one line per level
  at the bottom. Older `levelNotes` stay in `content/scenario-reviews.yaml`.
- 2026-11-24: **In-line comments and summary questions for scenario reviews** (editor page
  only, no redeploy needed; the app's scenario screens are unchanged). Each part of a scenario
  on the editor page (story, vitals, background, what happened next, photos, intention, debrief
  points, guidelines) has a 💬 Comment button that opens a box with that part's questions;
  suggested extra guidelines are checked against the app's list. Comments are saved per editor
  (`scenario-notes|<id>|<editor>`). The editor's view shows everything open, the intention fold
  is "Intention and debrief points", and a line says how the debrief uses them. The Review card
  ends with two short questions and one line per level ("To suit each level, change…"), says
  who is reviewing, and the page shows who has reviewed each scenario against the aim of 3
  editors. `content/scenario-reviews.yaml` gains reviewers, scenarios at 3 reviews, every level's
  notes in one place and each editor's comments. Plan 8.3 items 4 and 5 answered (A and A).
- 2026-11-24: **Reviewing scenarios and the levels they suit** (no redeploy needed). The
  editor page has a Review card under each scenario: the levels it suits (Student, Grad,
  Supervised, Paramedic, ICP), four grades (Realistic, Clinically consistent, Clear teaching
  point, Right difficulty: Poor, OK or Good), one-tap problems, an overall call and a note.
  "Save and next" opens the next one you haven't reviewed; the first screen counts them.
  Reviews are saved in the Edits tab (`scenario-review|<id>|<editor>`) and the daily copy writes
  them to `content/scenario-reviews.yaml`. In the app a scenario shows "Suits …" and the list
  gets a Suits dropdown once levels are set. New `docs/scenario-generator.md`: a design for a
  generator without AI (decision 4 in 8.3 of the plan).
- 2026-11-19: **Scenario runs count for the streak; docs brought up to date** (no redeploy
  needed). Saving a scenario run now counts today's streak day and shows the power-up, like
  every quiz (ST-I). Docs: `docs/scenarios.md` describes complexity and scene load (not levels
  1 to 5), the PEARLS debrief, outcome ratings and the score; new `docs/streak-and-stats.md`
  (streak, rat, Data tab); README intro, feature list and saved-entry table (`scenario-run-`,
  `study-streak`); behaviour checklist covers scenarios, streak, editor and Add a scenario;
  `docs/manager.md` gives the current backend version text; plan action count and status fixed;
  `streakState.js` header lists every activity that counts.
- 2026-11-19: **Longest functions split** (no behaviour change, no redeploy needed). Editor
  `render` tries one small function per screen (`ADDRESS_SCREENS`) before the home screen;
  `attachWheel` and `startCardDrag` keep their shared state in one object passed to small
  helpers; `Code.gs` `handleRequest_` looks the action up in `REQUEST_HANDLERS` (own string
  keys only, so `"toString"` or `["open"]` stay a bad-action). Checked by running old and new
  side by side: 276 backend requests, card drags (drop, cancel, edge scroll, listener
  clean-up), wheel keys, taps and scrolls with saves, and every editor screen including jobs
  and drafts gave identical output. Audit rule 5 warnings: 31 to 27.
- 2026-11-19: **Docs split and backend checks** (no behaviour change, no redeploy needed). The
  README keeps the overview, structure, how to run and how data is saved; each feature's detail
  is now its own file in `docs/` (10 files), and code comments point there. `backend/Code.gs` is
  now formatted by Prettier and checked by ESLint (Apps Script services declared as globals)
  and by `npm run audit`. Lint fixes in `Code.gs`: unused `err` bindings dropped, two regexes
  written without a needless escape (same matches).
- 2026-11-19: **Code audit** (tidy-up, no behaviour change). New `npm run audit`
  (`scripts/audit.js`) reports style-guide gaps: file headers, function comments and length,
  empty catches, static inline styles, copied blocks, unused exports and CSS; `npm run check`
  fails on its errors. Fixes: shared `noteHtml`, `actionButtonHtml` and `dataIdAttr` in
  `staffPage.js` replace four copies in the editor and submit views; `quizDoses.js` uses
  `isTextBlock` instead of two inline copies (and its stray comment is back on `levelOf`);
  unused `medicinePracticeLevels` removed (tests use `medicineGrants`); `overTimeHtml` split into
  small helpers; a dead CSS selector removed; missing comments added (app and `Code.gs`).
  README: contents links and missing files in the structure table. Plan: repeated text removed.
- 2026-11-19: **Add a scenario** form (`submit.html`, linked at the end of the Scenarios list),
  with no sign-in. Fields follow the scenario format: title, optional suburb, History,
  complexity and scene load, then per patient the background, several vitals sets with a note
  each and Treatment and response; guidelines picked only from the app's list; up to 4 photos;
  What could it teach and debrief points (the intended outcomes) last. Identifying details are
  flagged before sending; photos are shrunk and re-saved (no location data). Jobs wait as
  Pending in a new `Submissions` tab (photos in a private Drive folder). On the editor page,
  **Edit and approve** opens the new scenario form filled in from the job, **Approve as it is**
  saves it unchanged, and **Reject** deletes its photos; an approved job becomes a new scenario
  (`scenario|<id>`, `added`). New scenarios may now hold a vitals note, later vitals,
  treatment and photos. The daily copy publishes only the photos a new scenario shows, into
  `content/scenario-photos/`. Backend: `scenario-submit`, `submission-photo`,
  `submission-decide`, `approved-scenarios`. **Needs the backend redeployed** (plan 8.4).
- 2026-11-19: Editor page: **create and delete scenarios.** "+ New scenario" opens a form
  (title, suburb, story, intention, complexity, scene load, outcomes, guidelines, and one to four
  patients with background and vitals); it is checked whole, saved as `scenario|<id>` with
  `added`, and changed in place afterwards. "Delete this scenario" asks once more, then deletes
  for good (a new one's edit goes; a written one is marked `deleted`). The daily copy publishes
  both, keeping a new scenario only when it is whole; the app, manager page and scenario checks
  include new scenarios and leave deleted ones out. No backend change.

- 2026-11-19: Manager view: scenario trends. The team table adds scenarios run and the average
  latest scenario score; team and person pages gain a **Scenarios** section (runs, average first
  and latest scores, how many went up or down, the same by complexity and scene load, and the
  guidelines most often struggled with); a person page lists each scenario with first, latest
  and change in score; Over time gains an average scenario score chart. The backend sends run
  times, ratings and struggled guideline ids (never debrief notes) and logs every run in History
  with its score. **Needs the backend redeployed** (README, Manager view, step 4).

- 2026-11-19: Scenarios: the five levels are replaced by two filters, **complexity**
  (Straightforward, Common presentation, Complex or atypical) and **scene load** (Single
  patient, Delegation, Several patients); all 40 scenarios are re-tagged (`complexity`, `load`)
  and each has three **intended outcomes**, shown in the folded intention. **Finish scenario**
  now has a PEARLS debrief guide, a rating of each outcome by how much help the learner needed
  (Not done, Talked through, Prompted, Independent), the struggled guidelines, and three notes
  (Went well, To work on, Learner's take-away). Each run gets a score (ratings as a percentage);
  the list shows the latest score and a "Your progress" fold by complexity and scene load, and
  the scenario's Debriefs fold shows the scores of the last runs. The editor page edits the
  complexity, scene load and outcomes. Runs saved before keep their note.

- 2026-11-19: Scenarios list: the six level chips (All, Level 1 to 5) now share one row, each
  naming its level in a tooltip, and the theme chips are replaced by a Theme dropdown.

- 2026-11-19: Scenarios, part two. 30 new scenarios (40 in all): paediatrics, obstetrics,
  mental health, respiratory, toxicology, rural and long transport, and more at levels 4 and 5.
  The list has level chips and theme chips; themes come from each scenario's guideline
  sections, and Rural from a new `rural` field. "Add all to queue" is replaced by **Finish
  scenario**: tick the guidelines the learner struggled with (added to Guidelines to learn),
  write a debrief note, and the run is saved in the tracker (`scenario-run-<id>`, no backend
  change). The list shows when each scenario was last run, and the scenario shows the last
  debrief. The editor page now edits scenarios too: each one is drawn as learners see it, and
  tapping any value changes it in place. Scenario edits are saved in the Edits tab under
  `scenario|<id>`, reviewed when the file changes, and copied daily into
  `content/scenario-edits.js`. The editor page is renamed "Editor".

- 2026-11-18: Scenarios, a fifth button in the Quiz choice (#scenarios). 10 hand-written
  openings in `content/scenarios.js`, grouped by level 1 to 5. A scenario (#scenario-<id>) shows
  level, title, suburb and story, then vitals in one row (GCS, RR, SpO₂, HR, BP, Temp, BGL,
  Pain), patient background, the intention (folded) and its guidelines, one row each. A
  guideline opened from a scenario has "Back to scenario"; "Add all to queue" fills Guidelines
  to learn. Nothing is saved. `tests/scenarios.test.js` checks the content.

- 2026-11-18: Plan 8.3 item 3: options for replacing the Google Sheet backend.

- 2026-11-18: Plan: the editor page, sign-up and the demo are switched on and confirmed
  working by the owner (8.4 tasks 9 and 10 done).

- 2026-11-18: Tidy-up, no behaviour change. Helpers that were written two or three times now
  live once: `escapeForPattern`, `plural` and `noteObject` (reading a settings note) in
  `logic.js`, `isTextBlock` in `quizDoses.js`, `guidelineById` in `guidelines.js`. Two unused
  CSS rules removed; script functions used only in their own file are no longer exported. Plan:
  stale mentor entries and links to the removed sections 8.5 and 8.6 fixed; section 13 cut to
  the current status (the history is here and in git).

- 2026-11-18: The Quiz tab always has the green outline (open or closed), matching the overall
  progress card.

- 2026-11-18: Light mode restyled to the "Glacier" design: a pale green-grey page with white
  cards and pills that have a soft shadow and no border, each guideline section its own rounded
  card, the Plus Jakarta Sans font and a larger 26px title. The chosen tab and filter and the
  overall progress card have a green outline; the streak count is darker orange for contrast.
  Dark mode keeps its colours but takes the new shapes (rounded section cards, pill search,
  outlined progress card, font).

- 2026-11-18: Home header: the Home tab is gone; Quiz and To learn now share the top bar with
  the streak and Settings, and the tracker name sits just below. The four Quiz choices have
  simple icons (capsule, book, clipboard, four squares).

- 2026-11-18: Medicine test, after the owner tried it: the practice level (ATP) can be chosen
  on its screen (the same setting as the Medicines quiz), and the best score per medicine and
  level is saved (`medicine-test-<medicine id>`), shown in the picker and at the end (MT-F).

- 2026-11-18: Pick the guideline, after the owner tried it: choose Two or Three guidelines at
  the start (three are rows); the others come at random from the first guideline's five related
  guidelines, never a medicine; tap the first guideline's name to pick another; drag a piece
  onto its guideline (the buttons still work) (PG-F to PG-H).

- 2026-11-18: README and plan (sections 8 and 13) describe "mastered", Pick the guideline and
  the Medicine test (GM-A, PG-A to PG-E, MT-A to MT-E). The `demo` tracker's passcode must be
  `demo` (8.4 task 10).

- 2026-11-18: New Medicine test (Quiz tab, `#medicine-test`): every topic of one medicine at
  once, as multiple choice, following the Medicines quiz's practice level. Indications,
  contraindications, cautions and adverse effects are "tick all that apply" (1 to 3 of the
  medicine's own points among other medicines' points for the same topic, 5 in all); each dose
  card, onset and duration is one line with its number blanked and four values (other values
  with the same unit, ten times or a tenth, or a wrong unit, as the guideline quiz does);
  mechanism of action is its first sentence against three others, medicine names put as "It".
  Nothing is saved but the streak day.

- 2026-11-18: New quiz, "Pick the guideline" (Quiz tab, `#pick-guideline`). Two related
  guidelines (each guideline's top related link) are named at the top; up to four pieces of
  text from each, found in only that one, come up one at a time and go in the left or right
  box. No headings, no lines naming either guideline and no version history lines; a short
  section is shown whole, a long one gives one top-level paragraph. Tap a placed piece to take
  it back; Check marks each piece and counts the streak day. Not saved, not editable.

- 2026-11-18: Medicines quiz overview shows "X of Y mastered" (a card is mastered once its
  interval is 21 days or more, `QUIZ_MASTERED_INTERVAL_DAYS`). The passcode screen says, in
  bold, "Enter code demo to take a look".

- 2026-11-18: Mentors removed, now that people make their own accounts. The app has no mentor
  screen (a mentor passcode is "not recognised"), the backend no longer reads the `Mentors`
  tab or accepts "create", and the manager page takes manager passcodes only (assigned
  trackers only). Existing trackers, including ones mentors made, work as before. Needs the
  backend redeploy (8.4 task 10).

- 2026-11-18: Demo and self sign-up. A phone that has never signed in opens on the tracker
  labelled `demo`, with a banner and a big Make an account button (and "I already have a
  passcode"). The passcode screen has the button too. Make an account asks for a name, makes a
  passcode and shows it with Copy and Start studying. The owner is emailed about every new
  account; if the email cannot be sent no account is made. Bot checks: a hidden box bots fill
  in, the form must be open 3 s, and at most 20 sign-ups an hour. New backend actions `demo`
  and `signup`; needs a redeploy and allowing email (README, "Demo and sign-up").

- 2026-11-18: Editor page: tap any text of a question (a card's question or answer, an ordering
  round's situation or one of its cards, a choice question's line or one of its choices) to
  change just that text in a box drawn in its place, then Save or Cancel (Escape cancels,
  Ctrl+Enter saves). Emptying a step or wrong answer takes it out. Changing a random wrong
  answer keeps the others shown, so they stop being random. "Edit" is now "Edit all" (the whole
  form, still where a question is left out). The quiz screens are unchanged: the shared markup
  only adds the clickable boxes when the editor page asks for them.
- 2026-11-18: Study streak: the power-up now moves like a super Saiyan transformation (no gold
  hair). The hype rat's arms are jointed at shoulder and elbow. It drops into a stance with
  elbows out and fists clenched at its hips, strains lower and shakes harder while a flickering
  glow builds, then throws its arms straight down and out with an open-mouthed shout (flash,
  shock wave, aura on at 2 s). It settles back into the stance and keeps breathing, buzzing and
  flexing every 2.4 s. The day count and Continue come in a second later than before (2.4 s and
  3.2 s). Replaces the hopping and fist pumps.
- 2026-11-17: Editor page: each question is shown as learners see it, drawn by the quiz
  screens' own markup (new shared file `src/views/quizMarkup.js`): a Medicines card turned over,
  an ordering round marked all right, a choice question with the right answer ticked. Random
  wrong answers are one example, seeded by the question id so they stay put, with a note saying
  so. The open form keeps the preview above it. No change to the app's quiz screens (same
  markup, moved) or plays (`questionStep()` builds one question as a play does).
- 2026-11-17: Study streak: the top-bar rat is now the whole rat, side on (drawn from the
  owner's reference pictures): shield sunglasses, a laryngoscope in its front paws, a blue bougie
  looping to the floor and trauma shears in a holster on a cartridge belt; sad with its head and
  ear drooping and a tear, powered up with head up and a grin. The pill is 57 by 38 px inside
  the same 40 px button. The power-up has a separate picture, the hype rat stood up with its
  shears holstered, moving the way Duolingo's mascot celebrates: it pops up, crouches, leaps with
  both arms up (flash and aura), lands with a squash and a shock wave, then keeps hopping and
  pumping one fist then the other, head bobbing and tail swishing. New file
  `src/views/ratDrawings.js`.
- 2026-11-17: Study streak: a new rat (dark fur, shield sunglasses with a speckled mint frame and
  a yellow-to-red mirror lens; no gold hair), same size in the top bar. The power-up now charges
  up with closing rings and growing shakes, then a flash, shock wave and screen shake; the
  powered-up rat bursts out in a spinning flame aura with light rays, rising sparks and a lens
  glint, and the day count ticks over from yesterday's number. On the tracker labelled `demo`,
  a double tap on the rat switches today's streak off and back on (with the power-up); a single
  tap still opens the Data tab.
- 2026-11-17: Code audit, a tidy-up with no change in behaviour. The manager and editor pages
  share `src/staffPage.js` (tab passcode, backend requests, refusal messages, warning box);
  dark mode moved to `src/theme.js`. The guideline quiz builds its list of quizzed guidelines
  once and has one shuffle. Exports used only in their own file are private. Every function has
  a short comment; the settings wheel, the app's listeners and the card drag are split into
  smaller functions. The style guide (plan section 10) is back in the plan.
- 2026-11-17: Study streak: the full-screen power-up now stays until Continue is pressed. It
  no longer closes by itself after 4.5 seconds or on a tap elsewhere on the screen.
- 2026-11-17: Editor page layout now matches the study app. The list has the app's header
  (name with Refresh and Sign out, the title, a search box) and its folding sections and rows,
  with how many questions are edited on the right; "Needs review" is a section of its own. A
  guideline opens under the app's coloured guideline header with the back link. Open sections
  stay open after a redraw. The page no longer loads `manager.css`. No change to what it saves.
- 2026-11-17: Study streak (feature 14): a rat in Pit Viper sunglasses sits in the top bar
  beside the Settings cog with the day count (same height, so the header does not grow). It is
  sad until a quiz is finished that day (a Medicines session or practice run to the end, or a
  guideline quiz); the first quiz of the day shows a full-screen power-up, and the rat stays
  powered up for the rest of the day. Settings now has General and Data tabs; Data (`#stats`,
  also opened by the rat) shows the streak, longest streak, quiz days, a 12-week grid, a rank,
  and guideline and Medicines numbers. Saved as one extra entry; no backend change.
- 2026-11-17: Editor page (feature 13): new page `editor.html` where editors (new `Editors`
  tab) change quiz questions: wording, right and wrong answers, ordering steps, or leave a
  question out. Only the edits are stored: the page saves to a new `Edits` tab, and a daily
  workflow (`edits-sync.yml`, `scripts/sync-edits.js`) copies them into
  `content/card-edits.yaml` and `.js` and pushes to `main`. Edits whose question a guidelines
  update changed are listed for review and stay live until an editor decides. Guideline quiz
  questions now have stable ids; plays are unchanged. **Needs `setup()` and a backend
  redeploy** (README, "Editor page"). Plan: ED-A to ED-E; next step is a code audit.
- 2026-11-16: Plan only: the manager view is switched on and works with the real Sheet (8.4
  tasks 1 and 8 done). No app change.
- 2026-11-16: Manager view fix. The owner's check found no passcode worked: the backend address
  the app calls still runs the code from before the manager view (it answers "stats" with
  "bad-action"), so the redeploy did not reach that address. The page now says so and how to
  redeploy, instead of "Something went wrong". Opening the backend address in a browser now
  names the version ("…version with the manager view (16 Nov 2026)"), so a redeploy can be
  checked. **Paste `backend/Code.gs` again and redeploy** (README, "Manager view", step 4).
- 2026-11-16: Medicines quiz, feature 11: with a practice level (ATP) chosen, dose cards follow
  the routes and "(… only)" indication limits of the CPG 1.1 table. Lines for a higher level
  are greyed under a label such as "ICP and CCP"; a card with no line for the level, and the
  RSI table rows below CCP, are left out. New `scripts/practice-level-review.js` lists the
  result per level; line corrections go in `content/practice-level-overrides.js`. Decisions Z18
  to Z22.
- 2026-11-16: Manager view (feature 12): new page `manager.html` for managers and mentors with
  a team table, a page per person (guidelines by section, guideline quiz scores, Medicines and
  flashcards, general numbers) and charts by week over a date range. Backend: new tabs
  `Managers`, `Assignments` and `History`; each save logs status changes and quiz scores (never
  notes); new "stats" action that returns numbers only. **Needs `setup()` and a backend
  redeploy** (README, "Manager view"). The study app itself is unchanged.

- 2026-11-16: Plan for feature 11 (ATP filter by route and indication) and its three questions
  (plan 8.3, 8.6). Red-flag questions kept (at most two a play already); rationale questions
  withdrawn. No app change.
- 2026-11-16: Medicines quiz: Practice level (ATP) setting (All levels, EMT, Paramedic, ICP,
  CCP) limits daily study and the practice list to that ATP's medicines, read from the CPG 1.1
  table. Saved with the daily limits.
- 2026-11-16: Daily PDF check: a leftover `pdf-update-<date>` branch no longer hides a new PDF
  (it skips only while a pull request is open); the pull request is assigned to the owner; new
  test run that treats today's PDF as new and opens a "TEST" pull request. Owner's answers of
  16 Nov recorded in the plan (8.3), with the check of the red-flag explanation idea. No app
  change.
- 2026-11-15: Documentation review, no app change. The plan file cut from 83 KB to its working
  rules, decisions in force, style guide and status, with new lists of open decisions, owner
  tasks and features that can fail silently (sections 8.3 to 8.5). README corrected (file table,
  `FEEDBACK_ADDRESS_PARTS`, header and Settings, a table of the extra entries, Data rows per
  tracker) and shortened. This log shortened. Deleted the duplicate `.prettierrc` and
  `.prettierignore` in `.github/workflows/`.
- 2026-11-15: Guideline quiz saves the most recent score as well as the best; both show when a
  play starts, and the most recent shows on the list row.
- 2026-11-14: Guideline page: Quiz pill beside Review and Complete (85 guidelines), an animated
  score ring at the end, and "Back to the guideline" returning to the same place. The Guidelines
  to learn list no longer shows under a guideline.
- 2026-11-14: List header tidied; Switch tracker moved to Settings; 💬 opens a comment panel
  with "Report a mistake in this point"; a guideline named in a differential diagnosis section
  ranks first in the related list.
- 2026-11-14: Settings is a cog button; filter pills stay on one line; dark mode covers the
  guideline text (coloured table cells keep their PDF colours).
- 2026-11-13: Settings screen: dark mode (this phone) and "Mark guidelines for review N days
  after they're marked Complete" (shared, entry `app-settings`). List header white with green.
- 2026-11-13: New list header with tabs Home, Quiz and To learn. The review queue is renamed
  "Guidelines to learn".
- 2026-11-13: Guideline quiz cards move by arrows or by dragging the grip. "Report a mistake or
  request" is one button under every screen; the address is kept in two parts.
- 2026-11-13: Guideline quiz (`#guideline-quiz`): ordering rounds with distractors, number
  questions and course-changing questions, all built from the content; best score saved as
  `quiz-order-<id>`.
- 2026-11-12: Marked dates on list rows (entry `marked-<id>`); the guideline page loses the
  Incomplete button; made-with-AI notice; report email links.
- 2026-11-12: Medicines quiz: "Practise one medicine" (nothing saved).
- 2026-11-12: Guideline page: status buttons and notes moved below the text. Switch tracker
  keeps the open tracker until another passcode is accepted.
- 2026-11-11: Medicines quiz by medicine: new medicines per day, a review limit, no paediatric
  doses, adult doses per indication for Adrenaline, Midazolam and Morphine. 415 cards.
- 2026-11-11: Medicines quiz (`#quiz`): flashcards built from the medicine guidelines, SM-2
  spaced repetition, progress saved as one entry per medicine.
- 2026-11-11: Review items: unique comment snippets (R4), plain-word search with a 150 ms pause
  (R8), contrast and 15 px text (R11), content checker (R13), placeholder mentor passcode
  refused (C4, needs a backend redeploy). Converter split into smaller files, same output.
- 2026-11-11: Feature 6, stage B: converter from the EAS PDF to `content/guidelines.js`, no AI.
  170 of 180 guidelines rebuild exactly; the daily pull request includes the rebuilt content.
- 2026-11-11: Feature 6, stage A: daily GitHub Action checks the EAS PDF and opens a pull
  request when the export date or a version entry changes.
- 2026-11-11: Feature 7: update banner driven by `version.json`, "Updated" tags, list footer.
- 2026-11-11: Feature 5: related guidelines (up to 5, with reasons) and the review queue (entry
  `review-queue`), built by `scripts/build-related.js`.
- 2026-11-11: Feature 4: "Random guideline" button, weighted Incomplete 6, Needs review 3,
  Complete 1.
- 2026-11-11: Feature 3: completion rings, overall and per section, replacing the progress bar.
  Section counts aligned. Backend address updated.
- 2026-11-11: Refactor, no change in behaviour: split into `index.html`, `styles/`, `content/`
  and `src/`; descriptive names; one state object; backend tidy (column map, wrong-passcode
  delay outside the lock, edit times limited to 5 minutes ahead, generic errors); checks and
  tests.
