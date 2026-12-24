# Skills log

The Skills tab, headed "Skill tracker" (feature 30, NV-D in `docs/navigation.md`): a quick personal log of skills done,
medicines given and guidelines used, on real jobs, in scenarios and on manikins, feeding back into
study. **Built on `dev` 17 Dec 2026, with the additions SK-W to SK-AE the same day; waiting for
the owner on the preview.** It is a study and currency tool, not patient documentation: every
entry is quick, and anything that only documentation needs is left out. The additions came from
a look at other logbooks (SnapMedic, the College of Paramedicine and ParaFolio CPD trackers,
CFR Skills Logbook, procedure logbooks with supervisor sign-off, entrustment scales, and
Te Kaunihera's CPD record template).

Code: `src/skillsLog.js` (pure logic, `tests/skillsLog.test.js`), `src/skillsLogState.js` (the
draft, saving, the patient details on the phone), `src/skillsEvents.js` (taps and typing),
`src/views/skillsView.js` (both screens), `content/skills-log.js` (the editable skills list, nudge periods and suggested practice
targets), `src/views/skillsHomeView.js` (the home and its pages), `src/views/skillsExtrasView.js`
(numbers, guidelines, the targets in Settings, the mentor check) and `src/skillPeople.js` (who did,
supervised and witnessed each skill, `tests/skillPeople.test.js`). Mentoring
debriefs (SK-AK): `src/debriefLog.js` (pure, `tests/debriefLog.test.js`) and `src/debriefState.js`.
Jobs with other people (SK-AR, SK-AW): `src/sharedJobs.js` (pure, `tests/sharedJobs.test.js`) and
`src/sharedJobsState.js`, behaviour in `tests/skillsShared.test.js`.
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
  forgets its patient details, on each phone (F10). Settings › Account › Patient details clears them all.
- A half-written entry, Finish form or Write your own is kept on the phone by account until saved
  (`src/keptDrafts.js`, F11). An entry over 5000 characters is not saved: the form names what to shorten (F32).

## The form (design A, SK-Q3)

Everything on one screen, `#skills-log`; the tab bar is hidden while it is open (an unfinished
entry is kept, and the Skills home offers "Finish the entry you started"). It is one white sheet (SK-CB; near-black in dark mode): no boxes
round sections, which large headings and white space keep apart, and an edge of at least 3:1 round everything that can be filled in. Slate
marks what can be tapped and the green of the Make an account form what is chosen (bars, switches, skill cards, the outcome); there is no other colour but red for
errors and Delete. The header is Close, then "New entry", and stays at the top, over the type switch; once that has scrolled away the
title reads "New entry · Job". The form slides up from the bottom as it opens and down as it closes (`src/views/sheetSlide.js`, `docs/motion.md`).
Four sections: The job, Patient, **What you did** (skills, medicines, guidelines, Learn next) and **Notes** (debrief, quotes, additional notes,
lesson). The last two hold what has been added, then dashed buttons, two across: + Skill, + Medicine, + Guideline and + Learn next each open a search page;

- Debrief, + Quote, + Note and + Team lesson each put their box above the buttons, ready to type in, and go once it is open. An empty note has an × that
  brings its button back; one with words in it stays. The bar at the foot, one row, says what is not saved yet beside Save
  ("Not saved yet: 2 skills, 1 medicine"; on a saved entry "No changes yet" or "Your changes are not saved yet").

Saving shows **"Entry saved"** in the form's place (`#skills-saved`, `src/views/skillsSavedView.js`): a tick, what
was saved and who did each skill, who will be asked to add it, "Ask your mentor to confirm", "Change this entry" and Done.
Done goes where the form was opened from: Skills, Mentoring › Debriefs or the scenario's What next.

- A Job · Simulation · Verbal scenario switch; the form shows only the fields the type needs
  (SK-A; "Verbal scenario" since SK-AM).
- When (filled in, editable, SK-C). No job titles (AC-J, which replaced SK-D's Role): the
  medicines follow Settings › ATP you're studying to. A Job has On care or Offsider (SK-E) and "Add
  people on this job" (SK-AW, below).
- **Patient** first for a Job (SK-AF; see below).
- **Skills**: + Skill opens a page of its own: a search box, the favourites (SK-AY,
  below; no Recent group since SK-AN), then the groups, folded at
  first to their name and count ("Circulation and access · 1 of 3" once one is chosen), open
  while searching or once tapped (SK-AJ). Each listed skill is a card with its
  name, with a realistic picture once it has one (SK-AX), two to a row; tap any
  number (tap again to take one out), or add one typed by name, then Done (SK-T). Then for each:
  who did it when others are on the Job (SK-AW), attempts (− and +) and Successful for each who did, and an "Add note" box (kept as `complication`). A Scenario's
  skills are "talked through", with no attempts.
- **Medicines** (Job and Scenario): those chosen; + Medicine opens "Find a medicine" (no recent ones since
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
- **Guidelines used**: once there are some, folded to one line, "Guidelines used · 2", which opens it (SK-V); adding one by hand opens it too (SK-CB).
  Linked from the skills and medicines, plus any added by hand (+ Guideline, a page of
  its own, SK-AQ); each is a link to its page with "Add to learn", which also lists it under
  Guidelines to learn (SK-AL), and an "Add note" box (in place of "Deviated?", SK-AQ).
- **Guidelines to learn** (SK-AL): listed under "Learn next" once there are some. Any guideline,
  used or not: + Learn next (a page of its own) searches them all, so one can be to
  learn only; a used
  one says "Used"; × takes it off. Saving puts the new ones (not those the entry already had) in
  Learn next (nothing is added otherwise, SK-I; a full Learn next is said after saving). After a
  verbal scenario, "Log it in Skills" starts with the run's struggled guidelines here (Finish
  already put them in Learn next).
- **Where** (Simulation, optional): Station training, Course or CPD day.
- **Patient** ("Optional, stays on this phone"; Job, optional; first on the form, SK-AF): each choice is
  one row, the label beside a switch: age (Child, 16–24, 25–39, 40–64, 65+; Child then asks the
  7.2 band on a second row, Years: <1, 1, 2–5, 6–10, 11–13, 14–15, SK-L), sex, chief complaint
  or working impression (one outlined box, "Working impression", SK-AQ), status at scene 0 to 4, outcome (SK-M; an in-line list, SK-AS, under a box that opens it, SK-CB), status at hospital only after
  "Transported to ED" or "to another facility" (SK-F). (Clinical desk called was removed, SK-AJ;
  one already saved on a phone is ignored.)
- **Debrief** (every Job, optional, SK-AT): + Debrief opens it (open
  when it already has notes): the usual three headings' boxes, and "Share with Kim" when there is a
  second person (Mentoring debriefs below). It may be all that is logged.
- **Memorable quotes** (every type, optional, SK-BW): + Quote opens the first box (open
  when it already has some): up to five boxes of 200 characters. They sync, are checked for identifying text, and go with a shared job or
  debrief like the notes. Like notes, they are not enough to log by themselves. The Skills home's
  "Memorable quotes" row opens every quote, newest first; tapping one opens its entry.
- **Additional notes** (every type, optional, SK-AJ; + Note, as + Team lesson is for the lesson): a free-text box, synced with the entry and
  checked for identifying text on saving (SK-AD); it comes back when the entry is edited.
- **Lesson for the team?** (every type and debriefs, optional, SK-AQ): a free-text box whose own grey text says lessons are worth sharing with your clinical leaders and that you share them yourself (SK-AS), kept and synced like the notes (a debrief's log
  and both people's entries keep it; a second person's copy too) and checked the same way. It
  goes nowhere else: the learner shares it.
- Every typed note is the same outlined box ("Add note" for a skill, a medicine or a guideline);
  the box that opens a list (Outcome) has a chevron, so the two are not confused.
  Switches slide when tapped, both ways, and the raised part of every bar (type, role, age, sex, status, done by) slides to the new choice, fading in when nothing was chosen (the form is drawn afresh, so each control that changed is drawn as it was, then moved, `slideControls` in `src/skillsEvents.js`).
- Section titles have no numbers (SK-AS). The form's colours are the `--log-…` tokens in `styles/app.css`.
- The footer: "No names, NHI, addresses or dates of birth." (R12 reversed for this form only),
  Save entry, and Delete entry for a saved one (asked first).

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
  type chips, newest first; tapping one opens it to edit or delete.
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
dissociation, RSI, mechanical ventilation) and everyday skills (CPR, BVM, 12-lead ECG,
splinting, C-spine immobilisation, haemorrhage control, assisting a birth, newborn
resuscitation), then 35 techniques the guidelines describe (SK-AU: Valsalva, the birth emergencies,
relocations and so on, with a seventh group, Medical and assessment), each linked to its guideline. A skill's id never changes once used. Editors will
change the list and the nudge periods on the reworked editor page (plan 8.5 item 7).

## The people on a Job or Simulation (SK-AW, SK-AR, SK-BI)

A Simulation has the same people and parts as a Job (`canHavePeople`), under "Add who supervised or took part"; what is
said below of a Job holds for it, but for crew positions and the debrief, and everything in it counts as simulated.

"Add people on this job" opens a search, for as many people as were there: the person's mentors,
mentees, manager (or the people they manage) and their shift colour (`crew_people`) as they type a
name; anyone with an account by their whole email (`crew_person_by_email`); anyone else "by name
only"; and "Share the sign-up link" (`?signup`). Each shows on the form with ×.

Each skill then has a row per person, a select: **Not involved · Did it · Did it, supervised by …
· Witnessed it**. Several people can do a skill; each has one supervisor at most, their own attempts
and Successful. Whoever supervises shows as "Supervising", and is never a witness too. A new skill
starts with the last one's people. On your own there is nothing to ask.

**Counting:** a skill you did counts as used; one you supervised needs no refresh "on a patient";
one you witnessed counts as practice for the nudges only; one you had no part in is not counted.
An entry saved before reads with its second person, or a "Crewmate".

**Saving offers each person with an account their copy** (`share_job`, one offer each, `offerId`):
the same people and skills counted as they see it (`copyFor`), medicines, guidelines, notes and the
lesson; never the patient. Saving again updates offers not yet answered; taking someone off, or
deleting the entry, takes theirs back (`unshare_job`). When one can't be sent, "Saved." says who.

**They accept first** (owner): offers show on their Skills home ("Dana logged a job with you (20
Dec). 12-lead ECG. Add it to your log?") with a dot on the Skills tab, read with the debriefs (at
most once a minute). "Check and add ›" opens it in the form to check and add their own patient
details; saving adds it. "Not mine" turns it down. An added copy is never offered on.

