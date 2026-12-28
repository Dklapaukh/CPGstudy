# Draw up the dose

- Activities, "Draw up the dose" (`#draw-up`, feature 38): know an adult dose, then draw it up, dilute it and give it by hand.
- **The doses** are in `content/dose-volumes.js`, written by hand: each names its page and the
  guideline lines it and its preparation come from. Only doses with one right amount: fixed ones, and
  ones by weight (and age), asked for a given patient. Ranges, infusion rates, nebulised medicines,
  tablets, glucagon, hydrocortisone and paediatric doses are not there.
- **When a guideline changes**: a dose whose lines are no longer in the guideline, word for word, is
  left out of the app (`currentDoses`), so an old dose is never taught, and
  `tests/drawUp.test.js` fails naming it. Check the new wording, then change the amount,
  strength and lines in `content/dose-volumes.js`. The tests also check the amounts against their
  lines, the strengths against the ampoules, and the weight tables of CPG 9.3, 14.12 and 14.45.
- **Our own preparations** (`own: true`) are labelled "Our preparation, not from the guideline":
  Ketamine IV for RSI, acute behavioural disturbance, asthma and
  movement during CPR (10 mg/ml).
- **By hand** (DU-O; `src/drawUpBench.js` the rules, `src/drawUpMarking.js` the marking, `src/views/benchView.js` the screen): the medicine, indication, route and
  patient are asked, never the amount. Pick one of six syringes (1, 3, 5, 10, 20, 50 ml), tap an ampoule onto the needle (again to take it
  off, or to open another when it is empty), pull the plunger up, add saline from 10 or 20 ml ampoules, then Ready to give takes the needle off
  (or puts the IM needle on) and the plunger is pushed down to give. Start again empties the bench. With the needle out, a push wastes.
- **Powders** (Cefazolin, Ceftriaxone; `dissolve`): saline is drawn up, pushed into the vial (it holds 10 ml) and shaken, then drawn up and diluted.
  Nothing comes out until Shake is pressed. The 2 g of ceftriaxone adds 1 ml to its 4 (14.9); 14.49 gives no such volume for cefazolin, so
  none is added. Any powder offers a Second syringe, which is needed only for Ceftriaxone IM (`inTwo`): each is then given in turn.
- **Bags** (Adrenaline IV bolus, Ketamine IV for analgesia; `dilute.bag`): both bags are on the bench of these two doses. The medicine is pushed
  into one and it is shaken; then the dose is drawn up with the same syringe or, by New syringe, another. A yellow label on the bag, and its button
  ("0.9% saline + adrenaline"), say what was put in it. A bag is as strong as its guideline says (1 mg in 1 litre), leaving out the ml that go into it.
- **The syringes** show only their real ml marks; the 50 ml one goes to 60. On a 5 ml and larger the plunger also stops halfway between two
  marks, so that 2.5 ml can be given from a 10 ml syringe. It is dragged, or moved by − and + or the arrow keys (it is a slider to a screen
  reader, which says the ml). A magnifier shows the bung against the marks. Above it are the ml in the
  syringe, or given and left, then the ml of each medicine and of saline in it (`syringeParts`; a powder is "dissolved"), never the dose. Only the bench is changed as it moves, never the whole screen.
- **The route** is a coloured tag beside the medicine's name: IV blue, IM the brown of its needle, any other grey.
- **The hand** (`src/handedness.js`, kept on this phone): the start screen asks which hand you draw up with, right until chosen. The ampoules are on
  that side, and the magnifier, the ml, Shake, − and + on the other, clear of the hand.
- **The fluid** is clear, but yellow for Cefazolin and Ceftriaxone once shaken (`isYellow` in `ampouleLooks.js`).
- **Check** marks each medicine drawn up, the dilution and the dose given, with the guideline's lines; for a powder also what it was dissolved in
  and the two syringes, and for a bag what went in and which bag it was. All must be right (DU-H). More than the
  dose may be drawn up. Where the guideline neither dilutes a dose nor says "undiluted" (Adenosine, Calcium, Levetiracetam, Lignocaine IO,
  Rocuronium, Tranexamic acid IV) a note says it gives no dilution. Magnesium for asthma is right diluted or not ("if required").
  `tests/drawUpBench.test.js` makes every dose for every patient, so one that no syringe can give exactly fails there.
