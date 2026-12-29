# Manager view

A separate page for managers: <https://uptoscratch.org.nz/manager.html>.
It uses the same guideline data and Supabase account as the study app and is published the same way.

**What it shows**

- **Home** (MV-S): a card per section, each opening its own page with "‹ Home": **Team**
  (people, and how many were active in the last 7 days), **Overall** (the Over time charts for
  everyone the viewer can see, taken together; guidelines marked complete in the last 7 days),
  **Mentors** (links) and, for the owner, **Reset a password**.
- **Set their study** (MV-S), on a person page for their manager or the owner: their Learn next
  list (search a guideline by number or words, Add; at most 10, `add_to_learn`) and the
  scenarios recommended to them (pick one, Recommend; at most 5 waiting, Remove;
  `recommend_scenario`). They see them at their next sync: Learn next as usual, and
  "Recommended by your manager" at the top of the study app's Scenarios until they run each.
- **Delete account** (MV-S, owner only), at the bottom of a person's Roles card: type their
  email, then "Delete for good" (`delete_account`: their sign-in and, by cascade, everything of
  theirs). The owner's own account cannot be deleted.

- Sign in with a study app account (Google, or email and password) that has the manager role
  (or the owner role). Someone already signed in to the app is signed in here. Anyone else is
  told the page is for managers and pointed to the mentoring space (MV-N).
- **Team table**, one line per person: guidelines incomplete, for review and complete; guideline
  quizzes done; scenarios run; last active (the last time
  anything was saved on the tracker).
- **Person page** (tap a name), kept short (MV-K): **Progress** tiles (guidelines complete and
  for review, guideline quizzes done, flashcards learnt, scenarios run,
  last active), then **Scenarios**: the ones they have run (runs,
  last run) and, folded, the ones not run yet; each name opens the scenario in the study app,
  ready to save the run to that person (MV-M, `docs/scenarios.md`). Every section after Progress
  is a closed accordion (MV-L): Scenarios, Guidelines (overall and by section); each guideline quiz played
  with when it was last played and how often; Medicines on their own (statuses,
  flashcards learnt and due today); general numbers; charts.
- **Over time**: a From and To date and three charts by week: guidelines marked complete,
  guideline quizzes played and scenarios run. On the team page they cover everyone; on a person page, that
  person. "Show these numbers as a table" is under the charts.
- Guideline counts leave out the Medicines section, because it has its own part of the page.
- A manager sees only their team (`team_members`), never their own mentees outside it (MV-N);
  the owner sees everyone (MV-P). On a phone each person is a card (MV-Q). A new account
  is in nobody's team until the owner adds a row (`docs/supabase.md`, "Giving someone a role").

**Shift colours** (SK-CL, 26 Dec 2026): a section of its own (`#shifts`, where its notification opens) lists each person's 4 on, 4 off colour
with Confirm and Not right, those waiting first, and who confirmed the rest (a colleague can, SK-CN); Take back undoes a Confirm (`shifts_to_confirm`, `confirm_shift`). A manager sees their
team's, the owner everyone's with email addresses. People confirmed on one colour find each other in the Skills log's search (`crew_people`).
Rows in `team_members` only say who manages whom. The owner manages everyone until managers are
added: every account so far has a row under the owner, and a new account in nobody's team counts
as the owner's in that search. To hand a team over, tick "In the team of" the new manager on each
person's page.

**Mentors and the owner's sections.** The **Mentors** section sits under the team table: pick
a Mentor and a Mentee and press "Make them their mentor"; each link has Remove. A manager
picks from and sees the links within their team; the owner picks any two accounts and sees
every link (`all_mentor_links`, MV-N). The pair then share a space in the Mentoring tab. The owner also gets a **Roles**
card at the top of each person page (Manager, Editor, and "In the team of" each manager, MV-R)
and **Reset a password** at the end of the team page. The team page has no Scenarios section
(MV-R); scenario numbers are on each person's page. A manager or owner reaches the page
from the study app's Settings, Staff pages, and a **Study app** button in the header goes back.

