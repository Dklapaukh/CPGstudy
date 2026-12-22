# Draw up the dose

- Activities, "Draw up the dose" (`#draw-up`, feature 38): pull a syringe's plunger to an adult
  dose. The syringe is marked in the dose, with the volume beside it (DD-G, plan 8.6).
- **The doses** are in `content/dose-volumes.js`, written by hand: each names its page and the
  guideline lines it and its preparation come from. Only doses with one right amount: fixed ones, and
  ones by weight (and age), asked for a given patient. Ranges, infusion rates, nebulised medicines,
  tablets, glucagon and paediatric doses are not there.
- **When a guideline changes**: a dose whose lines are no longer in the guideline, word for word, is
  left out of the app (`currentDoses`), so an old dose is never taught, and
  `tests/drawUp.test.js` fails naming it. Check the new wording, then change the amount,
  strength and lines in `content/dose-volumes.js`. The tests also check the amounts against their
  lines, the strengths against the ampoules, and the weight tables of CPG 9.3, 14.12 and 14.45.
- **Our own preparations** (`own: true`) are labelled "Our preparation, not from the guideline":
  Fentanyl for RSI (10 mcg/ml), and Ketamine IV for RSI, acute behavioural disturbance, asthma and
  movement during CPR (10 mg/ml).
- **A dose**: the medicine, indication, route and patient. When it is diluted, first one of three
  preparations is chosen (marked at once, with its line); then the syringe, from the right one. An
  undiluted dose goes straight to the syringe with its ampoule shown. A dose diluted after drawing up
  (Droperidol 10 mg IV) is drawn up from the ampoule.
- **The syringe** (`src/views/syringe.js`): dragged, or moved by − and +, or by the arrow keys (it is
  a slider to a screen reader: Up and Right are more). It moves mark by mark, without a redraw.
  Its marks are picked at random from those that have the amount on a mark with room above it
  (`possibleScales`), so its size does not give the dose away. Only the exact mark is right.
- **After Check**: right, or how far out ("half the dose", "0.1 mg too much"), the right mark on the
  syringe, and the guideline's lines.
- **A round**: up to 10 mixed doses, one of each medicine before a second of any, or every dose of
  one medicine. Both follow the shared practice level by CPG 1.1 (the Medicines quiz's rules,
  `dosesForLevel`). A dose missed on either part comes back once at the end, for the same patient; the
  score counts first tries. Finishing counts the streak day and saves the best per practice level
  (`draw-up-mixed`, `draw-up-<medicine id>`, `src/bestScores.js`), then lists the doses missed.

## Decisions

- DD-F, DD-G (owner, 22 Dec 2026, plan 8.6): its own activity; marked in the dose with the volume
  beside it.
- DU-A (owner, 22 Dec 2026, 1A): fixed and weight-based doses, with a patient given; no ranges.
- DU-B (owner, 2A): the preparation is asked when there is a dilution; undiluted doses go straight to
  the syringe.
- DU-C (owner, 3A): 10 mixed doses, or all the doses of one medicine. An exception to UX-A.
- DU-D (owner, 4A): misses come back once; first tries score; the best is saved.
- DU-E (owner's preparations, 22 Dec 2026): "Fentanyl is always drawn up 10mcg/ml but comes 50mcg/
  ml"; "Ketamine is always diluted 10mg/ml"; "Roc is 10mg/ml"; "morphine - 10mg/ ml" (not used: its
  doses are all ranges).
- DU-F (Claude, from DD-G): where the guideline states a preparation it is used, not DU-E: Fentanyl IN
  undiluted, Ketamine IM undiluted, Ketamine IV for analgesia 1 mg/ml. For the owner to confirm (plan
  8.4 item 39).
- DU-G (owner): "Glucagon is excluded"; "Nebulised medication are excluded"; "Ignore that use of
  droperidol" (the last days of life; Claude: its IM/SC dose is left out too).
- DU-H (Claude): a wrong preparation counts as a miss even when the dose is right.
