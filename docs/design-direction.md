# New design direction (feature 37)

The record behind the app's look outside the guidelines, with every DD- decision. Phases 1 to 3 are live since
24 Dec 2026. Phase 4 (the looks and CPG colours) is next, once the looks of Skills and Mentoring are chosen
(plan 8.3). The motion rules that came from it are in `docs/motion.md`. It was plan section 8.6.

Prototype: the owner's private artifact "CPG study design directions"
(https://claude.ai/artifact/7TaztxDsayX2G5ZBmSAU1w): round 2 is `round2.js` (screens), `looks.js`
(the six looks) and `round2.css`; round 1 opens from its settings (`handbook.js`, `instrument.js`,
`country.js`); `shared.js` = common parts.

- **A Handbook:** today's layout, ruled lines, a thumb edge of 180 page edges.
- **B Instrument:** a weighted dial home, draw up the dose in a syringe, the rat on the wheel.
- **C Country:** hills and water; push the land up to answer and say how sure you are.

## The owner's words (22 Dec 2026)

- My choice: "I'm not sure yet. I think we need to do more brainstorming"
- Felt good: "I liked that option A was clean, the ticks and the return symbol were clear. I liked
  the mechanics for all three, B and C were particularly fun but I felt they were too hard to
  navigate. Visually i liked B and C but felt that it was hard to judge the aesthetics until
  functionality was improved. I liked the idea of the syringe as a test tool a lot but it would
  change how the tests work, i do think its worth at least testing. I really liked how B and C had
  the scroll up to show the line from the guideline"
- Annoying: "I think navigation is the biggest annoyance in that it feels impractical. I think the
  movement features adding to the test are good. Some people may prefer a simpler anki set up but
  having movement dynamics I think adds the fun of gamification without impacting the practical/
  idea that this is work"

**The owner's answers (22 Dec 2026, evening)**, to nine questions whose full options are in this
plan's git history (commit 9099dc1):

- DD-A (owner): no look chosen yet; "2 - A, i Think it might be valuable to look at other design ideas
  as well". A second prototype round comes first, with new looks beside the first three.
- DD-B (owner, the prototype's shared rule): app colours come from the CPG pages, green #00693C for
  guidelines and blue #0B70B2 for medicines. Claude: this replaces NV-Q's purple (medicines) and blue
  (guidelines) when the colours are built.
- DD-C (owner): carried forward from round 1: A's clean layout, ticks and return symbol; movement as
  part of the test; the page rising to the guideline's line.
- DD-D (owner, 1A): "I'm open to exploring different ideas for navigation in parts of the app outside
  of the guidelines - i think its important those stay the same as the official app". So the
  Guidelines tab keeps today's list, sections, filters and search, and guideline pages keep the
  official CPG look, whichever look is chosen.
- DD-E (owner, on the phases): "I agree but I'd like to look at more at how we can integrate the ideas
  used in navigation through other parts of the app".
- DD-F (owner, 3A): the syringe is its own activity: "adding a new activity would be easy to do now in
  that we could do it without changing anything else. i think i'd like to add that separately to the
  rest of this work". It is feature 38; the Medicine test and its best scores do not change.
- DD-G (owner, 4B): marked in the dose with the volume beside it, "only … for doses where you can
  figure out the volume from the guideline. I can give you our medications preparations as needed if
  not in the guidelines".
- DD-H (owner, 5A): push up answers number questions with four short answers; longer answers, tick-all
  and ordering stay as they are.
- DD-I (owner, 6): "if i've understood correctly the how sure is only worth it for the anki style
  medicines quiz anyway? unless we apply anki style questions to other things". Yes: only the
  Medicines quiz brings cards back on later days, so number questions do not ask how sure.
- DD-J (Claude, from DD-I and DD-L, to be tried in the prototype): in the Medicines quiz the push says
  how sure you are before the answer shows; then "Missed it" is Again, and "Got it" is Hard, Good or
  Easy by the height pushed (a guess, fairly sure, certain). Nothing new is saved. Tapping keeps
  Show answer and today's four ratings.
- DD-K (owner, 7A): Settings › Study gets "Answer by: Moving or Tapping".
- DD-L (owner, 7A): it starts on Moving: "i suspect itll generate a more honest reflection of confidence".
- DD-M (owner, 8A): MO-E changes: movement you make yourself to answer is allowed while learning; the
  app's own movement stays minimal and the rat's games stay on finish screens.
- DD-N (owner, 9A): after an answer a strip shows the guideline's line; pull it up or tap it and the
  page rises, open at that line.

## After prototype round 2 (22 Dec 2026)

- DD-O (owner): "The original three look good. I liked handbooks layout of activities although the sidebar i
  think would be better withheld"; asked if that was the choice: "For now I just think handbook looks
  good for The guidelines and activities. Country I liked just for the medicine quiz. I think we'll
  need to do more work for the other screens and they may need different themes". So: Handbook,
  without the page edges, for Guidelines (still as the official app, DD-D) and Activities; Country for
  the Medicines quiz; Skills, Mentoring and the rest are open (plan 8.3).
- DD-P (owner): moving parts only inside an activity: "I think its really only helpful within an activity.
  In any regular screen the moving part is just a little distracting as much as I enjoy the
  fluidity." Activities, Choose a medicine, Skills and Mentoring are plain lists.
- DD-Q (owner, on the Medicines quiz push): "Country is the most fun". Claude: so the push stays as in
  DD-J (how sure you are before the answer), drawn as Country's land.
- DD-R (Claude, from DD-O): number questions in the Guideline quiz push up Handbook's cards, as Country
  is just for the Medicines quiz. Phase 2 started, as its two quizzes are Activities.
- DD-S (Claude, from DD-C, built): quiz answers use one box, with a tick (right) or a cross (wrong), and it is
  the box to tick in the Medicine test. Its use for statuses was rolled back (DD-U).
- DD-T (Claude, for DD-N, built): the strip shows after every question with choices in the Guideline quiz
  and every Medicine test question, right or wrong. Not after an ordering round, which already
  shows the guideline's order. On "tick all that apply" it leads with a point that was missed, and
  the page marks every right one. No strip when an editor's words are not on the page.
  The owner, 23 Dec 2026: "I like the guideline line in the quizzes".
- DD-U (owner, 23 Dec 2026): "roll the complete/ needing review check boxes back to the previous": To
  revisit and Done are coloured dots in the lists again, and the buttons are as before (MO-C).

## Phase 3 (23 Dec 2026)

- DD-V (owner, 23 Dec 2026, "Yes, change it now"): the Guidelines tab's section cards are one full-width
  list with dividers; the folding and the coloured status dots stay. Its colours wait for Phase 4.
- DD-W (owner, 23 Dec 2026, "Push up there too"): Practise one medicine uses the same push, then Missed it or
  Got it; still nothing is saved.
- DD-X (owner, 23 Dec 2026, "On this phone only"): "Answer by" is kept on each phone, like Theme.
- DD-Y (Claude, built): a tapped card is chosen, then confirmed with Answer, so a slip while pushing answers
  nothing. Number answers too long to fit under a card stay as buttons. Got it goes straight to the next
  card as before, so the prototype's snow is not shown. The drawings are SVG and take the activity's
  colour, so Phase 4's colours reach them by themselves.

**The owner's notes on Phase 3 (23 Dec 2026: "I really like the phase 3 changes")**

- DD-Z (owner): "When moving is selected we shouldn't be able to tap an answer as well. If tapping is
  selected let's keep the standard anki layout but ask for the confidence first the way that moving
  does". Replaces DD-J's "Tapping keeps Show answer". Claude: with Tapping, A guess, Fairly sure or
  Certain shows the answer, then the usual Again, Hard, Good and Easy; what you said is shown but does not
  change the dates. With Moving, a button for each line stays for the keyboard and screen readers, seen
  only while the keyboard is on it.
- DD-AA (owner): "The guideline quiz doesn't really work with the moving so let's roll it back to how it was
  before". Number questions are plain buttons whatever "Answer by" says; Handbook's cards are gone
  (replaces DD-H, DD-R and DD-Y's tapped card).
- DD-AB (owner): the guidelines in the Guidelines tab are indented under their section's name, and the
  Settings cog has no pill.

## Rejected, and why

- Pushing up cards to answer number questions (DD-AA, tried on the preview).
- Tick and return-arrow boxes for To revisit and Done (DD-U, tried on the preview).
- Kit bag, Strip and The pair (DD-O); moving parts beside regular lists: the page edges, dial, hills,
  zip and strip (DD-P). Instrument: not chosen for any screen so far; its syringe is feature 38.

- The dial and the hills as the way to find a guideline (DD-D): "too hard to navigate", and guidelines
  stay like the official app. The ideas themselves are kept for other parts of the app (DD-E).
- How sure on number questions (DD-I): nothing there would use it.
- The syringe inside the Medicine test, and a volume where the guideline does not give one (DD-F, DD-G).
- Handbook or the pair straight away, without another round (DD-A).

**Phases (agreed by the owner 22 Dec 2026, with DD-E)**

1. **Prototype round 2** (the artifact only). Done 22 Dec 2026 (DD-O to DD-R).
2. **See the line and clear marks** (first app change). Built on `dev` 22 Dec 2026 and
   accepted 23 Dec 2026, without the status boxes (DD-S to DD-U).
3. **Push up to answer.** Built on `dev` 23 Dec 2026 (DD-V to DD-Y) and changed from the owner's notes the
   same day (DD-Z to DD-AB): the Medicines quiz push (Country's land), "Answer by" and the changed
   motion rule. Waiting for the owner on the preview (plan 8.4 item 47).
4. **The looks and CPG colours**, in light and dark: Handbook for Activities, Country for the Medicines
   quiz, then the other screens once chosen (plan 8.3). No moving part in regular lists (DD-P).

Every phase: one chat, tried on the preview; every moving part also works by buttons, keyboard and
screen reader, and with less motion. `dev` already holds features 30, 35 and 36 waiting for
"release"; best released before Phase 2, or the first design changes go live with them.

**Feature 38, Draw up the dose**: built 22 Dec 2026, `docs/draw-up.md`.
