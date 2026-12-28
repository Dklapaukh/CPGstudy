# Skills log

The Skills tab, headed "Skill tracker" (feature 30, NV-D in `docs/navigation.md`): a quick personal log of skills done,
medicines given and guidelines used, on real jobs, in scenarios and on manikins, feeding back into
study. Live since 24 Dec 2026. It is a study and currency tool, not patient documentation: every
entry is quick, and anything that only documentation needs is left out. The additions came from
a look at other logbooks (SnapMedic, the College of Paramedicine and ParaFolio CPD trackers,
CFR Skills Logbook, procedure logbooks with supervisor sign-off, entrustment scales, and
Te Kaunihera's CPD record template).

Code: `src/skillsLog.js` (pure logic, `tests/skillsLog.test.js`), `src/skillsLogState.js` (the
draft, saving, the patient details on the phone), `src/skillsEvents.js` (taps and typing),
`src/views/skillsView.js` (both screens), `content/skills-log.js` (the editable skills list, nudge periods and suggested practice
targets), `src/views/skillsHomeView.js` (the home and its pages), `src/views/skillsExtrasView.js`
(numbers, guidelines, the skills to keep up, the mentor check) and `src/skillPeople.js` (who did,
supervised and witnessed each skill, `tests/skillPeople.test.js`). Mentoring
debriefs (SK-AK): `src/debriefLog.js` (pure, `tests/debriefLog.test.js`) and `src/debriefState.js`.
Jobs with other people (SK-AR, SK-AW): `src/sharedJobs.js` (pure, `tests/sharedJobs.test.js`) and
`src/sharedJobsState.js`, behaviour in `tests/skillsShared.test.js`.
The shortcuts on the app's icon, Log a job and Add a debrief (SK-CR; Android and computers, not iPhones): `manifest.webmanifest`,
`src/appShortcuts.js`, `tests/appShortcuts.test.js`.
Behaviour: `tests/skillsTab.test.js`, `tests/skillsDebrief.test.js`; the mentoring page's Skill
checks and debriefs in `tests/mentoring.test.js`.

## Storage (SK-K, SK-R)

- Each entry is one extra entry in the `entries` table (`skill-log-` + its own id, note = JSON),
  so it syncs between the learner's phones, works offline and is private to them (the table's
  row-level security: only the learner reads or writes their entries; managers see `history`,
  which an entry never writes to). No new table or database change.
- What syncs: the type, date and time, crew position, the other people on a Job (`people`: id and
  name, `from` on whoever offered it; SK-AW), setting (Simulation; older entries may hold `assessor` too, SK-CD), each skill (its
  note as `complication`; `by`, `level`, `attempts` and `success` as they count for you; and with
  others on the Job `doers`, [who, supervisor or -1, attempts, success], and `witnesses`, as places
  in [you, ...people]), each medicine (name, indication and an optional note, SK-AN; older entries'
  doses stay in their data, unshown), each guideline used (`why` holds its note; `deviated` stays
  in older entries, unshown), the guidelines to learn (`learn`, ids, left out when none, SK-AL),
  the Additional notes (SK-AJ, up to 1000 characters, left out when empty) and the lesson for the
  team (`lesson`, the same), and memorable quotes (`quotes`, [{ text }], SK-BW).
- A Job's patient details (age band, sex, complaint, status at scene and at hospital, outcome)
  stay on this phone only (`SKILL_PATIENTS_KEY`, by account) and are lost with
  it. The demo keeps them in memory only.
