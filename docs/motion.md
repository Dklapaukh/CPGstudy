# Motion and feedback (feature 28, plan section 14 Phases 3 and 4)

How the app moves when something is tapped or changes. Plain CSS and a little JavaScript, no
libraries.

## Timings

Shared custom properties at the top of `styles/app.css`; new motion uses them rather than typing a
time:

- `--motion-press` (100 ms): a tap. `--press-scale` (0.97) is how far it shrinks.
- `--motion-quick` (200 ms): a small change, such as a tick drawn or a fill.
- `--motion-settle` (250 ms): something arriving or moving into place.
- `--motion-ease`: fast start, gentle stop.

Big celebrations (the completion rings, the streak rat, the score ring) are longer and only for
rare events.

## Reduced motion

One rule near the top of `styles/app.css`: when the phone asks for less motion, every animation
and transition jumps to its end (0.01 ms, played once). Nothing relies on motion alone: every
change is also said in words or shown by a lasting state.

## Press feedback

Buttons, activity, scenario and Learn next rows, the Settings and streak buttons, the tabs, quiz
links and rating pills shrink to 0.97 while held. A class that sets its own `transition` must
include `transform` in it, or it loses the press.

## While learning (owner, 8 Dec 2026)

Quiz screens are for focus, so motion there is kept to a minimum: only where it shows what
changed (an answer turned over, a mark, where a card went). Fun and celebration come after a
period of focus (the finish screens, the streak), never during it.

## Quiz feel (Phase 4)

- The Medicines quiz question sits in a card box. Show answer fades the answer and the rating
  buttons in; rating a card fades the next card in. Nothing moves or turns (MO-E).
- After an answer or Check (`markJustChanged('answer-marked')`, drawn as `marks--just-shown` on
  the screen), a right answer pops and its ✓ (`.mark-tick`, from `TICK` in `quizMarkup.js`) is
  drawn; a wrong pick shakes once (`--motion-shake`); then the right answer that was missed
  (`choice-button--missed`) pulses once. Ordering cards and Pick the guideline pieces mark one
  after another, `--mark-order` × `--motion-stagger`. The verdict and Next rise into place.
- Every quiz has a thin progress bar (`src/views/progressBar.js`) that fills from where it was last
  drawn.
- Cards that move glide from their old place (`src/views/glide.js`): the caller notes where they
  are (`placesOf`), redraws, then calls `glideFrom`. A drop passes the places at the moment of the
  drop, so the card settles from under the finger. This uses the Web Animations API, which the
  CSS reduced-motion rule does not reach, so `glide.js` checks `prefers-reduced-motion` itself.

## Finish screens

The Medicines quiz finish screen is where celebration goes (MO-E): the rat hops once
(`--motion-cheer`, 700 ms) and its numbers count up from 0 (`src/views/countUp.js`, which
writes the final number into the page first, so it is right for screen readers and when less
motion is asked for). The lines under it rise in after the hop.

## Dropdowns

Every `select` has the look of the app's fields (soft border, rounded corners, a chevron from
`--select-chevron`, dark mode) and still opens the phone's own picker. A select that is a
`.text-input` keeps that field's fill.

## Animating across a redraw

Screens are redrawn from the state (style guide rule 7), so an animation is never started on the
old element. The handler calls `markJustChanged(key)` (`src/motion.js`); the next drawing of that
thing calls `justChangedClass(key, 'thing--just-…')`, which adds the class once and forgets the
key. The CSS animation on that class plays when the new element appears. The completion rings do
the same from the data (`takeNewlyClosedRings` in `listView.js`).

## Decisions

- MO-A (plan 14, before Phase 3): shared timings as CSS custom properties, one reduced-motion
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
- MO-F (item 14, owner 8 Dec 2026, "Everywhere answers are marked"): right answers pop with a
  drawn ✓, wrong picks shake once, then the missed answer pulses; after Check, ordering cards and
  Pick the guideline pieces mark one after another, 40 ms apart (at most 10 steps). No vibration.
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
