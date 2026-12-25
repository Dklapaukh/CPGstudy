# Motion and feedback (feature 28, the UX plan)

How the app moves when something is tapped or changes. Plain CSS and a little JavaScript, no
libraries. Also the record of the UX plan (feature 28) this came from, at the end.

## Timings

Shared custom properties at the top of `styles/app.css`; new motion uses them rather than typing a
time:

- `--motion-press` (100 ms): a tap. `--press-scale` (0.97) is how far it shrinks.
- `--motion-quick` (200 ms): a small change, such as a tick drawn or a fill.
- `--motion-settle` (250 ms): something arriving or moving into place.
- `--motion-ease`: fast start, gentle stop.

Everyday motion lasts 100 to 250 ms and never blocks input. Big celebrations (the completion
rings, the streak rat, the score ring) are longer and only for rare events.

## Reduced motion

One rule near the top of `styles/app.css`: when the phone asks for less motion, every animation
and transition jumps to its end (0.01 ms, played once). Nothing relies on motion alone: every
change is also said in words or shown by a lasting state.

## Press feedback

Buttons, activity, scenario and Learn next rows, the Settings and streak buttons, the tabs, quiz
links and rating pills shrink to 0.97 while held; the notification switches do not, as the switch moves (SR-M). A class that sets its own `transition` must
include `transform` in it, or it loses the press.

## While learning (owner, 8 Dec 2026)

Quiz screens are for focus. Two rules (MO-E as changed by DD-M, owner, 23 Dec 2026):

- **Movement you make yourself to answer is allowed.** Pushing up the land, or pulling the
  syringe, is part of the test. It follows the finger one to one, and only inside an activity, never in
  a regular list (DD-P).
- **The app's own movement stays minimal:** only where it shows what changed (an answer turned over, a
  mark, where a card went, the pushed land settling). Fun and celebration, and the rat's games, come
  after a period of focus (the finish screens, the streak), never during it.

Everything that can be moved also works by buttons, the keyboard and a screen reader, and the
Medicines quiz's Answer by turns the push off (DD-K).

## Quiz feel (Phase 4)

- The Medicines quiz question sits in a card box. Saying how sure you are fades the answer and the rating
  buttons in, these in the bar at the foot; rating a card fades the next card in. Nothing moves or turns (MO-E).
- After an answer or Check (`markJustChanged('answer-marked')`, drawn as `marks--just-shown` on
  the screen), a right answer pops and its ✓ (`.mark-tick`, from `TICK` in `quizMarkup.js`) is
  drawn; a wrong pick shakes once (`--motion-shake`); then the right answer that was missed
  (`choice-button--missed`) pulses once. Ordering cards and Pick the guideline pieces mark one
  after another, `--mark-order` × `--motion-stagger`. The verdict fades in where the bar said where you were; the buttons never move (NV-X).
- Every quiz has a thin progress bar (`src/views/progressBar.js`) that fills from where it was last
  drawn.
- Cards that move glide from their old place (`src/views/glide.js`): the caller notes where they
  are (`placesOf`), redraws, then calls `glideFrom`. A drop passes the places at the moment of the
  drop, so the card settles from under the finger. This uses the Web Animations API, which the
  CSS reduced-motion rule does not reach, so `glide.js` checks `prefers-reduced-motion` itself.

- Push up to answer (`src/pushAnswer.js` the rules, `src/views/pushDrawings.js` the drawings,
  `src/views/pushPad.js` the finger): the drawing follows the finger, stiffens past the last line, and
  settles on a spring when let go. The line passed turns solid and the words under the drawing say what
  letting go would answer. The phone ticks once each time a finger passes a line, up or down (`feltLevel`, MO-M): not for a
  mouse, the buttons or the settling land, and quietly not at all where the phone can't or won't. The spring is JavaScript, so like `glide.js` it checks
  `prefers-reduced-motion` itself: with less motion it still follows the finger, and nothing springs.
- The phone's tick (`src/phoneTick.js`, 20 ms, MO-M) is used in two places only: a line passed in that push, and a piece placed in Pick
  the guideline, by drag or by tap. Never for right or wrong. Android only.
- The guideline's line (DD-N): the strip slides up onto the bar after an answer and follows a finger one to one;
  let go, it settles open or shut (`--motion-settle`), a flick deciding over the distance.

## Finish screens

The Medicines quiz finish screen is where celebration goes (MO-E): the rat hops once
(`--motion-cheer`, 700 ms) and its numbers count up from 0 (`src/views/countUp.js`, which
writes the final number into the page first, so it is right for screen readers and when less
motion is asked for). The lines under it rise in after the hop.