- Deleting an entry empties its note (so the deletion reaches the learner's other phones) and
  forgets its patient details, on each phone (F10). While the phone holds some, a button at the
  foot of the Skills home clears them all (SR-L).
- A half-written entry, Finish form or Write your own is kept on the phone by account until saved
  (`src/keptDrafts.js`, F11). An entry over 5000 characters is not saved: the form names what to shorten (F32).

## The form (design A, SK-Q3)

Everything on one screen, `#skills-log`; the tab bar is hidden while it is open (an unfinished
entry is kept, and the Skills home offers "Finish the entry you started"). It is one white sheet (SK-CB; near-black in dark mode) laid out like a phone's own settings (SK-CE): no boxes
or outlines, bold headings, and rows about 46 px high, label left and control right, parted by hairlines. Bars, the date and time, the stepper and longer text boxes have pale fills. Slate
marks what can be tapped and the green of the Make an account form what is chosen (bars, switches, skill cards, the outcome) and Save once there is something to save; there is no other colour but red for
errors and Delete. At the top are a handle, Close on the left and "New entry" centred, which stay there, over the type switch; once that has scrolled away the
title reads "New entry · Job". The form slides up from the bottom as it opens and down as it closes (`src/views/sheetSlide.js`, `docs/motion.md`).
Its sections (SK-CJ), a wide pale band between each: The job, Patient, Skills and techniques, Medicines, Guidelines used, Learn next, Where (Simulation) and
**Notes** (debrief, quotes, additional notes, lesson). All start open; a section's name folds it (`folded` in the draft). The four kinds of thing done show how many
they hold, show each as an outlined card (SK-CK) and have a plus, which opens their search page and unfolds them; with nothing added yet, tapping anywhere on the row adds.
Notes holds what has been added, then soft filled buttons, two across: Debrief, Memorable quote, Note and Team lesson each put their box above the buttons, ready to type in, and go once it is open. An empty note has an × that
brings its button back; one with words in it stays. The bar at the foot, one row, says what is not saved yet beside Save
("Not saved yet: 2 skills, 1 medicine"; on a saved entry "No changes yet" or "Your changes are not saved yet").

**Leaving it** (SK-CJ, `src/leaveForm.js`). A new entry with nothing in it (its type, time and today's crew don't count) is dropped without asking, as is a saved
or offered one that was not changed. Close or the phone's Back on any other asks: "Save entry as it is" (left out when there is not enough to save), "Keep as a
draft", "Keep writing" or "Delete"; on a saved entry "Save my changes", "Keep my changes as a draft", "Keep writing" or "Undo my changes", which leaves the saved
entry as it was. Pulled down with a finger (`src/views/sheetDrag.js`), from its header at any time or from anywhere while it is at its top, it keeps a draft
unasked. A draft is one at a time, on the phone (`src/keptDrafts.js`), and the Skills home offers "Finish the entry you started". After Back the app steps
forward to the form again, still drawn, and asks there. A guideline opened from the form keeps the entry, unasked.

Saving shows **"Entry saved"** in the form's place (`#skills-saved`, `src/views/skillsSavedView.js`): a tick, what
was saved and who did each skill, who will be asked to add it, "Ask your mentor to confirm", "Change this entry" and Done.
Done goes where the form was opened from: Skills, Mentoring › Debriefs or the scenario's What next.

- A Job · Simulation · Verbal scenario switch; the form shows only the fields the type needs
  (SK-A; "Verbal scenario" since SK-AM).
- When (filled in, editable, SK-C). No job titles (AC-J, which replaced SK-D's Role): the
  medicines follow Settings › ATP you're studying to. A Job has On care or Offsider (SK-E) and "Add
  people on this job" (SK-AW, below).
- **Patient** first for a Job (SK-AF; see below).
- **Skills**: the Skills and techniques row opens a page of its own: a search box, the favourites (SK-AY,
  below; no Recent group since SK-AN), then the groups, folded at
  first to their name and count ("Circulation and access · 1 of 3" once one is chosen), open
  while searching or once tapped (SK-AJ). Each listed skill is a card with its
  name, with a realistic picture once it has one (SK-AX), two to a row; tap any
  number (tap again to take one out), or add one typed by name, then Done (SK-T). Then for each:
  who did it when others are on the Job (SK-AW), attempts (− and +) and Successful for each who did, and an "Add note" box (kept as `complication`). A Scenario's
  skills are "talked through", with no attempts.
- **Medicines** (Job and Scenario): those chosen; the Medicines row opens "Find a medicine" (no recent ones since
  SK-AY), a page of its own (as Choose skills, SK-AQ) that searches the drugs
  the ATP being studied to may give (the dose cards of its 1.1 column, every column's for All;
  AC-J; no retired medicine, Z27) by name only, then lists the chosen drug's indications from its own guideline's
  Indications heading (SK-AG), with "Another indication, outside the guidelines" and, for a name
  typed that matches nothing, a medicine outside the guidelines (SK-U). Each indication is matched
  to the dose cards sharing most of its words at any level (`indicationChoices` in
  `src/skillsLog.js`; routes and severity words left out, pain read as analgesia), which gives
  the guideline it links: one whose cards are another level's only is not offered; the RSI
  indications are left out (RSI is not logged by dose card). A logged medicine is its name and
  indication, with an optional free-text note ("Add note", up to 200 characters, synced; SK-AN).
  The indication shows under the name as the guidelines show a point: the "›" arrow in the drug
  guideline's colour (SK-AQ), on the form and the picker's indication list. No
  dose, route, deviation, repeat, authorisation or effect since SK-AN.
- **Favourites** (SK-AY): once five Jobs are logged, the three skills and the three medicines on
  the most Jobs lead Choose skills and Find a medicine (`favouriteIds` in `src/skillsLog.js`; a tie
  goes to the latest). Each stays in its usual place too; a search hides them.
- **Guidelines used**: open, with their count, as every section is (SK-CJ).
  Linked from the skills and medicines, plus any added by hand (the row's plus, a page of
  its own, SK-AQ); each is a link to its page with "Add to learn", which also lists it under
  Guidelines to learn (SK-AL), and an "Add note" box (in place of "Deviated?", SK-AQ).
- **Guidelines to learn** (SK-AL): listed under "Learn next" once there are some. Any guideline,
  used or not: the Learn next plus (a page of its own) searches them all, so one can be to
  learn only; a used
  one says "Used"; × takes it off. Saving puts the new ones (not those the entry already had) in
  Learn next (nothing is added otherwise, SK-I; a full Learn next is said after saving). After a
  verbal scenario, "Log it in Skills" starts with the run's struggled guidelines here (Finish
  already put them in Learn next).
- **Where** (Simulation, optional): Station training, Course or CPD day.
- **Patient** ("Optional, stays on this phone"; Job, optional; first on the form, SK-AF): each choice is
  one row, the label beside a switch: age (Child, 16–24, 25–39, 40–64, 65+; Child then asks the
  7.2 band on a second row, Years: <1, 1, 2–5, 6–10, 11–13, 14–15, SK-L), sex, chief complaint
  or working impression (a filled box, "Working impression" inside it until something is typed, SK-CK), status at scene 0 to 4, outcome (SK-M; an in-line list, SK-AS, under a row with its value that opens it, SK-CE), status at hospital only after
  "Transported to ED" or "to another facility" (SK-F). (Clinical desk called was removed, SK-AJ;
  one already saved on a phone is ignored.)
- **Debrief** (every Job, optional, SK-AT): + Debrief opens it (open
  when it already has notes): the usual three headings' boxes, and "Share with Kim" when there is a
  second person (Mentoring debriefs below). It may be all that is logged.
- **Memorable quotes** (every type, optional, SK-BW): + Memorable quote opens the first box (open
  when it already has some): up to five boxes of 200 characters. They sync, are checked for identifying text, and go with a shared job or
  debrief like the notes. Like notes, they are not enough to log by themselves. The Skills home's
  "Memorable quotes" row opens every quote, newest first; tapping one opens its entry.
- **Additional notes** (every type, optional, SK-AJ; + Note, as + Team lesson is for the lesson): a free-text box, synced with the entry and
  checked for identifying text on saving (SK-AD); it comes back when the entry is edited.
- **Lesson for the team?** (every type and debriefs, optional, SK-AQ): a free-text box whose own grey text says lessons are worth sharing with your clinical leaders and that you share them yourself (SK-AS), kept and synced like the notes (a debrief's log
  and both people's entries keep it; a second person's copy too) and checked the same way. It
  goes nowhere else: the learner shares it.
- Every typed note is the same filled box (SK-CK) ("Add note" for a skill, a medicine or a guideline);
  the box that opens a list (Outcome) has a chevron, so the two are not confused.
  Switches slide when tapped, both ways, and the raised part of every bar (type, role, age, sex, status, done by) slides to the new choice, fading in when nothing was chosen (the form is drawn afresh, so each control that changed is drawn as it was, then moved, `slideControls` in `src/skillsEvents.js`).
- Section titles have no numbers (SK-AS). The form's colours are the `--log-…` tokens in `styles/app.css`.
- The footer: "No names, NHI, addresses or dates of birth." (R12 reversed for this form only),
  Save entry, and Delete entry for a saved one (asked first).

## Locked entries (feature 51, SK-CQ)

`src/entryLock.js` (pure, `tests/entryLock.test.js`), `src/views/skillsEntryView.js`; behaviour in `tests/skillsLock.test.js`.

- An entry keeps `savedAt`, when it was first saved, and locks 24 hours after. One from before the feature has none: those all lock at
  `OLD_ENTRIES_LOCK_AT` (`src/constants.js` and `supabase/schema.sql`, set together at the release; a test checks they agree).
- "Entry saved" and an open saved entry say "You can change this until 10:20 am tomorrow." A locked one opens as a page to read
  (`#skills-entry/<id>`): what it holds, Delete and Done.
- In the Skills home's list and All entries, an unlocked entry says until when it can be changed and a locked one has a padlock (SK-CU).
- **A shared job or debrief carries its `savedAt`, so it locks for everyone at the same time.** After that no change is offered or taken in.
  Someone adding a job later corrects it as they add it, in their copy only. `addedAt`, when it reached this log, gives them
  24 hours for their own part: patient details and private notes, in a short form ("Your own part").
- A form on the screen as its entry locks can be saved once, up to an hour late. Anything later, or put away as a draft, is shown
  on the entry's page with its text to copy (`state.lateDraft`, kept on the phone with the drafts).
- What can't be done any more is not asked: "Ask your mentor to confirm", "Update yours?", a debrief's patient details. A mentor can
  still confirm what was sent before, and a supervisor who adds the job late still confirms what they supervised.
- **The database** keeps the same rule (`private.entry_locks_at`), so an older app or window can't change a locked entry: a late change
  leaves it as it was, and that phone reads it back. A change made in time and sent late is taken. A locked debrief can be confirmed or
  deleted, not changed.

## The tracker (design C, SK-J)

The Skills home, `#skills` (SK-AI, `src/views/skillsHomeView.js`), has a header of its own like
Mentoring's: "Skill tracker", + Log and Settings, no streak (SK-AW), in charcoal (SK-BM). Below it **Next up** (the skill
most worth practising, "N more due ›"), **Recent activity** (the last three jobs), **Your log** (below) and a short menu.
Each menu row opens a page with its own address, so Back returns here:

