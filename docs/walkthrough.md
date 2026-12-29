# Walkthrough (feature 60)

Nine cards that show a newcomer what the app does, over the demo: a real screen on top, the words below, and Get the app at the end.

## How it works

- **Opens by itself once on a phone**, over the demo's first screen (`isTourDue` in `src/tourCards.js`). Not on a link to one guideline
  or screen (it then waits for a visit without one), a crewmate's sign-up link, in the installed app, where someone has signed in
  before, or after "Not now" to Get the app. It counts as seen from the moment it opens, so one left part way does not come back.
- **"Take the tour"**, by "You're in the demo" on every tab, opens it again at any time.
- **The cards:** guidelines and search, medicine flashcards, Guideline quiz and Medicine test, Draw up the dose, verbal scenarios, the
  Skill tracker, the streak, mentoring, then "Only you can see your scores" with Get the app.
- **Moving:** Next, Back (from the second card), a swipe sideways, or the phone's Back, which goes back a card and then closes it. Each
  card is a layer in `src/screenTrail.js`, so its history step comes from a tap.
- **Skip** (every card), Escape and "Look around the demo first" only close it: the green Get the app banner stays.
- **The last button** opens Get the app, or says "Make an account" once the app is installed or "Not now" was tapped (GA-F).
- **Screens:** fills a phone; the picture gives way to the words on a small one, and sits beside them on its side; a card in the middle of a
  tablet or computer. It is a modal dialog: the focus stays in it, starts at each title, and returns to "Take the tour".
- **Storage full or blocked:** it does not open by itself, as that could not be remembered.
- **Known:** after a reload part way through, it is closed and the first press of the phone's Back does nothing to be seen, as it clears the
  steps the cards left. Back on the first card closes it (or, in some browsers before any tap, leaves the site).

## The pictures

`icons/tour/<card>-light.webp` and `-dark.webp`: the app's own screens with made-up data, about 340 KB together, each card's fetched when
the card before it opens. They are in `version.json`, so a phone keeps them and the tour works with no signal. **When a screen in them
changes, retake them all** and look at each one:

    node scripts/tour-pictures.js

It needs Chrome, sends nothing anywhere, and holds the made-up data: the log, the mentoring space, the flashcard (midazolam's common
adverse effects), the asthma question (named in the script, which stops if the app would now ask anything else) and the dose (adenosine 6 mg in 2 ml, SVT first dose). Those come from the app's own content as it
runs, so they are right on the day they are taken; retake them after a guideline update that touches them.

## Files

`src/tourCards.js` (pure: words, order, when it is due), `src/tour.js` (opening, moving, closing), `src/views/tourView.js` (markup),
`styles/tour.css`, `scripts/tour-pictures.js`. Tests: `tests/tour.test.js`, `tests/tourInChrome.test.js`. Test pages and
`scripts/screenshots.js` start with it already seen (`TOUR_SEEN_KEY`).

## Decisions

- WT-A (owner, 29 Dec 2026): "could we turn the demo into a walkthrough of some sort? Like how can we show people all the features when open
  the website for the first time? Then presumably give the install instructions at the end". He chose welcome cards.
- WT-B (owner, 29 Dec 2026, look A of three pictures): real screens on top, words below; "but Include the skill tracker as a screen and
  anki style cards for medicines. Up to 10 cards is fine. I don't expect 10 now but the point is we don't need a super short number".
- WT-C (owner, 29 Dec 2026, "2a"): Skip and "Look around the demo first" just close it; it does not open by itself again, and the Get the app
  banner stays. "Not now" on Get the app still means never ask again (GA-F).
- WT-D (Claude): one idea a card, so nine; the streak and mentoring are apart, as one picture could not show both.
- WT-E (Claude): someone who saw the demo before this feature gets it once too, on their next visit.
- WT-G (owner, 29 Dec 2026, after the preview: "works"): "the amount of text can be reduced. Medicine flashcards don't need to mention the mountain
  just say something about evidence based spaced repetition like anki". Claude: one or two short sentences a card.
- WT-F (Claude): it says "quiz scores", as whoever runs a verbal scenario with you knows how that went (MV-U).

Rejected: a guide over the live demo, and bold posters with drawings (the other two looks).
