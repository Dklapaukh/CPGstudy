# List, marking and settings

- The Guidelines tab home ([Navigation](navigation.md)): the top bar (title, streak rat,
  Settings cog), then the progress card with its Learn next row, the filters, search and the
  sections, one full-width list with dividers whose sections fold (DD-V). The account's name is on Settings. In the progress card,
  a round button opens a random guideline (weights in `SUGGESTION_WEIGHT`; from the one open
  section if exactly one is open).
- A guideline page has To revisit and Done (no Incomplete; the status codes are still Review and
  Complete) after the guideline only, "Verbal scenarios with this guideline" below the quiz card
  when any use it (AC-F), and "Quiz this guideline" below the notes when it has a
  guideline quiz; nothing under the title (UR-U, UR-V). Marking sets the marked date
  shown on its list row; tapping the selected one clears it. Every change shows "Marked done",
  "Marked to revisit" or "Mark cleared" with Undo for 5 s, which puts back the status, its date
  and Learn next (UR-D). Opening a guideline or editing its notes leaves the date alone. With no
  notes yet, the notes box stays closed behind an "Add a note" link (UR-E); To revisit opens it
  with the keyboard, Done leaves it closed (MO-C, `docs/motion.md`). "Updated <date>" and
  "Saved" show only under a note (UR-F).
- Settings (feature 49, SR-L) has two tabs, General and Data, as a segmented control. General is one phone screen, in the
  "Clinical clean" look (SR-A), in this order: ATP you're studying to; Theme (Light, Dark, Auto; Auto follows the phone until one is
  chosen, UR-Q); Text, its size as three "A"s with the font beside it (theme, size and font are this phone's only, `src/theme.js`);
  four rows, each with its value in grey, that open screens of their own (`SETTINGS_PAGE`); then the name with Sign out, and the AI
  notice. The demo has no People and no account, and Switch tracker instead of Sign out. "Get the app" comes first until it is installed.
  - **Bring back Done** (`#settings/done`): the days (0 = off, up to 180, shared with the tracker) as a button that opens the wheel
    with Done, so scrolling the page never turns it.
  - **Notifications and roster** (`#settings/notifications`, `src/views/notifyView.js`): a switch each for the Guideline of the day
    reminder and the three kinds in `docs/notifications.md`, the reminder's times while it is on, then Roster and Other days off.
  - **People** (`#settings/people`): Mentors, and Staff pages for a manager, the owner or an editor, read from the account's roles.
  - **Privacy and data** (`#settings/privacy`): Download my data and the privacy page.
  - **The name** (`#settings/account`): Change password, and Delete my account apart from it, the only red thing in Settings.
  - Data (`#stats`): study stats and the streak ([Streak and Data tab](streak-and-stats.md)).
- Search uses the plain words of each guideline and redraws the list 150 ms after typing stops.
  While searching, a "Best matches" part comes first: guidelines whose title holds the search, or
  whose number starts with it ("4.22" not 14.22); the sections below hold the rest (AC-D).
  A row found by its text (not its title or number) shows the first line holding the search,
  about 90 characters cut at word ends, the words marked (UR-K, `searchSnippet` in `logic.js`);
  tapping it opens the guideline at that point, its fold opened, highlighted for 2 s (UR-L).
- A point's 💬 button shows once the point is tapped (one point at a time; tapping it again
  hides it), and always on a point that has a comment; it is still reached by keyboard and
  screen reader. The 💬 button adds a comment line to the notes and highlights the point. The line
  starts with the first 70 characters of the point, or more when another point of the guideline
  starts the same way (`src/comments.js`). A comment can be only as long as the notes have room for; with none left
  the panel says the notes are full (TL-B).
- **Room left in a box** (`src/textLimit.js`, feature 48, the whole app): any box with a `maxlength` over 100 counts down its last 100
  characters under it, then says it is full. Boxes of 100 or fewer (codes, names) only say when they are full (TL-A).

## An activity's settings (SR-K)

- The study settings an activity uses are on its own start screen: ATP on the Medicines quiz, Medicine test and Draw up the dose, and
  the Medicines quiz's folded "Quiz settings" (DD-AC). Text size, theme and font are only in Settings. No activity has a cog.
- A round keeps the ATP it began with to the end of its finish screen, a kept round too (SR-J): `state.quiz.level`,
  `state.medicineTest.level` and `isOwnLevel`, `state.drawUp.levelKey`. "Go again" and "Due next" follow the ATP now.