Every scenario run is logged in the `history` table; runs saved earlier are taken
from the person's entries, which keep the last 3 per scenario.

**What a manager can never see.** Scores (MV-T), notes and comments. The database sends managers, mentors and
the owner only statuses, counts and dates (`viewer_entries()`, `viewer_history()`): no quiz score, scenario
rating or guideline struggled with leaves it, and the `history` table, which holds scores, can be read only by the person.

**Quiz plays are counted from launch only.** Before the manager view, the app kept just the
best and the most recent score of each guideline quiz, so "Plays counted" starts from the day
the manager view was switched on (16 Nov 2026). Older dates in the charts come from the saved marked dates and those two
scores.

**Setting it up.** Who is a manager is a row in `roles`, and a manager's team is rows in
`team_members` (Table Editor; `docs/supabase.md`). Leave the `history` table alone: the app adds
a row each time a guideline's status changes or a guideline quiz is finished (never notes).

## Decisions

Owner, 16 Nov 2026 (MV-A to MV-C; letters prefixed because D to Z were taken):

- MV-A: a second page, `manager.html`, in the same repository, reusing section data, tests and
  publishing.
- MV-B: the admin assigns people in the Assignments tab; no admin screen. Replaced 7 Dec 2026
  (owner): with Supabase the owner gives roles and fills teams in People and roles.
- MV-C: withdrawn 18 Nov 2026 with the mentors (self sign-up replaced them).
- Backend: History rows on status changes and quiz scores only, never notes; "stats" returns
  numbers only.

Claude's choices, 16 Nov 2026 (say if any should change):

- MV-D: History names a tracker by passcode (labels repeat); fifth column Source = "back-fill"
  so those rows are left out of attempt counts.
- MV-E: back-fill runs once: per `marked-` date the status then, per quiz its best and latest.
- MV-F: Medicines left out of guideline counts; "learnt": see MV-V, "due" = today or
  earlier.
- MV-G: manager passcode in sessionStorage only; Assignments labels match ignoring capitals.
- MV-H: `src/manager/` is not in `version.json`, so phones don't download it, but for `stats.js` and
  `supabaseStats.js`, which Mentoring uses (MS-AH).
- MV-I: "stats" sends every History row and the page does the sums; revisit with C5.
- SC-G (19 Nov 2026): scenario trends are first rated run against latest rated run, plus a
  weekly average and the most-struggled guidelines; debrief texts never sent; each run adds a
  History row; no back-fill for scenarios.
- SC-R (Claude, 26 Nov 2026; the owner asked to keep the page a simple overview): one
  Competencies table added; score trends unchanged and counting outcome- and competency-rated
  runs alike. Rejected: separate trends for competency-rated runs, per-competency trends.
- SB-O (6 Dec 2026): passcode sign-in, the Managers and Assignments tabs (MV-B, MV-G) and the
  Apps Script "stats" reply are gone; the page reads Supabase (`src/manager/supabaseStats.js`).