- **The pictures** are drawn on canvas: `syringeDrawing.js` (syringes, needles), `ampouleDrawing.js` and `ampouleLooks.js` (shapes and colours of
  each ampoule, from the owner's photos), `benchShapes.js`. What an ampoule holds is in `ampoules` in `content/dose-volumes.js`, held to its
  guideline by a test. **To add one from a photo**: its colours in `ampouleLooks.js`; without that it has a plain look. None asked by hand is
  plain now (held by a test). Drawn but not asked by hand yet: morphine (ranges), metaraminol
  and GTN (infusions). The 10 ml saline is drawn smaller than the 20 ml (`size`).
- **Pre-filled syringes and the kit** (DU-Q: `wrong` instead of `ampoules` in its preparation): Enoxaparin and Tenecteplase. One of three preparations is chosen first; then the syringe
  (`src/views/syringe.js`), marked in the dose with the volume beside it, at one of the two smallest sizes that hold the dose with it on a
  real mark (`possibleScales`, `REAL_MARKS`). Enoxaparin SC is always in its 1 ml syringe and Tenecteplase in its kit's 10 ml one. Only the exact
  mark is right; after Check it shows the right mark and how far out it was.
- **The bar** at the foot (NV-X, `navigation.md`) holds Ready to give (or Draw it up), Check and Next in one place, greyed until they can be used.
- **A round**: up to 10 mixed doses, one of each medicine before a second of any, or every dose of
  one medicine. Both follow the shared practice level by CPG 1.1 (the Medicines quiz's rules,
  `dosesForLevel`). A dose missed on any part comes back once at the end, for the same patient; the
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
- DU-O (owner, 28 Dec 2026, from a prototype): it is done by hand: "pick a syringe, tap ampoules onto the needle, pull up, dilute, push down to
  give, then Check marks the amount drawn up, the dilution and the dose given". "The syringe shows only its real ml marks, so people work out
  the volume (replaces DD-G)." "Remove the 'How do you prepare it?' question, because people show the preparation by doing it (replaces DU-J)."
- DU-P (owner, 28 Dec 2026): "Needle down, pulling up, drawn in the skill-picture style with no brand marks. Numbers stay upright." "The 50 ml
  syringe is marked to 60 ml." "Add an IM needle when giving an IM dose. It looks like a drawing up needle but slightly shorter, slightly
  narrower and has a brown bevel". Claude: the brown part drawn is the hub, as the red one's is.
- DU-Q (owner, 28 Dec 2026): "Doses that go in a 100 ml or 1 litre bag, or start as a powder, keep the current version for now. Add bags and
  vials later." Claude: Enoxaparin too, as it comes in a syringe of its own. Since DU-W only Enoxaparin and Tenecteplase.
- DU-R (Claude, 28 Dec 2026): a dilution of the same strength made in another amount is right if it is enough for the dose (0.6 ml of ketamine to
  6 ml). For ketamine over 100 mg the recipe is made twice over (2 ml to 20 ml).
- DU-S (Claude, 28 Dec 2026): the amount of the dose is not shown before Check, though the prototype's heading had it, as knowing it is what
  the practice levels and scores have tested since DU-A. Confirmed by the owner, 28 Dec 2026: "hidden, as now".
- DU-T (Claude, 28 Dec 2026): the plunger stops halfway between marks (above); Start again; a push too far can be pulled back until Check; the screen's title is
  hidden during a round, for room. The naloxone label says 0.4 mg, as the guideline does, where the real one says 400 micrograms.
- DU-U (owner, 28 Dec 2026): the rest of the ampoules are drawn from the owner's photos, "no brand marks, with the name and strength showing".
  "Please find an oxytocin ampoule to use on the internet": drawn from the picture on its UK maker's page (hameln, 10 IU in 1 ml), which says
  ring colours may differ; the one stocked here may look different. Every strength agrees with its guideline. Claude: labels use the
  guideline's units (atropine 0.6 mg, where the real one says 600mcg; magnesium 10 mmol, where it says 2.5 g; oxytocin units, not IU).
- DU-V (owner, 28 Dec 2026): "make the 20ml saline ampoule physically bigger than the 10ml one".
- DU-W (owner, 29 Dec 2026): powders and bags are done by hand, "like the ampoules (replaces DU-Q for them)"; "Leave tenecteplase and enoxaparin
  as they are". "Exclude hydrocortisone. It doesn't benefit from being included in this activity". Claude: with it out, everything left
  is shaken, so there is one Shake button, needed before anything can be drawn up and not marked.
- DU-X (owner, 29 Dec 2026, "A small range"): 3 to 5 ml is right for "approximately 4 ml". Volumes the guideline states exactly stay exact.
- DU-Y (owner, 29 Dec 2026, "Draw up and give both"): Ceftriaxone IM is drawn up in two syringes, 2 to 3 ml in each, and both are given. Claude:
  Second syringe shows for every powder, so that it does not give the answer away.
- DU-Z (owner, 29 Dec 2026, "Both, on those two doses"): the 1 litre bag of saline and the 100 ml bag of glucose. Claude: only the 10 ml saline
  ampoule is beside them, for room.
- DU-AA (owner, 29 Dec 2026, "Always a new syringe"): for the dose, once the medicine is in the bag; replaced by DU-AC.
- DU-AB (owner, 29 Dec 2026, "Makers' pictures, now"): the litre bag is drawn from the picture of the maker's bag on a supplier's page (EBOS,
  AHB1324), with no brand marks. Claude: a white panel behind the print of both bags, so that it can be read.
- DU-AC (owner, 29 Dec 2026): "something that shows the volume currently drawn/ administered as it can be hard to tell"; for a bag "asking for a
  second syringe is fine but it should be optional". Claude: neither is marked, and the note after Check says why a new one is our suggestion.
- DU-AD (owner, 29 Dec 2026): "It also needs to be clear that the saline has the adrenaline in it after its been added". Claude: as the label
  that is stuck on a real bag, with the ml the learner put in, right or wrong.
- DU-AE (owner, 29 Dec 2026, from three pictures, 1C): "make it more obvious how much of the volume in the syringe is the drug and how much is
  saline": one fluid, with the ml of each in words. "Keep the fluid clear as it would be for a real medicine. The only exception is the
  antibiotics which often come out that yellow colour". Claude: with one colour the words need no colour key; as the dose is given they say what is left.
- DU-AF (owner, 29 Dec 2026, from three pictures, 2A): the tag, so that it is "more obvious when the dose to give is IM or IV". Claude: the
  other routes have it too, in grey.
- DU-AG (owner, 29 Dec 2026): "swap what side the ampules are on so the magnifying glass isnt blocked by a hand for a right handed user. The
  start of the activity could have a setting to swap it". Claude: − and +, Shake and the ml moved with the magnifier.
