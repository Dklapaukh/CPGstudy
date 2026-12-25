# Medicine test

- Activities, "Medicine test" (`#medicine-test`, `src/medicineTest.js`): one medicine's cards
  (at the practice level chosen on its screen, the same setting as the Medicines quiz's) as
  questions, in card order, one per card that can
  be asked (about 390 of 415 cards; Adrenaline 22).
- Indications, Contraindications, Cautions and Common adverse effects: "tick all that apply",
  5 points, 1 to 3 of them the medicine's own top-level points (random), the rest other
  medicines' points for the same topic that are unlike any of its own (60% word rule, as red
  flags) and name no medicine. Right only if exactly the right points are ticked.
- A borrowed point is used only when it is on the list checked by hand and is neither true nor
  arguable for the medicine (`content/medicine-test-checks.js`, MT-L). A new or reworded point is
  never borrowed until it is on the list; `npm test` names such points.
- Each dose card, Usual onset and Usual duration: one of its lines (not one greyed for another
  level) with its first dose (else first number) blanked; one right and three wrong values,
  made as the guideline quiz's number questions (Decision Z14).
- Mechanism of action: its first sentence against three other medicines' first sentences, each
  medicine's own names put as "It".
- A point with lines indented under it (conditions such as Adenosine's "…150/minute, and")
  is kept whole, one line each, up to 300 characters (so Rocuronium's long caution is left out).
  Its lines show under it as indented "»" bullets, as in the guideline (UR-I).
  Other options over 140 characters are not used. Wrong answers are picked of similar length to
  the right ones (UR-J), so the longest option gives nothing away. Finishing counts the streak day and saves the
  score as the best for that medicine and practice level if it beats or equals the saved one
  (`medicine-test-<medicine id>`); the medicine picker shows "best n%" at the chosen level and
  the end shows the best with its date ("new best" when it is). The editor page does not show
  these questions.
- After every question, a strip just above the bar (NV-X, `navigation.md`) shows the guideline's line; pulled up or tapped, the
  page rises open at that line, and Back, Escape, a tap or a pull down returns (DD-N, DD-T in `docs/design-direction.md`; `src/guidelineLine.js` finds the line, `src/views/lineSheet.js` draws it). On a tick
  question it leads with a missed point and the page marks every right one.
- A medicine guideline has a "Test this medicine" card below its notes (MT-H), which starts its
  test and leads back to the guideline (`state.medicineTestReturn`, as the guideline quiz's return).
  When the practice level misses some of its cards it first offers a test at each level, with
  its card count, and offers them again at the end (MT-I, MT-J; `testLevelOptions` in
  `medicineTest.js`, `startMedicineTest(id, random, level)`).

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
- MT-H (owner, 13 Dec 2026: "add a link to a medicines test at the bottom of a medicine guideline
  the way that guidelines have their guideline quiz"; Claude for the details): a "Test this
  medicine" card below the notes only, like the bottom "Quiz this guideline" card in the medicines'
  colour with the test's icon, shown when the medicine has cards at the chosen practice level. It
  starts the test at once; the back link, End (before any answer, or after End's question) and
  the end's main button "Back to the guideline" (Go again second) return to the same place on
  the guideline, as the guideline quiz does. So a medicine as Guideline of the day can be tested
  straight from its guideline (GD-37). Its subtitle "Every card as multiple choice" was taken
  off in MT-I.
- MT-I (owner, 13 Dec 2026, choosing "Option C: Offer the test anyway" for a medicine the
  chosen practice level does not give: "tell the user that there are no/ missing cards and offer
  an abridged quiz or the full one"; "We don't need the 'every card as multiple choice' text";
  Claude for the details): "Test this medicine" shows on every medicine guideline. When the
  level has all the cards, or every level is chosen, it starts the test at once. When the level
  misses some, tapping it opens a panel below it: "The ATP you're studying to (EMT) has 13 of the 22
  Adrenaline cards." with "Short test: your level's 13 cards" (main) and "Full test: all 22
  cards"; with none, "The ATP you're studying to (EMT) has no Adenosine cards." and only the full test
  (main). A full test is named "Adrenaline, all levels" on its screen, Go again repeats it,
  and its best score is kept under all levels. The short and full test buttons became one
  button per level in MT-J.
- MT-J (owner, 13 Dec 2026: "If there are multiple level options offer all the different options
  and say how many cards each has, repeating a test should offer the different levels again";
  Claude for the details): the panel says how many cards the learner's level has, then "Choose a
  level to test:" and one button per different set of cards, in level order, e.g. "EMT (your
  level): 13 cards", "Paramedic: 14 cards", "ICP and CCP: 22 cards". Levels that test the same
  cards share a button; levels with none are left out; "All levels: n cards" is added only when no
  level has every card. The learner's own level is the main button (the first when it has none).
  A test at another level is named "Adrenaline, ICP" and its best is kept at that level. At the
  end of such a test, "Go again" (NV-Z) is a label over the same level buttons (under "Back to the
  guideline" when opened from it); a medicine without the choice keeps the single Go again.
- UR-I (owner, 13 Dec 2026, UX review item 7, "Like the guideline"): a point kept with its
  conditions shows them under it as indented bullets with the guideline's "»" marker, in the
  options and when marked ("Missed:" stays on the point's line).
- UR-J (owner, 13 Dec 2026, UX review item 7, "Similar lengths"): tick and mechanism questions
  take their wrong answers from those closest in length to the right ones (as a ratio; 4 × the
  number needed, shuffled, so tests still vary), same filters as before. Claude: the first wrong
  answer is one of those nearest the longest right answer, so a long right answer is not alone.
  Measured over every medicine: a clearly longest option (1.5 × the next) that is right fell
  from about 14% of tick questions to about 2%; overall the longest option is now right less
  often than by chance (Indications had been 48% against 28%).
- MT-K (owner, 23 Dec 2026): a wrong option never matches a right one apart from punctuation (Aspirin's
  "STEMI." had stood beside another medicine's "STEMI"). Options are compared by their words and
  numbers only (`readsTheSame`); a decimal point still counts, so 1.2 is not 12.
- MT-L (F1, owner, 23 Dec 2026: "straight to the live app once tested, after I read the quiz
  list"): wrong answers that are true for the medicine are ruled out by a list checked by hand
  ("Age less than one year" was marked wrong for Tramadol, which is not given under 12). Claude's
  rules for the list: left out when it is on the medicine's page in any words, is a wider or
  narrower form of something there, is on the page under another heading, or is true in practice.
  Mechanism sentences follow the same list. Each borrowed point is also counted once, so the same
  few no longer fill every test.
- T2 (Claude, 23 Dec 2026): a dose question shows its situation above the line, and no other dose on the same card is
  offered as wrong (adenosine's 12 mg against 6 mg).
