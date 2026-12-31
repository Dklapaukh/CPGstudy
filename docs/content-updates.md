# Content updates

## Publishing new guidelines

- `scripts/build-site.js` makes the published folder: only the files the app uses, a build number
  worked out from them (in `src/build.js` and `version.json`) and each file's fingerprint.
- The phone keeps the app as one whole set of files (`sw.js`) and always opens from it at once, with
  or without signal. On open and on return (at most once a minute) it reads `version.json`. A
  different build is fetched whole in the background, each file checked against its fingerprint, and
  used the next time the app opens. If the app is open, a bar says "A new version of the app is
  ready" (or "New guidelines are ready") with "Update now". Unsent edits are kept.
- "Different", not "newer": publishing an earlier build again takes phones back to it.
- `manager.html` and `editor.html` always come from the internet.
- After the update each phone compares the old and new text and tags changed guidelines
  "Updated" until they are opened on that phone.
- Commit `content/guidelines.js`, the rebuilt `content/related.js` and `version.json` with the
  new date **together**. `npm run check` fails if the dates differ or a file in `src/`,
  `src/views/` or `content/` is missing from `files`.

## Daily check for a new guidelines PDF

- Every morning a GitHub Action downloads `https://cpg.stjohn.org.nz/assets/pdf/EAS.pdf` and
  runs `node scripts/check-pdf.js`: a plain script, no AI, so the same PDF always gives the same
  result. It reads the export date and each guideline's newest version-history entry.
- If either changed, it rebuilds the content (below), rebuilds `content/related.js`, sets the
  date in `version.json`, runs `npm run check` and opens a pull request "New EAS guidelines PDF
  (date)" with the report. Nothing in the app changes until the pull request is merged.
- The pull request merges itself (D2) when `npm run check` passed and nothing is flagged:
  no guideline under "Check formatting", no new or removed guideline, and the same output from
  `scripts/practice-level-review.js` before and after the rebuild (any difference counts, even
  reworded card text), and no Guideline quiz situation question to check (below).
  `scripts/pdf-merge-decision.js` decides; the pull request says which, and
  lists the practice level differences. After merging itself it deletes the branch and starts
  `checks` on `main`, which publishes the update (pushes by the workflow token start no
  workflows). Otherwise it waits for the owner as before; a merge by hand starts `checks` itself.
- Situation questions (GQ-C in `guideline-quiz.md`, `scripts/situationChecks.js`): the update also
  waits when anything differs from `content/situation-questions-checked.json` in a guideline that asks
  "Under which headings does this guideline give this instruction?" (a new, removed or changed situation; a new, reworded or removed
  action; other right answers), or when a line or the `words` of `content/shared-situation-actions.js` are no
  longer in the guideline. Before merging, on the update's branch: run `node scripts/situationChecks.js` to list
  them; check each action against every situation of its guideline, and correct that list; then
  `node scripts/situationChecks.js --record` and commit both files.
  Merged without that, the app still works, but every later update waits for the same questions.
- If nothing changed, it runs `--check`, which fails (a red run) if the converter no longer
  gives the rebuild recorded in `content/pdf-rebuild.json`.
- One-off setup: Settings, Actions, General, Workflow permissions, tick "Allow GitHub Actions to
  create and approve pull requests". Run by hand: Actions tab, "pdf-check", "Run workflow".
- It skips a PDF only while a pull request for it is open. A leftover branch with no open pull
  request is deleted and built again, so closing a pull request without merging brings a new
  one the next morning. The pull request is assigned to the repository owner.
- Test run: Actions tab, "pdf-check", "Run workflow", tick "Test run" (or push a branch named `test-pdf-check`). It treats today's PDF as new and opens a pull request named
  "TEST" from the branch `pdf-update-test`. Its "Files changed" should be empty. It never merges
  itself; it says what a real update would have decided. Close it and delete the branch.
- GitHub pauses scheduled workflows after 60 days without a commit: press "Enable workflow" on
  the Actions tab.
- Pull requests made by the Action do not start the normal checks; push any commit to the
  branch to start them.
- On your computer: install poppler (`pdftotext`), then
  `node scripts/check-pdf.js path/to/EAS.pdf report.md`.

## Rebuilding the content from the PDF