- **Worth a refresh** (`#skills/refresh`): logged skills with nothing logged of any type for 3
  months ("Nothing logged for 7 months"), then those not done on a patient for 6 months, or never
  once first logged 6 months ago, longest first, each with "Log practice" (a Simulation entry with
  that skill). Periods in `content/skills-log.js` (SK-N).
- **All entries** (`#skills/entries`): a search by skill, medicine or person (every word must match),
  a type filter, then List or Calendar (SK-CS, `src/entryDays.js` pure, `src/views/skillsEntriesView.js`). The list is newest
  first with a heading for each day, and stops after the day that reaches ten until "Show all". The calendar shows one
  month from Monday, a dot for each entry of a day (over four, a number, "×6"), today underlined; tapping a day lists its
  entries below. It opens on the newest entry found, and its arrows go from the oldest entry's month to this one.
  Tapping an entry opens it to edit or delete, or to read once it is locked.
- **Your numbers** (`#skills/stats`, SK-AA): 3 months, 12 months or All; entries per month for the
  last six months; each skill attempted on a job or a manikin (not witnessed, not talked through)
  with times, successful and first-attempt success.

**Your log** (SK-BF, `src/practiceTable.js` pure, `src/views/practiceTableView.js`) sits between Recent
activity and the menu. It states what is in the log, with no questions or advice (SK-BB):

