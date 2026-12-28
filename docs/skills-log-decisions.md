# Skills log: decisions

Every decision behind the Skills tab, with the owner's words (codes SK-, and AC-J). How it works now is in
`docs/skills-log.md`. Read this only when a decision is in question: search it for the code or the word
(`grep -n "SK-AK" docs/skills-log-decisions.md`), not the whole file. New decisions go at the end.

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
  identifying-text check, which asks rather than blocks. An NHI number is now stopped (NH-A, `docs/nhi-block.md`).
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
  the notes stay in it, as "in full". (A phone that had not read it by then missed it until SK-BY.)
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
- SK-CE (owner, 25 Dec 2026): the form "in an Apple style", from "version 4" of the pictures; "this changes the look only". White page, no boxes or
  outlines; bold 20 px headings; "New entry" centred; rows about 46 px high parted by hairlines; pale grey-green tracks with the chosen part green;
  date and time as pills over the phone's own picker; Outcome a row with its value; soft blue-grey buttons in place of the dashed ones; a rounded stepper and
  switch; Save grey, then green. On every type, debriefs and the search pages. Replaces SK-CB's edges and dashed buttons and SK-CD's
  40 px rows; the 44 px taps, 16 px typing and notes above the keyboard (SK-CC) stay. Claude: longer text boxes have a pale fill, as a debrief's have no hint to show
  where they are; skill cards are pale fills; Done on the search pages is green like Save; "Entry saved" is as it was.
