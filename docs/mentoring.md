# Mentoring space (feature 31)

A tab of the study app (`#mentoring`) where a mentor and a mentee share one private space for
their mentoring relationship. It was a page of its own until MS-AH. It replaces the mentor's use of the manager page, which is now for managers only (MV-N); the progress
numbers still come from the same place.

## How it works

- **Getting there:** the Mentoring tab, third in the study app's tab bar, for everyone (MS-AF);
  or Settings, People. Someone with nobody linked yet gets "Start mentoring", two cards (MS-AM):
  "I'm a mentor" shows a code, "I'm a learner" the box to type it, which then opens the shared space. On the demo
  (no account) the tab opens a study app screen saying mentoring needs an account, with Make an
  account.
- **Addresses (MS-AH):** `#mentoring` is the Overview and `#mentoring/<section>` a section, opened by
  `route()`; Back works through `src/screenTrail.js`. Old links to `mentoring.html` and its
  `#section` addresses are sent on by `src/mentoring/redirect.js`; signed out, an account's Mentoring
  link opens after signing in.
- **Reading (MS-AH):** once the first screen is up and the app is quiet, the last-open pair's space is
  read in the background, saying nothing if it fails. Opening the tab shows it at once and reads it
  again. It is held in memory only and forgotten on signing out. Its taps, forms and re-reading run
  only while it is showing.
- **Who:** each mentor link (made with a mentor code, or by a manager) has one space, shared by
  just those two people. Someone with several mentors or mentees picks the person at the top.
  Removing the link deletes its space, so Remove asks first.
- **Set-up card (MS-AN):** a mentor's Overview starts with "Set up your space with Kim": the debrief structure (starting from the
  standard headings) and a structure they use. Each is ticked once done; the card goes once both are, or with "Skip for now", kept
  with the account's settings.
- **Sections:** a side list on a wide screen. On a phone the Overview is home: the study first,
  then a card per section with its icon, summary and "+"; each section has "‹ Home" (MS-X).
  - **Overview:** a row per section (To discuss, Goals, Debriefs, Scenarios) with its icon and
    summary, then the recommended scenario, then the study rows (guidelines and medicines
    complete, with the study app's book and capsule icons and bars) (MS-V). Tapping a row opens
    its section, and a round "+" adds to it (MS-S). (The mentor's "Full progress" link to the
    manager page went with MV-N, 11 Dec 2026.)
  - **To discuss:** a list either person adds to. "Record the answer" saves what was decided
    and ticks it off.
  - **Timeline:** what the pair did together, a line or two each, with each debrief and each
    goal achieved added by itself; newest first.
  - **Goals:** broad (a title and what it means) or SMART (specific, measurable, achievable,
    relevant, and a target date); dated check-ins; marked achieved.
  - **Debriefs:** the pair agrees their debrief structure (headings) once, starting from the
    default questions, which editors can change (MS-AO). A debrief is written on the study app's Skills log form (SK-AK,
    `docs/skills-log.md`): "+ Add a debrief" and Change open it there, with who was on care, who
    did each skill, medicines, guidelines and a box per heading; it goes into both people's
    skills logs, and each adds their own patient details on their phone. The card shows who was
    on care, each skill with who did it and how, the medicines, the notes, the guidelines used
    and the guidelines to learn (SK-AL); the guidelines open in the study app, and "Add them to
    Learn next: Kim's · Mine · Both" adds those to learn to the mentee's, the mentor's or both
    Learn next lists (at most 10 each); saving the debrief on the log form already puts new ones
    in both (AC-H). The mentor confirms a debrief
    the mentee wrote with Confirm (the mentee sees "Waiting" or "Confirmed by your mentor ✓").
  - **Skill checks** (SK-AE, `docs/skills-log.md`): skills-log entries the mentee sent from
    their Skills tab (date, type, role, each skill with how it was done; never the patient),
    open first. Only the mentor sees Confirm; the mentee sees "Waiting" or "Confirmed". No add
    button and no Change (kind `skill_check`, added to the live table 17 Dec 2026).
  - **Scenarios:** Level 1 to 5 chips, starting on the level of the mentee's newest run (else
    Level 1); the level's progress; the **recommended** scenario, the next not run in the
    level's order as the study app works it out (benchmark set first, `levelOrder`, MS-U); then,
    folded, the scenarios run (runs and date, never a score, MV-T) and those not run. Each opens in the
    study app; for a mentor it runs it with the mentee and saves it to them (MV-M).
  - **Structure:** the assessment and clinical reasoning processes the pair uses, each a name
    and its steps, written as rows like the debrief structure; a row ticked Sub-step sits under
    the one above, and "+ Add a row" adds more (up to 30, MS-T). Saved as
    `{ title, steps: [{ text, sub }] }`; older structures' lines of `text` read as steps.
  - **Resources:** a title, a web address and a note.
  - **My notes** (mentor only): notes the mentee never sees.