- A search over medicines, skills and guidelines at once, results under each kind.
- Otherwise one table: Medicines · Skills · Guidelines, Most used or Least used by a two-way
  toggle (what was never used comes last in both). Columns: Jobs (last 12 months, or All time),
  Last used, and Simulated (a manikin or talked through) or, for guidelines, Reviewed.
- At first only what is in the log, up to ten; "Show all 180" lists everything.
- A **job counts once** however often a medicine was given, as repeat doses are not logged, and
  whoever on the job gave it. A skill counts when you did it, not when you only supervised or
  witnessed it. A guideline counts when it is on the job, including those its skills and medicines link.
- Each row opens the item's page (`#skills/medicine/<id>`, `#skills/skill/<id>`,
  `#skills/guideline/<id>`): its jobs, dates, when its guideline was last reviewed, a link to that, what
  a medicine was given for, and the entries it is in. Back returns to the same place on the home.
- **Reviewed** is the later of last marked Done and last quizzed (`guidelineReviewedAt`). The Done
  date is an entry of its own (`done-` + id, SK-BG).

**Review intervals** (SK-BH): `reviewIntervals` in `content/skills-log.js`, switched off (`isOn`). On, a
skill or guideline past its interval shows under Next up and Worth a refresh; a learner's own
practice target for a skill comes first. Still to settle then: who sets them, which are "rare but
critical", and adding or muting one yourself (SK-BC).

