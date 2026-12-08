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
