# Skills log

The Skills tab (feature 30, NV-D in `docs/navigation.md`): a quick personal log of skills done,
medicines given and guidelines used, on real jobs, in scenarios and on manikins, feeding back into
study. **Planned 17 Dec 2026; nothing built yet.** It is a study and currency tool, not patient
documentation: every entry is quick, and anything that only documentation needs is left out.

## Entry types (SK-A)

Every entry has a type; the form shows only the fields that type needs.

- **Job**: a real patient (all fields below).
- **Scenario**: made when a learner finishes an in-app scenario, prefilled with the guidelines it
  covers and the skills talked through; the learner confirms or edits it (SK-B). No patient,
  status, outcome or crew fields.
- **Simulation**: skills practised on a manikin or in simulation, with attempts and success, an
  optional setting (course, station training, CPD day) and an optional assessor or mentor.

## Job fields

- **Date and time**: filled in automatically, editable for a job logged later (SK-C).
- **Role**: Graduate, Supervised Paramedic, Paramedic, ICP, CCP, ECP. The last one chosen is
  remembered and can be changed on any entry (SK-D).
- **Crew position**: On care or Offsider, and an optional Mentor (SK-E).
- **Patient**: age band and sex only; no name, NHI, address or other identifier.
- **Chief complaint or working impression.**
- **Status at scene** and **status at hospital**, each 0, 1, 2, 3 or 4; at hospital is asked only
  when the patient was transported (SK-F).
- **Outcome** and whether the clinical desk was called.

## Skills, medicines and guidelines

- **Skills**: attempts, success, any complications, and a link to the CPG skill.
- **Medicines (SK-G)**: the learner picks the indication from the guideline list; the dose and
  route are filled in from the CPG for the learner's role (scope) and the patient's age band
  (paediatric doses from the CPG age tables). An indication outside the guidelines is typed as
  free text, with dose and route entered by hand. A filled-in dose may be changed; a changed
  dose is marked as a deviation. A "Repeated" toggle is optional (SK-H). Also: the effect and
  whether authorisation was needed.
- **Guidelines**: tap to link the CPG page; a "Deviated? Why?" field; an optional "Add to learn"
  toggle that puts the guideline in the Guidelines to learn queue. Nothing is added to the queue
  unless the learner ticks it (SK-I).

## The skills tracker (SK-J)

The tracker counts every type and labels each one, so the difference is always visible:

- each skill shows a total and the split, for example "IO: 7 (2 done · 3 practised · 2 talked
  through)", with a label and an icon for each type (status never shown by colour alone);
- the last activity of any type, and the last time it was done on a real patient;
- a nudge when a skill has had no activity for a long time, with a gentle note when it has had
  no real use for a long time;
- a filter to show one type at a time.

## Also planned

- A reflection prompt after each entry (what went well, what to do differently).
- Case-mix gaps: guidelines never met on a job or scenario, offered for study.
- A CPD export (PDF) grouped by entry type, for Paramedic Council recertification.
- Preceptor sign-off for graduates and supervised paramedics (may link to the mentoring space).
- Stats: entries per month, skill counts, success rates.
- Entry in under 60 seconds: favourites, recent items, templates for common jobs.
- Works offline; a warning when free text looks like it names or identifies someone.

## Open questions

- SK-Q2: the age bands, the outcome list and how long "a long time" is for the nudge.
- SK-Q3: design first: the owner picks a form (A one screen, B recent or template first, C step
  by step) and a tracker (A split bars, B tiles, C needs attention first) from the design canvas
  https://claude.ai/artifact/7SEqsWHQdYgNtDBXaWoHj7 (17 Dec 2026), then build.

## Decisions

- SK-A (owner, 17 Dec 2026): three entry types, Job, Scenario and Simulation (manikin).
- SK-B (owner, 17 Dec 2026): a finished scenario makes a prefilled entry of the guidelines
  referenced and the skills talked through.
- SK-C (owner, 17 Dec 2026): the date is automatic.
- SK-D (owner, 17 Dec 2026): roles Graduate, Supervised Paramedic, Paramedic, ICP, CCP, ECP
  (extended care paramedic); remembered, changeable per entry.
- SK-E (owner, 17 Dec 2026): On care and Offsider, with an optional Mentor (rejected: lead and
  support).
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
