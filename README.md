# NZCPG study app

A phone-first web app for studying the EAS clinical practice guidelines: the guidelines, a status
and notes for each, five quizzes (Medicines quiz, Guideline quiz, Medicine test, Draw up the dose, Pick the
guideline), mentor-run scenarios, a study streak, and progress saved in Supabase. People make their own account (email or
Google) in the app; first visits open a demo that keeps nothing.
Published at <https://uptoscratch.org.nz/>. Study aid only, not for clinical use.

A second page, the manager view, shows managers the progress of the people assigned
to them: <https://uptoscratch.org.nz/manager.html> (see [docs/manager.md](docs/manager.md)). A third, the
editor page, lets editors change the quiz questions:
<https://uptoscratch.org.nz/editor.html> (see [docs/editor.md](docs/editor.md)).

Working rules, open items and next steps are in `NZCPG_study_app_improvement_plan.md` (section 13 first);
each feature's decisions are at the end of its doc.

## Feature docs

How each part works, one file each in `docs/`.

**The app**

- [Navigation](docs/navigation.md): the tab bar (Guidelines · Activities · Skills · Mentoring), each tab's home, phone screenshots
- [List, marking and settings](docs/list-and-settings.md): related guidelines, Learn next, reporting a mistake
- [Reviewed related guidelines](docs/related-guidelines.md): AI-drafted related lists, reviewed by people
- [Guideline of the day](docs/guideline-of-the-day.md): the daily guideline card and shift reminders
- [Streak and Data tab](docs/streak-and-stats.md)
- [Skills log](docs/skills-log.md): jobs, scenarios and manikin practice on the Skills tab; its [decisions](docs/skills-log-decisions.md) are in their own file
- [Mentoring space](docs/mentoring.md)
- [Walkthrough](docs/walkthrough.md): the cards shown on a first visit to the demo
- [Get the app](docs/get-the-app.md): installing it from the website, and the iPhone and iPad guide
- [No NHI numbers](docs/nhi-block.md): text with one is never saved or sent
- [Notifications](docs/notifications.md): the phone's notifications about shared jobs and debriefs

**Activities**

- [Medicines quiz](docs/medicines-quiz.md)
- [Guideline quiz](docs/guideline-quiz.md): includes Pick the guideline
- [Medicine test](docs/medicine-test.md)
- [Draw up the dose](docs/draw-up.md)
- [Unfinished rounds](docs/unfinished-rounds.md): a quiz, test or round kept on the phone and carried on
- [Verbal scenarios](docs/scenarios.md): includes the debrief and reviewing scenarios
- [Scenario design and variations](docs/scenario-variations.md): why scenarios are built as they are: levels, openings, variation cards, benchmark sets
- [Custom verbal scenarios and runs for others](docs/custom-scenarios.md): Write your own, and sending a run to anyone as a request they accept
- [Anonymised jobs](docs/anonymised-jobs.md): kept outside the app; links in Activities open work pages

**Staff pages**

- [Manager view](docs/manager.md)
- [Editor page](docs/editor.md)

**Look and feel**

- [UX principles](docs/ux-principles.md): the checklist for every new feature or screen change
- [How the activities differ](docs/activity-differences.md): the check of 25 Dec 2026, and what is left of it
- [Motion and feedback](docs/motion.md): shared timings, reduced motion, press feedback, animating across redraws
- [New design direction](docs/design-direction.md): the owner's choices for the app's look (DD-)
- [Logo](docs/logo.md): the icon files, what each is for and the decisions

**Running it**

- [Content updates](docs/content-updates.md): publishing new guidelines, the daily PDF check, rebuilding from the PDF
- [Hosting](docs/hosting.md): how the app is published, and going back
- [Supabase](docs/supabase.md): sign-in and the database
- [Backups](docs/backups.md): the owner's weekly private copy of the database, and putting one back
- [Security](docs/security.md): the checklist, the Content Security Policy and accepted risks
- [Behaviour checklist](docs/behaviour-checklist.md): what must still work after any change

**Records**

- [Checks before the release of 24 Dec 2026](docs/release-checks.md): the reviews, tests and findings (R, T, F)
- [Retired backend](docs/backend.md): the Apps Script backend (retired 6 Dec 2026) and the demo's decisions

## Structure

