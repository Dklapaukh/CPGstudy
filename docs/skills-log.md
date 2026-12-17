# Skills log

The Skills tab (feature 30, NV-D in `docs/navigation.md`): a quick personal log of skills done,
medicines given and guidelines used, on real jobs, in scenarios and on manikins, feeding back into
study. **Built on `dev` 17 Dec 2026, waiting for the owner on the preview.** It is a study and
currency tool, not patient documentation: every entry is quick, and anything that only
documentation needs is left out.

Code: `src/skillsLog.js` (pure logic, `tests/skillsLog.test.js`), `src/skillsLogState.js` (the
draft, saving, the patient details on the phone), `src/skillsEvents.js` (taps and typing),
`src/views/skillsView.js` (both screens), `content/skills-log.js` (the editable skills list and
nudge periods). Behaviour: `tests/skillsTab.test.js`.

## Storage (SK-K, SK-R)

- Each entry is one extra entry in the `entries` table (`skill-log-` + its own id, note = JSON),
  so it syncs between the learner's phones, works offline and is private to them (the table's
  row-level security: only the learner reads or writes their entries; managers see `history`,
  which an entry never writes to). No new table or database change.
- What syncs: the type, date and time, role, crew position and mentor (Job), setting and
  assessor (Simulation), each skill (attempts, success, complication), each medicine (indication,
  dose and route, deviation, repeated, authorisation, effect) and each guideline (deviated, why).
- A Job's patient details (age band, sex, complaint, status at scene and at hospital, outcome,
  clinical desk) stay on this phone only (`SKILL_PATIENTS_KEY`, by account) and are lost with
  it. The demo keeps them in memory only.
