# Navigation sections

The study app's top-level navigation (feature 29, `src/views/tabBar.js`).

- A bottom tab bar, Guidelines · Activities · Skills · Mentoring, each with an icon and a label;
  the current tab has a tinted pill and `aria-current`. Skills (`#skills`) is the skills log and
  tracker (feature 30, `docs/skills-log.md`); its entry form hides the tab bar while open.
- The two tab homes share the top bar: "Up to Scratch" over "EAS Clinical Practice Guidelines" on
  the left, the streak rat and Settings on the right.
- Mentoring (`#mentoring`, its sections `#mentoring/<section>`, `src/mentoring/screen.js`): the
  mentoring space, a page of its own until MS-AH (`docs/mentoring.md`).
- Guidelines (`#`, `src/views/listView.js`): the progress card (rings, random guideline, a Learn
  next row with "n of 10"), filters, search and the sections.
- Activities (`#activities`, `src/views/activitiesView.js`): one row per quiz with a short line
  under its name (the Medicines quiz's says how many cards are waiting today), in the order
  Medicines quiz, Medicine test, Draw up the dose, Guideline quiz, Pick the guideline, Verbal scenarios, under the
  Guideline of the day card (`docs/guideline-of-the-day.md`) while it is not done.
- "Today's study" (`src/todayStudy.js`) is a green button above them that names its pick and
  starts it: the Medicines quiz (a session starts at once) while cards wait today; then a
  guideline quiz for each Learn next guideline not ticked off and not played today; then a
  random guideline not played today, the same one all day until it is played. Verbal scenarios are
  left out (they need a mentor). If every guideline was played today it reads "Today's study
  done ✓". Anonymised jobs and "Add a job you went to"
  follow once both addresses in `src/constants.js` are real (`addressesAreReal`).
- The tab bar shows on both homes, guideline pages (Guidelines), Settings (the tab it was opened
  from, which its Back link returns to) and each activity's start or finish screen
  (Activities). It is hidden while a Medicines quiz session, guideline quiz play, Medicine test,
  Pick the guideline round or a verbal scenario is running.
- Back from an activity goes to Activities; from a guideline quiz opened by "Quiz this
  guideline" it goes back to the guideline (as before).
- Ending a round (`src/endCheck.js`, `src/views/endQuestion.js`): once a Guideline quiz,
  Medicine test, Pick the guideline or Draw up the dose round has an answer, End asks in the bar "Keep this quiz / test /
  round for later?" with End, Keep going and Keep for later (`docs/unfinished-rounds.md`; the demo: "End now?"); any
  other tap drops the question. "‹ Back" at the
  top left and the phone's Back do just what End does (NV-T, `pressEnd` and `ROUNDS` in `src/events.js`). The
  Medicines quiz never asks (each rating is already saved), nor does a finished round.
- The bar at the foot of a round (NV-X, `src/views/roundBar.js`), in all five quizzes, tests and rounds: where you are, then "Right" or
  "Not quite", with End at the right; under it the one main button (Check, Draw it up, Next, See score) or the Medicines quiz's
  buttons. It is one height throughout, and greyed where nothing can be pressed yet. The guideline's strip sits on it; the opened
  guideline covers it. A dragged card or piece takes its top as the screen's edge (`screenFoot`).
- On a finish screen the link at the top names the activity ("‹ Medicine test") and goes to its start screen, as the phone's Back does
  (NV-Y); opened from a guideline, both go back to that.
- A link to a screen (a guideline, an activity) opened on a first visit opens that screen in the
  demo, not the list (AC-A, `tests/firstVisitLink.test.js`).
- Guideline pages: To revisit and Done only; "Quiz this guideline" below the notes (a card like the
  Activities rows) when it has a guideline quiz (UR-V).
- Screenshots: `node scripts/screenshots.js shoot <dir> [--root <checkout>] [--full]
[name=hash[!selector]...]` (390 px, light and dark, on the demo, offline) and `compare
<before> <after> <out>` for labelled Before/After pictures side by side. Needs Chrome
  (`CHROME_PATH` for another build).

## Decisions

Owner, 8 Dec 2026:

- MS-K (owner, 11 Dec 2026): a third tab, Mentoring, for someone with a mentor or mentee; it
  opens the mentoring space (`docs/mentoring.md`).
- NV-A: bottom tab bar Guidelines · Activities · Skills, icon and label; the top bar keeps the
  title, streak rat and Settings.
- NV-B: Activities lists the quizzes separately, not grouped: Medicines quiz, Guideline quiz,
  Pick the guideline, Medicine test, Scenarios; room at the top for "Today's study".
- NV-C: Anonymised jobs (quiz link and "Add a job" form link) live in Activities but stay
  hidden while `ANONYMISED_JOBS_URL` and `ADD_JOB_FORM_URL` in `src/constants.js` are
  placeholders.
- NV-D: the Skills tab is hidden until the skills tracker (feature 30) is built, after the
  Phase 2 consistency and clarity work. Built 17 Dec 2026 (on `dev`).
- NV-E: the manager and editor pages stay separate pages.
- NV-F: the streak rat stays in the top bar and the progress rings on Guidelines (to be
  confirmed with a mockup).
- NV-G: each tab has its own home, so Back from a quiz returns to Activities; guideline pages
  get a "Quiz this guideline" link instead of a Quiz button beside Review/Complete.

Owner, 8 Dec 2026, from the mockup:

- NV-H: top bar title "CPG Study" with "EAS Clinical Practice Guidelines" beneath, on every
  tab; the big heading above the filters goes.
- NV-I: "To learn" opens from a row at the bottom of the progress card on Guidelines.
- NV-J: the tab bar shows on both tab homes, guideline pages, Settings and each quiz's start
  screen, and is hidden while a round, test or scenario is running (End is the way out). Since
  UR-T (`list-and-settings.md`) the top link is hidden too while a quiz runs.
- NV-K: "Quiz this guideline" appears under the guideline's title and again below the notes.
- This replaces Phase 2's "design the home screen once" step and covers Phase 2 items 2 to 5.

Owner, 8 Dec 2026, UX plan items 6 to 8 (`motion.md`, The UX plan):

- NV-L: the five-guideline list is called "Learn next" everywhere: the row "Learn next · n of 5",
  its screen, "Add to Learn next", "✓ In Learn next", "Learn next is full", "Add all to Learn
  next" and the scenario debrief (was "To learn", "Guidelines to learn" and "queue").
- NV-M: End asks first, in the app's own style, once a Guideline quiz, Medicine test or Pick the
  guideline round has an answer; the Medicines quiz's End session never asks.
- NV-N: Pick the guideline names each guideline once: its box is headed by a button with its
  number and name, tapped to place the piece or dragged onto; "Change guideline ▾" (opening the picker, PG-J) sits in the
  first box. The separate header and CPG-number buttons are gone.

Owner, 8 Dec 2026, UX plan item 18:

- NV-O: Today's study picks "Medicines first, then guidelines on the learn next list then a
  random guideline"; always a whole quiz (UX-A).

Owner, 9 Dec 2026:

- NV-P: "Quiz this guideline" gets the Guideline quiz's book icon: below the notes as a card with
  the line "Steps, numbers and decisions" (option C). The small link under the title (option B)
  was removed by UR-V (14 Dec 2026), so the guideline is read before it is quizzed.

Owner, 10 Dec 2026:

- NV-Q: each activity family has its own colour in place of the app's green: medicines (Medicines
  quiz, Medicine test) purple, guidelines (Guideline quiz, Pick the guideline, "Quiz this
  guideline") blue, scenarios (and Anonymised jobs) orange. Activities groups the rows by family
  with a solid icon tile; Today's study, each activity's top bar and screen take its colour; right
  answers stay green; the tab bar and guideline pages keep their own colours. Replaces NV-B's order.
- AC-A (Claude, 12 Dec 2026, from a whole-app check): a shared link opened on a new phone keeps
  its screen; the demo used to clear the address and show the list.

Owner, 22 Dec 2026:

- NV-R: the phone's Back takes the person "back to the previous screen", everywhere
  (`src/screenTrail.js`). A "‹" link goes back rather than adding a step, so Back never returns to a
  screen just left; Skills pages and Mentoring sections have their own addresses; Back closes a
  search page, question box, comment panel or celebration first; during a round it is End (asking
  first when there are answers). A web app cannot change the phone's Home button.
- NV-S (replaced by NV-W): the app was the "Study and Skills Tracker".
- NV-W (owner, 24 Dec 2026): the app is "Up to Scratch" (`APP_NAME`), under its icon too.

Owner, 23 Dec 2026:

- NV-T: "In the activities can we bring back a back button at the top left corner but make it use the same
  conditions as the end activity button. The native back button should work the same". Replaces UR-T's empty
  bar. Claude: it reads "‹ Back"; End's question is brought into view, as End sits at the foot of the
  screen; a round opened from a guideline or Today's study now asks too on the phone's Back, which used to
  leave at once; Back on the Medicines quiz's finish screen leaves it.
- NV-U (owner's phone tests, 25 Dec 2026: "you should have to hit end quiz"): once "End now?" shows, pressing Back again, at the top or the
  phone's, leaves it asking; only its End ends the round. Replaces "pressing again ends it" for Back in all four rounds that ask.

Owner, 25 Dec 2026, from `docs/activity-differences.md` (feature 46):

- NV-X (items 1 to 4, "3a"): Next and End sit in one bar fixed at the foot of every activity. From three pictures, "1b", two rows: the top
  line says where you are, then "Right" or "Not quite" once answered, with End as a small word on the right; the main button, or the Medicines
  quiz's ratings, fills the row below, in the activity's colour. The guideline's line sits just above the bar. Rejected: End beside the main
  button in one row; End under it; only colour Next and
  move End away from it; leave them.
  Claude: not on start or finish screens (the tab bar is there), nor on verbal scenarios, which have no Next or End. End's question
  takes the bar's place and grows upwards, with the filled button (Keep for later; the demo: Keep going) where the main button was
  and End at the left above it, so neither tapping twice nor tapping for Next ends a round. By moving, the
  Medicines quiz has no buttons in the bar until the land is pushed (NV-AA). After an ordering round the bar adds "3 of 5 right". The page no longer scrolls after an answer.
- NV-Y (item 7, "4b"): on a finish screen the top link and the phone's Back both go to the start screen. Rejected: both go to Activities.
- NV-Z (items 5, 6, 9, 11, "5a"): all of the small fixes are made.
  Claude: how Pick the guideline keeps still is in `guideline-quiz.md`. Cancel on a Finish form asks when anything is rated, ticked or
  typed; a level or person chosen does not count. The words are "Right", "Not quite" (marked cards too), "Next", "See score" on the
  last and "Go again". Looks that stay 40 px (the Settings cog, streak, small +) can be tapped over 44 px.

Owner, 26 Dec 2026, from the preview:

- NV-AA: "The missed it and got it buttons aren't needed on medicine quiz as they're a result not a check button like on other
  activities". Asked when they show: "Only after the answer shows". Claude: the bar keeps its height, so End never moves to where Got it
  is tapped, as End here does not ask first.
