# Guideline quiz

- Opened from Activities (pick a guideline or Random guideline), from Today's study (NV-O) or
  from a guideline's "Quiz this guideline" link (NV-K). The start screen's guideline picker
  (`src/guidelinePicker.js`, `src/views/guidelinePickerView.js`) is a search box over the
  guidelines grouped by section, Learn next first; a number finds from its start ("3.8", "CPG 4"),
  words anywhere in the title or section; each row shows the best score, and a tap starts it. From the link, "Back to the guideline" returns to the same scroll position and unfolded
  headings. Everything is built from `content/guidelines.js` when a play starts, with no AI.
- Which guidelines: those outside Medicines with a Backup, Referral and transport or Red flags
  heading, or "action list" / "checklist" in the title (85 today).
- Ordering rounds: the top-level bullets from the start of the guideline to the first Backup,
  Referral and transport, Additional information, Red flags, Orange flags or Worsening advice
  heading. Any other heading, or a short unindented "If …" / "When …" line, starts a new
  situation; each situation with 2 or more actions is a round. Two distractors are added:
  actions of other guidelines naming a medicine the round names, then actions of related
  guidelines, never a step this guideline
  gives anywhere in its text (GQ-A). Cards are moved by dragging the grip
  (`src/views/dragCards.js`) or with the arrows, and to "Not in this guideline" and back.
  Marking: one mark per card in the longest run in the right order, one per distractor put
  aside. Child-only sentences are removed from card text. A card that is only a lead-in (ends in a
  colon, like "For pain:") also lists the first 3 lines under it in smaller text, with "…" when
  there are more; distractors too (AC-C, `leadInLines`).
- Number questions (up to 3 a play): a value with a unit in an action line is blanked. Wrong
  choices are same-unit values of the same shape from anywhere in the guidelines, nearest first
  (within ten times), otherwise ten times and one tenth; half the time one choice is the right
  number with a wrong unit (`WRONG_UNITS`). Never a value from the same line. Not asked for
  Paediatrics, Croup, Bronchiolitis, child-only lines, lines for ages under 15 or the 0.9% of
  "0.9% sodium chloride". Constants are at the top of `src/guidelineQuizNumbers.js`.
- Every question with choices is plain buttons: one tap answers, whatever the Medicines quiz's Answer by says
  (DD-AA in `docs/design-direction.md`, which rolled back pushing up cards).