- Deleting an entry empties its note (so the deletion reaches the learner's other phones) and
  forgets its patient details.

## The form (design A, SK-Q3)

Everything on one screen, `#skills-log`; the tab bar is hidden while it is open (an unfinished
entry is kept, and the Skills home offers "Finish the entry you started").

- A Job · Simulation · Scenario switch; the form shows only the fields the type needs (SK-A).
- When (filled in, editable, SK-C) and Role (Graduate, Supervised Paramedic, Paramedic, ICP,
  CCP, ECP; the newest entry's role is the default, SK-D). A Job has On care or Offsider
  (mentoring): the offsider is the mentor (SK-E; no names).
- **Skills**: recent skills as chips and "Choose skills ›", which opens a page of its own: a
  search box, then every listed skill as a card with its group's icon (lungs, a drop, a heart
  with a pulse, a bandage, a syringe, a baby), two to a row under the group headings; tap any
  number (tap again to take one out), or add one typed by name, then Done (SK-T). Then for each: attempts (− and +), Successful, an optional complication. A Scenario's skills are
  "talked through", with no attempts.
- **Medicines** (Job and Scenario): recent ones as chips; "Find a medicine" searches the drugs
  the role may give (the dose cards of the role's 1.1 column, SK-P) by name, then lists the chosen
  drug's indications (a drug with one is added at once), with "Another indication, outside the
  guidelines" and, for a name typed that matches nothing, a medicine outside the guidelines (SK-U). The CPG doses are offered as chips and the first is
  filled in: adult doses by the role's scope, or for a child the row of the 7.2 table for their
  band. "Dose and route given" can be changed; a dose that is not one of the CPG doses is marked
  as a deviation (SK-G). Repeated (optional, SK-H), Authorisation needed, and the effect
  (Improved, No change, Worse).
- **Guidelines**: folded at first to one line, "Guidelines · 2 linked", which opens it (SK-V).
  Linked from the skills and medicines, plus any added by hand; each is a link to
  its page with "Deviated?" (then "Why?") and "Add to Learn next" (nothing is added unless ticked,
  SK-I; a full Learn next is said after saving).
- **Where** (Simulation, optional): Station training, Course or CPD day, and Assessor or mentor.
- **Patient · stays on this phone** (Job, optional): age (Child, 16–24, 25–39, 40–64, 65+; Child
  then asks the 7.2 band: Under 1, 1 year, 2–5, 6–10, 11–13, 14–15, SK-L), sex, chief complaint
  or working impression, status at scene 0 to 4, outcome (SK-M), status at hospital only after
  "Transported to ED" or "to another facility" (SK-F), and Clinical desk called.
- The footer: "No names, NHI, addresses or dates of birth." (R12 reversed for this form only),
  Save entry, and Delete entry for a saved one (asked first).

## The tracker (design C, SK-J)

The Skills home, `#skills`:

- Three tiles: skills Done (Job), Practised (Simulation) and Talked through (Scenario), each with
  its icon, so status is never told by colour alone.
- **Worth a refresh**: logged skills with nothing logged of any type for 3 months ("Nothing
  logged for 7 months"), then those not done on a patient for 6 months, or never once first
  logged 6 months ago ("Not on a patient for 7 months", "Logged, but not yet on a patient"),
  longest first, each with "Log practice" (a Simulation entry with that skill). Periods in
  `content/skills-log.js` (SK-N).
- **All skills**: every logged skill, most logged first, with its split (✓ done, figure
  practised, speech bubble talked through) and when it was last done on a patient; the name
  links to its guideline. Filter chips: All, Done, Practised, Talked through.
- **Your entries**: newest first, ten until "Show all"; tapping one opens it to edit or delete.

## Scenarios (SK-B, SK-Q)

After the learner saves their own scenario run (not one saved to a mentee), What next offers
"Log it in Skills": a Scenario entry with the scenario's guidelines linked and the listed skills
of those guidelines marked talked through, to remove any not covered.

## The skills list (SK-O)

`content/skills-log.js`: the non-medicine rows of the 1.1 table (laryngoscopy, PEEP, SGA, CPAP,
IO, IV, manual defibrillation, synchronised cardioversion, needle decompression, finger
thoracostomy, cricothyroidotomy, intubation, fascia iliaca block, pacing, procedural
dissociation, RSI, mechanical ventilation) and everyday skills (CPR, BVM, 12-lead ECG,
splinting, C-spine immobilisation, haemorrhage control, assisting a birth, newborn
resuscitation), each linked to its guideline. A skill's id never changes once used. Editors will
change the list and the nudge periods on the reworked editor page (plan 8.5 item 7).

## Also planned

- A reflection prompt after each entry (what went well, what to do differently).
- Case-mix gaps: guidelines never met on a job or scenario, offered for study.
- A CPD export (PDF) grouped by entry type, for Paramedic Council recertification.
- Preceptor sign-off for graduates and supervised paramedics (may link to the mentoring space).
- Stats: entries per month, skill counts, success rates.
- Templates for common jobs (recent skills and medicines are already chips).
- A warning when free text looks like it names or identifies someone.

## Decisions

- SK-A (owner, 17 Dec 2026): three entry types, Job, Scenario and Simulation (manikin).
- SK-B (owner, 17 Dec 2026): a finished scenario makes a prefilled entry of the guidelines
  referenced and the skills talked through.
- SK-C (owner, 17 Dec 2026): the date is automatic.
- SK-D (owner, 17 Dec 2026): roles Graduate, Supervised Paramedic, Paramedic, ICP, CCP, ECP
  (extended care paramedic); remembered, changeable per entry.
- SK-E (owner, 17 Dec 2026; amended the same day): On care and Offsider (mentoring): "an
  offsider is the mentor (the idea is you're not directly in charge but you're mentoring)", so
  there is no separate Mentor switch (rejected: lead and support).
- SK-F (owner, 17 Dec 2026): status (not acuity) 0 to 4, asked at scene and at hospital.
- SK-G (owner, 17 Dec 2026): dose and route assumed from the indication, by role scope and age
  ("age should be fine given the guideline tables"); free text only for an indication outside the
  guidelines.
- SK-H (owner, 17 Dec 2026): logging repeat doses is optional ("this isn't a documentation tool").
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
  the role list has no EMT).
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