## Related guidelines and Learn next

- `content/related.js` is built, not edited. To change a link, add a pair to `add` or `remove`
  in `content/related-overrides.js` and run `node scripts/build-related.js`. Rebuild after any
  change to `content/guidelines.js`. Scores and weights are constants at the top of the script.
- Ranking: a guideline named in this guideline's differential diagnosis section (a top-level
  bullet under a "differential diagnosis" heading, matched to a title, its bracketed
  abbreviation, or the title without "Exacerbation of" / "Acute") comes first. Then chosen
  pairs, title mentions, shared medicines, numbering and section. At most 5 are shown.
- The Related guidelines card (RG-A to RG-C, RG-E, RG-H) is a white card with a thick green
  outline: an "Up next · because you read <n>" line, the heading with a ring counting how many
  of the set are Done ("1/5"), then tiles in two columns (the best match across the row, the
  only one that says why it is related). Each tile has a round chip with the guideline's number in
  its own colour, and the + beside it; an unfinished tile is white with a thin outline in its colour, To revisit
  says so in orange, and Done is filled with its colour, with a gold ✓.
- Each related guideline's small round + adds it to Learn next (its colour sweeps in, then the ✓,
  like Done), and tapping the ✓ takes it off again (RG-F); "Add all" by the Up next line adds the
  rest (UR-G); the list holds at most 10 since MV-S. A guideline in the list shows a green ✓
  (it bumps once just after adding) and the home card's count bumps once (MO-D); when the list is
  full the + greys out. The Learn next screen (from the home card's row) has its title and the
  tab bar; "Add a guideline" opens the guideline picker (search, sections) of the guidelines not
  yet listed, in the empty state too, until the list is full (UR-H). Marking a queued guideline Complete or Review ticks it off; the last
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
  the subject "Up to Scratch:".

## UX review record (13 to 14 Dec 2026)

Eleven items in four phases, all released 14 Dec 2026. Decisions and code comments cite the item numbers:

| Item  | About                                                     | Decisions                                         |
| ----- | --------------------------------------------------------- | ------------------------------------------------- |
| 1     | Install and offline                                       | UR-A (`content-updates.md`), since replaced by F8 |
| 2     | Medicines quiz end                                        | UR-B, UR-C (`medicines-quiz.md`)                  |
| 3, 4  | Guideline status; notes                                   | UR-D to UR-F                                      |
| 5, 6  | Related guidelines; Learn next screen                     | UR-G, UR-H                                        |
| 7     | Medicine test answers                                     | UR-I, UR-J (`medicine-test.md`)                   |
| 8     | Search results                                            | UR-K, UR-L                                        |
| 9, 10 | Sign-up; pop-ups                                          | UR-N to UR-P; UR-M                                |
| 11    | Polish: theme, AI notice, level chips, ways out of a quiz | UR-Q to UR-T                                      |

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
  Roster, the reminder, Mentors, Staff pages; Account since SR-E is always open) is an accordion, all closed on a
  visit; opening one closes the others (`src/views/settingsGroup.js`). A redraw in place keeps the
  open one open.
- MV-N (owner, 10 Dec 2026): Appearance is not an accordion: theme, text size and font are always
  in view under a plain heading. Fonts: Standard (Plus Jakarta Sans), Easy read (Atkinson
  Hyperlegible Next, downloaded only when chosen) and Phone font. Text size scales the page's rem
  (Small 90, Default 100, Large 115%; Extra large was tried and dropped). Light stays the default theme, so nobody's app changes by itself.
