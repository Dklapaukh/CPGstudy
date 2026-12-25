# Draw up the dose

- Activities, "Draw up the dose" (`#draw-up`, feature 38): pull a syringe's plunger to an adult
  dose. The syringe is marked in the dose, with the volume beside it (DD-G, `docs/design-direction.md`).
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
  Ketamine IV for RSI, acute behavioural disturbance, asthma and
  movement during CPR (10 mg/ml).
- **A dose**: the medicine, indication, route and patient. First one of three preparations is chosen,
  diluted or not (marked at once, with its line); then the syringe, from the right one, which stays
  named above it. Magnesium for asthma is right diluted or not ("if required"). Where the guideline neither dilutes a dose nor says "undiluted" (Adenosine, Calcium,
  Levetiracetam, Lignocaine IO, Rocuronium, Tranexamic acid IV) a note says it gives no dilution. A dose
  diluted after drawing up (Droperidol 10 mg IV) is drawn up from the ampoule.
- **The syringe** (`src/views/syringe.js`): dragged, or moved by − and +, or by the arrow keys (it is
  a slider to a screen reader: Up and Right are more). It moves mark by mark, without a redraw.
  It is a real size (1, 3, 5, 10, 20 or 50 ml, named beside it), one of the two smallest that hold the
  dose with it on a mark, at random, and is marked to the top, so a dose can fill it (`possibleScales`).
  The marks are where real syringes have them (`REAL_MARKS`, F25): every 0.01 ml on a 1 ml, 0.1 on a
  3 ml, 0.2 on a 5 ml, 0.2 or 0.5 on a 10 ml, and 1 ml on a 20 or 50 ml. Enoxaparin SC is always in its
  1 ml pre-filled syringe and Tenecteplase in its kit's 10 ml one. Only the exact mark is right. On a
  short screen the plunger moves faster than the finger, so one pull still fills the syringe, and on a
  1 ml syringe slower, so a finger can stop on one of its 100 marks (`pullPerMark`).
- **The bar** at the foot (NV-X, `navigation.md`) holds Draw it up, Check and Next in one place, greyed until they can be used.
- **After Check**: right, or how far out ("half the dose", "0.1 mg too much"), the right mark on the
  syringe, and the guideline's lines.
- **A round**: up to 10 mixed doses, one of each medicine before a second of any, or every dose of
  one medicine. Both follow the shared practice level by CPG 1.1 (the Medicines quiz's rules,
  `dosesForLevel`). A dose missed on either part comes back once at the end, for the same patient; the
  score counts first tries. Finishing counts the streak day and saves the best per practice level
  (`draw-up-mixed`, `draw-up-<medicine id>`, `src/bestScores.js`), then lists the doses missed.

## Decisions

- DD-F, DD-G (owner, 22 Dec 2026, `docs/design-direction.md`): its own activity; marked in the dose with the volume
  beside it.
- DU-A (owner, 22 Dec 2026, 1A): fixed and weight-based doses, with a patient given; no ranges.
- DU-B (owner, 2A): the preparation was asked only when there is a dilution; replaced by DU-J.
- DU-C (owner, 3A): 10 mixed doses, or all the doses of one medicine. An exception to UX-A.
- DU-D (owner, 4A): misses come back once; first tries score; the best is saved.
- DU-E (owner's preparations, 22 Dec 2026): "Fentanyl is always drawn up 10mcg/ml but comes 50mcg/
  ml" (its one use, RSI, went with DU-M); "Ketamine is always diluted 10mg/ml"; "Roc is 10mg/ml"; "morphine - 10mg/ ml" (not used: its
  doses are all ranges).
- DU-F (Claude, from DD-G): where the guideline states a preparation it is used, not DU-E: Fentanyl IN
  undiluted, Ketamine IM undiluted, Ketamine IV for analgesia 1 mg/ml. Confirmed by the owner, 23 Dec
  2026: "keep the guideline's preparations".
- DU-G (owner): "Glucagon is excluded"; "Nebulised medication are excluded"; "Ignore that use of
  droperidol" (the last days of life; Claude: its IM/SC dose is left out too).
- DU-H (Claude): a wrong preparation counts as a miss even when the dose is right.
- DU-I (owner, 23 Dec 2026: "make sure syringes can be filled up to their max volume"): real syringe sizes,
  one of the two smallest that hold the dose, marked to the top. Claude: Enoxaparin SC and Tenecteplase
  only in the syringe they come with.
- DU-J (owner, 23 Dec 2026: "Confirm dilution or ask it as a question first"): the preparation is asked for
  every dose, undiluted ones included. Claude wrote the wrong choices for the undiluted ones.
- DU-K (Claude, 23 Dec 2026, from F25): marks only where real syringes have them, still labelled in the dose
  (DD-G). The random step sizes went with it.
- DU-L (owner, 24 Dec 2026, 1A 2A 3A): the doses the guideline gives no dilution for stay, only undiluted right, with
  the note; ketamine at 10 mg/ml outside dissociation stays, labelled our own; magnesium for asthma is right diluted or not.
- DU-M (owner, 24 Dec 2026: "exclude fentanyl for RSI from the drawing up activity"): it is only for some RSIs (9.3).
  The Medicines quiz still has its row of the 9.3 table.
- DU-N (owner, 24 Dec 2026, 5A): atropine 1.2 mg for organophosphate poisoning (5.7) is asked too.
- T2 (Claude, 23 Dec 2026): a dose for one situation names it (`situation` in `content/dose-volumes.js`, held to the
  guideline by a test). The 65 kg patient went from ketamine IM for disturbance: 14.23 rounds the weight up first.