| Path                                                                                         | Purpose                                                                                           |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `index.html`, `styles/app.css`                                                               | Page shell and all styles.                                                                        |
| `src/main.js`, `src/navigation.js`, `src/events.js`                                          | Start-up, screen changes, all clicks and typing.                                                  |
| `src/constants.js`                                                                           | Named constants: status codes, storage keys, timings, messages.                                   |
| `src/state.js`                                                                               | The one state object and saving it on the phone.                                                  |
| `src/fetchWithTimeout.js`, `src/sync.js`                                                     | A timed fetch for Supabase; queued edits and merging.                                             |
| `src/guidelines.js`, `src/logic.js`, `src/comments.js`                                       | The guideline list and lookup by id; pure logic (merge, filters, search, shared helpers).         |
| `src/markedState.js`, `src/settingsState.js`, `src/theme.js`                                 | Marked dates; "mark for review after N days"; dark mode.                                          |
| `src/queue.js`, `src/queueState.js`, `src/related.js`                                        | Learn next (the queue) and the related list.                                                      |
| `src/quizCards.js`, `src/quizDoses.js`, `src/quizSchedule.js`                                | Medicines quiz, pure logic: cards, adult doses, spaced repetition.                                |
| `src/quizState.js`                                                                           | Medicines quiz: session and saved schedules.                                                      |
| `src/guidelineQuizRounds.js`, `…Numbers.js`, `…Play.js`                                      | Guideline quiz, pure logic: ordering rounds, number questions, building a play.                   |
| `src/guidelineQuizState.js`                                                                  | Guideline quiz: the play in memory and saved scores.                                              |
| `src/sortQuiz.js`, `src/sortQuizState.js`                                                    | Pick the guideline: pieces of 2 or 3 related guidelines, pure logic; the round in memory.         |
| `src/medicineTest.js`, `src/medicineTestState.js`                                            | Medicine test: one medicine's cards as tick-all and one-of-four questions; best scores.           |
| `src/drawUp.js`, `src/drawUpState.js`                                                        | Draw up the dose: pure logic; the round.                                                          |
| `src/drawUpBench.js`, `src/drawUpMarking.js`                                                 | Draw up the dose by hand: the bench; marking what was made on it.                                 |
| `content/dose-volumes.js`                                                                    | Draw up the dose: the doses, preparations and ampoules, written by hand.                          |
| `src/bestScores.js`                                                                          | Best scores per practice level, for the Medicine test and Draw up the dose.                       |
| `src/practiceLevels.js`, `content/practice-level-overrides.js`                               | Medicines quiz ATP filter: reads the 1.1 table (pure); hand-set rows for unmatched medicines.     |
| `src/streakState.js`                                                                         | Study streak: the days with a finished Quiz-tab activity, saved as one extra entry.               |
| `src/daysOffState.js`, `src/views/daysOffView.js`                                            | Streak days off: the roster and days marked off (pure logic and saving); the Settings group.      |
| `src/report.js`                                                                              | "Report a mistake or request" email.                                                              |
| `src/updates.js`, `src/updateState.js`, `version.json`                                       | Update prompt: pure logic, checking and downloading, the published date and file list.            |
| `src/views/`                                                                                 | One file per screen or screen part.                                                               |
| `manager.html`, `styles/manager.css`, `src/manager/`                                         | The manager view: `main.js` (sign in, drawing), `stats.js` (pure sums), `view.js`, `chart.js`.    |
| `mentoring.html`, `styles/mentoring.css`, `src/mentoring/`                                   | The Mentoring tab: `screen.js` (state), `items.js`, `overview.js` (pure); the page redirects.     |
| `editor.html`, `styles/editor.css`, `src/editor/`                                            | The editor page: `main.js` (sign in, saving), `questions.js` (every question), `view.js`.         |
| `src/staffPage.js`                                                                           | What the manager and editor pages share: markup helpers, refusal messages, warnings.              |
| `src/questionEdits.js`                                                                       | Editors' changes to quiz questions, pure logic: applying them, finding ones to review.            |
| `content/card-edits.yaml`, `content/card-edits.js`                                           | Published edits: readable record and what the app loads. Written by `sync-edits.js`.              |
| `scripts/sync-edits.js`                                                                      | Copies Supabase's edits table into the two files above (daily, `edits-sync.yml`).                 |
| `content/scenarios.js`, `content/scenario-edits.js` (and `.yaml`)                            | Hand-written scenarios; editors' changes to them, written by `sync-edits.js`.                     |
| `src/scenarioEdits.js`, `src/scenarioLogic.js`, `src/scenarioRunState.js`                    | Scenarios: applying edits; levels and runs (pure); saving a run and debrief.                      |
| `src/scenarioReviews.js`, `src/editor/reviewView.js`                                         | Editors' reviews of scenarios: grades and report (pure); the Review card on the editor page.      |
| `src/views/scenarioView.js`, `src/views/scenarioMarkup.js`                                   | Scenario screens; markup shared with the editor page (`src/editor/scenarioView.js`).              |
| `content/guidelines.js`                                                                      | Guideline text as data, one guideline per line (about 1.3 MB). Built from the PDF.                |
| `content/related.js`, `content/related-overrides.js`                                         | Related-guideline links (built) and the hand-edited overrides.                                    |
| `content/pdf-status.json`, `content/pdf-rebuild.json`                                        | Last PDF scan; fingerprint of each rebuilt guideline. Written by scripts.                         |
| `scripts/pdfScan.js`, `scripts/check-pdf.js`                                                 | Reads the PDF's export date and each guideline's newest version entry.                            |
| `scripts/pdfPages.js`, `pdfContent.js`, `pdfRows.js`, `pdfTables.js`                         | Converter from the PDF to content blocks.                                                         |
| `scripts/contentCheck.js`                                                                    | Refuses content with unexpected markup.                                                           |
| `src/tour.js`, `src/tourCards.js`, `src/views/tourView.js`, `styles/tour.css`, `icons/tour/` | The walkthrough; `scripts/tour-pictures.js` retakes its pictures.                                 |
| `src/noticeAsk.js`, `src/views/noticeAskView.js`                                             | The screen that offers notifications once on the installed app.                                   |
| `src/tickAll.js`, `src/views/tickOptions.js`                                                 | Tick-all-that-apply questions, shared by the Medicine test and the Guideline quiz.                |
| `src/situationAnswers.js`, `content/shared-situation-actions.js`                             | Guideline quiz: every situation an action is right for, by rule and from a list checked by hand.  |
| `scripts/situationChecks.js`, `content/situation-questions-checked.json`                     | Finds situations and right answers nobody has checked after a PDF update; `--record` saves them.  |
| `scripts/contentUpdate.js`, `scripts/build-guidelines.js`                                    | Merges a rebuilt PDF into `content/guidelines.js` and writes the report.                          |
| `scripts/build-related.js`                                                                   | Rebuilds `content/related.js`.                                                                    |
| `scripts/audit.js`                                                                           | `npm run audit`: style-guide report (headers, comments, length, copies, dead code).               |
| `scripts/practice-level-review.js`                                                           | Prints what each practice level is shown in the Medicines quiz, for checking.                     |
| `scripts/pdf-merge-decision.js`                                                              | Decides whether a PDF update pull request merges itself (D2).                                     |
| `scripts/guideline.js`, `scenario.js`, `lookupText.js`                                       | `npm run guideline` / `npm run scenario`: print one guideline or scenario (with reviews) as text. |
| `docs/`                                                                                      | How each feature works, one file each (list above).                                               |
| `.github/workflows/`                                                                         | `checks.yml` (every push), `pdf-check.yml` and `edits-sync.yml` (daily).                          |
| `tests/`                                                                                     | `npm test`. Includes runs of the whole app in a simulated browser and in Chrome.                  |