The database (`supabase/schema.sql`): `shared_jobs`, one row per offer, read by both people, changed
only by its functions. No change was needed for several people.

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

A group in Settings › Study since SK-AW, on screen "Skills to keep up" since 25 Dec 2026 (the owner: "practice targets"
reads as if it were about the activities). Off until the learner sets one: every listed skill with Off
or every 1, 2, 3, 6 or 12 months, the suggestion marked (`practiceTargets` in
`content/skills-log.js`). Practice is anything but talking it through. A target due (or never
practised) comes first under Worth a refresh. Kept in the learner's settings entry
(`skill-log-settings`, synced).

## The identifying-text check (SK-AD)

Saving an entry whose text looks like an NHI, a date, a date of birth, a phone number, a title and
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
- Possible later: a phone notification (push) when the other person logs a debrief, in place of
  the in-app ask (needs a sender in Supabase, as the reminder has).
- Possible later: a push notification when someone logs a job with you (as for debriefs).
- Possible later: a push reminder when a practice target falls due (needs the reminder sender
  changed); certificate photos (would need storage, SEC-F).

## Decisions

- SK-A (owner, 17 Dec 2026): three entry types, Job, Scenario and Simulation (manikin).
- SK-B (owner, 17 Dec 2026): a finished scenario makes a prefilled entry of the guidelines
  referenced and the skills talked through.
