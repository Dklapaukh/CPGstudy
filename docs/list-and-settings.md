# List, marking and settings

- The Guidelines tab home ([Navigation](navigation.md)): the top bar (title, streak rat,
  Settings cog), then the progress card with its Learn next row, the filters, search and the
  sections. The account's name is on Settings. In the progress card,
  a round button opens a random guideline (weights in `SUGGESTION_WEIGHT`; from the one open
  section if exactly one is open).
- A guideline page has Review and Complete (no Incomplete), and "Quiz this guideline" under
  the title and below the notes when it has a guideline quiz. Pressing Review or Complete, even when already selected, sets the marked date shown on
  its list row. Opening a guideline or editing its notes does not. With no notes yet, Review
  opens the notes box (keyboard up); Complete offers "Add a note?" instead (MO-C, `docs/motion.md`).
- Settings has two tabs. General, settings first: Appearance (theme: Light,
  Dark or Match my phone; text size; font; this phone only, `src/theme.js`); "Mark for
  review after Complete", a button showing the days (0 = off, up to 180; shared with the
  tracker) that opens the wheel with Done, so scrolling the page never turns it; streak days
  off; Mentors; Staff pages (Manager page for a manager or the owner, Editor page for an
  editor, read from the account's roles); Account (Sign out, an old passcode's progress) or
  Switch tracker last. Data: study stats and the streak (see [Streak and Data tab](streak-and-stats.md)).
- Search uses the plain words of each guideline and redraws the list 150 ms after typing stops.
  While searching, a "Best matches" card comes first: guidelines whose title holds the search, or
  whose number starts with it ("4.22" not 14.22); the sections below hold the rest (AC-D).
- A point's 💬 button shows once the point is tapped (one point at a time; tapping it again
  hides it), and always on a point that has a comment; it is still reached by keyboard and
  screen reader. The 💬 button adds a comment line to the notes and highlights the point. The line
  starts with the first 70 characters of the point, or more when another point of the guideline
  starts the same way (`src/comments.js`).

## Related guidelines and Learn next

- `content/related.js` is built, not edited. To change a link, add a pair to `add` or `remove`
  in `content/related-overrides.js` and run `node scripts/build-related.js`. Rebuild after any
  change to `content/guidelines.js`. Scores and weights are constants at the top of the script.
- Ranking: a guideline named in this guideline's differential diagnosis section (a top-level
  bullet under a "differential diagnosis" heading, matched to a title, its bracketed
  abbreviation, or the title without "Exacerbation of" / "Acute") comes first. Then chosen
  pairs, title mentions, shared medicines, numbering and section. At most 5 are shown.
- "Add to Learn next" and "Add all to Learn next" fill the Learn next list (at most 10 since MV-S, shown on
  its own screen). A button just pressed reads "✓ Added" (later "✓ In Learn next") and the home
  card's count bumps once (MO-D). Marking a queued guideline Complete or Review ticks it off; the last
  tick empties the list.

## Report a mistake or request

- A button under every screen, and in the comment panel for one point (`src/report.js`), opens
  the student's email app with the subject and body filled in from what is on screen, including
  a quiz question with its choices and the app's answer. Every screen is named (Activities, Pick
  the guideline, Medicine test with its medicine and question, Settings, Data, Mentoring, and a
  scenario by its title; AC-B).
- The repository and site are public, so the address is stored as two parts in
  `FEEDBACK_ADDRESS_PARTS` and joined only when the button is tapped (a test checks the page
  holds no whole address). The app sends nothing itself. `[]` hides the button. Filter email on
  the subject "NZCPG study app:".

## Decisions

- No view tracking: only Review or Complete records anything.
- Rings: green Complete, orange Needs review, empty Incomplete; animation only on newly reaching
  100%.
- Settings order and the closed wheel (owner, 7 Dec 2026): settings first, account last; the
  wheel opens only from its button; staff links only for those with the role.
- Random guideline: weights 6 / 3 / 1 (Incomplete / Needs review / Complete); no memory of
  earlier picks.
- Marked date: one entry `marked-<id>`. Review-after-days shared with the tracker
  (`app-settings`); appearance per phone.
- CM-A (owner, 8 Dec 2026, plan 14 item 23, "Tap a point to show its 💬"): as above, to cut the
  noise of a 💬 on every point.
- R4: comment snippet rule above; points with identical text cannot be told apart. R8: search
  as above.
- L: 5 related. M: no automatic queue. P: ranked by link score, then status. O: queue saved
  through the backend (`review-queue`). Q: queue on the Learn next screen only. R: at most 5.
  S: empties itself when every item is done. Differential-diagnosis links rank first.
- MV-L (owner, 10 Dec 2026): each Settings > General group (Review after Complete,
  Streak days off, Mentors, Staff pages, Account or Tracker) is an accordion, all closed on a
  visit; opening one closes the others (`src/views/settingsGroup.js`). A redraw in place keeps the
  open one open.
- MV-N (owner, 10 Dec 2026): Appearance is not an accordion: theme, text size and font are always
  in view under a plain heading. Fonts: Standard (Plus Jakarta Sans), Easy read (Atkinson
  Hyperlegible Next, downloaded only when chosen) and Phone font. Text size scales the page's rem
  (Small 90, Default 100, Large 115%; Extra large was tried and dropped). Light stays the default theme, so nobody's app changes by itself.
- AC-B (Claude, 12 Dec 2026, from a whole-app check): a report names every screen; before, most
  activities said "Guideline list".
- AC-D (owner, 12 Dec 2026, "Title matches first"): while searching, a "Best matches" group at
  the top lists guidelines whose title or number matches, then the sections as now for the rest.