- `scripts/pdfPages.js` reads every page with MuPDF (`mupdf`, a development dependency only;
  AGPL-licensed, never shipped with the app). `scripts/pdfContent.js` turns text and shapes into
  blocks: coloured bands become headings, taller coloured or outlined boxes become boxes,
  chevrons become bullets, coloured squares with a letter become keys, grey ruled grids become
  tables. A small lowered digit joins its letter as a subscript (SpO₂).
- Acceptance test: `node scripts/build-guidelines.js path/to/EAS.pdf --check`. For the
  24.09.2026 PDF, 175 of 180 guidelines rebuild exactly; the other 5 (1.3, 1.26, 4.2, 6.2, 12.6)
  differ in small layout details.
- A guideline whose rebuild is the same as last time keeps its published text, so those 5 stay
  as they are until the PDF changes them. A changed guideline takes the converter's version and
  keeps its id, so progress is kept; it is listed under "Check formatting" if it is new or one
  of the 5. New guidelines go into the section of the guideline before them in the PDF.
  Removed ones are dropped: their progress stays in the database but is not shown. A guideline
  that takes another number keeps its id (found by its title), so marks and notes go with it.
- After changing the converter, re-record the baseline from the PDF the content came from:
  `node scripts/build-guidelines.js path/to/EAS.pdf --baseline`. Otherwise every guideline looks
  changed on the next update.
- Guideline text is put on the page as markup without escaping. That is safe because the
  converter writes only escaped text, `<b>` and `<br>`, and `scripts/contentCheck.js` stops the
  rebuild and fails `npm run check` on any other tag, entity, colour format or block shape.

## Decisions

- I1, I3: the owner has permission to download the PDF automatically and, from their medical
  director, to publish St John's text.
- D: semi-automatic: a plain script rebuilds and opens a pull request; the owner merges.
  Replaced by D2 for updates where nothing is flagged.
- D2 (owner, 8 Dec 2026; built 8 Dec 2026, plan 8.5 item 3): the update pull request merges
  itself when `npm run check` passes **and** nothing is flagged (no guideline under "Check
  formatting", no new guideline needing a section, no change to what a practice level is
  shown). Otherwise it waits for the owner as under D. Owner's answers, 8 Dec 2026: a removed
  guideline also holds it (in case it is a converter mistake); any difference in the practice
  level review counts; a test run never merges; the owner is still assigned, so a merged
  update still notifies them (editor "Needs review" still applies).
- Y: an unchanged rebuild keeps its published text (above). The change signal is the export
  date plus each guideline's newest version entry, not the file fingerprint.
- T: the banner is for new guideline content only. U: nothing reloads until "Update now".
  V: "Updated" tags last until opened on that phone.
- R13: `scripts/contentCheck.js` refuses other markup (above).
- UR-A (owner, 13 Dec 2026, UX review item 1, "Network first"): a service worker (`sw.js`),
  registered on every visit, keeps a copy of every same-origin file (on install, all of
  `version.json`'s list) and uses it only with no signal or no answer within 4 s. With signal
  the app loads from the internet as before, so U and "Update now" are unchanged; `version.json`
  is never kept. Replaces "no service worker".
- F3 (23 Dec 2026): column headings the converter reads as loose lines are put back into their
  tables by `scripts/tableHeadings.js` (RSI, STEMI, ventilator, croup, bronchiolitis and status
  tables). `npm run check` fails when a table of doses has none: add its lines to that file. A
  wide table says it can be swiped and keeps its first column in sight.
- F38 (23 Dec 2026): "Update now" accepts files only from the internet, however slow, and keeps
  them before it reloads (`X-Internet-Only` in `sw.js`), so it cannot finish on the old copy.
- F16 (owner, 23 Dec 2026: "a guideline update waits for the owner when any dose or number changed;
  the rest publish themselves"): `scripts/changedNumbers.js` compares every number with the words
  after it, anywhere but the version history. Editors' changes still publish themselves; each one
  learners will see is posted on a GitHub issue, which emails the owner.
- GQ-C (Claude, 29 Dec 2026): an update with unchecked situation answers waits (above).
- F34 (23 Dec 2026): an update that renumbers or renames a guideline waits for the owner.
- F8 (owner, 23 Dec 2026: "Next time it opens, plus a small bar"): replaces UR-A's network first, U
  (nothing changes until "Update now"), T (the bar is for guidelines only) and F38.
- F22 (23 Dec 2026): only the app's files are published, found by following what each page uses.