- SK-C (owner, 17 Dec 2026): the date is automatic.
- SK-D (owner, 17 Dec 2026): roles Graduate, Supervised Paramedic, Paramedic, ICP, CCP, ECP
  (extended care paramedic); remembered, changeable per entry. Removed by AC-J (20 Dec 2026).
- SK-E (owner, 17 Dec 2026; amended the same day): On care and Offsider (mentoring): "an
  offsider is the mentor (the idea is you're not directly in charge but you're mentoring)", so
  there is no separate Mentor switch (rejected: lead and support).
- SK-F (owner, 17 Dec 2026): status (not acuity) 0 to 4, asked at scene and at hospital.
- SK-G (owner, 17 Dec 2026): dose and route assumed from the indication, by role scope and age
  ("age should be fine given the guideline tables"); free text only for an indication outside the
  guidelines. Replaced by SK-AN (20 Dec 2026): no doses.
- SK-H (owner, 17 Dec 2026): logging repeat doses is optional ("this isn't a documentation tool"). Repeated removed by SK-AN.
- SK-I (owner, 17 Dec 2026): adding a guideline to learn is optional (rejected: bumping it
  automatically).
- SK-J (owner, 17 Dec 2026): the tracker counts skills done and talked through (and practised),
  marked so the difference is visible (rejected: talked through shown in the history only).
- SK-K (owner, 17 Dec 2026, SK-Q1 option C): entries sync to Supabase, private to the learner
  (row-level security), but a Job entry syncs only its skills, medicines, guidelines, role and
  date; its patient details (age band, sex, complaint, status, outcome) stay on the phone only and
  are lost with it. AJ-L is amended for this; the form carries a short "no patient details" notice
  (R12 reversed for this form only). Rejected: A, every Job entry on the phone only; B, the
  whole Job entry synced.
- SK-Q3 (owner, 17 Dec 2026): from the design canvas, form A (everything on one screen) and
  tracker C (needs attention first). Rejected: form B (recent or template first), C (step by
  step); tracker A (split bars), B (tiles).
- SK-L (owner, 17 Dec 2026, SK-Q2): age bands from the guideline wording, older adult 65+ (1.20,
  rather than 75 in 12.9), Child asking the 7.2 table bands, "but let's have 16-25, 25-40, 40-65
  as well": built as 16–24, 25–39, 40–64 and 65+ so no age is in two bands; 14–15 years has no
  7.2 column and takes adult doses (1.2: adult doses at 50 kg or more).
- SK-M (owner, 17 Dec 2026, SK-Q2): six outcomes from 1.6: Transported to ED; Transported to
  another facility (primary care, PCI, birthing unit); Alternative transport; Not transported,
  managed in the community; Declined treatment or transport; Died or resuscitation stopped.
  Rejected: four short outcomes; adding helicopter and handed over.
- SK-N (owner, 17 Dec 2026, SK-Q2): "a long time" is 3 months with nothing logged and 6 months
  without real use, "but we'll need to be able to change this in future, likely in editor
  settings" (plan 8.5 item 7). Rejected: 6 and 12 months; 1 and 3 months.
- SK-O (owner, 17 Dec 2026): the skills are the 1.1 interventions plus everyday skills, each
  linked to its guideline, "but again the list should be editable" (in `content/skills-log.js`
  until the editor page can change it, plan 8.5 item 7). Rejected: the 1.1 interventions only.
- SK-P (Claude, 17 Dec 2026, closest to SK-G): a Graduate, a Supervised Paramedic and an ECP
  get the Paramedic column of 1.1 for doses (an ECP's scope includes all of the Paramedic's;
  the role list has no EMT). Amended by AC-E (owner, 20 Dec 2026): a Graduate and a Supervised
  Paramedic hold an EMT ATP until the paramedic assessment, so they get the EMT column. Both
  replaced by AC-J: the column is the ATP being studied to.
- SK-Q (Claude, 17 Dec 2026, closest to SK-B): scenarios list no skills, so the skills talked
  through are the listed skills linked to the scenario's guidelines; the learner removes any not
  covered.
- SK-R (Claude, 17 Dec 2026, closest to SK-K): entries are extra entries in the existing
  `entries` table (private by its row-level security), so no database change was needed; a
  deleted entry keeps its id with an empty note.
- SK-S (Claude, 17 Dec 2026, from design A): a guideline's "Deviated?" and "Add to Learn next"
  are buttons on its row rather than a long-press, which few find and a screen reader can't
  reach; dose and route are one text ("Administer 0.5 mg IM for an adult."), as the CPG writes
  them; the effect is Improved, No change or Worse; the mentor and assessor are yes/no, never a
  name.
- SK-T (owner, 17 Dec 2026, after trying it): "can we try the skills as a full page of cards
  with icons to make navigation/selection easier". Built as a page of its own with the skills in
  groups (`skillGroups` in `content/skills-log.js`), one icon per group (Claude: an icon per
  skill would not be told apart at card size).
