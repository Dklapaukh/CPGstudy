# Unfinished rounds

A Guideline quiz, Medicine test, Pick the guideline or Draw up the dose round that is interrupted can
be carried on (feature 42). The Medicines quiz needs none of this: each rating is saved as it is given.

- **Kept** (`src/keptRounds.js`, the kinds in `src/roundKinds.js`): one round of each kind, on this phone, by
  account, from the first answer, tick, placed piece or moved card. It is written shortly after each tap and when
  the app is hidden. It comes back with its questions, answers and score. The demo keeps nothing.
- **The phone reloads the app part way through:** it opens at the same question, and Back is still End
  (`holdReopenedRound` in `src/events.js`).
- **End or Back** asks "Keep this quiz / test / round for later?" in the bar at the foot (NV-X): End, which
  throws it away, Keep going or Keep for later. The demo still asks "End now? This round won't be saved."
- **Waiting:** its row in Activities reads "Carry on: question 6 of 14", in the word its own screen uses (step,
  question, piece, dose), and its start screen has a Carry on button at the top (`src/views/carryOnView.js`).
- **Starting another of the same kind**, from anywhere, asks "You're on question 6 of 14 in …. Start a new one
  instead?": Carry on, or Start new, which throws the old one away. Back or a tap outside changes nothing.
- **It goes** when finished, ended, replaced, 7 days after its last answer, or when the app or the guidelines
  have been updated since. After an update its row and, once, its start screen say so.
- A finished round counts for the streak and the Guideline of the day on the day it is finished.
- Sign-out leaves it for the same account; deleting the account removes it.

## Decisions

Owner, 25 Dec 2026, each the recommended option:

- UF-A: End or Back offers to keep the round: "Keep for later, End (throws it away, no score saved) and Keep going".
- UF-B: a waiting round shows on its activity's row and at the top of its start screen; no card on Activities.
- UF-C: starting another round of that activity asks first.
- UF-D: it waits 7 days from the last answer, then goes quietly.

Claude, told to the owner with the questions:

- UF-E: one round of each kind, on this phone only, and nothing for the demo, as half-written forms (F11).
- UF-F: a round from before an update is dropped, and the app says so, so an old dose is never tested.

Claude, to match those answers:

- UF-G: a moved card or a ticked point is now enough for End to ask (NV-M asked only after an answer).
- UF-H: "Change guideline" in Pick the guideline also asks once a piece is placed; it used to drop the round unasked.