- SR-A (owner, 13 Dec 2026, "restyle Settings › General to match option [A]" of the "Settings
  redesign options" canvas): the "Clinical clean" look, in light and dark, keeping the order,
  MV-L's accordions, MV-N's Appearance, the review-days wheel and accessibility.
- SR-B (owner, 13 Dec 2026, "Grouped cards, as in A"): STUDY (Review after Complete, Roster, the
  reminder), PEOPLE (Mentors, Staff pages) and ACCOUNT cards; each row still opens in place, one
  at a time. A section with nothing in it is not shown.
- SR-C (owner, 13 Dec 2026, "Buttons as in A"): Theme and Text size are buttons (aria-pressed,
  each "A" named Small, Default or Large); Font stays a dropdown.
- SR-D (owner, 13 Dec 2026, "Icon and value"): a coloured icon on each row, the current value in
  grey on the right, a chevron that points right and turns down when open.
- SR-E (owner, 13 Dec 2026, "Always-open card, as in A"): Account is no longer an accordion: the
  initials and name card, then its actions as rows; the demo's Tracker looks the same.
- SR-F (Claude, 13 Dec 2026, choices the canvas left open): the app's words stay ("Match my
  phone", "Roster"); buttons and tabs are 44 px tall, not the canvas's 36, for rule 16; icon
  tints are the family colours (Review green, Roster orange, reminder and Mentors blue, Staff
  pages purple); the name card says "Signed in" or "Tracker on this phone"; in the dark the
  chosen tab is lifted (#3a413e) so it stands out from the track; Sign out is #b3261e in light,
  #ff8a80 in dark.
- AC-B (Claude, 12 Dec 2026, from a whole-app check): a report names every screen; before, most
  activities said "Guideline list".
- AC-D (owner, 12 Dec 2026, "Title matches first"): while searching, a "Best matches" group at
  the top lists guidelines whose title or number matches, then the sections as now for the rest.
- AC-I (Claude, 18 Dec 2026, from a second whole-app check): the Mentoring page called Learn
  next "Guidelines to learn" and said it holds 5; it now says Learn next and its real limit (10,
  NV-L, MV-S). The empty Learn next screen names every way in (a verbal scenario's Finish and a
  Skills entry's Guidelines to learn too). Links drawn as small buttons on the Skills pages look
  like buttons (no underline). The check's open questions, AC-E to AC-H, were answered on 20 Dec
  2026 (below).
- AC-E (owner, 20 Dec 2026, "I'll explain and you decide"): "we have ATP and roles as slightly
  different things. A grad will become an EMT during their grad year. A supervised paramedic is
  the role immediately after the Grad year. They will do a paramedic assessment at some point. On
  completion of the assessment they take on the role and ATP of a paramedic. ICP and CCP are the
  same." Claude: the Skills role and Settings › Practice level (ATP) stay apart (saving a role
  never changes Settings, since a role does not say the ATP); Graduate and Supervised Paramedic
  now work in the EMT column of 1.1 for medicines and doses (was Paramedic, SK-P), ECP stays in
  Paramedic; before any entry, the role starts from the ATP: EMT → Graduate, Paramedic, ICP and
  CCP → the same role (`ROLE_FOR_PRACTICE_LEVEL`). Entries already saved keep their doses.
  Replaced the same day by AC-J (`docs/skills-log.md`): no job titles; Settings asks "ATP you're
  studying to" (was "Practice level (ATP)"), on sign-up, account set-up, the Medicines quiz and
  the Medicine test too, and it sets the Skills log's medicines and doses.
- AC-F (owner, 20 Dec 2026, "A"): below "Quiz this guideline", "Verbal scenarios with this
  guideline": one card per verbal scenario that uses it, opening it (Claude: three shown, the
  rest folded under "n more", `SCENARIO_LINKS_SHOWN`). Rejected: leave it to Skills › Not met yet.
- AC-G (owner, 20 Dec 2026, "A"): the streak stays for study: finished quizzes and verbal
  scenario runs, not Skills entries. Rejected: a saved Skills entry counts for the day.
- AC-H (owner, 20 Dec 2026, "C"): saving a debrief puts its new guidelines to learn in both
  people's Learn next: the writer's on the phone, the other's through `add_to_learn` (Claude: a
  failure there is quiet, the card's buttons still work). Rejected: the writer's only; the
  mentee's only.
- UR-D (owner, 13 Dec 2026, UX review item 3, "'To revisit' / 'Done' + top"): the buttons above.
  Claude, to match: the list filters, ring legend, Learn next and Settings say "To revisit" and
  "Done" too ("Revisit after Done"); a Guideline of the day counted by a mark stays counted
  after Undo.
- UR-E (owner, 13 Dec 2026, UX review item 4, "Closed until wanted"): with no note, only "Add a
  note" shows; tapping it opens the box with the keyboard. A guideline with a note shows it open.
  To revisit still opens the box (MO-C); Done adds no second prompt. Claude: the box does not
  close again when emptied, only on the next visit.
- UR-F (owner, 13 Dec 2026, UX review item 4, "Only under a note"): "Updated <date>" and "Saved"
  are hidden while the note is empty; the marked line under the buttons still gives the date.
- UR-G (owner, 13 Dec 2026, UX review item 5, "Small 'Add all' by the heading"): each related
  guideline's button is a 44 px round + (read out "Add <guideline> to Learn next"), a filled ✓
  once listed, grey when the list is full; "Add all" is a small text button by the heading,
  gone when nothing more can be added. Claude: a line under the heading says "Tap + to add one
  to Learn next."
- UR-H (owner, 13 Dec 2026, UX review item 6, "'Add a guideline' picker"): the Learn next screen
  gets the title "Learn next" and the tab bar (Guidelines current, back link kept, as Settings);
  "Add a guideline" opens the shared guideline picker on the screen, with Cancel; a tap adds the
  guideline, closes the picker and the new row fades in. Shown when empty and under the list
  while there is room; "Learn next is full." otherwise.
- UR-K (owner, 13 Dec 2026, UX review item 8, "One line, word highlighted"): under rows found by
  their text, the line holding the search, about 90 characters around it with … at cut ends,
  the searched words marked in the review amber. Claude: none when the search spans two lines
  (the row still shows, as before).
- UR-L (owner, 13 Dec 2026, UX review item 8, "Jump to the line"): such a row opens the guideline
  scrolled to that point (a third of the way down), its fold opened, highlighted for 2 s and then
  fading over `--motion-settle`; with less motion it simply goes. Only the opening the row was
  tapped for; the back link returns to the search as before.

UX review Phase 4 (items 9 to 11), owner, 13 Dec 2026:

- UR-M (item 10, "App-styled box"): the phone's plain confirm is gone. Switching or signing out
  with unsent changes, removing a mentor or mentee, and deleting a mentoring item ask in the
  app's own box (`src/askFirst.js`, a `dialog`): the question, a line of detail, a filled safe
  button (Stay or Keep) and the other choice in red text. Escape, the back gesture or a tap
  outside keeps things as they are. It rises in over `--motion-settle`.
- UR-N (item 9, "Short line + 'Why?'"): the note under every Google button is "Google may show a
  <address> address." with "Why?" opening the rest (a `details`, no script). Not asked: the
  sign-in and sign-up banner reads "CPG Study" over "EAS Clinical Practice Guidelines", as the
  home top bar (NV-H) and the installed app; the tab title is "CPG Study"; the banner's small
  line is full white (it was 4.1:1 on the dark-mode green, now 5.1:1).
- UR-O (item 9, "Same list, optional"): the shift drop-down at sign-up and in the first Google
  step starts on "Skip for now"; skipping saves no roster (as "Not on a shift roster"), set later
  in Settings › Roster.
- UR-P (item 9, not asked): Show / Hide inside every password box (sign-in, Make an account and
  the staff sign-in), `src/passwordField.js`; the box changes type in place, so typing stays.
- UR-Q (item 11, not asked): the theme follows the phone until one is chosen; Light is still
  listed first. Replaces MV-N's "Light stays the default theme".
- UR-R (item 11, "Also on guideline pages"): the AI notice shows on the sign-in, Make an account
  and first-sign-in screens, at the foot of Settings › General, and once at the bottom of each
  guideline page; not on the Guidelines list (its footer keeps "Study aid only").
- UR-S (item 11, not asked): the Scenarios level chips share the row and wrap when they no longer
  fit (a narrow phone, larger text or a wider font) instead of being cut off.
- UR-T (item 11, "End only"): while a Guideline quiz, Medicine test, Pick the guideline round or
  Medicines quiz session runs, the top bar keeps its colour but loses its link, so End is the one
  way out (as NV-J hides the tab bar); the link is back on the start and finish screens.
  Scenarios keep their "‹ Scenarios" link: they have no End.
- UR-U (owner, 14 Dec 2026, "To revisit/ done should be removed from the top of a guideline
  page"): the small pair under the title is gone; the full-size pair after the guideline stays.
- UR-V (owner, 14 Dec 2026, "Quiz this guideline should only be at the bottom to encourage
  reading the guideline first"): the link under the title is gone; the card below the notes stays.
- RG-A to RG-C (owner, 14 Dec 2026, plan 8.4 item 26, "I want something that looks different to
  the rest of the guideline page … to encourage people to keep studying"; chosen from mock-ups B to
  F: "the up next line from spotlight, the layout from collect the set, the round chips for the
  guideline numbers"). RG-A: the "Up next · because you read <n>" line (from Netflix/Spotify).
  RG-B: the Collect the set layout (sticker-album tiles and a set ring). RG-C: round number chips
  (from Duolingo's path). Claude: the heading stays "Related guidelines"; the hint reads "Finish
  all 5 to complete the <n> set. Tap + to add one to Learn next."; a Done tile keeps its + (not
  hidden as in the mock-up), so nothing is lost; the panel's colours are fixed, not the guideline's.
- RG-E (owner, 14 Dec 2026, "have the related guideline card be white with the coloured outline
  and the completed cards be coloured just without the twist"): the card is white (dark in dark
  mode) with a green outline; each tile is white with its guideline's colour as the outline; Done
  tiles are filled with that colour and sit square. Claude: the set ring is green on grey; dark
  section colours are lightened on the outlines in dark mode, as the arrows (RG-D).
- RG-F (owner, 14 Dec 2026, "The tick when adding a guideline should fill up like hitting done
  does. Hitting a tick should also remove it"): just after adding, the button's colour sweeps in
  from the left (200 ms) and the ✓ appears after it; the ✓ is a button ("Remove <guideline> from
  Learn next") that takes it off Learn next. Replaces UR-G's bump and its disabled ✓.
- RG-G (owner, 14 Dec 2026, "can we please have the arrow in the middle"): a point's arrow sits
  level with the middle of the point, however many lines it has (sub-points' » too).
- RG-H (owner, 14 Dec 2026, "give the full card the bigger bevel and then a very thin one for the
  individual guidelines … I don't love how part of the guideline is cut off"): the card's outline
  is 4px, each tile's 1px; titles show in full (no "…"), and the + sits top right beside the number
  chip so it never covers a title. Claude: read "bevel" as the outline's thickness.
- RG-D (owner, 14 Dec 2026, "the current arrow for actions are surrounded by coloured circles, can
  we please replace those with just coloured arrows"): a top-level point's › is a large arrow in
  the section's colour with no circle, like the » of sub-points. Claude: in dark mode the arrows
  are lightened (55 % colour, 45 % white) so dark section colours stay readable.

- SR-H (owner, 22 Dec 2026): "Revisit after Done" was unclear, so it is "Bring back Done
  guidelines" with "Move a Done guideline back to To revisit after"; Roster is in the Account
  section; Practice targets are in Study (SK-AW).
- SR-I (feature 45, owner, 25 Dec 2026; removed by SR-K before any release): a cog in every activity opened a sheet of settings.
- SR-J (Claude, 25 Dec 2026): a round's title and best stay at its own ATP; the buttons for the next round use the ATP now, and "Go
  again" goes when that ATP has none of its doses. A test at another level shows that level's best (it showed the chosen ATP's). The
  top bar is 48 px high before, during and after a round.
- SR-K (owner, 26 Dec 2026, from the preview): "we don't need the settings cog on every activity, the principle is having the settings
  for that activity at the activity home screen". Asked where it stays: "No cog in any activity". Rejected: on start screens only; on
  the start screens of the three with study settings.
- SR-L (feature 49, owner, 26 Dec 2026, picture "B" of three): "Half and half": what is changed often stays on the main screen, the rest
  behind four rows, all on one phone screen. Rejected: A, small headings, a line each for Text size and Font, and explanations under the
  rows; C, the four rows as tiles. Replaces MV-L and SR-B to SR-E for the main screen. Answer by and the daily amounts are only on the
  Medicines quiz's start screen (replaces UR-B's "Both places"); Skills to keep up and Clear patient details from this phone (owner, "A")
  are on the Skill tracker. Claude: "Bring back Done" is a row of its own, as nothing else was left in Study.
- SR-M (owner, 26 Dec 2026, from the preview): the "Turning on…" words are "so fast the brief text looks strange. My android phone makes
  the toggle move slowly or pulse". Now, as phones do (switches act at once; Apple shows progress only after "a moment or two"): the
  switch slides over 250 ms as it is tapped and saves behind that (`src/views/settingsSwitch.js`). Claude: the knob pulses only when saving
  takes over half a second; it slides back, with a message, if that fails; others can be moved meanwhile and are saved in turn.
  The owner, the same day: the row's blue flash "makes it look like a selection error", so a tap moves only the switch: no flash, no shrink.
- TL-A (owner, 26 Dec 2026): "at 100 character to go a countdown of characters left starts". Claude: not in boxes of 100 characters
  or fewer, where it would show from the first letter; the count is not read out by screen readers at every letter, only "full" is.
  The boxes for writing a scenario have no `maxlength` (they are checked as a whole), so they have no countdown.
- TL-B (owner, 26 Dec 2026, offered by Claude): the comment box stops at the room left in the notes, as longer notes never synced.