- SK-U (owner, 17 Dec 2026): "searching a drug should be drug first then indication from there".
- SK-V (owner, 17 Dec 2026): "the guidelines should start collapsed to make navigation easier";
  the whole Guidelines section folds, its heading giving the count.
- SK-W (owner, 17 Dec 2026): supervision steps "Observed · Did it with direct help · Did it,
  supervised · Did it on my own" for a Graduate and a Supervised Paramedic, "but we need some way
  for people to log a skill they directly supervised" (rejected: three steps; five-step
  entrustment scale).
- SK-X (owner, 17 Dec 2026): "I supervised it" as a fifth step for every role, suggested as the
  offsider, counted apart "but I think it should be equivalent to doing it in simulation"
  (rejected: counted as done; a separate Supervised tile).
- SK-Y (Claude, 17 Dec 2026, closest to SK-X): "Observed" on a Job also counts as practice, not as
  done on a patient; levels are offered on Jobs only.
- SK-Z (owner, 17 Dec 2026): practice targets, "currently optional. In future possibly a manager
  function": the learner opts in per skill, suggested periods marked, in-app only (rejected:
  suggested ones on by default; push reminders).
- SK-AA (owner, 17 Dec 2026, "yep"): stats: range and role, entries per month, success and
  first-attempt success per skill.
- SK-AB (owner, 17 Dec 2026): a learning log in the template's format, "but make it optional, I'm
  cautious about saying it counts as CPD as I'm not an authority": named Learning log, totals
  with the learner's own target only (rejected: the template's 25/30 h figures; no targets),
  offered after practice, scenarios and debriefs (rejected: also after quizzes; manual only).
  Claude: the own target sits on the learning log page rather than in Settings, beside the
  totals it changes; certificates are yes/no, no uploads.
- SK-AC (owner, 17 Dec 2026, "yep"): case-mix gaps, called "Not met yet", met meaning a Job or
  Scenario entry linked the guideline (Claude: manikin practice is not meeting a case).
- SK-AD (owner, 17 Dec 2026, "yep"): Repeat last (in place of job templates) and the
  identifying-text check, which asks rather than blocks.
- SK-AE (owner, 17 Dec 2026): mentor confirmation "can work into the mentoring tab": a
  `skill_check` kind (the owner approved adding it to the live table, applied 17 Dec 2026), only
  what the mentee sends, confirmed by the mentor only.
- SK-AF (owner, 17 Dec 2026, after the preview): "skills doesn't need to recommend previous
  skills on the form, maybe push recent skills to the top of the skills page"; "if logging a
  scenario in skills hitting submit should go back to the end scenario menu"; "can we make the
  ages one row on the form"; "patient notes should come first"; and, of Claude's extras, compact
  patient rows (sex and status also one-row switches). Claude: the child years show "<1" and
  "1" in short, read out in full. Rejected extras: Save always visible, recent medicines at the
  top of the search, back to Skills after saving.
- SK-AG (owner, 17 Dec 2026): "the medicines are still clunky and have unnecessary indication
  text on the first search screen. The indications for medications haven't come across
  correctly": names only, then "indications from the drug's own list", the route and dose as
  chips (rejected: keep the dose cards and fix their labels). Claude: the route is in the dose
  chips (each CPG dose line names its route) rather than a separate row of routes.
- SK-AH (owner, 17 Dec 2026): "the guidelines need to be scrollable by group first rather than
  all being expanded", everywhere the guideline list is used (rejected: only Skills and the
  learning log); "you should be able to select more than one domain in the learning log".
- SK-AI (owner, 17 Dec 2026; chosen 18 Dec 2026): the Skills tab is "a bit overwhelming … take
  inspiration from other apps", then "give me a few options to try based on different apps":
  Tabs (like Strava), Tiles (like Apple Health) and Focus (like Duolingo) on the preview. After
  trying them the owner chose **Focus**, now the only layout: the preview switch,
  `SKILLS_LAYOUTS` and its saved choice are gone. Rejected: Tabs, Tiles.
- SK-AJ (owner, 18 Dec 2026, after the preview): "when adding skills I want the categories to
  start collapsed"; "make individual icons for each skill"; "remove the clinical desk button";
  "add a free text box for additional notes"; "in the overview let's remove the
  done/practiced/talked through total cards". Owner: the notes are synced with the entry
  (rejected: on the phone only, like the patient) and on every entry type (rejected: Job only).
  Claude: Recent stays open above the folded groups (removed by SK-AN); a folded group shows how many are chosen;
  notes up to 1000 characters and checked for identifying text; Focus's "This month" went with
  the totals.
- SK-AK (owner, 18 Dec 2026): "integrate the skills tracker into the debriefing function within
  mentoring … the debriefing sheet needs everything from the log form … they should be able to
  log things for each other". Owner's choices: the debrief is written on the Skills log form
  itself (rejected: a copy inside the Mentoring page); it goes into both logs, each from their
  own side, "but the person inputting will need to be able to clarify if the other did the
  skill" (rejected: the mentee's log only; a choice per debrief); patient details stay on each
  phone, "but the second person will need a notification to fill in the remaining details"
  (rejected: shared in the debrief; left off); a debrief counts as the mentor's check once the
  mentor has seen it (rejected: separate skill checks). Claude: the notification is in the app
  (an ask on the Skills home and a dot on the Skills tab), as a push would need a sender in
  Supabase; a skill the other did counts as supervised or observed; each person's role is their
  own; the debrief is the one record, each entry following it; confirmed means the mentor saved
  it last; the old in-page debrief form went, so the debrief structure's headings fill the form's
  notes.
