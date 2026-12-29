# Custom verbal scenarios, and runs for someone else (features 36 and 58)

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

## Run for anyone: sent as a request (CS-I)

Whoever runs the scenario, on their own phone, picks **Someone else** in the Finish form's **Save this run to**, or first,
in **Running one for someone else?** at the top of Verbal scenarios (CS-H; it holds for every scenario run until they leave
Verbal scenarios). That opens a search: the people they can already find by name when logging a job (`crew_people`), or anyone
by their whole email. A mentee, picked either way, still has the run saved straight away (MV-M).

- **Save the run** sends it. Nothing changes on the runner's phone (no streak day, level or Learn next). The run is kept on the phone until it
  has gone (`src/sharedOutbox.js`), so none is lost without signal. One the database won't take (they are no longer in your list, or too many were
  sent) stays there with why, **Try again** and **Delete**; the Activities tab has a dot for it.
- **Sent, waiting for an answer (n)**, folded near the foot of Verbal scenarios, says who, which scenario and when, with **Withdraw**
  (asked first). Never the score: once sent, only the learner can read the run (MV-T).
- **The learner** gets a notification saying who (`docs/notifications.md`), a dot on Activities, and a card at the top of Verbal scenarios:
  who ran it, the scenario, when and the score, with **Add to my record** or **No thanks** (asked first). Added, it is in their own
  record as a run saved by a mentor is, and a scenario someone wrote opens straight away. Ticked guidelines don't go to their Learn next.
- One nobody answers is deleted after 30 days. If it was withdrawn, answered or deleted before Add to my record gets there, the app says nothing was
  added, unless the run is in the record already (an earlier answer whose reply was lost).
- One that arrives while the app is open shows at once where notifications are on: the service worker tells the page (`run-sent`).

(`src/runOffers.js`, `src/runOfferEvents.js`, `src/views/runOffersView.js`; tests: `tests/runOffers.test.js`, `npm run check:schema`.)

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

- `run_offers` (who from, who to, scenario, its title, the run, when), closed to everyone: only its functions reach it.
  `send_run_offer(id, person, scenario, title, run)` takes only someone in `crew_people` (finding someone by email puts them there), and only a
  run shaped as the app makes one (`private.is_run_to_send`: a new field in `runForSaving` is added there first); at most 10 may wait for one person and 50 in all, and none go
  once 200 of a person's were answered or withdrawn in 30 days.
  `my_run_offers()` lists both ways, the run itself only to whom it is for. `withdraw_run_offer(id)` is the sender's,
  `answer_run_offer(id, yes or no)` the learner's: it saves the run with `private.add_scenario_run`, as `add_mentee_run` does. Answered or withdrawn, the row goes;
  its id and sender are kept 30 days (`private.answered_run_offers`), so one sent again after a lost reply, or arriving after it was withdrawn, doesn't come back. Old ones
  are deleted whenever anyone sends, reads or answers one. The NHI block covers it.
- `run_codes`, `new_run_code()`, `run_code_name(code)` and `add_run_by_code(code, scenario, run)`: the 6-letter codes before
  requests, kept for one release for phones still on the older app, then dropped.
- `custom_scenarios` (id, author, scenario, suggested, status `new`, `added` or `declined`,
  created). Each person adds, reads and deletes their own (not once added); editors read the
  suggested ones. Nobody updates rows directly: editors decide through
  `set_custom_scenario_status(id, status)`. `custom_scenarios_by_id(ids)` gives any signed-in
  person the scenarios with those ids (at most 100), never a list of everyone's.

## Still planned

- Dropping `run_codes` and its functions, in the release after run requests.
- Changing a custom scenario after saving it (for now: delete it and write it again).

## Decisions

- CS-A (owner, 20 Dec 2026): "I'd like to add a custom verbal scenario option. The details
  should be saved and then editors can assign it a level for it to be added to the bank." Who
  can submit: "anyone signed in". Is it also a run: A, "Yes. The mentor writes the scenario
  briefly, runs it out loud, then uses the normal debrief and score." Privacy: A, invented
  scenarios only, with a required "no real patient or job details" tick and an editor check
  (keeps AJ-L). Form length: "Full", the same form editors use. Which go to the editors: "Ask
  each time", a Suggest it for the bank tick, ticked to start.
- CS-B (owner, 20 Dec 2026; the code replaced by CS-I): "I want to add a function where anyone can run a scenario for
  anyone else given that people often work for brief periods outside of formal mentoring." On
  how: "Can 1 be done with a code or a QR code?", option 1 being the learner's code (shown for 30
  minutes, typed by the runner, saved straight to the learner's record).
- CS-C (Claude): replaced by CS-I.
- CS-D (Claude, from CS-A): an editor adds a suggestion from the same form, filled in, with level
  ticks; at least one level is needed. It keeps its id so its runs count; Not for the bank is
  asked first. Only suggestions not yet decided are listed.
- CS-E (Claude): custom scenarios have no levels in the study app, so they sit under Your own and
  never in Up next, the level progress, the guideline pages or a manager's recommendations; once
  added to the bank they are bank scenarios like any other.
- CS-F (Claude): a run for someone else is treated like a mentor's run for a mentee (MV-M): no
  streak day, Learn next or level on the runner's phone, and no Timeline line (there is no
  mentoring space). The runner sees the learner's name, never their progress.
- CS-G (Claude): the privacy page says who can read a written scenario, and who can read a run sent to someone.
- CS-H (owner, 25 Dec 2026): run codes work, "but can we have the run for someone else option at the
  scenarios home screen". Claude: at the top, with mentees in the same list; going back to a tab's home puts
  it back to "Me", so a run of your own is never saved to someone else by surprise.
- CS-I (owner, 29 Dec 2026): "Would it be easier to just have the other person input a name or email and the other person gets a
  notification to accept or not?" One nobody answers waits "30 days, then it is deleted" (option A). Scores are private: "the only people that can
  see their scores are themselves" (MV-T), so the sender never sees the score again once it is sent.
- CS-J (Claude, from CS-I): the sender isn't told which answer was given: the run leaves their list either way. No thanks and Withdraw ask first, as the run
  can't be got back. No button on the notification yet. Limits of 10 and 50 waiting. People are listed as for a job with no time, not by the
  shift working now, as the plan said the people already listed. A phone with notifications on gets this
  kind too, even if other kinds were turned off there, as nobody turned this one off (`wantedKinds`). A run is dated by the server's time (`src/clock.js`).
