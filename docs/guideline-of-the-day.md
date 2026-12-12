# Guideline of the day (feature 33)

**State: planned and decided 12 Dec 2026, not built.** It waits for two things from the owner
(plan 8.4 items 19 and 20): the list of guidelines to include and the 4 on, 4 off shift times.
Codes: GD-.

## Purpose

Get staff who are not actively studying (qualified staff, not learners working through levels)
into the guidelines every day. Everyone gets the same guideline that day so crews can talk
about it on shift (the owner: "the benefit of having everyone see and discuss the same
guideline is pretty high").

## How it will work

- **The pick (pure, tested, `src/guidelineOfDay.js`).** Only guidelines on the owner's list
  (`content/guideline-of-day.js`, content not code, style rule 8) are used. The list is put in
  one shuffled order and each New Zealand day (Pacific/Auckland midnight) takes the next one, so
  every phone gets the same guideline and none comes round again until the whole list has.
- **Reviewed in the last 2 weeks.** "Reviewed" means marked Review or Complete
  (`src/markedState.js`) or a guideline quiz played. Someone who reviewed today's guideline
  within 14 days is still offered it, with the line "This is today's guideline of the day. You
  reviewed it on <date>." and two buttons, "Do it anyway" and "Give me another". The second
  gives a random guideline from the list not reviewed in the last 14 days, the same one all day.
- **The card (Activities, at the top, above Today's study).** The guideline's number and title,
  its headings as a short outline and a "Read the guideline" link, then:
  - a guideline with a quiz: "Start the quiz", the whole guideline quiz (UX-A holds: never a
    shortened quiz). Only finishing it counts for the streak, through the quiz's existing call to
    `recordQuizFinished` (`src/streakState.js`), so nothing new is needed for the streak. Days
    off (feature 24) behave as they do now.
  - a guideline without a quiz: "I've read it". This marks it done for the day but does not
    count for the streak (the owner: "no quiz means the streak doesn't renew"), and the card
    says so.
  - once done, the card shows "Done today", with the score if there was a quiz.
- **Saved.** One extra entry per user, `guideline-of-day` (note = `{ "days": { day number: { id,
score } } }`, the last 90 kept), merged like the streak entry, so two phones on one tracker
  agree and the manager view can read it later. No change to tables the live app uses.
- **Shift-start reminder (optional, off until turned on).** Settings > General, under Roster:
  "Remind me at the start of a shift". It can only be turned on once a roster is set. The time:
  - 4 on, 4 off: the start times the owner gives for each shift and day of its cycle, kept in
    `src/constants.js` beside `FOUR_FOUR_SHIFTS`; nothing to enter.
  - custom cycle, 3 on, 3 off and days of the week: the user enters their shift start time with
    the roster.
  - sent only on days the roster says are on shift, never on a day off or a day marked off, and
    not once today's guideline is done.
  - built as web push: a web app manifest and icons; a small service worker that only shows
    notifications and opens the app on a tap (no offline caching, so the "Update now" prompt,
    feature 7, works as it does now); a new table `push_subscriptions` (own rows only, row level
    security); a Supabase Edge Function run every 15 minutes by `pg_cron` that reads each user's
    roster from the `study-days-off` entry, using the same rules as `src/daysOffState.js`; the
    VAPID keys kept as Edge Function secrets, never in the repo.
- **iPhone.** Safari only allows web push for an app added to the Home Screen (iOS 16.4 or
  later). When the reminder is turned on in Safari on an iPhone outside the Home Screen app, a
  short prompt shows how: Share, then Add to Home Screen, then open the app from its icon and
  turn the reminder on there. It can be closed and does not show again for 30 days.
- **Team totals (later, feature 12).** The manager team page gains "Guideline of the day: done
  by X of Y this week" from the `guideline-of-day` entries. Not built in the first version.

## Build order (each a push to `dev`)

1. GD-A: the pick, the 2-week offer and their tests; `content/guideline-of-day.js`, empty until
   the owner's list (8.4 item 19), so the card stays hidden until then.
2. GD-B: the card, both kinds of finish and the saved entry; behaviour checks in
   `tests/app.test.js`.
3. GD-C: manifest, icons, service worker and the iPhone prompt.
4. GD-D: the reminder setting and the user's shift time for custom, 3:3 and weekly rosters.
5. GD-E: `push_subscriptions`, the Edge Function and `pg_cron`, and the 4:4 times (8.4 item 20);
   owner steps added to 8.4 then.
6. GD-F (later): team totals in the manager view.

## Decisions

- GD-1 (owner, 12 Dec 2026): "Same guideline for all users each day" (the weighting and
  skipping in the first request are replaced by GD-7 and GD-12).
- GD-2 (owner): "It counts towards the study streak (feature 14)", only through a finished quiz
  (GD-9, GD-12).
- GD-3 (owner): "Optional web push at shift start that respects streak rosters/days off
  (feature 24), with an iOS Home Screen install prompt."
- GD-4 (owner): "Team-level totals, to come in future for now, in the manager view (feature 12)."
- GD-6 (Claude): the day turns over at Pacific/Auckland midnight for everyone; the reminder is
  off until turned on.
- GD-7 (owner, 12 Dec 2026): "the same guideline but for people who have reviewed it within the
  last 2 weeks offer it to them saying it's the guideline of the day and if they decline give
  them a random guideline. The benefit of having everyone see and discuss the same guideline is
  pretty high."
- GD-8 (owner): no summary: the card shows the guideline's headings and a "Read the guideline"
  link, then the quiz (option C). Replaces the first request's "summary plus 2–3 questions".
- GD-9 (owner): UX-A holds: the card starts the whole guideline quiz and only finishing that
  counts (option C).
- GD-10 (owner): "I will give you shift times for the set shift, custom rosters tell you their
  shift time."
- GD-11 (owner): the reminder can only be turned on once a roster is set (option B).
- GD-12 (owner): "I will go through and select all the guidelines that should be included. We'll
  also include guidelines that don't have a quiz but no quiz means the streak doesn't renew."
  The owner's list replaces the high-risk, low-frequency weighting.
- GD-13 (Claude, closest to the answers): the list is used in one shuffled order with no repeat
  until all have come up; "Give me another" picks from the list, among guidelines not reviewed
  in 14 days; 3 on, 3 off and days-of-the-week rosters enter their own time, like custom ones,
  since only 4 on, 4 off has set shifts.