- SK-AL (owner, 18 Dec 2026): "the skills log needs guidelines used and guidelines to learn (the
  former might also be the latter)". Owner's choices: two sections, "Guidelines used" and
  "Guidelines to learn", each folded with a count, "but please make sure a guideline can be added
  as to learn only as that situation might arise" (rejected: one section with two lists; one list
  with Used and To learn tags); kept and synced with the entry and the debrief, the debrief card
  showing both and its buttons adding those to learn (rejected: Learn next only, not kept).
  Claude: "Learn this too" on a used guideline; only guidelines new to the entry go to Learn next
  on saving, so an edit never brings back one ticked off; a debrief's writer gets them in their
  own Learn next and the card's buttons do the other's (changed by AC-H: both people's on
  saving); an older debrief's guidelines to review
  are guidelines to learn; a verbal scenario's struggled guidelines start the entry's list;
  Repeat last leaves them out; a guideline to learn only does not count as met (SK-AC).
- SK-AM (owner, 18 Dec 2026): "rename scenarios to verbal scenarios to more clearly differentiate
  them from simulations". Claude: every name, heading, tab, menu row, button, type and screen
  name says "Verbal scenario(s)", in the study app, the mentoring, manager and editor pages and
  the privacy page; a sentence on a verbal scenario's own screens may say "scenario" after that;
  the addresses (`#scenarios`, `#scenario-<id>`), ids, stored type (`scenario`) and code names
  are unchanged, so links and saved entries keep working; a learning log entry from a Simulation
  is titled "Simulation", as the form names it (was "Manikin practice").
- AC-J (owner, 20 Dec 2026, replacing AC-E's Claude decisions and SK-D's Role): "ask for the
  practice level and ask what ATP they want to study to. Supervised paramedics need to be
  studying to paramedic for their assessment and many grads may want to do that. In fact we can
  get rid of the job titles and just have what ATP are you studying to." Owner's choices: one
  question, "ATP you're studying to", which sets the Medicines quiz, the Medicine test and the
  Skills log's medicines and doses (rejected: a current ATP and a studying-to ATP); a "Working
  under supervision" switch on the Job, remembered from the last entry, shows the supervision
  steps, and a debrief's mentee always has them (rejected: everyone; below the target ATP).
  Claude: the Role field, its stats filter and the roles on the debrief card and in skill checks
  went; entries and debriefs saved before keep their role in their data, unshown, and a Job saved
  as a Graduate or Supervised Paramedic counts as under supervision; "All" offers every column's
  medicines and doses; a step already chosen still shows with the switch off.
- SK-AN (owner, 20 Dec 2026): "In the skills tracker when logging skills remove the recent
  section"; "Remove doses from the skills tracker so we just have medicine and indication".
  Owner's choices: a medicine keeps its name and indication "plus an optional add note function
  for free text" (rejected: removing only the dose and keeping Repeated, Authorisation needed and
  the effect); only the Recent group on the Choose skills page goes, the recent medicine chips on
  the form stay (rejected: both). Claude: the note is per medicine, synced, up to 200 characters,
  left out when empty; entries and debriefs saved with a dose keep it in their data, unshown (the
  debrief card shows the indication and note); the 7.2 child band question stays as a patient
  detail; the code that filled in doses went.
- SK-AO (owner, 21 Dec 2026): restyle the log entry form to option A of the "Log a job form: three
  looks" design canvas: "no wrapping chip rows … every choice should be a full-width segmented
  bar, an equal grid or a stacked list. Keep all current fields, behaviour and accessibility."
  Owner's choices: a skill's How is "a row that opens a list" (rejected: always-open stacked list;
  a dropdown). Claude, from A: sections are a small heading over a panel of rows; the job (When,
  Your role, Working under supervision) comes first, then the patient (no dashed outline, the
  heading says it stays on this phone); on/off choices (Working under supervision, Successful,
  Deviated?, Learn this too) are whole-row switches (`role="switch"`); Your
  role, Who was on care, Done by, the patient fields and a Simulation's setting are bars; the
  How steps, recent medicines and Which mentor are stacked lists; Guidelines used and to learn
  are two folded rows in one Guidelines panel; Outcome is a row with the phone's own list; Save
  is pinned to the foot of the screen; picking a step folds How, and only one skill's How is open.
- SK-AP (owner, 21 Dec 2026): "try a few different colour and style options … the activities
  section subtly leans into being a little more gamified, this should be subtly more
  professional, tactical or academic." Owner's choices: four looks to compare, Clinical slate,
  Field kit, Academic logbook and Ink monochrome, for the whole Skills tab (rejected: the forms
  only); shown with a link on the preview (`?skills-look=<name>`, `default` goes back), plus
  screenshots in the chat. Claude: each look re-sets the colour tokens inside `.skills-screen`
  (and the page and header behind it) only, so the tab bar and other tabs keep theirs; no
  downloaded fonts (system serif and monospace). Picked (owner, 21 Dec 2026): "slate's colours
  and fonts but academic's shapes": Clinical slate's colours, ruled headings and type, with the
  Academic logbook's 4 px corners and numbered sections, is the tab's only look (`styles/app.css`,
  "The Skills tab's look"); the other three looks' styles went. Claude: `theme.js`, the
  `SKILLS_LOOK` constants and the screenshot `--query` option stay, as the owner allowed, so the
  address switch still sets `data-skills-look` but nothing reads it.