- **Header:** the title, who the space is with, and the Settings cog (where Sign out is,
  with "‹ Mentoring" leading back, MS-AA). There is no Refresh button: the space is read again whenever the
  tab or the app is come back to, unless a form is open; "Try again" shows if progress fails (MS-Z).
- **Overview cards (phone):** two to a row; the Scenarios card counts the scenarios run of all
  of them ("2 of 49 run") (MS-Z).
- **Look:** Navy (MS-W) with a teal header (MS-AJ): a teal band across the top and a
  teal accent, white cards with medium corners, small capital headings; in dark mode no
  coloured band. Every section has an icon; guidelines, medicines and scenarios use the study
  app's own icons and activity family colours (NV-Q), and each other section a colour of its
  own (MS-AB): To discuss teal, Timeline steel blue, Goals rose, Debriefs amber, Structure
  olive, Resources cyan, My notes grey.
- **What's new (MS-AC):** a section the other person has added to or changed since this person
  last opened it says "New" (on its Overview card or row and in the side list), and the study
  app's Mentoring tab has a dot (with "(new)" for screen readers). Remembered on each phone or
  computer by the database's change times; a space first opened on a device starts from then,
  so nothing old shows as new. My notes are never new.
- **Runs done together (MS-AD):** a run a mentor saves to their mentee adds a Timeline line
  ("Ran Netball ankle together, 80%"). After a run opened from the space,
  What next offers "‹ Back to Mentoring" (to Scenarios), for either person.
- **Save a summary (MS-AE):** on the Overview; opens `#summary`, one plain page of the pair's
  progress, Timeline, goals with check-ins, debriefs, to discuss, structures and resources (never
  My notes), with both names and the date, and "Print or save as PDF". Printing leaves out the
  header, bars and buttons. Remove in Settings says to save one first, as it deletes the space.
- **Forms:** what is wrong (a missing title, say) shows in the form without redrawing it, so
  nothing typed is lost (MS-Y). Leaving with something typed asks first (MS-AI).
- **Privacy:** the mentee's notes on guidelines stay private; the mentor sees progress numbers
  only, as before. The debrief form says "No names, NHI, addresses or dates of birth." and asks
  about text that looks identifying (SK-AD); its patient details never leave the phone.

## Where the code lives

| Part                                     | File                                              |
| ---------------------------------------- | ------------------------------------------------- |
| Styles (every class starts `ms-`)        | `styles/mentoring.css`                            |
| State, reading, events                   | `src/mentoring/screen.js`                         |
| Addresses (pure)                         | `src/mentoring/address.js`                        |
| The old page's redirect                  | `mentoring.html`, `src/mentoring/redirect.js`     |
| Items: shapes, sorting, checks (pure)    | `src/mentoring/items.js`                          |
| Progress cards, scenario lists (pure)    | `src/mentoring/overview.js`                       |
| Drawing: page and sections               | `src/mentoring/view.js`                           |
| Drawing: forms, item cards, shared bits  | `src/mentoring/forms.js`, `cards.js`, `markup.js` |
| Section icons (the study app's and more) | `src/mentoring/icons.js`                          |
| What's new: seen times per pair (MS-AC)  | `src/mentoring/seen.js` (also the tab's dot)      |
| The printable summary (MS-AE)            | `src/mentoring/summary.js`                        |
| A run's Timeline line, the tab's dot     | `src/mentorEvents.js`, `src/views/tabBar.js`      |
| Table and rules                          | `supabase/schema.sql` (`mentoring_items`)         |

