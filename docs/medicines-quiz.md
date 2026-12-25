# Medicines quiz

- Cards are built from the guidelines each time the app starts (`src/quizCards.js`), so a
  content update changes them with no extra step. Each medicine (section "Medicines", any
  guideline with an Indications heading) gets one card for each of Indications,
  Contraindications, Cautions, Common adverse effects, Usual onset of effect, Usual duration of
  effect and Mechanism of action, plus adult dosage cards written "Medicine – Indication –
  Dose": one per labelled dose in its own Dosage section (unlabelled steps stay together) and
  one per row of the CPG 9.3 adult RSI table that names it.
- A medicine whose Dosage section is missing or says "See the individual guideline"
  (Adrenaline, Midazolam) gets one card per guideline that gives it an adult dose
  (`src/quizDoses.js`); guidelines with identical instructions share a card. A labelled pointer
  to a named guideline ("IV for sedation post intubation: see the ‘post intubation’ guideline")
  gets that guideline's doses. A dose belongs to the nearest medicine named in its line. Where
  a guideline has a section headed with just the medicine's name (Midazolam in CPG 1.18), the
  card is that section's doses only.
- Paediatric doses are never tested. The Paediatrics section, Croup and Bronchiolitis
  (`CHILD_ONLY_GUIDELINE_TITLES`) are not searched, and lines or sentences that name a child and
  not an adult are removed with the lines indented under them.
- Ratings: Again (back in a few cards), Hard, Good, Easy; intervals follow SM-2 (constants at
  the top of `src/quizSchedule.js`). New medicines per day: 1 to 10, default 2; each brings all
  of its cards. Review cards per day: 10 to 200, default 30; a card rated Again today always
  comes back.
- **How sure you are comes first** (DD-J, DD-Z, `SURENESS` in `src/pushAnswer.js`): A guess, Fairly sure or
  Certain, and then the answer shows. "Answer by" (Settings › Study) says how:
  - Moving: the land under the card is pushed up as far as you are sure (`src/views/pushPad.js`). A tap does
    nothing. Then "Missed it" is Again, and "Got it" is Hard, Good or Easy by how sure you said.
  - Tapping: three buttons, then the usual Again, Hard, Good and Easy. What you said is shown and does not
    change the dates.
    Both sets of buttons are in the bar at the foot (NV-X, `navigation.md`), in one place; by moving, Missed it and Got it are greyed
    there until the land is pushed. Nothing new is saved. Practice asks the same way, saving nothing (DD-W).
- The overview shows "X of Y mastered": cards whose interval is 21 days or more
  (`QUIZ_MASTERED_INTERVAL_DAYS`), out of the cards of the chosen practice level.
- Under the total, "Next:" names the nearest milestones: the medicine on its way (some cards
  mastered) with the fewest left, and the next multiple of 25 mastered cards
  (`QUIZ_MILESTONE_STEP`). An "Each medicine" fold lists every medicine of the level with a thin
  bar and "6 of 9", ✓ once all are mastered (`src/quizProgress.js`).