- Course-changing questions (up to 2 of each): which headings of the guideline give an action (tick all that
  apply, see below); which of
  four is a red flag of this guideline (the wrong ones are red flags of other guidelines sharing
  less than 60% of their words with this guideline's flags, and never said anywhere in this guideline);
  and "If …, which guideline do you move to?". Conditions inside a sentence are not asked.
- "Under which headings does this guideline give this instruction? Tick all that apply" (GQ-E, GQ-F): every
  situation heading of the guideline is offered, shuffled, with boxes to tick, then Check. One mark for exactly the right ticks; after Check each
  is marked right, "Missed:" or "Not this one:", as in the Medicine test (`src/tickAll.js`,
  `src/views/tickOptions.js`). The same format with one right answer, several or all, so it gives nothing
  away. 177 are asked: 128 have one right answer, 49 several (27 of those, all). A line ending in a colon shows the first 3 lines under
  it (GQ-H).
- Which situations are right (`src/situationAnswers.js`). By rule: the one it is listed under; one that
  gives the same treatment (GQ-A's test of telling words and medicines, its numbers and routes in the other
  line, "Do not" or "Withhold" on both or neither, and "if … is ineffective" not counted); one that takes it in
  ("All treatment for severe asthma", "Cardiovert as above"), unless it says not to give the medicine; and all
  of them when it comes after an unindented line that ends the situations ("Following chest decompression").
  The list checked by hand (`content/shared-situation-actions.js`) comes before the rules: the right situations
  with the guideline's words that decide them, or why the action is left out.
- Left out: 17 marked `judgement` (the guideline does not say outright whether another situation is right too; the owner left them out, GQ-G), 2 `already asked` (another question covers it, GQ-I)
  and 14 that are `not a question` (only a condition or a heading, or only pointing elsewhere: 11 on the list, 3 by rule).
- **Bringing one back:** in `content/shared-situation-actions.js` take out its `leftOut: 'judgement'` line, set its `situations`
  to the right ones and, if the guideline has them, add the `words` that decide it; run
  `node scripts/situationChecks.js --record`. Its question comes back with its old id. Correct the counts above and the tests that name it.
- When an update changes anything in one of these guidelines but its version history, it waits for the owner (GQ-C,
  `content-updates.md`). An editor can change the action's words, the right situations and the wrong ones, or leave the question
  out; an edit from when there was one answer still works (`currentEdit` in `src/questionEdits.js`).
- Check, Next and End are in the bar at the foot (NV-X, `navigation.md`), which says "Right" or "Not quite"; a wrong choice has "The answer
  is …" in the page.
- After a question with choices or ticks, a strip just above the bar shows the guideline's line; pulled up or tapped, the
  page rises open at that line, and Back, Escape, a tap or a pull down returns (DD-N, DD-T in `docs/design-direction.md`; `src/guidelineLine.js` finds the line, `src/views/lineSheet.js` draws it). Not after an
  ordering round, which shows the guideline's order.
- Finishing a play saves its score as the most recent, and as the best if it is. Ending early
  saves no score, but the play can be kept for later (`unfinished-rounds.md`). Starting a play shows both; the list row shows the most recent.

## Pick the guideline

- Activities, "Pick the guideline" (`#pick-guideline`, `src/sortQuiz.js`). The start screen offers
  Two guidelines or Three guidelines. The first guideline is picked at random from those that
  can be played (about 110 for two, 106 for three; never a medicine); the others are picked at
  random from its related guidelines, the five listed at the bottom of its page, leaving out
  medicines.
- Each guideline is one box headed by its number and name (NV-N, `docs/navigation.md`): tap
  the name or drag the piece onto the box; placed pieces show two lines until Check. "Change
  guideline ▾" in the first box (a native picker over it) starts a round with another first
  guideline. After Check the score is at the top, in sight; under the marked boxes, Go again, or the same first guideline again with new
  partners.
- Pieces: the text under each heading (headings never shown). Left out: lines any other
  guideline of the round also has, lines naming any of their titles, version history entries,
  lines under 20 characters, tables, keys and boxes. A section of at most 3 lines and 220
  characters is shown whole; a longer one gives one top-level paragraph of at most 220
  characters. Since PG-I also left out: subheadings in the text (a paragraph of at most 60
  characters with no end punctuation; it starts a new section like a heading), table rows that
  came through as text, the rest of a line the PDF cut off, and a title's other names (without
  its brackets, without "Exacerbation of" and the like, and the short form in brackets as a whole
  word, such as COPD). A piece ends a sentence: never on a lead-in ("… include:") or a cut-off
  line, and a section is shown whole only when it starts with a top-level line.
- Up to 4 pieces from each of two guidelines, or 3 from each of three (at least 3 each, or other
  partners are tried), shuffled, shown one at a time. Drag the piece onto a guideline (its
  name, button or box; `src/views/sortDrag.js`) or tap its button. Two guidelines sit side by
  side (green, blue); three are rows (green, blue, purple). Tap a placed piece to take it back.
  Check marks each piece, names the right guideline of a wrong one and counts the streak day.
  Nothing else is saved, and the editor page does not show these questions.

- While placing, the names stay where they are (NV-Z). The waiting piece's place is as tall as the round's longest piece, and each box
  keeps one height, its pieces scrolling inside with the newest in sight. Three boxes show one piece at a time, so the name's line
  counts them, and "Change guideline" is beside the first name so that all three fit. (Claude.)

Possible later for Pick the guideline: a best score; changing its second or third guideline.

## Decisions

- Z12: one ordering round per situation, 2 or more actions. Z13: 2 distractors a round.
- Z14: wrong numbers as above; the owner reviewed them (16 Nov 2026) and kept them.
- Z15: only questions that can be read from the layout; nothing needing AI. Red-flag questions
  stay (owner, 16 Nov 2026: up to three a play; the code asks at most two). Rationale questions
  were withdrawn.
- Z16: best and most recent score per guideline, `quiz-order-<id>`. Guidelines with no quiz show
  no "Quiz this guideline" link.