- SK-AQ (owner, 21 Dec 2026, after the preview): "in the log form selecting on care opens a
  'supervised' toggle or hitting offsider opens a 'mentoring' toggle"; "Supervising counts as
  having done the skill, witnessing the skill counts as a simulated skill for recency but with a
  note that it was witnessed"; "Complaint/ working impression row needs to be a single obvious
  text box with working impression as the starter text"; "The outcome dropdown border isn't
  clean"; "make the toggles smoother"; "The free text for skills should just say add note not
  complications"; "The how dropdown and free text should look different so their function isn't
  confused. Functionality like that should be consistent across the form"; "The drug name and
  indication are running into each other. Can we use the formatting from the guidelines for the
  indications with the arrow and some sort of colouring"; "Pressing find medicine or add
  guideline should open a full wheel scroll like add skill"; "Instead of deviated as a toggle
  let's just have an add note free text"; "Instead of learn this too can the wording be add this
  to learn"; "a 'lesson for the team?' Note which tells people that lessons are worth sharing with
  clinical leaders". Owner's choice: the lesson stays with the entry (rejected: also posted to the
  mentoring space). Claude: "Offsider (mentoring)" is now "Offsider"; the step "Observed" is named
  "Witnessed" (stored id unchanged); the guideline note is kept as the old `why`, so an older
  deviation's reason shows as its note; the arrow takes the drug guideline's own colour, as on
  its page; "Add to learn" (not "Add this to learn") to match the switch rows; the lesson is on
  debriefs too; the outcome's focus ring is drawn inside its row; on care unsupervised and the
  offsider not mentoring offer no How for your own skills.
- SK-AR (owner, 21 Dec 2026): "Anyone filling in a job should be able to add someone else from a
  search bar as the second person (like the debriefing equivalent works) and the skills should
  automatically carry over to the other person. That means the form needs to be able to log who
  did the skill." Owner's choices: the search finds your mentors, mentees and team by name and
  anyone else only by their whole email, "+ a link for the make an account form if working with
  someone who doesn't have the app so they can sign up" (rejected: anyone by name; linked people
  only); "Kim accepts first": nothing is in their log until they add it (rejected: straight in,
  like a debrief). Claude: a new table, `shared_jobs`, with functions only (no table the live app
  uses changes); the copy is worked out by the writer's app (`partnerRecord`); adding opens the
  copy in the form, so they check it and add their patient details; edits after it is answered
  are not sent again (their copy is theirs); "Crewmate" names the other person when none is
  added; the sign-up link is the app's own address with `?signup`; a signed-in person who opens it
  just gets the app.
- SK-AS (owner, 21 Dec 2026, preview notes): "remove the numbers from the section titles"; "When
  scrolling medicines the field should take up the whole screen like the guidelines do"; "add
  everyone to a team based on their shift colour"; outcome "an in line drop down not a pop up like
  supervision is"; the supervision drop-down "start open and close when something is selected. The
  outcome drop down should be the same"; switches "smooth when deselecting but still too fast when
  selecting"; "make the other selectors like sex and age smoother"; "a subtle coloured border
  around sections with a complimentary colour to the theme"; a chosen skill or drug's name "a
  subtle contrasting colour"; the lesson's text in its box, explaining "that this needs to be done
  themselves not in the app"; the debrief form to be the same and stay the same. Owner's choices:
  teams by shift colour kept up automatically, "but keep me as everyone's manager for now so that
  I'm every teams manager until managers are added" (rejected: hand-kept teams only; everyone
  finds everyone); one form with a debrief section for any second person (rejected: mentor pairs
  only; two ways in). Claude: an owner and anyone in nobody's team find each other, so a new
  account needs no row; people who share only a manager, not a colour, are not listed to each
  other; clay for the edge and the names; a debrief on a Job already saved stays in the two logs.
- SK-AT (owner, 21 Dec 2026, preview notes): "add an optional debrief section that starts collapsed
  to the log a job form"; the outcome's text, the gap under "All medicines" and the Debriefs card's
  plus fixed. Claude: the section takes the place of the "Add a debrief" switch, so there is still
  one way in; it needs no second person; sharing is its own switch, off at first, so notes written
  for yourself never go to anyone by adding a person.
- SK-AU (owner, 22 Dec 2026): "change skills to skills and techniques", with what the guidelines
  describe and the list lacked "like the Valsalva manoeuvre and techniques for birthing
  complications". Claude proposed 38; the owner left out capnography, wrist, knee or ankle
  relocation, and nose compression and nasal tamponade. The full name is on the page titles, the
  form and the choosing page; the bottom tab stays "Skills" (rejected: the full name on the tab in
  small text over two lines). Birth in the bathroom's entry is not to fill in shoulder dystocia,
  breech and cord prolapse, as "the scenario doesn't require all three". Claude: the same for every
  technique its guideline calls for only in some cases (`situational`), such as double sequential
  defibrillation; controlled cord traction left out (8.2: on urgent clinical advice only). "Remove
  all the icons from skills and techniques": the cards' icons (SK-AJ) are gone; the tab's icon and
  the marks for done, practised and talked through stay, as they carry meaning.
