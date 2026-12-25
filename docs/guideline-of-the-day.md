# Guideline of the day (feature 33)

**State: live 14 Dec 2026 (GD-A to GD-E).** The
reminder runs from Supabase since the same day. GD-F (team totals) is later.
Codes: GD-.

## Purpose

Get staff who are not actively studying (qualified staff, not learners working through levels)
into the guidelines every day. Everyone gets the same guideline that day so crews can talk
about it on shift (the owner: "the benefit of having everyone see and discuss the same
guideline is pretty high").

## How it works

- **The pick (`src/guidelineOfDay.js`, pure, tested).** The day turns over at 06:00 New Zealand
  time, so a whole night shift sees one guideline (GD-18). The list (`content/guideline-of-day.js`,
  every guideline, the medicines included but not a retired one, GD-22, GD-37, Z27) is worked through in runs: each run is a shuffle of the
  whole list, so no guideline comes up again until every one has had its turn; then a new
  shuffle starts the next run, never with the guideline the last run ended on (GD-24). The
  shuffle comes from the run's number (from 13 Dec 2026), so every phone has the same guideline.
  Leaving guidelines out of the list later changes the order from then on (GD-25).
- **The card (`src/views/guidelineOfDayCard.js`).** Until today's guideline is done it shows in
  two places, the same card: on Activities in Today's study's place (GD-35), and on the
  Guidelines tab in place of the completion ring and Random guideline button, above Learn next
  (GD-38). Once done, both go back: Today's study with its usual pick, the ring and the button.
  It shows only "Guideline of the day" and the guideline's number and name, with no line under
  them (MT-I); tapping it opens the guideline, whose bottom has "Quiz
  this guideline" or, for a medicine, "Test this medicine" (MT-H).
- **Done** (GD-34, GD-37): the guideline is marked Review or Complete, its whole guideline quiz is
  finished, or for a medicine its Medicine test is finished, from anywhere, that day. Only the
  quiz or test counts for the streak, through their own `recordQuizFinished`. Finishing or
  marking saves the day as done (with the score), so other phones and the reminder sender know.
- **Reviewed in the last 2 weeks.** "Reviewed" means marked Review or Complete or a guideline quiz
  played. Someone who reviewed today's guideline before today and within 14 days sees the card
  ask "You reviewed it on <date>." with two small buttons, "Do it anyway" and "Give me another"
  (the card is taller while it asks, GD-36). The second gives a guideline from the list not
  reviewed in 14 days (GD-13), on the same card (its "In place of the guideline of the day" line
  went in MT-I); the choice is
  saved, so it stays for the day on every phone (GD-26).
- **Saved (`src/guidelineOfDayState.js`).** One extra entry per user, `guideline-of-day`, note
  `{ "days": { day number: { id, other, done, score } } }`, the newest 90 days kept, merged like the
  streak entry.
- **Roster details for the reminder (Settings > General > Roster).** 4 on, 4 off and 3 on, 3 off
  gain "Part time": "Full time" or "Part time: I don't work day N" (GD-17); that day then counts
  as a day off for the streak too. Days of the week gain each worked day's shift, "08:30 to 16:30"
  or "16:30 to 00:30" (GD-16). Saved in the roster (`partTimeOff`, `lateDays`); the pure roster
  rules moved to `src/roster.js` so the Edge Function shares them.
- **The reminder (`src/reminderRules.js` pure; `src/reminderState.js`; Settings > General, the
  "Guideline of the day reminder" group under Roster; signed-in accounts only).**
  - Needs a 4 on, 4 off, 3 on, 3 off or days of the week roster (GD-11); a custom cycle has no
    set times, so it says so (GD-28).
  - "Remind me during my shift", Turn on / Turn off. Turning on asks for notifications,
    subscribes this phone and saves it in `push_subscriptions`; the settings (entry
    `guideline-of-day-reminder`, `{ on, daysOff, offTime }`) sync, so turning off on one phone
    turns it off for all (GD-29).
  - Notification permission (GD-39 to GD-41, `permissionHelp` in `src/pushSetup.js`). Before the
    phone has been asked, the group says it will ask and to tap Allow. If the question is closed
    unanswered it says to tap Turn on again (or the bell in the address bar). If notifications
    are blocked it shows "Allow notifications" steps for this phone: Android in Chrome (a
    picture of the address bar with the site settings icon ringed, then Permissions >
    Notifications > Allow, and Chrome's own switch in Android Settings if still blocked), the
    installed Android app (App info > Notifications), the iPhone Home Screen app (Settings >
    Notifications > CPG Study) or a computer. When the person comes back with notifications
    allowed, the reminder turns on by itself. A web page cannot open these settings itself.
  - Once on, "Shift reminder" chooses how long into each shift it comes: 30 minutes to 4 hours
    in half-hour steps, default 2 hours (GD-19, GD-42); it never comes after 23:30, so a night
    shift's reminder stays on its own guideline day (GD-43). Below it, the shifts with their
    reminder times; at 2 hours: 4 on, 4 off days 1 and 2 08:00, days 3 and 4 20:00; 3 on, 3 off
    08:00, 12:00, 23:00; days of the week 10:30 or 18:30. Shift times are in `src/constants.js`,
    never typed by users.
  - "Also on days off": a button per day of the off stretch ("Day off 1" to "Day off 4") or per
    weekday off, and "Days off at" 07:00 to 21:00 on the hour, default 10:00 (GD-23). A part-time
    day not worked gets no reminder (GD-30). Days marked off by hand get none.
  - No reminder once today's guideline is done; at most one a day per phone.
  - While Turn on or Turn off is working (a few seconds on a phone), the button is greyed and
    can't be tapped, with a turning ring and "Turning on…" or "Turning off…" (GD-45). Once on,
    the line under it reads "Reminder on. Next one: Thu 17 Dec at 07:30." (or today, tomorrow),
    then "Next reminder: …" after the next tap or change in the group, worked out each time from
    the saved roster and times (`nextReminder`, `nextReminderWords` in `src/reminderRules.js`;
    GD-44).
- **Web push (`manifest.webmanifest`, `icons/`, `sw.js`, `src/pushSetup.js`).** A web app
  manifest with the logo (`docs/logo.md`), and a one-colour badge for Android; the service worker (since UR-A also the offline copy,
  `docs/content-updates.md`, registered on every visit) shows the notification ("Guideline of the day: Today's guideline is waiting. Tap
  to open it.") and opens Activities on a tap: no caching, so "Update now" works as before. The
  push carries no message (GD-31).
- **iPhone and iPad.** Outside the Home Screen app the group says reminders work in the app opened
  from the Home Screen, with a button to the Get the app guide (`docs/get-the-app.md`).
- **The sender (`supabase/functions/guideline-reminder/`).** An Edge Function run every 15 minutes
  by `pg_cron` (`supabase/reminder-schedule.sql`). It reads every phone in `push_subscriptions`,
  each account's three entries, and sends an empty VAPID-signed push when a reminder is due by
  the same rules as the app (`shared/` holds copies of `src/constants.js`, `roster.js`,
  `reminderRules.js` and `guidelineOfDay.js`; run `node scripts/copy-edge-shared.js` after
  changing them, a test checks). The live sender's `constants.js` (version 5, 24 Dec 2026) holds only
  the 22 settings it uses, with the repo's values, so it does not match the repo file for file. A reminder up to 3 hours late is still sent; phones the push
  service no longer knows are removed. It accepts only calls carrying the project's secret key;
  the VAPID private key is the `VAPID_PRIVATE_KEY` secret, the public key is in
  `src/constants.js` (`PUSH_PUBLIC_KEY`).
- **Team totals (GD-F, later, feature 12).** The manager team page gains "Guideline of the day:
  done by X of Y this week" from the `guideline-of-day` entries.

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
- GD-24 (owner, 12 Dec 2026): "Guidelines should not repeat until a complete run has gone
  through." Replaces GD-21's "one can come up again soon": the list is worked through in
  shuffled runs; GD-21's random pick and simple list stand.
- GD-25 (Claude): leaving guidelines out changes the order from then on, so a guideline can come
  up again sooner once, at that change. Simpler than keeping a record of past picks.
- GD-26 (Claude): "Do it anyway" and "Give me another" are saved in the day's record, so the
  choice holds for the day and on every phone.
- GD-27 (Claude): the card is marked done when that guideline's whole quiz is finished, however
  it was started.
- GD-28 (Claude): custom cycles have no set shift times (GD-10 names none), so the reminder is not
  offered for them.
- GD-29 (Claude): the reminder settings are one synced entry; each phone that turned it on has
  its own subscription row.
- GD-30 (Claude): days-off reminders are offered for the off stretch only (GD-23's "days off"),
  not for a part-time day not worked.
- GD-31 (Claude): the push is empty and the service worker shows a fixed text, so nothing needs
  encrypting and no guideline name leaves the database.
- GD-32 (Claude): on an iPhone outside the Home Screen app the "Turn on" button is replaced by the
  how-to, since Safari has no web push there. The how-to is now the Get the app guide (GA-G).
- GD-33 (owner, 13 Dec 2026, replaced by GD-37): medicines left out of the list.
- GD-34 (owner, 13 Dec 2026): tapping the card opens the guideline; it is done when marked
  Review or Complete or its whole quiz is finished. Replaces GD-9's "Start the quiz" button,
  GD-12's "I've read it" and GD-27.
- GD-35 (owner, 13 Dec 2026): "I don't think the card needs to have any info about the guideline
  and it can replace the random guideline in the home screen. It should be the same size and
  after reading the guideline of the day or marking it as having been read it should go back to
  being the random guideline card." It takes Today's study's place first, before Medicines and
  Learn next, until done. Replaces GD-8's outline and "Read the guideline" link.
- GD-36 (owner, 13 Dec 2026): someone who reviewed it lately is still asked, with two small
  buttons, though the card is taller while it asks.
- GD-37 (owner, 13 Dec 2026): "I do want medicines included in the guideline of the day."
  Replaces GD-33. A medicine is also done when its Medicine test is finished.
- GD-38 (owner, 13 Dec 2026): "I want guideline of the day to replace the guideline count and
  random guideline on the home screen", and on Activities too, both "until it's complete"; then
  the ring and Random guideline button come back.
- GD-39 (owner, 13 Dec 2026, "Yes please" to explaining before the browser asks): before the
  phone asks, the group says to tap Allow.
- GD-40 (owner, 13 Dec 2026, asked for "a link to notification settings or whatever modern apps
  do"): browsers do not let a page link to its settings, so blocked notifications get steps for
  this kind of phone with a picture of where to tap.
- GD-41 (owner, same answer): once notifications are allowed, coming back turns the reminder on
  without another tap.
- GD-42 (owner, 14 Dec 2026, "Can we please add an option to change the time for the
  notification", then chose "Hours into shift"): each person chooses how long into each shift the
  reminder comes, 30 minutes to 4 hours in half-hour steps; 2 hours stays the default. Saved as
  `afterStart` (minutes) in the reminder entry; days off keep their own time (GD-23).
- GD-43 (owner, same choice): a shift reminder never comes after 23:30, so on a late night shift
  (21:00 start) a later choice still arrives on the same guideline day.
- GD-44 (owner, 14 Dec 2026, "Yes, show the next reminder"): once the reminder is turned on, the
  line under the button says "Reminder on. Next one: <day> at <time>."; while it stays on it
  shows "Next reminder: …", kept up to date with the chosen times (Claude's choice, closest to
  the answer: the plain "Next reminder" line keeps it from going stale).
- GD-45 (owner, 14 Dec 2026, "some sort of loading animation when hitting turn on as currently
  it looks like nothing has happened and pushing it again turns the notifications off", then
  chose "Spinner + words"): while turning on or off, the button is greyed, can't be tapped, and
  shows a turning ring with "Turning on…" or "Turning off…". With less motion the ring stands
  still and the words carry it.
- GD-46 (owner's phone tests, 25 Dec 2026: the reminder never came): the setting follows the account but each phone has its own
  subscription, so the new app said "on" without being set up; the two phones that were had gone and were removed at 06:30.
  Now Settings says "Not on this phone" and offers Turn on; the app sends its subscription again when it opens; and
  Turn off is for this phone, the account's setting going off with its last phone.
