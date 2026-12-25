# How the activities differ

The check of 25 Dec 2026 (feature 46), on `dev` in Chrome at 390 x 844; not on a real phone. "Down" is pixels from the top of
the screen. The owner's answers are NV-X to NV-Z in `docs/navigation.md`. Remove each line once it is settled.

1. **Next moves.** Guideline quiz ordering: 847 to 2150 down, off screen in 7 of 7 rounds; its choices 567 to 672. Medicine
   test 524 to 700. Draw up the dose 445 to 498.
2. **The Medicines quiz's rating buttons move:** by tapping 423 to 1167, partly off screen on 6 of 9 cards; by moving 531 to 986, 3 of 9.
3. **Next and End look the same,** pale grey (`.quiz-start-button, .quiz-end-button`).
4. **End lands where Next was** in 14 of 20 Draw up doses and 6 of 68 Medicine test questions.
5. **Pick the guideline:** with three guidelines the last name slides from 570 to 889; the score is below the screen after Check.
6. **Cancel on a scenario's Finish form** clears what was typed without asking; Back keeps it.
7. **Finish screens:** the top link goes to Activities, the phone's Back to the start screen (NV-T says they should match).
8. End's question can be far from where Back was tapped: the page jumps to it. Deliberate (NV-T).
9. **Taps under 44 px:** "‹ Activities" and "‹ Verbal scenarios" 40 high, "Not in this guideline" 36 high, the card grip 32 wide, Level
   chips 40 high, CPG links on Draw up's finish about 19 high, the Settings cog, streak and small + 40.
10. **Starting Pick the guideline** takes 168 to 200 ms, and 824 to 1008 ms with Chrome slowed four times.
11. **Words:** "Wrong: the answer is…" or "Not quite"; "Next" or "See score"; "Play again", "Test again" or "Another round".

Passed: ending and going back match during a round; layout shift 0.0244 at worst (Chrome does not count redrawn parts, so
the positions above say more); every other tap under 200 ms; everything dragged has another way.

Deliberate, left alone: the Medicines quiz never asks at End (NV-M, UR-C); no guideline strip after ordering (DD-T); Tapping
still asks how sure you are (DD-Z); Guideline of the day opens the guideline (GD-34).
