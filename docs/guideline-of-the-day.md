# Guideline of the day (feature 33)

**State: planned and decided 12 Dec 2026, not built.** Nothing waits on the owner: every guideline is
in the daily pick until the owner leaves some out (plan 8.4 item 19, optional, any time).
Codes: GD-.

## Purpose

Get staff who are not actively studying (qualified staff, not learners working through levels)
into the guidelines every day. Everyone gets the same guideline that day so crews can talk
about it on shift (the owner: "the benefit of having everyone see and discuss the same
guideline is pretty high").

## How it will work

- **The pick (pure, tested, `src/guidelineOfDay.js`).** Each New Zealand day a guideline is
  picked at random from the list, the same one on every phone (the random choice comes from the
  day's number, not from each phone). Any guideline can come up, and one can come up again soon
  (GD-21). The list (`content/guideline-of-day.js`, content not code, style rule 8) starts with
  all 180 guidelines; the owner can leave some out later (GD-22). The day turns over at 06:00 New
  Zealand time, so a whole night shift sees one guideline (GD-18).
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
  "Remind me during my shift". It can only be turned on once a roster is set. It is sent 2 hours
  into the shift; anyone who opens the app before then can do the card straight away (GD-19).
  Nobody mixes rosters, so each roster has set times (owner, 12 Dec 2026):
  - 4 on, 4 off: days 1 and 2 are day shifts (06:00 to 18:00, reminder 08:00), days 3 and 4
    night shifts (18:00 to 06:00, reminder 20:00) (GD-14).
  - 3 on, 3 off: everyone rotates through 06:00 to 18:00, 10:00 to 22:00 and 21:00 to 07:00
    (reminders 08:00, 12:00, 23:00): day 1 06:00, day 2 10:00, day 3 21:00 (GD-15, GD-21).
  - days of the week: for each weekday worked, 08:30 to 16:30 or 16:30 to 00:30 (reminders 10:30
    or 18:30), chosen per day with the roster (GD-16).
  - part time on a set roster: "Part time: the day I don't work" (day 1 to 4 of 4 on, 4 off, or 1
    to 3 of 3 on, 3 off); the app then knows their days and times, and the streak's days off
    follow it (GD-17). Part-time staff on days of the week just tick fewer days.
  - the times live in `src/constants.js` beside `FOUR_FOUR_SHIFTS`, never typed by users.
  - on shift days only, unless the user turns on "Also on days off" and chooses which: for a
    cycle roster, which days of the off stretch (for example "Day off 2" and "Day off 3" of 4 on,
    4 off); for days of the week, which weekdays off. Days off go at one time the user chooses
    (default 10:00). Days marked off (leave, swaps, sick) get none (GD-23).
  - never once today's guideline is done.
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

1. GD-A: the pick, the 2-week offer and their tests; `content/guideline-of-day.js` with all 180
   guidelines.
2. GD-B: the card, both kinds of finish and the saved entry; behaviour checks in
   `tests/app.test.js`.
3. GD-C: manifest, icons, service worker and the iPhone prompt.
4. GD-D: the reminder setting and each roster's shift times the part-time choice and the days-off reminders.
5. GD-E: `push_subscriptions`, the Edge Function and `pg_cron`; owner steps added to 8.4 then.
6. GD-F (later): team totals in the manager view.

## Decisions

- GD-1 (owner, 12 Dec 2026): "Same guideline for all users each day" (the weighting and
  skipping in the first request are replaced by GD-7 and GD-21).
- GD-2 (owner): "It counts towards the study streak (feature 14)", only through a finished quiz
  (GD-9, GD-12).
- GD-3 (owner): "Optional web push at shift start that respects streak rosters/days off
  (feature 24), with an iOS Home Screen install prompt."
- GD-4 (owner): "Team-level totals, to come in future for now, in the manager view (feature 12)."
- GD-6 (Claude): the day turns over at the same New Zealand time for everyone (06:00, GD-18);
  the reminder is off until turned on.
- GD-7 (owner, 12 Dec 2026): "the same guideline but for people who have reviewed it within the
  last 2 weeks offer it to them saying it's the guideline of the day and if they decline give
  them a random guideline. The benefit of having everyone see and discuss the same guideline is
  pretty high."
- GD-8 (owner): no summary: the card shows the guideline's headings and a "Read the guideline"
  link, then the quiz (option C). Replaces the first request's "summary plus 2–3 questions".
- GD-9 (owner): UX-A holds: the card starts the whole guideline quiz and only finishing that
  counts (option C).
- GD-10 (owner): shift times. 4 on, 4 off: "0600-1800 days and 1800-0600 nights"; 3 on, 3
  off: "0600-1800, 10-2200 and 2100-0700"; days of the week: "either 0830-1630 or 1630-0030";
  "Part time staff drop one of the shifts on a set roster or work set days of the week but no
  one mixes rosters." Users never type a time; it comes from their roster.
- GD-11 (owner): the reminder can only be turned on once a roster is set (option B).
- GD-12 (owner): "I will go through and select all the guidelines that should be included. We'll
  also include guidelines that don't have a quiz but no quiz means the streak doesn't renew."
  The owner's list replaces the high-risk, low-frequency weighting.
- GD-13 (Claude): "Give me another" picks from the list, among guidelines not reviewed in 14
  days.
- GD-14 (owner, 12 Dec 2026): 4 on, 4 off: days 1 and 2 are day shifts, days 3 and 4 nights
  (option A).
- GD-15 (owner): 3 on, 3 off: "everyone rotates through" the three shifts.
- GD-16 (owner): days of the week: 08:30 or 16:30 chosen for each weekday worked (option B).
- GD-17 (owner): part-time staff on a set roster choose "Part time: the day I don't work"
  (option A).
- GD-18 (owner): the guideline of the day changes at 06:00 New Zealand time (option A).
- GD-19 (owner): "Everyone gets the notification 2 hours into their shift but if they open the
  app before then they can just do it."
- GD-20 (owner and Claude, 12 Dec 2026): the owner leaves guidelines out by ticking "Leave out"
  in a Claude Sheet ("Guideline of the day: pick the guidelines") that lists all 180 with their
  section and whether they have a quiz; Claude reads the ticks into
  `content/guideline-of-day.js`. Not by marking Complete on the preview with the owner's own
  account (owner's idea), because those marks are real study records there: they would mix with
  the owner's progress and manager figures, and count as "reviewed" for the 2-week rule.
- GD-21 (owner, 12 Dec 2026): 3 on, 3 off runs day 1 06:00, day 2 10:00, day 3 21:00 ("Your guess
  is correct"). "Let's actually just have the daily guideline be completely random so any
  guideline can be picked but have it as a list so I can go through it at some point and omit
  guidelines if needed. I think it's easier to just go for the simple option for now." Replaces
  the shuffled order with no repeats (GD-13) and the owner's pick list (GD-12, which stands for
  quiz-less guidelines not counting for the streak).
- GD-22 (Claude): the list starts with every guideline, Medicines included; leaving some out
  is the owner's later job (8.4 item 19).
- GD-23 (owner, 12 Dec 2026): "include an option to have the daily guideline notification on
  days off as well, this could be customisable so only certain days off." Claude's reading:
  the user picks which roster days off (by day of the off stretch, or weekday), at one time
  they choose, default 10:00; days marked off as leave get none.
