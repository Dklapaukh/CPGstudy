# Editor page

A page for editors to change the quiz questions:
<https://uptoscratch.org.nz/editor.html>. Questions are still built from the
guidelines by the same code as the app; an edit replaces only what an editor changed. Each
question is shown as learners see it once they answer it right, drawn by the quiz screens' own
markup (`src/views/quizMarkup.js`): a card turned over, a round marked, or the choices with the
right ones ticked. Random wrong answers are one example, the same each time the page is opened.

**What an editor can do.** Sign in with a study app account that has the editor role and find a guideline:
its questions are stacked as learners see them. Tap any text (a question, an answer, a choice,
an ordering card, a situation) to change just that text in a box drawn in its place; emptying a
step or wrong answer takes it out, and changing a random wrong answer keeps the others shown.
"Edit all" opens the whole form. For each question (Medicines quiz cards and every guideline
quiz question) an editor can:

- change the question and the right answer (a card's answer: "- " starts a bullet, two spaces
  before it indent it);
- change which headings are right in an "Under which headings" question, one per line; the guideline's others are
  the wrong ones (GQ-E in `guideline-quiz.md`);
- choose the wrong answers (empty means chosen at random each time, as before);
- change an ordering round's steps;
- leave a question out of the quiz;
- undo an edit.

**Scenarios.** The first screen has a Scenarios section. A scenario (`#s-<id>`) is drawn by
the app's own markup (`src/views/scenarioMarkup.js`) with its edits. Tap any value (title,
suburb, story, level, a patient's label or background, a vital, the intention, the guidelines
as CPG numbers) to change it in place. "Leave this scenario out of the app" hides it, and "Undo
all edits" removes the edit. A scenario edit is saved in the same `edits` table under
`scenario|<id>` and keeps what each value said when it was edited. When `content/scenarios.js`
later changes that value, the scenario is listed under "Needs review" (not when the file now
says what the edit says). **Editing switch (SC-M):** while `SCENARIO_EDITING_ENABLED` in
`src/constants.js` is `false`, scenarios are shown read-only with their Review card and
comments; none of the changes in this and the next paragraph can be made.
It is `true` again since 26 Nov 2026.

**Reviewing scenarios.** On the editor page every part of a scenario is shown open, the
intention with its intended outcomes as "Intention and debrief points". Each part has a 💬
Comment button with that part's questions; under the scenario a Review card grades it, sets the
levels it suits and ends with short summary questions, one per level. Reviews and comments are
saved under the editor's name, aiming for 3 editors per scenario; the first screen counts how
many you have reviewed and opens the next. See
[Scenarios](scenarios.md), "Reviewing scenarios".

**Benchmark sets (SC-L).** A Benchmark sets section on the first screen lists each learner
level's set in order, with a note when its presentation mix differs from the table in
[Scenario design](scenario-variations.md) or a scenario is not ticked for that level. "Change"
opens a box of scenario ids, one per line, in order (at most 8); "Back to the draft" returns a
level to `content/scenario-sets.js`. The change is saved under the edit id `scenario-sets`
(`src/scenarioSets.js`) and reaches the app the next morning in `content/scenario-set-edits.js`.

**Debrief questions (MS-AO).** A Debrief questions section on the first screen lists the default
questions every debrief starts with, in the skills log and in Mentoring. "Change" opens a box, one
question per line (at most 8, each up to 120 characters); "Back to the standard questions" returns to
`STANDARD_DEBRIEF_QUESTIONS` in `src/mentoring/items.js`. The change is saved under the edit id
`debrief-questions` and reaches the app the next morning in `content/debrief-question-edits.js`.
Pairs with their own debrief structure keep it, and a written debrief keeps its questions; the
page is `src/editor/debriefQuestionsPage.js`.

**New and deleted scenarios.** "+ New scenario" at the top of the Scenarios section opens one
form (`#new-scenario`): title, suburb, story, intention, presentation, patients (single or multiple), intended
outcomes (one per line), guidelines (CPG numbers) and one or more patients (up to 4), each with
a label, background and all eight vitals. Every box is needed; several patients need the
multiple-patients load and a label each. Saving checks the whole scenario, gives it an id from its
title (`fall-at-the-marae`, with `-2` when taken) and saves it as `scenario|<id>` with the whole
scenario under `added`. It is then changed in place like any other (there is no file version to
review). "Delete this scenario" asks once more, then deletes it for good: a new scenario's edit
is removed; a scenario of `content/scenarios.js` gets `{ "kind": "scenario", "deleted": true }`,
which hides it from the app and the editor page with no undo (to hide one for now, leave it out
instead). The daily copy keeps a new scenario only when it is whole (the same rules as
`tests/scenarios.test.js`, which also checks the published ones). To remove a deleted scenario's
text from the repo too, delete it from `content/scenarios.js` by hand; its edit then does
nothing.