The table `mentoring_items` holds every item of every space: `mentor_id`, `mentee_id`, `kind`
(`discuss`, `session` (Timeline entries), `goal`, `debrief`, `resource`, `mentor_note`,
`debrief_headings`, `structure`), `body`
(the item's fields as JSON, at most 10,000 characters), `done`, and who wrote and last changed it
and when (set by the database). Row level security lets only the two people of the link reach
it, and only the mentor reach `mentor_note`. `add_to_learn(person, guideline_ids)` adds
guidelines to the review-queue entry of the person, or of the other person of their link.

## Decisions

- MS-A (owner, 11 Dec 2026): one private shared space per mentor–mentee pair; the mentor sees
  where the mentee is up to across all study (more study areas may come), what was done
  together, goals and collected resources; the mentee sees the mentor's notes, looks up
  resources and leaves things to discuss. It should feel like its own app, with phone and PC
  layouts suited to the work.
- MS-B (Claude, 11 Dec 2026): one table for all kinds of item, the fields as JSON, so new kinds
  need no database change. Either person may change or remove any shared item (it is
  collaborative); the database records who wrote and last changed it.
- MS-C (owner, 11 Dec 2026): debriefs are not compulsory records: the pair agrees a structure,
  then makes a few notes together at the end of a job.
- MS-D (owner, 11 Dec 2026, option A): the mentor has private notes the mentee never sees.
- MS-E (owner, 11 Dec 2026, option A): debrief headings start from a template the pair edits.
  Template: What happened · What went well · What I'd do differently · CPGs to review.
- MS-F (owner, 11 Dec 2026): mentors still do not see the mentee's guideline notes.
- MS-G (Claude, 11 Dec 2026): removing a mentor link deletes its space (privacy), so Remove in
  Settings now asks first.
- MS-H (Claude, 11 Dec 2026): debriefs carry a reminder to leave out anything that could
  identify a patient (names, addresses, dates of birth, NHIs, exact times and places).
- MS-I (Claude, 11 Dec 2026): changes by the other person show when the page is reopened or
  come back to (MS-Z); there is no live updating (as the manager page).
- MS-K (owner, 11 Dec 2026): someone with a mentor or mentee has Mentoring as the third tab of
  the study app's tab bar, opening the space; the space shows the same tab bar, Mentoring
  current. (Since MS-AF the tab is for everyone; the links are read each time the app opens, for
  the tab's dot.)
- MS-J (owner, 11 Dec 2026): function first, then a design pass; the space should look and feel
  slightly different from the study app.
- MS-L (owner's notes on the preview, 11 Dec 2026): the Overview has small cards for guidelines
  and medicines complete only, then To discuss, a quick way into Debriefs, and open goals; a
  to-discuss item gets a box to record its answer; "Our debrief headings" is "Our debrief
  structure"; new colours, as the indigo was jarring (mostly in dark mode): a slate accent, and
  in dark mode no coloured header band.
- MS-M (owner, 11 Dec 2026): Sessions became the Timeline, a short record of what was done
  together; Claude added debriefs and achieved goals to it automatically.
- MS-N (owner, 11 Dec 2026): a new goal is broad or SMART.
- MS-O (owner, 11 Dec 2026): a Structure section where the pair records the assessment and
  clinical reasoning processes they use.
- MS-P (owner, 11 Dec 2026): a debrief's guidelines to review are searched and checked against
  the real guidelines, and can be added to one or both people's "Guidelines to learn"
  (`add_to_learn`); "CPGs to review" left the heading template. Older debriefs keep theirs.
- MS-Q (owner, 11 Dec 2026): a Scenarios section, with each scenario linked (the Overview's
  scenarios card went, MS-L).
- MS-R (owner, 11 Dec 2026): the "‹ Study app" header button went, as the tab bar leads back.
  Building an interactive artifact for comments took a long time; next time the owner notes
  changes from the preview instead.
- MS-S (owner's notes on the preview, 11 Dec 2026): each Overview card opens its section when
  tapped, and To discuss (Claude added Debriefs and Goals too) has a round "+" to add one. The
  owner asked for the Scenarios card to open the Scenarios tab, so Claude brought back a
  Scenarios card (reversing that part of MS-Q) showing the level and the recommended scenario.
- MS-T (owner, 11 Dec 2026): a structure is written as rows, like the debrief structure, with
  nested sub-steps. Claude: a Sub-step tick per row (indented under the row above) rather than
  drag handles, and rows added in place so nothing typed is lost.
- MS-U (owner, 11 Dec 2026): the Scenarios section has the study app's levels and a recommended
  scenario. Claude: one recommended (the study app offers two), starting on the mentee's level.
- MS-V (owner, 11 Dec 2026): try a few looks for the Overview. Claude built three (Cards,
  Catch-up, List) switchable on the page; the owner kept List (11 Dec 2026), and the picker and
  the other two went.
- MS-W (owner, 11 Dec 2026): try a few designs for the space's overall look, in line with the
  study app but a little more professional, keeping its icons for guidelines and the like.
  Claude: the study app's icons and family colours for guidelines, medicines and scenarios, new
  ones in the same style for the other sections, on the tabs and Overview rows; three designs
  (Clinic, Navy, Study app) switchable on the page, as MS-V. The owner kept Navy (11 Dec 2026)
  and the picker and the other two went.
- MS-X (owner, 11 Dec 2026): "Navy but lets try some different header colours. Also instead of
  the sliding header tabs (there's too many), can we have a home screen with a bunch of cards or
  some other way of quickly navigating between sections. The PC version looks good but its hard
  to navigate on a phone." Asked to try all three phone ways (Overview home, Home grid, Menu)
  and four colours beside Navy (Teal, Forest green, Charcoal, Burgundy). Claude: both switchable
  at the foot of each section, as MS-V. The owner kept Charcoal with Overview home (11 Dec
  2026); the pickers, the other colours, the Home grid and the Menu went.
- MS-Y (owner, 11 Dec 2026): "In add a structure, hitting add without a title deleted all the
  rows while also giving the please add a title prompt." Claude: every form now shows its
  problem in place instead of redrawing, so nothing typed is lost (all forms had the fault).
- MS-Z (owner's notes on the preview, 11 Dec 2026): "Why is there a refresh and sign out button
  not just the normal settings button the rest of the app uses? The cards cover a whole row each
  when they should be two columns which is what we had in the preview. The scenarios card should
  just show the total number of scenarios run 2 of however many there are." Claude: the header
  has the study app's Settings cog (Sign out is there, as in the study app); Refresh became an
  automatic read when the page is come back to, skipped while a form is open, with "Try again"
  if progress fails; the one-column cards were a broken line left in the styles by the MS-X
  change, now fixed with a test; the Scenarios card and Overview row say "N of M run".
- MS-AA (owner, 11 Dec 2026): "Can we please check this will integrate well with the rest of the
  app." Claude found and fixed two gaps: Settings opened from the mentoring page led back to
  Guidelines (now "‹ Mentoring", with Mentoring current in the tab bar, then by `?from=mentoring`, since MS-AH by the app itself);
  and the mentoring page's files were not in `version.json`, so "Update now" could leave a
  phone with an old mentoring page beside a new app. They are now listed (an exception to
  MV-H, as the page is a tab of the app on phones).
- MS-AB (owner, 11 Dec 2026): "Lets give the unique icons on the home screen different colours
  so it doesnt look as monotonous." Claude: a colour per section, kept clear of the study app's
  blue, purple and orange families and its green, on the icon tiles and the side list's icons;
  lighter shades in dark mode.
- MS-AC (owner, 11 Dec 2026): show what's new, "on each phone or computer" rather than in the
  account (no database change). Claude: "New" on section cards, rows and the side list, and a
  dot on the study app's Mentoring tab; times are the database's, and a space first opened on a
  device starts from then.
- MS-AD (owner, 11 Dec 2026): a Timeline entry and Back after a run for the mentee. Claude: the
  line is added for any run a mentor saves to a mentee (from the manager page too; if it fails
  the run is still saved and the message says so); "‹ Back to Mentoring" shows after any run
  opened from the space, the mentee's own included.
- MS-AE (owner, 11 Dec 2026): save or print a summary, with every section (goals and Timeline,
  debriefs, progress, to discuss, structure and resources); My notes are never in it. Claude: a
  page in the space printed with the browser ("Save as PDF" makes the file), naming both people;
  Remove's question in Settings points to it, as a yes/no question cannot offer a third choice.
- MS-AF (owner, 11 Dec 2026): "retain the mentoring tab for everyone and if there is no
  relationship ... have that as the create a mentoring relationship section; chances are most
  people using the app will be mentors/mentees". Owner's choices: set up right on the page (Show
  my code, and the mentor's code box), Settings > Mentors keeping the same controls; the demo
  shows the tab too, saying mentoring needs an account, with Make an account. Claude: this ends
  the tab going missing after a reload or on coming back from the mentoring page, found on the
  preview the same day, as the tab no longer waits on the links being read.
- SK-AK (owner, 18 Dec 2026): debriefs are written on the Skills log form and go into both
  skills logs (decision in full in `docs/skills-log-decisions.md`). The page's own debrief form and its
  guideline boxes went (MS-P's searchable boxes replaced by the form's guidelines); "+ Add a
  debrief" and Change are links to the study app; the mentor has Confirm on a debrief the mentee
  wrote.
- MS-AG (owner, 22 Dec 2026): "Mentoring currently is slow to load". The first answer kept the
  separate page and loaded its files together; MS-AH replaced it the same day, before release.
- MS-AH (owner, 22 Dec 2026): Mentoring becomes a screen of the app, "so it opens as instantly as
  the Skills tab", without changing its look; the last-open pair is read in the background after the
  app opens, quietly offline; `mentoring.html` stays as a redirect. Measured in Chrome at 80 ms a
  round trip (middle of 10): first opening 409 ms to 29 ms (study numbers 494 ms to 29 ms), coming
  back 307 ms to 29 ms, the Skills tab 29 ms; the app's first screen unchanged (about 0.7 s).
  Claude: nothing of a space is kept on the phone; a pair never opened on this phone starts with
  the first person; a mentee's own progress comes from the app, with no request; opening a tab home
  ends a run meant for a mentee, so it is never saved to them by surprise later; with no signal and
  nothing read, it says so with "Try again", not "Start mentoring".
- MS-AI (owner, 22 Dec 2026): in the app, Mentoring uses the app's own font; the "Report a mistake or
  request" link shows (it names the section only, never the pair or their words); leaving a form with
  something typed asks "Leave without saving?" (Keep writing / Leave), an untouched one does not.
  Claude: it also asks before a tap inside the space that would lose typing (Cancel does not ask), and
  a save that fails keeps what was typed, with the reason in the form.
- MS-AJ (owner, 23 Dec 2026): Mentoring is teal, to tell it from the Skill tracker, which stays charcoal (SK-BM). The
  header and accent are the Teal of the MS-X trial, in place of Charcoal; in dark mode only the accent is teal.
- MS-AK (F23, 23 Dec 2026): when the other person's account is deleted, a copy of the space shows at the
  top of Mentoring for 30 days to save or delete, with a dot on the tab (`src/farewells.js`).
- MS-AL (owner's phone tests, 25 Dec 2026): a debrief you wrote is not "New" once the other person confirms it. A change they
  make to its text while confirming is not marked either: the database can't tell the two apart.
- MS-AM (owner, 26 Dec 2026): "Change the cards on mentoring to I'm a mentor and I'm a learner. Clicking one either shows the necessary
  code or the textbox to add a code". Claude: one card open at a time, and tapping it again closes it; a mentor sees the same code
  again while it lasts and the app stays open, as a new code stops the old one. The page says "learner"; the rest of the app still
  says "mentee".
- MS-AN (owner, 27 Dec 2026; feature 54): "Make it show up on the mentors screen ... Im happy for it to be skippable I think they just need
  to know they're options." And "anything that opens to something else should look like a button": from three pictures, "A: card" for
  Our debrief structure, "as it defines one of the main features of the app". Claude: the quieter buttons (Change, Delete, Cancel,
  Open, Add a check-in, Save a summary) are outlined, folds have an arrow, and so is Download my data in Settings, the only other one found but Delete my account, which stays red text (SR-L); "‹ Home" and underlined links stay. Mentors already linked see the set-up card too, until it is done or skipped. Cards each
  person can move: "No" (plan 8.3).
- MS-AO (owner, 28 Dec 2026; feature 56): "Add the ability for editors to change the default debrief questions". Claude: one
  list for every debrief, in the skills log and in Mentoring, changed on the editor page and live the next morning like its other
  edits (`docs/editor.md`). A pair's own structure and debriefs already written are left alone.