## Dropdowns

Every `select` has the look of the app's fields (soft border, rounded corners, a chevron from
`--select-chevron`, dark mode) and still opens the phone's own picker. A select that is a
`.text-input` keeps that field's fill.

## The log form slides (SK-CB)

The Skills log form slides up from the bottom over the screen it is opened from, and down when it is closed (Close, the phone's
Back), in `--motion-settle`. `src/views/sheetSlide.js` decides when and uses the browser's View Transitions, which the CSS
reduced-motion rule does not reach, so it checks `prefers-reduced-motion` itself; with less motion, or on an older browser, the screen just changes. It does not hold up taps.
Its search pages, a guideline read from it and "Entry saved" do not slide.

A finger can pull it down too (SK-CJ, `src/views/sheetDrag.js`): from its header, or from anywhere while the page is at its top. It follows the finger over a
dimmed copy of the screen it was opened over; let go past 130 px or with a flick it goes, otherwise it springs back. Only a first move that is mostly
down is taken, so scrolling is never held up. With less motion asked for it still follows the finger, then goes or returns at once.

## Clear of the keyboard (MO-L)

`src/aboveKeyboard.js`. One listener on the page (`keepBoxesAboveKeyboard`) covers every box to write in, one line or several, tapped or
opened by a button (`typeIn`, SK-CC). Once the phone's keyboard is open, a box it covers slides to the middle of what can still be
seen, once; after that nothing moves while you type or scroll. The log form's save bar, the tab bar and a round's bar count as covering too. Left out:
searches, sign-in and sign-up boxes, codes, dates and ticks (`LEFT_OUT`; every box is listed in `tests/aboveKeyboard.test.js`).

The guideline comment panel is fixed to the foot of the screen, so its card is lifted by the keyboard's height instead
(`liftAboveKeyboard`, as `--hidden-below`), for as long as the keyboard is open. In a very short space the card scrolls, with Cancel
and Save kept in sight. A browser with no `visualViewport` is left to itself.

## Animating across a redraw

Screens are redrawn from the state (style guide rule 7), so an animation is never started on the
old element. The handler calls `markJustChanged(key)` (`src/motion.js`); the next drawing of that
thing calls `justChangedClass(key, 'thing--just-…')`, which adds the class once and forgets the
key. The CSS animation on that class plays when the new element appears. The completion rings do
the same from the data (`takeNewlyClosedRings` in `listView.js`).

## The UX plan (feature 28)

From the owner's review of 6 Dec 2026 (run locally at 390 px): 23 items in six phases, one phase
per chat with the `ux-phase` skill, design choices asked first. All six phases went live on 8 Dec 2026. Code comments cite the items as "plan section 14 item N" (the plan's former section 14; the
item texts are in its git history). Standing owner decision for any quiz work: a quiz covers a
whole guideline or medicine, never a shortened one (UX-A, in `guideline-quiz.md`,
`medicine-test.md` and `medicines-quiz.md`). Phase 5's measure, the study baseline, is plan 8.4.

| Items | Phase and what it covered                                                             | Decisions                          |
| ----- | ------------------------------------------------------------------------------------- | ---------------------------------- |
| 1     | 1 Accuracy: Medicine test options kept their sub-conditions                           | MT-G (`medicine-test.md`)          |
| 2–5   | 2 Navigation: Back to the quiz menu, a lighter home, quizzes out of hiding, Quiz link | NV-A to NV-K (`navigation.md`)     |
| 6–8   | 2 Clarity: "Learn next" everywhere, End asks first, Pick the guideline names once     | NV-L, NV-M, NV-N (`navigation.md`) |
| 9–11  | 3 Everyday feedback: press, Complete fill and tick, "✓ Added"                         | MO-B, MO-C, MO-D                   |
| 12–16 | 4 Quiz feel: answer reveal, next card, marks, progress bar, drag and glide            | MO-E to MO-I                       |
| 17–19 | 5 Motivation: finish screen, Today's study, mastery per medicine                      | GM-B, MO-J, NV-O, GM-C             |
| 20–23 | 6 Polish: dropdowns, review-days wheel (7 Dec), guideline picker, 💬 on one point     | MO-K, PG-J, CM-A                   |

## Decisions

- MO-A (UX plan, before Phase 3): shared timings as CSS custom properties, one reduced-motion
  rule, and the `markJustChanged` / `justChangedClass` pattern for animating across redraws.