- SK-AW (owner, 22 Dec 2026): a header like Mentoring's reading "Skill tracker"; no Repeat last, no
  streak; Recent activity the last three jobs; Practice targets in Settings; All skills a table of
  every skill with when it was used and simulated ("verbal and actual simulation can count the same
  for now"), no icons; entries searched by skill or person; "Guidelines" in place of "Not met yet";
  "remove the learning log for now". More than one person on a job: "for a given skill we need to be
  able to mark who did it (option for multiple people) and then for every instance of a given skill
  we need a way to mark if that skill was supervised and if so by whom", others "marked as
  witnessed", "succinct and tidy". This replaces SK-AQ's Supervised and Mentoring switches and the
  How steps. Claude: one select per person; attempts for each who did it; people without an account
  by name only; Used counts only what you did yourself.
- SK-AX (owner, 22 Dec 2026): realistic pictures of the equipment on the skill cards, in the way
  Thermomix shows ingredients, in place of SK-AJ's line icons; "slightly less realistic" than the
  first trial, and "the cannula we use is self locking without wings". Laryngoscopy
  first ("perfect"), then IV cannulation, modelled on the owner's
  photo of theirs (push button, clear barrel; "the entire thing with the needle in"); a skill without a picture shows its name only. The style is in the plan, 8.2. Then seven from the owner's photos
  ("Great work"): PEEP, i-gel, CPAP, Parker Flex-Tip, EZ-IO, SPUR II and the orange C-A-T. Then seven
  more (approved: "all"): needle, finger, cric, ventilation, chest seal, stoma and PICC line.
- SK-AY (owner, 22 Dec 2026): "remove the recent function for the medicines section in log a job/
  debrief"; "When browsing through skills/ medicines the 3 most used can show up at the top as
  favourites after someone has logged 5 jobs". This replaces SK-AN's recent medicine rows on the
  form. Claude: three of each, on their own pages; only Jobs count (debriefs are Jobs), not
  simulations or verbal scenarios, each Job once, whoever on it did the skill; a favourite medicine
  is the drug, and its indication is picked as usual; only medicines the ATP being studied to may give.
- SK-AZ (owner, 22 Dec 2026): on the skill cards "the cricothyroidotomy and needle chest
  decompression spills ... otherwise it looks great". Claude: it was the names, not the pictures. A
  long word moves to its own line, then takes a hyphen at a sensible place (`WORD_BREAKS` in
  `skillsPickerView.js`; add any new long word there), and cards with a picture have slightly
  narrower sides. The browser's own hyphenation was not used, as it varies between phones.
- SK-BA (owner, 23 Dec 2026): "how much of a drug" is the times given, by indication, from the
  entries as they are (rejected: an optional amount and unit when logging).
- SK-BB (owner, 23 Dec 2026): the tracker's home "should only present information", with no
  "implication that this is answering questions". So a plain search, labels that state facts
  ("Most used", "Last reviewed 8 months ago"), no question wording and no advice (rejected: "What do
  you want to know?" and question rows). Layout: SK-BF.
- SK-BC (owner, 23 Dec 2026): only an owner-marked "rare but critical" list is prompted when rarely
  used; the rest stay searchable, and each person can add or mute items (rejected: each person
  picks; listing everything unused). "Once there is regular usage I think people or an overarching
  organisation would just state how often a given skill needs to be reviewed". Claude: so each item
  gets a review interval, which an organisation could set later, built on practice targets (SK-Z).
- SK-BD (owner, 23 Dec 2026): a guideline counts as reviewed only when marked or its quiz is played;
  opening its page is not recorded (rejected: a "last opened" date).
- SK-BE (owner, 23 Dec 2026): test, move to Cloudflare, check there, then release (rejected: release
  at today's address first). No special work for people with few entries: "everyone understands that
  it takes time".
- SK-BF (owner, 23 Dec 2026): the table (layout B) "integrated into the current layout below the
  current recent activity section", Next up staying at the top; jobs over the last 12 months with a
  switch to all time (rejected: A, cards of the most used; C, a timeline; all time only). Claude: it
  replaces the All skills and Guidelines pages, whose dates are in the table and on each item's page.
- SK-BG (owner, 23 Dec 2026): To revisit does not count as reviewing here, only Done or a quiz
  (Guideline of the day still counts it). Claude: To revisit, by hand or after the chosen days, used to
  replace the Done date, so the Done date is now kept by itself.
- SK-BH (owner, 23 Dec 2026): review intervals: "for now build the feature but we wont add it until
  theres more oversight and use". Built, switched off.
- SK-BI (owner, 23 Dec 2026): "In log a simulation can we keep the options for supervision so that someone else can
  validate the skill done". Claude: the same people, parts and offered copy as on a Job. Adding the copy is the
  supervisor's own record; it does not mark the learner's entry as confirmed, which is still "Ask your mentor to
  confirm" (SK-AE).
- SK-BJ (owner, 23 Dec 2026): "remove the longest ago feature … make the most used/ least used a toggle with a smooth
  action like in other areas … keep the squarer edges throughout the skill tracker functions". Claude: the kind, order,
  range and entry filters are all the form's sliding bar; every button, box and switch has 4 px corners.
- SK-BK (owner, 23 Dec 2026): "contrast the sections a bit more clearly with colour, structure or whatever else you think
  is best". Claude: each section is a block with its name on a solid slate band (`.skills-block`), Next up's in clay, on a
  slightly darker page; the form's sections are the same, keeping their clay edge (SK-AS).
- SK-BL (owner, 23 Dec 2026): "add small icons to the medicines and guidelines headers that match other sections of
  the app". Claude: the capsule and open book of Activities and Mentoring, on those two headers only.
- SK-BM (owner, 23 Dec 2026): the header stays charcoal and Mentoring turns teal (MS-AJ), so the two tabs are told apart
  (tried the other way round first, on the preview).
- F26, F27 (Claude's list, agreed by the owner 23 Dec 2026): the form's "Guidelines to learn" is now called
  "Add to Learn next" on screen, as the list it fills; the demo said an entry goes when the app closes (saving there now asks for an account, GA-L).
- SK-BN (owner's phone tests, 25 Dec 2026: "the other person should automatically be marked supervising"): naming a supervisor
  makes them just that, not also "Did it", so two people never supervise each other. Someone who had a go of their own under
  a third person keeps it; both can still be set to "Did it" by hand afterwards.
- SK-BO (same: "we need a way to remove guidelines used"): every guideline used has ×, those linked from a skill or medicine
  too; one taken off stays off when the entry is opened again.
- SK-BP (same): under the medicines of the level being studied to, "Other medicines, given under supervision" is folded, open
  while searching. A picker's search starts empty each time it is opened.
- SK-BQ (same: "one is fine for both"): a mentor asked to confirm a debrief sees "Check and confirm ›" in Skills; confirming in
  either Skills or Mentoring clears both. Offers, debriefs and confirmations are read again after 15 seconds, not a minute.
- SK-BR (same: "it should notify them they made a mistake"): when someone answers "Not mine", the writer's Skills home says
  so, with a dot, until they take them off or choose "Leave as it is" (`declinedJobs`; no database change).
- SK-BS (same): the first person on a new Job or Simulation is filled in on the next ones for 12 hours (`src/crewToday.js`, this
  phone only). "Three of us today" shows once two others are on it, and then fills in both. Claude: 12 hours, so a first job
  late in one shift does not carry into the next; saving with nobody on it ends the filling in.
- SK-BT (same): a job offered to someone marked as supervising names those skills to check, and "Ask your mentor to confirm" is
  not shown on an entry where you did none of the skills.
- SK-BU (owner, 25 Dec 2026): "When a mentoring relationship is deleted all debriefs go but the jobs should stay in full on
  skills". Each person's entry now holds the whole job (who did and supervised what, the notes under their headings, the
  other's name); when the link goes it becomes a Job of their own, opens as one and is never offered to the other again. Claude:
  the notes stay in it, as "in full". A phone that never opened the app between the debrief and the removal still misses it.
- SK-BV (owner, 25 Dec 2026, "build it" to the drawing): the log form's own colour and header, and an "Entry saved" screen.
  Claude: the drawing leaves out the small icons on Medicines and Guidelines, which the owner asked for (SK-BL), so they
  stay; so does "No names, NHI, addresses or dates of birth." above Save. Debriefs and scenarios show "Entry saved" too, as
  the form is the same one.
- Same tests, kept as they are: deleting a Job deletes it only for whoever deletes it; a debrief goes for both.
- SK-BW (owner, 25 Dec 2026): "add a 'memorable quotes' section to the log a job form". Chosen from options: kept in the
  account with the identifying-text check; shared with the job; folded, one box per quote with "Who said it"; read back in
  the job and on a quotes page. Claude: on every entry type, and a quote alone does not make an entry, as with notes.
- SK-BZ (owner, 25 Dec 2026, after the preview): "remove who said it. Instead of the down arrow to expand just have a plus".
  This replaces SK-BW's "Who said it", on the form, the quotes page and the debrief card; a speaker already saved is not shown,
  and goes when the entry is next saved. Claude: the plus is on Memorable quotes only, and is a minus while open. Also fixed:
  a quote with quote marks inside it lost the last one when shown, and a box holding only quote marks was saved as a quote.
- SK-CA (owner, 25 Dec 2026, after the preview): "the form has too much clay and it's distracting. There's also not enough contrast
  to make the form easy to fill in … minimal colour to make it clear what section it belongs to and otherwise focus on being easy/ fast to
  fill in with smooth operations and intuitive and integrated design". Replaces SK-BV's clay on the form, its search pages and "Entry
  saved" (the header, the save line and that screen stay), and the clay of SK-AS. Claude: the colour is the Skills tab's slate; short bars sit beside
  their labels; What you did and Notes are one panel each; Outcome starts folded; the plus of SK-BZ is on every optional note; a part
  fades in as it opens. The order (job, patient, then what you did; SK-AF) is unchanged.
- SK-CB (owner, 25 Dec 2026): "one white sheet". The form still looked too like the Skills home, "both … a grey page of white boxes
  with menu-style rows". On the form and its search pages: a white page with no boxes round sections, larger headings and white space; dashed
  buttons two across in place of the rows (replaces the pluses of SK-BZ and "+ Add" of SK-CA); Close on the left, no "Skills log" label or slate line; it slides up and down; and "change the colours
  for selected items to the colour used in the sign up form". Order, questions, saving, save bar and the Skills home unchanged. Claude: the green is only for what is
  chosen, slate for the rest, so a medicine's arrow and guideline links are slate here (SK-AQ's colour stays elsewhere); Add people and
  Outcome lost their menu rows too; guidelines linked by a skill stay folded to a line (SK-V); an empty note can be put away with ×; "Entry saved" keeps its
  look, and saving goes straight to it with no slide.
- SK-CC (owner, 25 Dec 2026, after the preview: "looks good"): "make everything a bit smaller/ tighter and the debrief, memorable notes
  etc need to slide up when selected so the text box is above the keyboard like the other free text sections are". The form is about a
  fifth shorter: smaller headings and text, less space, lower buttons and save bar, and "Verbal scenario" on one line. This replaces SK-CB's
  larger headings and white space. The notes' buttons had told the phone not to move to the box; now it may, and `src/aboveKeyboard.js`
  moves it once more if the keyboard still covers it. Claude: everything can still be tapped over 44 px, and the words in a typing box
  are not smaller (on an iPhone 16 px, or it zooms in); the search pages have smaller headings only, and "Entry saved" is as it was.
- SK-CD (owner, 25 Dec 2026, after the preview): "the line spacing can still be reduced and maybe increase the margins slightly, it just
  looks slightly bulky". The form is about a tenth shorter again: rows and buttons look 40 px high, with less space between
  them and above headings, and the side margins are a little wider (on its search pages too). Also "remove the switch; older entries keep it in
  their data, unshown": a Simulation no longer asks "Assessor or mentor" (rejected: keep it as it is). Claude: buttons can still be tapped over
  44 px, but typing boxes only over their own 40; "Setting" went from above its bar, as "Where" already says it.
