# UX principles checklist

For every new feature or screen change: go down the list before building and again on the preview. A
"no" is either fixed or recorded as a decision in the feature's doc. Agreed with the owner, 25 Dec 2026.

The matching standard is under each principle, where there is one: a
[Nielsen usability heuristic](https://www.nngroup.com/articles/ten-usability-heuristics/), a
[WCAG 2.2](https://www.w3.org/TR/WCAG22/) rule (level A or AA) or a [Core Web Vitals](https://web.dev/articles/vitals) measure.

- [ ] **1. Bring the control to the moment.** What is needed now is here, not on another screen.
      _Nielsen 6, recognition rather than recall._
- [ ] **2. Never block the task.** Nothing stands between the person and what they came to do.
      _Nielsen 7, flexibility and efficiency of use._
- [ ] **3. Fit the person and the device.** Text size, theme, screen size and reduced motion all work.
      _WCAG 1.4.3 contrast, 1.4.4 resize text, 1.4.10 reflow._
- [ ] **4. Movement explains change.** It shows what changed or where it went, or it is left out.
- [ ] **5. Never lose work.** An interruption, a closed app or no signal loses nothing.
- [ ] **6. Remember, don't ask again.** Last choices and known facts are filled in.
      _WCAG 3.3.7 redundant entry._
- [ ] **7. Forgive slips.** A wrong tap can be undone, or is asked about when it can't be.
      _Nielsen 3, user control and freedom; Nielsen 5, error prevention; WCAG 2.5.2 pointer cancellation._
- [ ] **8. Always show what's happening.** Saving, waiting, progress and failure can all be seen.
      _Nielsen 1, visibility of system status; WCAG 4.1.3 status messages._
- [ ] **9. Instant response.** The screen answers the tap at once; saving happens behind it.
      _Core Web Vitals, Interaction to Next Paint (INP)._
- [ ] **10. Feels physical.** What is dragged follows the finger, and can be stopped part way.
      _WCAG 2.5.7 dragging movements._
- [ ] **11. Nothing jumps.** Buttons stay put, and nothing shifts under a finger.
      _Core Web Vitals, Cumulative Layout Shift (CLS)._
- [ ] **12. Easy with one thumb.** The main button is within reach, and big enough to hit when tired.
      _WCAG 2.5.8 target size._
- [ ] **13. The same everywhere.** It starts, ends, shows answers and goes back as the others do.
      _Nielsen 4, consistency and standards; WCAG 3.2.3 consistent navigation, 3.2.4 consistent identification._
- [ ] **15. Sounds like a person.** Plain, friendly words that say what to do next.
      _Nielsen 2, match with the real world; Nielsen 9, help with errors; WCAG 3.3.3 error suggestion._
- [ ] **16. Quiet by default.** Ask what could be left out. Celebration waits for the end.
      _Nielsen 8, aesthetic and minimalist design._

Number 14, "A clear next step and a good ending", was skipped by the owner; the numbers are kept.

## Targets

- [ ] Taps respond within 200 ms (INP).
- [ ] The layout shift score is 0.1 or less (CLS).
- [ ] Tap areas are at least 44 px, and 48 px where there is room (WCAG 2.5.8 asks for only 24).
- [ ] Everything that can be dragged also works by buttons (WCAG 2.5.7). Where moving is the point, as in pushing up the
      land, no buttons need show beside it: a setting that swaps to them is enough (owner, 25 Dec 2026).

### What is tested, and what is checked by eye

`npm run check` tests these on the demo in a real Chrome (`tests/inChrome.test.js`, feature 47). GitHub's computer has Chrome; on another
without it they are skipped, with a message.

- Every main screen and each activity (start, question, answered, End's question, finish), at 390 px: the WCAG 2.2 A and AA
  rules that axe-core can judge, light and dark; and tap areas of at least 44 px, light only.
- The same screens at 320 px with Large text: nothing scrolls sideways or is cut off at the edge (WCAG 1.4.10).
- A whole round of each activity, the Medicines quiz by tapping and by moving: CLS of 0.1 or less, as Core Web Vitals counts it (without
  shifts in the half second after a tap); the bar and its main button at one height, and End never where that button was.
- Taps in those rounds: the usual one within 200 ms, and INP within 1000 ms, as other tests slow GitHub's computer. That is not a phone.

Accepted exceptions are one list, `ACCEPTED` in that file, each with its decision's code; none is added without a decision.

By eye: speed on a real phone, 48 px where there is room, dragging also by buttons, contrast over a picture or a gradient, screen
readers, the rest of the signed-in app, the manager, editor and mentoring pages, and every principle without a number.

## Decisions these do not change

A standard that clashes with a decision is put to the owner (plan 8.3), never changed quietly.

- Typing boxes in the log form stay 40 px high, an exception to the 44 px target (SK-CD; owner, 25 Dec 2026, "6a"). Claude: since SK-CE
  the ones tested are 44 px or more, so the tests need no exception for them.
- Vibration is rare: only where the owner has agreed to it, never everywhere (MO-M, `docs/motion.md`). So far that is two places: a
  light tick as a finger passes a line in the Medicines quiz's push, and as a piece is placed in Pick the guideline.
- No lists of recent items (SK-AN, SK-AY, `docs/skills-log-decisions.md`).
- The app moves as little as possible during a quiz; movement you make yourself to answer is allowed
  (MO-E, DD-M, `docs/motion.md`).