- MV-J (Claude, 10 Dec 2026; owner asked to reach mentees' scenarios and to link back to the app):
  scenario names on a person page and an "open all the scenarios" link open the study app in a
  new tab; a Study app button sits in the header of the manager and editor pages.
- MV-K (Claude, 10 Dec 2026; owner: the mentee page should show overall progress and reach the
  scenarios, uncluttered): person page is Progress tiles, then Scenarios (run, and not run yet,
  folded), then the rest under "More detail"; the same for managers. The "open all the scenarios"
  link (MV-J) is gone: it showed the mentor's own runs, not the mentee's.
- MV-L (owner, 10 Dec 2026): the person page's sections after Progress are closed accordions
  (Scenarios, Guidelines, Guideline quizzes, Medicines, Scenario scores, General, Over time); a
  redraw (date range, Refresh) keeps open ones open. Settings groups are accordions too
  (`docs/list-and-settings.md`).
- MV-M (owner, 10 Dec 2026): a mentor runs a scenario for their mentee on the mentor's phone and
  saves it to the mentee (`docs/scenarios.md`). The links on the person page carry who it is for.
- MV-O (owner, 11 Dec 2026: "make the manager page a bit more professional looking and sharp,
  it can look different to the rest of the app. Let's try a few different looks/layouts"; then
  "Command is my favourite"): three looks were tried on the preview with a switcher (Clinical,
  Command, Report). Kept: Command, in `manager.css` scoped by `html.manager`: a navy side panel
  on a computer (a top bar on a phone), IBM Plex with monospaced numbers, blue accents, light
  and dark. The title "Manager view" never splits. Rejected: Clinical (white, teal, Inter) and
  Report (warm paper, serif numbers).
- MV-P (owner, 11 Dec 2026, choosing "Owner sees everyone"): the owner sees every account's
  progress on this page with no team to fill in (`private.can_view` includes the owner); a
  manager still sees only their team. Notes stay hidden from everyone.
- MV-Q (owner, 11 Dec 2026: "optimise the phone view. Probably have cards for individual
  sections"): each section of the page is a card; on a phone the team table becomes one card per
  person (name, then Incomplete, Review, Complete, Quizzes, Scenarios, Scenario score, and Last
  active along the bottom), the whole card opening their page; tiles go two to a row.
- MV-R (owner, 11 Dec 2026: "fold the roles into the individual staff cards … to stop the
  repeat", choosing roles on the person page, and removing the team page's Scenarios section):
  People and roles is gone; a person page starts, for the owner only, with a Roles card
  (Manager, Editor, and "In the team of" each manager), saving at once. The team page has no
  Scenarios section any more; scenario numbers are on each person's page. Rejected: folding the
  team Scenarios away, and role ticks inside each team card.
- MV-S (owner, 11 Dec 2026: "a home page for the manager page with cards for team, overall,
  mentors and reset a password … let me delete accounts, assign guidelines to someone's to learn
  and recommend scenarios. Delete accounts is owner only the others are fine for managers"):
  home cards each open their own page; recommendations show at the top of the study app's
  Scenarios until run (at most 5 waiting); Learn next holds at most 10 for everyone (was 5);
  deleting needs their email typed. Claude: Overall is everyone the viewer can see (the team, or
  everyone for the owner); recommendations at any level; Set their study and Roles sit after
  Progress; a manager may set study only for their own team (`private.manages`).
- MV-N (owner, 11 Dec 2026: "take the mentoring content off of the manager page", choosing to
  stop mentors using it, "but I want to be able to allocate Mentees to mentors as a manager/
  owner"): the page is for managers and the owner only; it shows a manager's team, never mentees
  outside it; mentors are sent to the mentoring space, whose "Full progress" link is gone. The
  Mentors section stays for managers (their team) and the owner (anyone; new
  `all_mentor_links`, `assign_mentor` and `unassign_mentor` accept the owner). The scenario links
  that save a run to a mentee (MV-M) are kept.
- MV-T (owner, 29 Dec 2026: "the only people that can see their scores are themselves. No one actually ever needs to
  see the score"): nobody else, the owner included, is shown a quiz score or scenario rating. What was done and when stays.
  Claude: the guidelines struggled with, competency averages and the Verbal scenario scores section went too, as they say how a
  run went; the Timeline line and "Run saved to" message have no score; flashcards learnt stays, as progress. The person rating a
  run knows its ratings as they give them. This replaces the scores in SC-G, SC-R, MV-K and MV-Q above.
- MV-U (owner, 29 Dec 2026: "more obvious in the demo when people are looking through the app and at the start of activities rather
  than at the end"): "Only you can see your scores", with a padlock, on the demo's banner on every tab and at the start of
  each scored activity; gone from the results. Claude: opened from a guideline, the first question says it; Verbal scenarios
  says who runs it knows too; the Medicines quiz has no score, and mentors and managers see cards learnt, so it says nothing.
- MV-V (owner, 29 Dec 2026: "we'll say a card is learnt when the repeat interval gets over a certain amount"): on the manager page a
  flashcard is learnt at 21 days or more, not 1. Claude: 21 is what the app already calls mastered (GM-A), so both say the same;
  the Data tab's "Cards learnt" became "Cards started", or it would have meant something else.