## Scenarios (SK-B, SK-Q)

After the learner saves their own scenario run (not one saved to a mentee), What next offers
"Log it in Skills": a Scenario entry with the scenario's guidelines linked and the listed skills
of those guidelines marked talked through, to remove any not covered. A skill marked
`situational` in the list is left out, for the learner to add if it came up (SK-AU).

## The skills and techniques list (SK-O, SK-AU)

`content/skills-log.js`: the non-medicine rows of the 1.1 table (laryngoscopy, PEEP, SGA, CPAP,
IO, IV, manual defibrillation, synchronised cardioversion, needle decompression, finger
thoracostomy, cricothyroidotomy, intubation, fascia iliaca block, pacing, procedural
dissociation, RSI, mechanical ventilation) and everyday skills (CPR, BVM, OPA, NPA, 12-lead ECG,
splinting, C-spine immobilisation, haemorrhage control, assisting a birth, newborn
resuscitation), then 35 techniques the guidelines describe (SK-AU: Valsalva, the birth emergencies,
relocations and so on, with a seventh group, Medical and assessment), each linked to its guideline. A skill's id never changes once used. Editors will
change the list and the nudge periods on the reworked editor page (plan 8.5 item 7).

## The people on a Job or Simulation (SK-AW, SK-AR, SK-BI)

A Simulation has the same people and parts as a Job (`canHavePeople`), under "Add who supervised or took part"; what is
said below of a Job holds for it, but for crew positions and the debrief, and everything in it counts as simulated.

"Add people on this job" opens a search, for as many people as were there (`crew_for_job`, SK-CW): those on the shift colour working at the job's own time, then the person's own
colour, mentors, mentees, manager (or the people they manage) and anyone they have found by email before, by colour, folded, or as they type a
name; anyone with an account by their whole email (`crew_person_by_email`); anyone else "by name
only"; and "Share the sign-up link" (`?signup`). Each shows on the form with ×.

