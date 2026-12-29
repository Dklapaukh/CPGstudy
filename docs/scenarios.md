# Verbal scenarios

Activities > Verbal scenarios (`#scenarios`; called Scenarios until 18 Dec 2026, SK-AM in
`docs/skills-log.md`: verbal, to tell them apart from manikin simulations in the Skills log) offers hand-written openings for a mentor to run
(`content/scenarios.js`, plus any added on the editor page), each in the Wellington region.
Each scenario has two tags (decision 19 Nov 2026, SC-E), which replaced the old levels 1 to 5:

- **Presentation** (the scenario level, stored as `complexity`; SC-O, SC-U): 1 Common
  presentation, 2 Undifferentiated presentation (the story fits more than one condition), 3
  Complex or atypical (two problems at once) (`SCENARIO_COMPLEXITY`). Severity is separate, so an arrest can be a common presentation.
- **Patients** (stored as `load`): Single patient or Multiple patients (`SCENARIO_LOADS`, keys
  `single` and `several`). Delegation is not its own tag (SC-W): it is one way to make a
  scenario more complex, through a Scene load variation card.

A scenario may also have the **levels it suits** (decision 24 Nov 2026): any of Student,
Graduate paramedic, Supervised paramedic, Paramedic and Intensive care paramedic
(`SCENARIO_LEVELS`, the optional `levels` field). Editors set them while reviewing and see these
names. **Learners see only numbers** (SC-X): Level 1 (Student) to Level 5 (ICP), in the
"Suits levels 2, 3" pill, the variation cards, the give-if-asked guide and the debrief.

**The Scenarios screen** (SC-X, 3 Dec 2026) has no full list. Top to bottom: **Level 1 to Level
5** chips (only levels with a benchmark set or a scenario); "Level 2: 3 of 14 done" over a thin
progress bar; **Up next**, at most two scenarios not yet run on this tracker
(`SCENARIOS_RECOMMENDED`); **Done (n)**, folded, the level's run scenarios with their scores, to
open a debrief or run one again; and **Your progress**, folded (each complexity and number of
patients: how many run and the average latest score). A level's order (`levelOrder` in
`src/scenarioLogic.js`) is its benchmark set first, in order (SC-L, `content/scenario-sets.js`
with the editors' changes; see [Scenario design](scenario-variations.md)), then every other
scenario that suits the level, simplest first (complexity, then single patient before
multiple). Finishing one brings in the next. When all are done the screen suggests the next level.
The screen opens on the level picked, else the level saved with this tracker's last run, else
Level 1; saving a run with a level moves the screen to it. A scenario with no levels set is
never offered (`toddler-in-the-pool` has none yet).

A scenario (`#scenario-<id>`) shows its tags, title, suburb and story, then, when it has any,
**Give if asked (for the mentor)** (folded; SC-P): the facts the learner should find out by
asking, such as what would give the answer away, under one line on how freely to give them by
level (`GIVE_IF_ASKED_GUIDE`; `giveIfAsked`, at most 8). Then vitals in one row, the
patient background, the intention with its intended outcomes (folded), **Ways to vary it**
(folded; SC-N): the variation cards, each a lever (`SCENARIO_LEVERS`; a Complexity card also has
its rung, `COMPLEXITY_RUNGS`), the levels it suits and one or two lines for the mentor
(`variations`, at most 6, `src/scenarioVariations.js`), and its guidelines. On the editor page
the cards are one box, one card per line: "Complexity, overlapping (Paramedic, ICP): …". A
guideline opened from it has "Back to scenario".

**Finish scenario** opens the debrief on the learner's phone (SC-F), for the mentor to fill in
with the learner:

- a **Debrief guide** (folded): the four PEARLS steps (Eppich and Cheng 2015): Reactions,
  Description, Analysis, Summary;
- the **learner's level** (Student to Intensive care paramedic, or Not said), starting on the
  level saved with this tracker's last run (`level`; `lastLearnerLevel`);
- **What this scenario emphasises**: the scenario's intended outcomes, as a list, not rated;
- a **rating for each of six competencies** (SC-R, `DEBRIEF_COMPETENCIES`, each with a line on
  what to look for): Structured assessment, Problem representation, Differentials, Management to
  the CPG, Escalation and consultation, Handover and communication. Each is rated on how much
  help the learner needed, after the O-SCORE: Not done, Talked through, Prompted, Independent
  (0 to 3, `DEBRIEF_RATINGS`). One that didn't come up is left blank. Runs saved before 26 Nov
  2026 rated each intended outcome instead; a run's `rated` field says which (none means
  outcomes), and their debriefs still show those ratings;
- **Add to Learn next:** tick the guidelines they struggled with (they go to Learn next,
  which holds 10);
- three optional notes, each up to 400 characters (`MAX_DEBRIEF_NOTE`): Went well, To work on,
  and the learner's take-away.

