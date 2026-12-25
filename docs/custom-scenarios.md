# Custom verbal scenarios and run codes (feature 36)

Staff often work together for short spells outside formal mentoring. This feature lets anyone
signed in write their own verbal scenario, run any scenario with anyone, and suggest what they
wrote for the bank, where editors set its levels and add it for everyone.

## Write your own (CS-A)

Verbal scenarios › **+ Write your own** (`#write-scenario`; accounts only, the demo keeps
nothing) opens the editors' New scenario form (`src/views/scenarioDraftForm.js`, shared with
the editor page; the form's buttons are `src/scenarioDraft.js`): title, suburb, story, intention,
presentation, patients tag, intended outcomes, guidelines and each patient's background and
vitals. Every box is needed except those marked optional, as on the editor page. Under it are two
ticks:

- **It's made up** (needed): no real patient, job or person is in it, even with names changed.
  This keeps AJ-L: the app holds no job data.
- **Suggest it for the bank** (ticked to start): the editors see it.

**Save and run it** checks the form (`readNewScenario`), saves the scenario to the
`custom_scenarios` table and opens it (`#scenario-<id>`) to run like any other. Its id is the
title and four random letters or digits (`fall-at-the-marae-k3x9`, `customScenarioId`), at most
27 characters, so it never clashes with a bank scenario or someone else's.

A custom scenario's screen starts with a card: "Your own scenario" and where it stands with the
editors (suggested, added, kept out of the bank, or kept to yourself), with **Delete this
scenario** (asked first; not once it is in the bank; runs saved with it stay). For someone a
scenario was run with, the card says someone wrote it and ran it with them.

The Scenarios screen lists custom scenarios under **Your own (n)**, folded: those written here
and those others wrote and ran with this person. They have no levels, so they never appear in Up
next or the level progress. They are kept on the phone by account (`CUSTOM_SCENARIOS_KEY`) so
they open without signal, and read again each time the Scenarios screen opens
(`src/customScenarios.js`): the account's own, then, through `custom_scenarios_by_id`, any
scenario with a run on this tracker that is neither in the bank nor its own.

## Run for anyone: run codes (CS-B)

Under Verbal scenarios, **Someone running one with you?** › **Show my code** shows a 6-letter code
(no I, L, O, 0 or 1) in large letters, lasting 30 minutes; **New code** replaces it. Whoever runs
the scenario, on their own phone, picks **Someone else** (or a mentee) and types the code, either first,
in **Running one for someone else?** at the top of Verbal scenarios (CS-H; it holds for every scenario run
until they leave Verbal scenarios), or in the Finish form's **Save this run to**, which starts on that choice. Once a whole code is typed the form says "Saving to Kim." (or that no one has
that code). **Save the run** puts the run in that person's own record (`add_run_by_code`), as a
mentor's run for a mentee does (MV-M): it shows on their phone at its next sync, nothing changes
on the runner's phone, and ticked guidelines are not added to their Learn next. One code saves
any number of runs while it lasts, and the typed code is kept for the runner's next run.
(`src/runCodes.js`, `src/runCodeEvents.js`.)

## The editors' side (CS-D)

The editor page's first screen has **Suggested by staff** (`src/editor/suggestedPage.js`): the
suggested scenarios not yet decided, oldest first. One opens (`#cs-<id>`) in the New scenario
form filled in (`draftOfScenario`), with **Suits these levels** ticks under it. Editors fix any
box, tick at least one level, then:

- **Add to the bank**: saves it as a new scenario's edit (`scenario|<id>` with the whole
  scenario under `added`, its levels included) under the **same id**, so runs already saved with
  it count, then marks it added. It opens as a bank scenario on the editor page and reaches the
  app the next morning, like any new scenario. (If the bank already uses the id, it gets a new
  one from its title.)
- **Not for the bank**: asked first, then marked declined. Its writer can still run it.

## The database (supabase/schema.sql)

- `run_codes` (code, learner, expiry; one per person, no rules so nobody reads it directly) with
  `new_run_code()`, `run_code_name(code)` and `add_run_by_code(code, scenario, run)`. Saving a
  run is shared with `add_mentee_run` through `private.add_scenario_run` (same behaviour as
  before).
- `custom_scenarios` (id, author, scenario, suggested, status `new`, `added` or `declined`,
  created). Each person adds, reads and deletes their own (not once added); editors read the
  suggested ones. Nobody updates rows directly: editors decide through
  `set_custom_scenario_status(id, status)`. `custom_scenarios_by_id(ids)` gives any signed-in
  person the scenarios with those ids (at most 100), never a list of everyone's.

## Still planned

- A QR code for the run code (decision CS-C).
- Changing a custom scenario after saving it (for now: delete it and write it again).

## Decisions

- CS-A (owner, 20 Dec 2026): "I'd like to add a custom verbal scenario option. The details
  should be saved and then editors can assign it a level for it to be added to the bank." Who
  can submit: "anyone signed in". Is it also a run: A, "Yes. The mentor writes the scenario
  briefly, runs it out loud, then uses the normal debrief and score." Privacy: A, invented
  scenarios only, with a required "no real patient or job details" tick and an editor check
  (keeps AJ-L). Form length: "Full", the same form editors use. Which go to the editors: "Ask
  each time", a Suggest it for the bank tick, ticked to start.
- CS-B (owner, 20 Dec 2026): "I want to add a function where anyone can run a scenario for
  anyone else given that people often work for brief periods outside of formal mentoring." On
  how: "Can 1 be done with a code or a QR code?", option 1 being the learner's code (shown for 30
  minutes, typed by the runner, saved straight to the learner's record).
- CS-C (Claude, closest to CS-B): a typed 6-letter code, like the mentor codes, and no QR code
  yet. Showing a QR code is easy, but scanning one inside the app needs a camera scanner library
  (about 250 KB, no build step), and a phone's own camera would open the link in the browser
  rather than the Home Screen app, where the person may not be signed in. It would save typing 6
  letters. Can be added if the owner wants it.
- CS-D (Claude, from CS-A): an editor adds a suggestion from the same form, filled in, with level
  ticks; at least one level is needed. It keeps its id so its runs count; Not for the bank is
  asked first. Only suggestions not yet decided are listed.
- CS-E (Claude): custom scenarios have no levels in the study app, so they sit under Your own and
  never in Up next, the level progress, the guideline pages or a manager's recommendations; once
  added to the bank they are bank scenarios like any other.
- CS-F (Claude): a run saved by code is treated like a mentor's run for a mentee (MV-M): no
  streak day, Learn next or level on the runner's phone, and no Timeline line (there is no
  mentoring space). The runner sees the learner's name, never their progress.
- CS-G (Claude): the privacy page says who can read a written scenario and what a run code
  allows.
- CS-H (owner, 25 Dec 2026): run codes work, "but can we have the run for someone else option at the
  scenarios home screen". Claude: at the top, with mentees in the same list; going back to a tab's home puts
  it back to "Me", so a run of your own is never saved to someone else by surprise.