- PG-B (owner, Claude's numbers) and PG-C (Claude): piece rules and counts as above; colours by
  place.
- PG-D (owner): not editable. PG-E (Claude): nothing saved but the streak day.
- PG-F (owner, 18 Nov 2026): first guideline random, the others from its five related (replaced
  PG-A, first related link).
- PG-G (owner): Two or Three guidelines; three as rows. PG-H (Claude): drag onto a name, button
  or box; buttons stay for tapping and screen readers.
- PG-I (owner, 8 Dec 2026: subheadings and lines naming a guideline were meant to be left out):
  the rules caught only real headings and whole titles, so subheadings in the text, lead-ins,
  cut-off lines, table rows and short names (COPD, NIV, TIA, Asthma) came through. Fixed as above.
- UX-A (owner, 6 Dec 2026): a quiz covers a whole guideline; no 5-question or shortened play.
- PG-J (owner, 8 Dec 2026, plan 14 item 22, "Search box + list by section"): choosing a guideline
  is a search box above a list grouped by section, Learn next first; a tap on a row starts it.
  Pick the guideline's "Change guideline ▾" opens the same picker in place of the round (Cancel
  goes back); the choice starts a new round.
- AC-C (owner, 12 Dec 2026, "Show lines under it"): 164 cards in 60 guidelines ended in a colon,
  and some said nothing on their own ("For pain:"). The card shows the lead-in and, in smaller
  text, up to 3 lines under it, then "…" if there are more. Same for cards from other guidelines.
- GQ-A (F2, 23 Dec 2026): a card from another guideline is left out when any line of this one says
  it (`src/guidelineOwnLines.js`): 65% of its telling words in one line, read with the lines it is
  indented under, and the same medicines. "Administer midazolam IV" had been marked "Not in this
  guideline" in Seizures. Red flags offered as wrong follow the same rule.
- GQ-B (owner, 29 Dec 2026): replaced by GQ-E and GQ-G, except that when unsure, an action is left out until the owner decides (Claude).
- GQ-C (Claude, 29 Dec 2026): a guidelines update that changes a situation, an action, a line under one or a right
  answer, or loses a hand-listed line or its deciding words, does not publish itself. What was checked is in
  `content/situation-questions-checked.json`. Not caught: other changes outside the situations, such as in Additional information.
- GQ-D (owner, 29 Dec 2026, "1b"): red flag questions keep offering another guideline's near miss as a wrong answer, such as "SpO₂ less than 88%"
  for asthma, whose own flag is under 92%: "Leave it, because the choices are wrong by the guideline's exact words." Rejected: never offering
  one that measures the same thing (SpO₂, temperature, level of consciousness) as the guideline's own flags.
- GQ-E (owner, 29 Dec 2026): "shouldnt it just give the option for every situation where its called for?" He chose: "Tick every
  situation it's called for, then Check. It's right only if you tick all of them and no others, and it shows any you
  missed. The Medicine test already works this way." Claude's rules, for an action he has not decided (GQ-G): an action is
  right for another situation only if the line as shown is right there too. Left out as arguable: a line that is right
  there only on a condition it does not mention, and one resting on Additional information that names no
  situation (as he chose for amiodarone). Actions right for every situation are asked, or learners would know never to tick all.
  Actions worded the same in several situations, never asked before, are asked too.
- GQ-F (owner, 1 Jan 2027): "My concern is the wording is misleading … Fundamentally it is a test of what the guideline says?" He chose
  "Under which headings does this guideline give this instruction? Tick all that apply" (was "Which situations is this action for?"). A heading
  is right when "the guideline prints it there, says the same in other words, or refers to it there": the marking did not change.
  Rejected: only where the line itself is printed. The editor page says headings too (Claude).
- GQ-G (owner, 1 Jan 2027): he went through the 69 arguable questions one by one: 52 were asked (50 since GQ-I), 17 stay out. They are right only for
  the heading that prints the line, except further doses of nebulised salbutamol (asthma, COPD: every heading) and a newborn's SpO₂ (every
  heading). Told that these do not fit GQ-F, he kept them: the salbutamol ones (severe says "continuous"), and two that another heading gives
  too, on a condition or by reference: the neonatal mask over a stoma and adrenaline IN for a nosebleed. His word on each is in its `why` in `content/shared-situation-actions.js`.
- GQ-H (owner, 1 Jan 2027, "yes"): a heading question whose line ends in a colon shows the first 3 lines under it, as the ordering cards do
  (AC-C). Not shown for three (`hidesLines` on the checked list; Claude): "Administer a steroid" (asthma, COPD) and "Cool the patient"
  (hyperthermia), whose lines are different under another right heading.
- GQ-I (owner, 1 Jan 2027): "If there's a when to give steroids question there's obviously no point having a when to give oral steroids
  question as well". Asthma's "Administer an oral steroid" is not asked, nor (Claude, same reason) COPD's "Administer 40 mg of prednisone PO".
- T2 (Claude, 23 Dec 2026): a number question names its situation, as clopidogrel's dose depends on age.
