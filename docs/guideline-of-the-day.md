# Guideline of the day (feature 33)

**State: planned 12 Dec 2026, not built.** Open decisions are in plan 8.3 (items 2 to 7); build
starts once they are answered. Codes: GD-.

## Purpose

Get staff who are not actively studying (qualified staff, not learners working through levels)
to spend about 2 minutes a day in the guidelines. One short card, the same guideline for
everyone that day, so crews can talk about it on shift.

## How it will work

- **The pick (pure, tested, `src/guidelineOfDay.js`).** Each New Zealand day (Pacific/Auckland
  midnight, so two people on different phones get the same one) the guidelines are put in one
  order from that day's number, with high-risk, low-frequency guidelines weighted to come up
  more often. The weights live in a content file (`content/guideline-of-day-weights.js`), never
  in code (style rule 8). A guideline used as guideline of the day recently is not picked again
  for a set number of days. A guideline the user reviewed recently is skipped (how that fits
  with "the same for everyone" is 8.3 item 2). "Reviewed" means marked Review or Complete
  (`src/markedState.js`) or a guideline quiz played, within the window.
- **The pool.** Guidelines with a guideline quiz (85 today, `docs/guideline-quiz.md`), since
  the card's questions come from it; guidelines without one are 8.3 item 4.
- **The card (Activities, at the top, above Today's study).** The guideline's number and title,
  a short summary (8.3 item 3), then 2 or 3 questions taken from the existing guideline quiz for
  that guideline: number questions first (quickest), then at most one ordering round. A Finish
  screen shows the score, a "Read the guideline" link and "Do the whole quiz".
- **Streak (feature 14).** Finishing the card is a study day: it calls `recordQuizFinished`
  (`src/streakState.js`), so it shows the power-up like any other activity. Ending early counts
  nothing. Days off (feature 24) behave as they do now.
- **Saved.** One extra entry per user, `guideline-of-day` (note = `{ "days": { day number:
{ id, score } } }`, the last 90 kept), merged like the streak entry, so two phones on one
  tracker agree and the manager view can read it later. No change to tables the live app uses.
- **Shift-start reminder (optional, off until turned on).** Settings > General, under Roster:
  "Remind me at the start of a shift" and a time (8.3 item 5). It is sent only on days the
  roster says are on shift and never on a day off or a day marked off; after today's card is
  done, no reminder is sent. Built as web push:
  - a web app manifest and icons, and a small service worker that only shows notifications and
    opens the app on a tap (no offline caching, so the "Update now" prompt, feature 7, works as
    it does now);
  - a new table `push_subscriptions` (own rows only, row level security), a Supabase Edge
    Function that sends the pushes, run every 15 minutes by `pg_cron`; it reads the roster from
    the `study-days-off` entry, so the roster logic is shared with `src/daysOffState.js`
    (8.3 item 6);
  - the VAPID keys kept as Edge Function secrets, never in the repo.
- **iPhone.** Safari only allows web push for an app added to the Home Screen (iOS 16.4 or
  later). When the reminder is turned on in Safari on an iPhone outside the Home Screen app, a
  short prompt shows how: Share, then Add to Home Screen, then open the app from its icon and
  turn the reminder on there. It can be closed and does not show again for 30 days.
- **Team totals (later, feature 12).** The manager team page gains "Guideline of the day: done
  by X of Y this week" from the `guideline-of-day` entries. Not built in the first version.

## Build order (each a push to `dev`)

1. GD-A: the pick and its tests; the weights file.
2. GD-B: the card, Finish screen, streak and saved entry; behaviour checks in `tests/app.test.js`.
3. GD-C: the summaries (as decided in 8.3 item 3).
4. GD-D: manifest, icons, service worker and the iPhone prompt.
5. GD-E: reminder setting, `push_subscriptions`, Edge Function and `pg_cron` (owner steps in
   8.4 then).
6. GD-F (later): team totals in the manager view.

## Decisions

- GD-1 (owner, 12 Dec 2026): "Same guideline for all users each day, chosen by weighting
  high-risk/low-frequency guidelines and skipping ones the user reviewed recently."
- GD-2 (owner): "A 2-minute card: summary plus 2–3 questions from the existing guideline quiz."
- GD-3 (owner): "It counts towards the study streak (feature 14)."
- GD-4 (owner): "Optional web push at shift start that respects streak rosters/days off
  (feature 24), with an iOS Home Screen install prompt."
- GD-5 (owner): "Team-level totals, to come in future for now, in the manager view (feature 12)."
- GD-6 (Claude, closest to the request): the day turns over at Pacific/Auckland midnight for
  everyone, so "the same guideline" holds across phones; the reminder is off until turned on.