- SK-CF (owner, 25 Dec 2026, after SK-CE's pictures): "have the skills, techniques etc in rows rather than the grid and then put skills under
  skills etc so it's tidier", and "change quote to memorable quote". What you did is a row for each kind with a plus, and what has been added sits under
  its own row; this replaces its buttons two across (SK-CB, SK-CE). Claude: the rows use the names the lists had (Skills and techniques, Medicines, Guidelines used,
  Learn next); tapping anywhere on a row adds, but "Guidelines used · 2" folds as before (SK-V); the Notes buttons stay two across.
- SK-CG (owner, 25 Dec 2026): "Selecting did it supervised by can be selected by both people". Whoever is supervising someone for a
  skill is no longer offered "Did it, supervised by" that same person; before, choosing it silently undid the first choice (SK-BN). To
  swap round, the other person's row is changed first. "Did it" and being supervised by a third person stay.
- SK-BX (owner, 25 Dec 2026, option A): a shared job stays linked; a change offers the other person "update yours?", and a
  supervisor adding the job counts as confirming what they supervised (replaces SK-BI's "does not mark the learner's entry as
  confirmed"). Claude: either way round; only the facts of the job; it opens in the form to check, as an offer does; a confirmation
  lapses when the learner changes that skill, until the supervisor takes the change.
- SK-BY (owner, 25 Dec 2026, yes to the database change): a debrief reaches the other person's Skills even when the link was
  removed before their phone read it. The database keeps it for them (`kept_debriefs`), a year at most, and forgets it once
  their app has it. Ends the gap SK-BU named.
- SK-CH (owner, 26 Dec 2026, option A): such a debrief says so on Skills, with a dot: "Test1 logged a debrief with you before your
  mentoring link was removed. It's in your entries.", with Open and OK. Claude: only for one the other person wrote; either button
  ends it, as does opening the entry any other way; kept on the phone that received it.
- SK-CI (owner, 26 Dec 2026): "general demographics as we record don't count as patient details". So what a Job records about its
  patient in general terms is not treated as identifying when judging privacy. Nothing in the app changed; it still stays on the phone (SK-K).
- SK-CJ (feature 50, owner, 26 Dec 2026, "look 1" of three pictures): Working impression looks like a text box; skills, medicines, guidelines and
  Learn next are sections of their own, a wide pale band between all sections; Guidelines used starts open (replaces SK-V) and every section folds; the
  form can be pulled down. Leaving: an empty entry is dropped; Close or Back on one with something in it asks; pulling it down keeps a draft. A
  saved entry has its own words, so "Delete" never means the entry; "add the option for save entry as is. We might need a different word
  to save". Claude: only one button says save ("Save entry as it is", "Keep as a draft"); an entry filled in by the app (a verbal scenario's, Log
  practice's) counts as having something in it, but today's crew alone does not; pulling works anywhere on the form at its top; a debrief's draft
  is offered on the Skills home too. "What you did" (SK-CF) went as a heading. Rejected: a tinted panel for each kind; a card for each thing added.
- SK-CK (owner, 26 Dec 2026, after SK-CJ on the preview: "otherwise everything works"): "the working impression inside the text box"; the "add note
  sections on medicines, skills etc boxes the same way"; "individual skills, medicines etc cards so they're easier to tell apart". Each skill,
  medicine and guideline is an outlined card in its section (adds to SK-CJ's look, and brings back outlines for these only, SK-CE).
- SK-CL (owner, 26 Dec 2026): "I or a manager will have to confirm someone's shift colour (we get a notification), otherwise users are found by
  inputting someone's full email. Finding someone once adds them to the list you see regardless of shift." Changes SK-AS's list by a colour
  people chose themselves. Claude: a manager confirms only their own team's, the owner anyone's; choosing another colour asks afresh; colours
  chosen before this wait to be confirmed, with no notification each.
- SK-CM (owner, 26 Dec 2026): once a shared job is added, "send only the facts", enforced in the database too; "Not mine" empties it. The first
  offer still carries the notes, quotes and debrief, to add or not (SK-AW, SK-AS).
- SK-CN (owner, 26 Dec 2026): "anyone can confirm someone to their own team but they have to do it by confirming their email. I get a notification
  when someone selects a shift and can approve it". Adds to SK-CL. Claude: "their own team" is their shift colour, and only someone already
  confirmed on it can, or two strangers could confirm each other; the person must have chosen that colour themselves; managers can still confirm
  their team too. Until emails are checked at sign-up (F7), an account may hold an email that isn't its owner's, so the email proves little.
  From the second review: a No lasts through any change of colour, and saying No to someone sends those they confirmed back to waiting.
- SK-CO (owner, 26 Dec 2026, on the preview): "I want later notes shared. There's no reason to have them private. We could just add a private notes
  field for that". Offered as an update, not shown beside; "this should include skills etc added later. The assumption is someone might just
  remember something later"; "everyone should be assumed to contribute equally to the shared record until the job is locked" (feature 51). Replaces
  SK-CM's facts only and SK-BX's "each person's own" for what is written. Claude: taking an update puts both people's additions together, so
  neither loses theirs; where both changed one thing at once, whoever logged the job is right; after the first offer, what to learn and the crew
  position stay each person's own; a job's older version, sent when the app said notes were never
  shared, still shares only its facts until it is saved again.
- SK-CP (owner, 26 Dec 2026): make the private notes "look different somehow so it's more obvious"; from three pictures, "A": inside Notes, an
  orange box with a dashed edge and a padlock. Not: its own section below Notes (B), or a dark box (C). The button has the padlock too,
  and a button left over on its own row fills the row "so it looks balanced".
- SK-CQ (owner, 27 Dec 2026; feature 51): an entry locks 24 hours after it is first saved, then is only read or deleted. Chosen from
  pictures: "A. A summary page", laid out as "Entry saved". Entries from before lock "Everyone at once", 24 hours after the release. A
  form on the screen when its entry locks can be saved once, up to an hour late; changes put away as a draft can't, but their text is
  shown to copy. A mentor may still confirm what was asked before the lock; asking ends with it (this replaces "a mentor's confirmation
  can't be added", 26 Dec). A shared job: "Shouldn't they lock at the same time?", so it locks for everyone 24 hours after whoever logged
  it first saved it (replaces each copy's own clock, plan 8.10); someone adding it later corrects their copy once, as they add it, for
  themselves only. A debrief's shared part locks the same way. Your own part (patient details, private notes) of someone else's job or
  debrief stays open for 24 hours from when it reached your log. Claude: the database refuses a late change too, but takes one
  made in time and sent late; a "they weren't there" that comes after the lock is only news, with OK.
- SK-CR (owner, 27 Dec 2026; feature 54): "I want a button that opens the log a job form and/ or one for the add a debrief form so the
  process can be done as easily as possible after a job. Im accepting it may not be possible with a web app". A web app can't have a
  Home Screen widget, but on Android its icon can have shortcuts, each of which can be dragged out as an icon of its own; an iPhone has
  neither. Claude: Log a job carries on with an unfinished entry, as + Log does; Add a debrief goes straight to the form with one person
  linked, and stops at Debriefs with several, so a debrief never goes to the wrong person.
- SK-CS (owner, 27 Dec 2026): "two views for the all entries section": "chronological order as it is now but can we add line breaks between
  days", and "a calendar view split by month". From pictures, "A: a heading for each day", with the date dropped from each row (not a gap
  only), and "A: one month at a time", with arrows and the tapped day's entries under it (not every month in one scroll). Claude: dots are
  one colour, as types are never told apart by colour alone (SK-J); a search or a type takes the calendar back to the newest
  entry found; the view chosen lasts until the app is closed, as the filter does.
- SK-CT (owner, 27 Dec 2026; feature 55): "add the option to accept a job entry without reading it (most of the time one person will do it for
  both while they're together)". Adds to "Kim accepts first" and SK-BT: checking first is now a choice, and adding still confirms what they
  supervised, which the card names. Claude: Check and add stays beside it; an unfinished entry in the form is left alone.
- SK-CU (owner, 28 Dec 2026; feature 51): "a way to differentiate locked and unlocked jobs in skills home/ all entries". From pictures,
  "C. Both": an unlocked entry says until when it can be changed, a locked one has a grey padlock
  (not only one of the two), at first by its arrow, then: "replace the tick on the left with the padlock". Its title still names its type.
  Claude: where only your own part is still open, the padlock and "Your own part can be changed until" both show.
- SK-CV (owner, 28 Dec 2026): "add OPAs and NPAs to the study app. Just find standard photos to use for the images". Two everyday skills in
  Airway and breathing, for every level. Claude: neither links a guideline, as none covers them (the CPGs name an NPA only in 4.10 and an
  OPA only in the 9.4 checklist), so logging one never adds a guideline that was not used. Pictures modelled from standard product photos;
  approved by the owner, 29 Dec 2026.
- SK-CW (owner, 28 Dec 2026; feature 57): "the list you see is who's working that day … to make it easier for people on overtime. The title for
  the page then would be which of the four 4:4 colours is working that time"; "make the add people on this job button contrast more"; "make
  people to add cards or pills and make it obvious what shift everyone belongs to". From pictures, "A": cards, one to a row (not pills side by
  side, nor two across with a colour band). Who sees names: your own shift and the one working at the job's time (not all four, nor only your
  own), and "A": for any date, so changing When shows each shift in turn, which the owner accepted (not only the last 24 hours). Changes SK-CL's
  list. Claude: the app works out the colour and the database checks who asks; someone found by email shows their colour only to someone
  confirmed, or an email alone would tell a stranger their shift; the demo keeps "Add someone".
- SK-CX (owner, 28 Dec 2026): "We'll need to ask for/ know people's last names as well". Claude: two boxes, both needed, for new accounts;
  those with one name are asked on Guidelines, not made to (UX principle 2), and names can now be changed in Settings. Names in jobs already
  shared stay as they were. Editors go by first name on the editor page: their reviews are kept under it and published, and one with a last
  name had lost hold of their own. Two editors with the same first name would share one record: give one another first name.