- A session or practice run that reaches its last card ends on a finish screen: the streak rat
  hops once and the numbers count up (`src/views/countUp.js`), then the card count, the ratings
  given (Again, Hard, Good, Easy; practice: Again, Got it), cards newly mastered and medicines
  now fully mastered, and when study comes back ("18 cards tomorrow (2 new medicines)" or "in 4
  days"). Done returns to the start screen. Ended early with cards answered, it is a plain summary
  headed "Session ended" (practice: "Practice of X ended"): no rat or count-up, plus "Left for
  later: N cards"; with none answered End goes straight back (UR-C). On the day's
  first activity the streak power-up shows first.
- "Practise one medicine" goes through every card of a chosen medicine. Nothing is saved and the
  schedule does not change.
- Practice level (ATP): All levels (default), EMT, Paramedic, ICP or CCP; one setting, changed on
  the Medicines quiz and Medicine test screens or in Settings › General › Study (PL-A). Until a
  level is chosen, "Test this medicine" asks for it first (new accounts choose it at sign-up,
  PL-C), saves it and then goes on (PL-B). A level limits daily
  study, the card totals and the practice list to the medicines that ATP may give by any route,
  read from the table in CPG 1.1 (`src/practiceLevels.js`). A row of that table belongs to a
  medicine when every word of its name (the words before the first route or bracket, e.g.
  "Magnesium IV") is in the medicine's title. Exceptions are in
  `content/practice-level-overrides.js` (Glucose Gel, the two GTN guidelines); a test fails if a
  medicine matches no row and has no override. Schedules of hidden medicines are kept.
- With a level chosen, dose cards are also filtered by route and indication (Z18 to
  Z22 below). Each 1.1 row gives its level a set of routes ("IN, IM, nebulised and topical"; "(all routes)") and,
  from an "(… only)" bracket, a limit on indications ("cardiac arrest only"). An answer line's
  routes are the route words in it (IM, IV, IN, IO, SC, PO, SL, MDI in capitals; nebulised,
  topical, inhaled; an infusion is IV); a line with none takes those of the line it sits under,
  otherwise of the lines under it, otherwise of the line before. A card's indication is the
  middle of its prompt. A line a higher level may give is greyed under a label naming the levels
  ("ICP and CCP"); a card with no line for the level is dropped, as are the CPG 9.3 RSI rows
  below CCP. Topic cards stay whole. A line with two routes counts for a level that has either,
  and a route 1.1 never names for the medicine hides nothing.
- `node scripts/practice-level-review.js` prints, per level, every card dropped and every line
  greyed. Each PDF update runs it before and after (D2, `docs/content-updates.md`) and waits for
  the owner if the output changed; fix a wrong line in `practiceLevelLineOverrides`
  (`content/practice-level-overrides.js`: card id, start of the line, levels), not in code.
- A card keeps its schedule while its key stays the same (topic name, dose label, first
  guideline number of an indication card, or RSI row). A dose label reworded in a PDF update
  starts that card again as new.
- If medicine names in the guidelines change, check `TABLE_NAME_OVERRIDES` in
  `src/quizCards.js`.

## Decisions

- E: progress saved through the backend, one entry per medicine. Z1: Again, Hard, Good, Easy
  (SM-2). Z4: medicines only. No paediatric doses anywhere.
- Z6: 10 to 200 reviews a day, default 30. Z7: 1 to 10 new medicines a day, default 2.
- Z8 to Z10: Adrenaline, Midazolam, Morphine get one adult-dose card per guideline that doses
  them; guidelines with identical instructions share a card.
- Z11: closed 23 Dec 2026: the PDF exported 22.12.2026 has the whole Morphine 14.32 page, so its dose cards
  come from its own Dosage section (this replaces Morphine's part of Z8 to Z10 and Z24).
- Z17 (owner, 16 Nov 2026): the quiz can be limited to one practice level from the CPG 1.1 table.
- Z18 (owner): higher-level lines are greyed under a label, so the learner sees what backup gives.
- Z19 (owner): the bracketed limits in CPG 1.1 apply ("cardiac arrest only" and so on).
- Z20 (owner): limits come from CPG 1.1 only, not a medicine's own "Authorised practice levels".
- Z21 (owner): no Adrenaline, Midazolam or Morphine indication card is removed from the quiz.
- Z22: how a line gets its level (above); wrong cases fixed per line in
  `content/practice-level-overrides.js`.
- Z23 (owner, 14 Dec 2026, plan 8.3 Option A): "an eclamptic seizure is a seizure": Paramedics
  get "Midazolam – Eclampsia – Dose" (CPG 8.4), by one line override.
- Z24 (owner, 23 Dec 2026): the Morphine card for acute pain shows "the doses only" (1-5 mg IV, 5-10 mg
  IM/SC), without the advice about 15-20 mg of morphine before other medicines.
- Z25 (owner, 23 Dec 2026): Midazolam gets a card for acute pain (0.5-1 mg IV); "remember that its ICP/ CCP
  only", which the limits of CPG 1.1 already give.
- GM-A (owner, 18 Nov 2026): mastered = interval of at least 21 days.
- PL-A (owner, 13 Dec 2026): the practice level is also in Settings; the quiz and test dropdowns
  stay.
- PL-B (owner, 13 Dec 2026): "Test this medicine" asks for the level once, if none was ever
  chosen (a saved level other than All levels counts as chosen).
- PL-C (owner, 13 Dec 2026): sign-up asks the practice level after the shift (email form, and the
  name step after Google), explained as setting which medicines and doses you are tested on;
  required like the shift, with All levels as a choice.
- UX-A (owner, 6 Dec 2026): no shortened sessions; for time-based review, consistency matters
  most, so the app encourages regular study, not shorter sessions.
- GM-B (owner, 8 Dec 2026, plan 14 item 17, "Rat cheers once, then numbers"): the finish screen
  above; celebration belongs there, after focus (MO-E).
- GM-C (owner, 8 Dec 2026, plan 14 item 19, "Milestone line + folded list"): mastery per
  medicine in a fold, a "Next:" line with the nearest medicine and every 25 cards.
- UR-B (owner, 13 Dec 2026, UX review item 2, "Both places"): New medicines per day and Review
  cards per day are in Settings › General › Study, under Practice level; the quiz start screen
  has a folded "Quiz settings" (DD-AC): Answer by and the daily amounts, the same ones as in Settings.
- UR-C (owner, 13 Dec 2026, UX review item 2, "Plain summary"): the early-end summary above;
  celebration stays for a finished session (GM-B).
- Z26 (F15, 23 Dec 2026): a dose card says what the dose is for, and no card is called "Other dose".
  Only the words shown changed: a card's hidden name holds its study schedule.
- Z27 (owner, 23 Dec 2026): "remove suxamethonium from any activities and the skill tracker. Its not used anymore".
  Claude: `content/retired-medicines.js` lists it. It has no cards, tests, doses to draw up or turn as Guideline of
  the day, the Skill tracker does not offer it, and Rocuronium's card leaves out the line naming it. Its guideline
  page, and CPG 9.3's mentions, stay as in the PDF; jobs already logged keep it.
- Z28 (owner, 24 Dec 2026, 5A): atropine gets a card for organophosphate poisoning from CPG 5.7, as its own page gives no
  amount (`ADDED_DOSES` in `src/quizCards.js`); its other card is now named "Bradycardia".
- T2 (Claude, 23 Dec 2026, from the dose check before the release): a dose card from another guideline shows that
  guideline's own title above its lines ("Cardiac arrest secondary to anaphylaxis"), as the dose is wrong without
  it. The same lines under different titles are separate cards. Fentanyl post intubation is ICP and CCP only.
- DD-AC (owner's phone tests, 25 Dec 2026): the quiz's settings are on its start screen as well as in Settings; replaces the link of UR-B.