## Run, check and publish

- Run locally: `npx serve .` (ES modules do not load from a file opened directly).
- Check: `npm ci` once, then `npm run check` (formatting, lint, tests; some need Chrome, or `CHROME_PATH`, and are skipped without it). GitHub runs it on
  every push, except notes-only ones (.md files). `npm run audit` reports style-guide gaps (plan section 10); errors fail it.
- Publish: work goes to the `dev` branch, published once its checks pass as the preview at
  <https://preview.uptoscratch.org.nz/> (own saved data on the phone, a "Preview" label). `main` is the live
  app, merged from `dev` when the owner releases ([docs/hosting.md](docs/hosting.md); rules in `CLAUDE.md`).
- Phones open the copy they have, fetch a new version in the background and use it the next time the app
  opens, or from a small bar ([docs/content-updates.md](docs/content-updates.md)).

## How data is saved

Each tracker's data is a set of entries `{ s: status, n: note, t: time of last edit }`, kept on
the phone and in Supabase's `entries` table, one row per entry. The newest `t` wins when two phones
differ. Everything beyond a guideline's status and notes is stored as an extra entry on the same
path, so new features need no backend change. Do not edit these rows by hand.

| Entry id                                 | Holds (in its note)                                     | Rows per tracker |
| ---------------------------------------- | ------------------------------------------------------- | ---------------- |
| `<guideline id>`                         | Status and the notes text                               | up to 180        |
| `marked-<guideline id>`                  | When the guideline was last marked Review or Complete   | up to 180        |
| `review-queue`                           | The Learn next list, as JSON                            | 1                |
| `app-settings`                           | "Mark for review after N days", as JSON                 | 1                |
| `quiz-<medicine id>`                     | That medicine's card schedules, as JSON                 | up to 45         |
| `quiz-settings`                          | Daily limits and practice level (ATP), as JSON          | 1                |
| `quiz-order-<guideline id>`              | Guideline quiz best and most recent score, as JSON      | up to 85         |
| `medicine-test-<medicine id>`            | Medicine test best score per practice level, as JSON    | up to 45         |
| `draw-up-mixed`, `draw-up-<medicine id>` | Draw up the dose best score per practice level, as JSON | up to 26         |
| `scenario-run-<scenario id>`             | Run count and the last 3 runs with debriefs, as JSON    | one per scenario |
| `study-streak`                           | The study days (last 750), as JSON                      | 1                |
| `study-days-off`                         | Streak roster and days marked off, as JSON              | 1                |

The database refuses a note over 5000 characters. A whole entry is replaced on save, so two phones
changing the same entry before syncing keep only the newer one.