- MO-B (item 9): press feedback, scale 0.97 for 100 ms, on everything tappable; it replaces the
  separate 0.96 and 0.98 presses. List rows and comment buttons keep their background change too.
- MO-C (item 10, owner 8 Dec 2026): Review and Complete fill with their colour from the left
  (200 ms) and Complete draws a tick that stays while it is selected. With no notes yet, Review
  still opens the notes box with the keyboard ("a review implies something needs to be
  recorded"); Complete shows an "Add a note?" button instead, hidden once a note is typed.
- MO-D (item 11, owner 8 Dec 2026): Add to Learn next reads "✓ Added" with a small bump; the home
  card's "n of 5" bumps once the next time it is shown (the count is not on the guideline page).
- MO-E (items 12, 13, owner 8 Dec 2026): Show answer turns the Medicines quiz card over (the
  owner chose "Card flips over"); the tests' verdict and Next rise in. Rating a card: "For
  learning like this let's keep motion to a minimum unless we really think it's going to add
  value … we want the elements which are learning focused to be distraction free. The fun
  gamification can occur after a period of focus but we don't want focus broken by unnecessary
  gamification." So no slide and no rolling count: the next card only fades in (150 ms), so a
  change of card is not missed. This rule applies to all quiz motion.
  Changed 23 Dec 2026 (DD-M): movement you make yourself to answer is allowed.
- MO-F (item 14, owner 8 Dec 2026, "Everywhere answers are marked"): right answers pop with a
  drawn ✓, wrong picks shake once, then the missed answer pulses; after Check, ordering cards and
  Pick the guideline pieces mark one after another, 40 ms apart (at most 10 steps). No vibration
  (replaced by MO-M).
- MO-G (item 15, owner 8 Dec 2026, "Thin fill bar, text kept"): a thin bar under the title of
  every running quiz; the "question 3 of 10 · score 2" line stays. In the Medicines quiz a card
  counts as done once it leaves the session, so an Again card does not move the bar.
- MO-H (item 16, not asked: no real choice, kept to the minimum of MO-E): a dragged card lifts
  (2% larger, deeper shadow) and the list it will land in is outlined; dropped, moved with the
  arrows or put aside, cards glide to their new place (250 ms). Pick the guideline pieces glide
  into their box when placed by tap or drag.
- MO-I (owner, 8 Dec 2026, after trying the preview): "remove the card flipping on the medicine
  quiz - i think itll give people motion sickness". Show answer now only fades the answer and the
  rating buttons in (150 ms), like the next card. Replaces the flip of MO-E.
- MO-J (owner, 8 Dec 2026, plan 14 item 17, "Rat cheers once, then numbers"): the finish-screen
  hop and count-up above, played once when the screen first shows; never during a session.
- MO-K (plan 14 item 20, not asked: no real choice): dropdowns styled as above, keeping the
  phone's own picker, which is quickest on a phone.
- MO-L (feature 43, owner, 25 Dec 2026): "one shared listener for tapped text boxes in src/aboveKeyboard.js, leaving out searches,
  sign-in boxes and dates, and lift the guideline comment panel above the keyboard".
  Claude: a box taller than the space left is moved only if its first line is covered, as the phone follows the line being typed; the
  codes for a mentor and a verbal scenario, and the word that deletes an account, count as sign-in boxes; a box still in use is
  looked at again when tapped after Android's Back put the keyboard away.
- MO-M (owner, 25 Dec 2026, "2b"): one light tick each time the finger passes a line when pushing up to answer, on Android only, as
  iPhones do not let web apps vibrate. "we could explore vibrations elsewhere in the app so long as it doesn't become everywhere like in
  Duolingo. I'm happy to reverse the no vibrations decisions". Any other place is put to the owner first. Replaces MO-F's "No vibration".
  Claude: a finger held trembling on a line does not tick again until it has gone back 5 units over it.
  Where else (owner, 26 Dec 2026, plan 8.3 question 9): "C, passing the lines in the medicine quiz and when you place a guideline in pick
  the guideline". C also had Draw up the dose; asked, the owner chose "Only those two". Rejected: nowhere else; Draw up the dose.
  Claude: placing by a tap on the name ticks too; taking back, Check and marks do not. The tick is 20 ms, not 10: the owner felt none on
  a Samsung S22. That phone was on silent, which stops it; with sound and vibrate on it ticks (owner, 26 Dec 2026). The app cannot tell.