**Who is working** (SK-CW, `src/crewShift.js`, `src/views/skillsPeopleView.js`): the search's title is the colour on at "When", "Red shift ·
Days"; before 06:00 it is the night shift that began the evening before, and with no time (or in the demo) it is "Add someone". It is who is
rostered, never "working now": leave, swaps and overtime are not known. Each person is a card with their confirmed colour as a dot and a word,
in the search and on the form (read again, never kept in the entry). The first person's button is solid; "Add another person" is pale.
Someone confirmed on a colour sees the names on their own and on the one working at the job's time, whatever date they type; someone not
confirmed sees no names by colour, and no colours but of people whose progress they may see.

**First and last names** (SK-CX, `src/fullName.js`): two boxes at sign-up, after Google and in Settings › your name › Your name, kept as one
name on the account. An account with one name is asked on Guidelines, "Not now" for a week (`src/nameAsk.js`). The editor page goes by the
first name alone, which its reviews are kept and published under.

Each skill then has a row per person, a select: **Not involved · Did it · Did it, supervised by …
· Witnessed it**. Several people can do a skill; each has one supervisor at most, their own attempts
and Successful. Whoever supervises shows as "Supervising", is never a witness too, and is not offered
"supervised by" the person they supervise (SK-CG). A new skill starts with the last one's people. On your own there is nothing to ask.

**Counting:** a skill you did counts as used; one you supervised needs no refresh "on a patient";
one you witnessed counts as practice for the nudges only; one you had no part in is not counted.
An entry saved before reads with its second person, or a "Crewmate".

**Saving offers each person with an account their copy** (`share_job`, one offer each, `offerId`):
the same people and skills counted as they see it (`copyFor`), medicines, guidelines, notes and the
lesson; never the patient. Saving again updates offers not yet answered; taking someone off, or
deleting the entry, takes theirs back (`unshare_job`). When one can't be sent, "Saved." says who.

**They accept first** (owner): offers show on their Skills home ("Dana logged a job with you (20
Dec). 12-lead ECG. Add it to your log?") with a dot on the Skills tab, read with the debriefs (at
most every 15 seconds). "Add to my log" adds it at once, just as it was logged (SK-CT; also on the notification,
NT-G, `docs/notifications.md`). "Check and add ›" opens it in the form to check and add their own patient
details; saving adds it. "Not mine" turns it down. An added copy is never offered on.

**A job once added stays linked, one record both add to** (SK-BX, SK-CO; `src/linkedJobs.js` pure, `tests/linkedJobs.test.js`,
`tests/skillsLinked.test.js`). Whatever either person changes or adds later (when, who was there, skills and how they went, medicines, the notes
on each, guidelines used, notes, quotes, the lesson, a shared debrief) is offered to the other: "Dana changed the job on 24 Dec. Changed:
IV cannulation, the notes. Update yours?" with "Check and update ›", which opens their own entry with the change filled in, or "Leave mine as it
is". **Taking it never loses their own additions** (`mergeTheirs`): the database keeps, as short codes, what each last took in or
turned down (`from_taken`, `to_taken`), so on any of their phones what each has added since stays and what the other took off goes. Where
both changed one thing at once, whoever logged the job is right, unless the other had seen that and changed it (`their_taken`), so two apps never go on asking
each other. With no codes (a job added in an older app) nothing is taken off, and what differs is the other's, to check. A version with nothing new asks nothing.
Taking the person off, or either deleting their entry, ends it. With three on a job, changes reach the third through whoever logged it.

**Never shared:** Private notes (`privateNotes`, up to 1000 characters, with "Only you see these", in an orange dashed box with a padlock, SK-CP), what to learn, the crew position, and the patient.
The Notes heading says who the rest is "Shared with". A pair's debrief leaves private notes out too, and each person's stay in their own entry.

**A supervisor adding the job confirms what they supervised**: "Confirmed by Dana ✓" on the learner's entry, for as long
as both entries say the same of that skill. Supervisors who logged the job themselves count the same way.