**Save the run** gives the score: the ratings as a percentage of the most possible, blanks left
out (`scoreOf` in `src/scenarioLogic.js`; no ratings, no score). Saving also counts today's
streak day (see [Streak and Data tab](streak-and-stats.md)). The run is saved in the learner's
tracker as one extra entry (`scenario-run-<id>`) holding the run count and the last 3 runs, so
the backend doesn't change. The list shows "✓ Run <date> · <score>%", and the scenario shows
its debriefs, folded. A score only compares well when the same mentor rates consistently.

Saving the run replaces Finish with **What next?** (SC-Y): the next scenario up at the learner's
level (or a note that the level is done), Run it again (the same scenario from the top),
All scenarios, or Activities home. It shows once,
straight after the save; opening the scenario again shows Finish.

Cancel on the form closes it at once when empty, and asks first once anything is rated, ticked or typed (NV-Z, `navigation.md`).

**The screen stays awake** (SC-Z, `src/screenAwake.js`) while a scenario or its Finish form is open, until 30 minutes after the last
touch, key or scroll; the next touch keeps it awake again. The phone ends it whenever the app is hidden, so it is asked for again on
coming back. A phone that refuses (low battery, an iPhone older than iOS 16.4, or 18.4 for the installed app) sleeps as usual, with no
message. Nothing on the screen shows it.

## Reviewing scenarios (editors)

So later scenarios can be written better (decision 24 Nov 2026), editors grade each scenario on
the editor page, on a phone. The first screen says "You have reviewed N of M scenarios" with a
button to the next one. Under each scenario a **Review this scenario** card has:

- **Suits these levels**: tick every level; saving changes the scenario's `levels` too;
- under it, **How could it be changed to suit the levels not ticked?** (`otherLevels`),
  free text up to 600 characters; it is for the review only and changes nothing in the app;
- four grades, each Poor, OK or Good: **Realistic**, **Clinically consistent**, **Clear teaching
  point**, **Right difficulty** (`REVIEW_CRITERIA` in `src/scenarioReviews.js`);
- **Problems**, any of eight one-tap faults such as "Vitals don't fit the story" or "Gives the
  answer away" (`REVIEW_PROBLEMS`), so they can be counted;
- **Overall** (needed): Use as it is, Small changes, Needs rewriting, Take it out;
- **What would make it better**, up to 600 characters;
- a short **Summary** (decision 24 Nov 2026, SC-J): "What does it teach best?", "Anything
  unsafe or wrong?" (`REVIEW_QUESTIONS`), each up to 200 characters.

**In-line comments.** Each part of the scenario on the editor page (story, give if asked, each patient's
vitals, background and what happened next, the intention, the debrief points and
the guidelines) ends with a **💬 Comment** button. It opens a box showing that part's questions
(`COMMENT_PARTS` in `src/scenarioComments.js`, such as "Do the vitals fit the story, the age and
how unwell they are?") above the comment. The guidelines' box also takes **guidelines to add**
as CPG numbers, each checked against the app's list (not a real number, or one the scenario
already has, is refused). An editor's comments on a scenario are one row in the Edits tab,
`scenario-notes|<scenario id>|<editor>`; emptying them all removes it. Editors see only their
own comments, so each review stays independent.

**Who reviewed.** Every review and comment is saved under the editor's name. The aim is **3
editors per scenario** (`REVIEWS_GOAL`): the scenario screen says "Reviewed by N of 3 editors:
names", each row of the list shows "N/3 editors", and the first screen counts how many
scenarios have 3.

**Save and next** saves and opens the next scenario you haven't reviewed; **Save review**
stays. Each editor has one review per scenario (saving again replaces it), kept in the Edits
tab as `scenario-review|<scenario id>|<editor>`, so no backend change was needed. The daily
copy writes them all to `content/scenario-reviews.yaml`: a summary (verdicts, the average of
each grade, problems by how often, reviews per editor, scenarios with 3 reviews), any older
one-line-per-level notes gathered by level (`levelNotes`), then each scenario's reviews (with
`otherLevels`) and in-line comments. The app never loads it.
**Read it before writing new scenarios**, and fix the scenarios marked Small changes or Needs
rewriting.

The scenario design (three levels, openings, variation cards, competency ratings) is in [Scenario design and variations](scenario-variations.md).

## What happened next

A new scenario written on the editor page may hold, per patient, a note on the first vitals,
later vitals, an assessment, the treatment and response and a follow up (`src/scenarioEdits.js`),
all optional; in the app later vitals, treatment and follow up are in a folded "What happened
next (for the mentor)". Staff jobs are not sent through the app: see
[Anonymised jobs](anonymised-jobs.md).

## Where the content stands (8 Dec 2026)