**Related lists (feature 35).** A Related lists section on the first screen lists the drafting
batches in order, each with its progress ("Batch 1: dysrhythmias, 3 of 8 reviewed"), and opens
each drafted related-guideline list (`#r-<guideline id>`) for review: close calls first, then the
list drawn as the learner card will show it (ED-G) with each tile's and line's quoted words, and
Keep, Change or Remove on every one; "Left out by the draft" with "Add as a tile"; "+ Add a
guideline"; a verdict and "Anything unsafe or wrong?". A list is saved only when every item has a
choice (or as Needs redrafting with a note), under `related|<guideline id>` in the same `edits`
table, holding the final list, the verdict, the note and the draft it was made from. Agreed lists
reach the app the next morning; a list redrafted since, or whose quoted words a guidelines update
removed, is listed under "Needs review". How it works and its decisions: [Reviewed related
guidelines](related-guidelines.md), "Reviewing" and "Into the app".

**Jobs.** The editor page has no jobs: they are sent and checked outside the app. See
[Anonymised jobs](anonymised-jobs.md).

**When edits go live.** Saving writes the edit to Supabase's `edits` table at once (one row per
question; the page marks it "Not in the app yet"). Every morning `edits-sync.yml` runs
`scripts/sync-edits.js`, which copies the table into `content/card-edits.yaml` (the readable
record) and `content/card-edits.js` (what the app loads), and the scenario edits into
`content/scenario-edits.yaml` and `content/scenario-edits.js`, the related lists into
`content/related-reviewed.yaml` and `content/related-reviewed.js`, runs `npm run check` and pushes to
`main`. Phones get them on their next reload. To publish sooner, run "edits-sync" from the
Actions tab. The bot's commits have no `CHANGELOG.md` entry; the git history records them.

**After a guidelines update.** Questions with no edit simply follow the new guidelines. Each
edit keeps a copy of what its question said when it was edited; when an update changes that
(a different dose, step or wording) or removes the question, the edit is listed under "Needs
review" and shown three ways: when edited, what learners see now, and what the guideline now
gives. Until an editor chooses, learners keep the edit. "Keep the edit" accepts the new
guideline under it; "Use the guideline's version" removes it. Question ids leave out numbers, so
a changed dose keeps its edit for review instead of losing it. The daily copy also prints how
many edits need review.

**Setting it up.** Who is an editor is a row in `roles` with the role `editor` (Table Editor;
`docs/supabase.md`, "Giving someone a role"). The page writes the `edits` table: leave it alone.

## Decisions

- ED-A (owner, 17 Nov 2026): questions are built from the guidelines at run time; only edits
  are stored (`content/card-edits.yaml` and `.js`). AU-B: the YAML stays as the readable record.
- ED-B (owner): the page saves to the `Edits` tab; a daily workflow copies it to the repo.
  Rejected: the backend committing with a GitHub token; editors sending files to the owner.
  Local-only storage was also rejected (managers read the Sheet; Safari clears data after 7 days).
- ED-C (owner): editors change a question, its answers, an ordering round's steps, or leave it out.
- ED-D (Claude): review is per question; an edit whose question changed stays live until kept or
  dropped.
- ED-E (Claude): question ids leave out digits, so a changed dose keeps its edit for review.
- ED-F (owner, 17 Nov 2026): laid out like the study app; no longer loads `manager.css`.
- ED-G (owner, 17 Nov 2026): questions shown as learners see them, in the answered-right state;
  random wrong answers seeded by question id; markup shared via `src/views/quizMarkup.js`.
- ED-H (owner, 18 Nov 2026): tap any box to edit it in place; "Edit all" keeps the whole form
  (the only place to leave a question out); markup shared via an optional `editing` argument.
- SC-D (18 Nov 2026): scenarios are edited in place; edits go in `Edits` as `scenario|<id>`.
- SC-M (owner, 25 Nov 2026): scenario editing paused until the review is finished, behind one
  flag (`SCENARIO_EDITING_ENABLED`); the page blocks every scenario write. Switched back on
  26 Nov 2026 (SC-U).
- SB-O (6 Dec 2026): passcode sign-in and the Editors and Edits tabs of the Sheet are gone; the
  page signs in with an account and saves to the `edits` table (`src/editor/supabaseEdits.js`).