**In the database** (`trim_shared_job`, `private.kept_part`): private notes are dropped from a shared job however it is saved, as are, once it is
added, what to learn and the crew position. A copy from an app before SK-CO (no `shared: 2`) said what was written is never sent on, so only
its facts are kept. "Not mine" empties the row, both versions; saving the job again leaves it empty.

**A shift colour counts once confirmed** (SK-CL): `shift_colours` follows the roster saved in Settings (`note_shift`); a new colour waits,
and the owner (for anyone) or the person's own manager confirms it on the manager page, Shift colours (`docs/manager.md`). So can anyone
confirmed on the same colour, in Settings › Notifications and roster, by the person's whole email (SK-CN, `src/shiftColourState.js`,
`confirm_on_my_shift`); the owner sees who did. A No from the owner or a manager lasts, through any change of colour, until one of them
confirms it (`private.shift_refusals`); whoever that person had confirmed waits again. Both people must be
confirmed on it. `found_people` holds who each person has found by email: in their list from then on, not the other way round.

The database (`supabase/schema.sql`): `shared_jobs`, one row per offer, read by both people, changed
only by its functions: `body` the writer's version, `to_body` the other person's (`keep_shared_job`), a version
number for each, and the newest each has dealt with (`see_linked_job`). `linked_jobs` reads them.

## Mentor skill checks (SK-AE)

A saved Job or Simulation entry with skills has "Ask your mentor to confirm": with one mentor it
is sent at once, with several the learner picks one. It becomes a `skill_check` item in the
pair's mentoring space (`mentoring_items`, no access rule changed) holding the date, type
and each skill's name, level, attempts and success; never the patient. The entry keeps
`checkSent`; the Skills home reads the checks once per account and shows "Sent to your mentor" or
"Confirmed by your mentor ✓". The mentor confirms under Skill checks in the Mentoring tab
(`docs/mentoring.md`).

## Mentoring debriefs (SK-AK)

There is one form (SK-AS): a debrief is the Job form with its **Debrief** section open and shared, drawn by the same function (`renderSkillForm`), so a change to one shows in both. It goes into both people's skills logs; either of them can write it, so they log for each other.

- **"Share with Kim"** is a switch in the Debrief section of a Job with a second person, off at first (SK-AT): off, the notes stay in the writer's own log (`debriefPrivate` in the entry). On, with a **linked mentor or mentee** on a new Job it becomes a debrief of the pair, under the pair's own headings: saving puts it straight into both logs and Mentoring › Debriefs, as below, with nothing to accept. With **anyone else** (and on a Job already saved, or one offered to you) the usual three headings' notes are kept in the entry (`debriefNotes`, up to 500 characters each, to stay inside an entry's 5000) and travel with the offered copy (`shared_jobs`); they are not in Mentoring. Turning the switch off, or taking the person off, makes it a plain Job again; what was typed stays, in the writer's log only. With no second person the notes are kept the same way.

- **Opening:** "+ Add a debrief" (or "+" on the Debriefs card) and Change on a debrief in the
  mentoring space open `#skills-debrief/<new or id>/<mentor>:<mentee>` in the study app, which
  reads the pair and their debrief structure, then shows the form titled "Debrief with Kim" with Kim as the second person and the Debrief section open and shared: a Job (no type switch), your role (On care · Offsider, with no Supervised or Mentoring switch, as who mentors whom is known), and for each skill "Done by: Me · Kim" (it starts
  with whoever was on care, and follows them when that changes). How a skill was done is asked
  when the mentee did it (the doing steps; AC-J). The pair's debrief headings are a section of their own; Additional notes stay (kept in the log as `notes`, shown on the Mentoring card with the lesson). Save debrief and
  Delete debrief (asked first) lead back to Mentoring › Debriefs, or to the Skills home when
  opened from there.