49 scenarios (Common 23, Undifferentiated 9, Complex 17). The variation cards, re-tags and "give
if asked" facts are Claude's drafts for editors to check. From the review, for the owner: CPG
12.12 has no steroids, so the anaphylaxis outcome names its additional treatments;
`remutaka-motorbike` gained a hidden chest injury; Colonial Knob replaced Ōtaki Forks with no
helicopter.

Claude's drafts of 26 Nov, looked at by the owner and fine, with no label (26 Dec 2026): ICP `missed-dialysis`,
`missed-her-steroids`, `queen-elizabeth-park-fall`; Paramedic and ICP `indigestion-johnsonville`;
Paramedic `satay-at-the-takeaway`, `breathless-upper-hutt`, `through-the-glass-door`,
`blocked-catheter`, `wrist-and-a-fever`.

Possible later: scenario recommendations; adding or removing patients of a scenario on the editor
page; tap-editing a new scenario's treatment and later vitals.

## Decisions

- SC-A (18 Nov 2026): level and theme filters; themes from guideline sections
  (`SCENARIO_THEMES`), Rural from a hand-set field. SC-B: no recommendations for now. (Both
  filters were replaced by SC-X; the theme code was removed 8 Dec 2026, the `rural` field kept.)
- SC-C: Finish ticks struggled guidelines (to Learn next) and saves `scenario-run-<id>`
  (run count and last 3 runs) on the learner's tracker.
- SC-E (19 Nov 2026, after a literature review): levels 1 to 5 replaced by complexity and scene
  load. Easy-to-hard is well supported (Issenberg 2005; Cook 2013, effect size 0.68), but old
  levels 4 and 5 added scene load, not clinical difficulty, so that is its own axis (4C/ID).
- SC-F (19 Nov 2026): 3 intended outcomes, PEARLS guide (Eppich and Cheng 2015), O-SCORE-style
  ratings (entrustment anchors are more reliable than norm-based ones), score as above.
- SC-H (owner, 24 Nov 2026): levels a scenario suits; "Supervised paramedic" kept (owner).
- SC-I (Claude, 24 Nov 2026): the Review card as above, one review per editor per scenario.
- SC-J (owner, 24 Nov 2026): in-line comments, editors see only their own, aim 3 editors.
  Order of work: review the scenarios first, then rewrite marked ones and build the generator;
  no learner-facing changes until the review is complete.
- SC-L (owner, 24 Nov 2026; after the rewrites): a benchmark set to place a learner at a level,
  and per-level "move on" series. Built 26 Nov 2026 (`docs/scenario-variations.md`).
- SC-W (owner, 3 Dec 2026): a simpler list. Two tags only, complexity and single or multiple
  patients: Delegation was just more complexity, so its 7 scenarios are Single patient and an
  older saved `delegation` reads as single. One Level dropdown replaces Suits and Benchmark set:
  the benchmark set shows first, then everything else that suits the level, since the sets are
  benchmarks, not the only scenarios for a level.
- SC-X (owner, 3 Dec 2026): learners see numbered levels (Level 1 to 5), editors the practice
  levels, to feel more like a game. No scrolling through every scenario: at most two not yet
  run are offered at a time, the level's benchmark set first. Replaces SC-W's Level and Theme
  dropdowns and Complexity and Patients chips (the tags stay, and the progress table uses them).
  The benchmark sets stay as they are; editors will review them as users grow.
- SC-Y (owner, 10 Dec 2026): saving a run no longer leaves the learner at the top of the same
  scenario; a What next? card offers the next scenario, the Scenarios list or Activities home. Run it
  again added the same day (owner).
- MV-M (owner, 10 Dec 2026): a mentor can run a scenario for their mentee entirely on the
  mentor's phone. Finish has **Save this run to**: Me or each of the account's mentees (shown only
  to an account with mentees); a scenario opened from a mentee's page in the manager view
  (`#scenario-<id>/for/<their account id>`) starts on that mentee. The run, ratings and debrief
  notes go to the mentee's own record of the scenario through `add_mentee_run` (only a linked
  mentor may; keeps 3 runs, as the app does), so it is logged in history, shows on the manager
  page at once and on the mentee's phone at its next sync. Nothing changes on the mentor's phone:
  no streak day, no Learn next, no level. Ticked guidelines are kept with the run but are not
  added to the mentee's Learn next. If the mentee saves their own run of the same scenario while
  offline at the same moment, the later save wins (rare).
- SC-Z (feature 44, owner, 25 Dec 2026, "2a"): the screen stays awake "while a scenario or its debrief is open, until 30 minutes
  without a touch". Rejected: as long as it is open; only after tapping "Keep screen on". Claude: the list, Write your own, What next?
  and a guideline opened from the scenario do not count, so there the phone sleeps as usual; opening the scenario counts as a touch.
- SC-AA (owner, 26 Dec 2026), on the nine scenarios no editor had marked as reviewed: "I have looked at them and they are fine. No label."
