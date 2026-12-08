# Medicine test

- Activities, "Medicine test" (`#medicine-test`, `src/medicineTest.js`): one medicine's cards
  (at the practice level chosen on its screen, the same setting as the Medicines quiz's) as
  questions, in card order, one per card that can
  be asked (about 390 of 415 cards; Adrenaline 22).
- Indications, Contraindications, Cautions and Common adverse effects: "tick all that apply",
  5 points, 1 to 3 of them the medicine's own top-level points (random), the rest other
  medicines' points for the same topic that are unlike any of its own (60% word rule, as red
  flags) and name no medicine. Right only if exactly the right points are ticked.
- Each dose card, Usual onset and Usual duration: one of its lines (not one greyed for another
  level) with its first dose (else first number) blanked; one right and three wrong values,
  made as the guideline quiz's number questions (Decision Z14).
- Mechanism of action: its first sentence against three other medicines' first sentences, each
  medicine's own names put as "It".
- A point with lines indented under it (conditions such as Adenosine's "…150/minute, and")
  is kept whole, one line each, up to 300 characters (so Rocuronium's long caution is left out).
  Other options over 140 characters are not used. Finishing counts the streak day and saves the
  score as the best for that medicine and practice level if it beats or equals the saved one
  (`medicine-test-<medicine id>`); the medicine picker shows "best n%" at the chosen level and
  the end shows the best with its date ("new best" when it is). The editor page does not show
  these questions.

## Decisions

- MT-A (owner, 18 Nov 2026): every card of one medicine as multiple choice, at the practice level.
- MT-B (owner, Claude's numbers): tick-all-that-apply, 5 points, 1 to 3 right.
- MT-C (owner, Claude for onset and duration): one blanked number, wrong values as Z14.
- MT-D (Claude): mechanism against three other medicines' first sentences; option filters above.
- MT-E (Claude): not on the editor page.
- MT-F (owner, 18 Nov 2026): level chosen on the test screen (shared with the Medicines quiz);
  best per medicine and level saved in `medicine-test-<medicine id>`.
- UX-A (owner, 6 Dec 2026): a test always covers a whole medicine; no shortened test.
- MT-G (owner, 6 Dec 2026, Option A): a point is never cut off from its conditions; it is kept
  whole up to 300 characters, as a right or a wrong answer.