- **Kept once, shared:** the debrief stays a `debrief` row in `mentoring_items` (no database
  change): `{ date, notes, guidelines, log }`, `log` being the synced Job record with who was on
  care (`onCare`), who did each skill (`by`: mentor or mentee) and the
  guidelines to learn (`learn`, SK-AL); `guidelines` are those used. Never the patient. Both
  people's entries carry both lists; saving puts the new guidelines to learn in both people's
  Learn next (AC-H: the writer's on the phone, the other's through `add_to_learn`), and the
  Mentoring card's "Add them to Learn next: Kim's · Mine · Both" adds them again for either. An older debrief's guidelines (its "guidelines to review") read as guidelines to
  learn.
- **Each person's entry:** each app keeps an entry `skill-log-d` + the debrief's id, made from the
  debrief as that person sees it: their crew position, skills they did as written, skills the
  other did as "I supervised it" (a mentor, done since SK-AQ) or "Witnessed" (a mentee, practice)
  (SK-X, SK-Y); who did what, and the notes under
  their headings (SK-BU). The app reads all the pair's debriefs when it opens,
  on coming back to it and on the Skills home (at most once a minute) and brings the entries in
  line; a debrief deleted from a pair still linked takes its entries with it, while removing the
  link turns them into plain Jobs, whole (SK-BU). A debrief saved before AC-J may hold each side's role: it is no longer shown
  or compared. In the Skills tab these entries say
  "Debrief with Kim" and open the debrief.
- **Patient details** stay on each phone (SK-K): the writer's go into their own entry; the other
  person sees "Dana logged a debrief with you … add yours?" on the Skills home, with a dot on the
  Skills tab, until they add them ("Add patient details ›" opens the debrief) or tap "Not
  needed". Saving only patient details changes nothing shared.
- **Mentor confirmation (SK-AE):** a debrief counts as confirmed when the mentor saved it last
  (the database sets who changed it, so a mentee cannot confirm their own): one the mentor writes
  or saves is confirmed; one the mentee writes or changes waits, and the mentor confirms it with
  Confirm on its card or by saving it. The mentee's entry then shows "Confirmed by your mentor ✓".
- Older debriefs (notes and guidelines only) open in the form with their date, notes and
  guidelines, and join the skills logs once saved there.

## Practice targets (SK-Z)

A page of the Skill tracker (`#skills/targets`, SR-L; in Settings before), on screen "Skills to keep up" since 25 Dec 2026 (the owner: "practice targets"
reads as if it were about the activities). Off until the learner sets one: every listed skill with Off
or every 1, 2, 3, 6 or 12 months, the suggestion marked (`practiceTargets` in
`content/skills-log.js`). Practice is anything but talking it through. A target due (or never
practised) comes first under Worth a refresh. Kept in the learner's settings entry
(`skill-log-settings`, synced).

## The identifying-text check (SK-AD)

An NHI number (ABC1234) stops the save (`docs/nhi-block.md`). Saving an entry whose text looks like one with a space (ABC 1234), a date, a date of birth, a phone number, a title and
name ("Mrs Smith") or a street address asks first: "Go back and change it" or "Save anyway".

## Learning log (SK-AB): taken out for now

Out of the app since SK-AW ("remove the learning log for now"). Entries saved in it (type
`learning`) and its target stay in the learner's account, unshown; the code is in git history before
22 Dec 2026 (`src/learningLog.js` and the files beside it).

## After a verbal scenario

After saving a Scenario entry made from "Log it in Skills", the learner is back on the
scenario's What next, which says "✓ Logged in Skills" (SK-AF).
Every guideline list in the app (this form, Learn next, the quizzes) shows its
sections folded, with a count; a search, Learn next and the current choice's section open
(SK-AH).

## Still planned

- The skills list, nudge periods and suggested targets on the reworked editor page (8.5 item 7);
  practice targets possibly set by a manager later (SK-Z).
- Possible later: a push reminder when a practice target falls due (needs the reminder sender
  changed); certificate photos (would need storage, SEC-F).

## Decisions

In their own file, `docs/skills-log-decisions.md`: search it for a code (SK-) when a decision is in question.
