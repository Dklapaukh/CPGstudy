# Notifications about jobs and debriefs (feature 41)

A notification on the phone when someone logs a job or simulation with you, your mentor or mentee
writes a debrief, someone says a job you logged wasn't theirs, or someone sends you a verbal scenario run (CS-I, `docs/custom-scenarios.md`). It says who, never what the job was,
as a locked phone may show it. Tapping it opens Skills, where the same thing is asked with a dot; for a run, Verbal scenarios.

## On the phone

- **On by themselves**, all four kinds, on a phone that already allows the app's notifications. Settings › Notifications and roster
  (`src/views/noticeView.js`) has a switch each, for that phone only (NT-D): Jobs shared with you (jobs and simulations), Debriefs
  (yours to confirm, or your mentor's), "Not mine" answers, and Verbal scenario runs (`runs`; only an app that knows them asks for it, so an older one gets none). With the last one off, the phone's row goes.
- **Offered once** (NT-H, `src/noticeAsk.js`): in the installed app, signed in, where the phone has not been asked, a screen with "Turn on" and
  "Not now". It comes after a sign-in, or as the app next opens for someone already signed in, only on the screen the app opens on by itself
  (Guidelines or Activities) with nothing else asking there; otherwise it waits for a later opening. "Turn on" asks the phone straight from the
  tap, then turns on every kind, not the reminder. The phone's Back is "Not now". Kept by account with the phone's other choices
  (`noticesAsked` in `PUSH_USES_KEY`), through a sign-out, from the moment it shows; where that can't be kept it does not show.
  - A yes with no signal is kept (`noticesWaiting`) and finished by `checkNoticePhone` as the app next opens.
  - **Known:** in some browsers, Back before any tap on the screen leaves the app. That counts as "Not now" too.
- A browser has one push subscription, shared with the guideline reminder. `src/pushUses.js` keeps what
  each account uses it for on this phone, so turning one off never ends the other.
- `src/noticeState.js` registers the phone as the app opens, signing it up again if the app's public key has changed since (`workingSubscription`). Signing out takes it off (below).
- The service worker shows a push with words as it is, and opens Skills (the manager page for a shift colour, Verbal scenarios for a run); one without is the reminder.
- **Every sign-out ends the browser's own subscription** (NT-E, `endPushAtSignOut` in `src/pushSetup.js`), so nothing shows whatever the
  signal: chosen or forced, from the app or a staff page, or someone else signing in, as all go through `forgetAuthSession` or
  `saveAuthSession`; and as the app opens with nobody signed in. The next sign-in sets it up again. That stops the reminder on a
  signed-out phone too.

- **A shift colour to confirm** (SK-CL) goes to the owner and the person's managers, on any phone with some kind on; it has no switch.

- **Accept without opening the app** (NT-G): a job or simulation shared with you has **Add to my log** on the notification itself. The
  service worker isn't signed in, so it notes the job's id in a cache of its own (`src/acceptedJobs.js`), and the app adds it just as it
  was logged (`addOffer` in `src/sharedJobsState.js`): at once when it is open, otherwise the next time it opens with signal, so the other
  person sees "Confirmed" only then. Skills then says what was added. If it says you supervised, the notification says
  "You’re down as supervising. Adding it confirms that."; a job that came to say so only afterwards stays on Skills to check, as does one
  too long to save or with an NHI number. Android and computers; iPhones show no buttons, and a tap opens Skills as before.

## In Supabase

- `notice_phones`: the phones, one row each, changed only by `set_notice_phone` (a phone someone else used
  before changes hands). `wants` holds the kinds it gets; an app from before NT-D sends none, which leaves them as they are. It is apart from `push_subscriptions` because a phone there may run an app
  from before this feature.
- Triggers on `shared_jobs` (a new offer, "Not mine") and `mentoring_items` (a mentee's debrief, new or changed
  after it was confirmed; a mentor's new one), and `send_run_offer`, put a row in `push_notices` when the person has a phone set up, and call the sender. A failure there never
  stops the save. At most 30 an hour come from one person, and 10 about their shift colour, counted apart (NT-F, `private.notice_sends`); past that the app still shows a dot.
- A `push_notices` row for a shared job holds its id (`job`) and whether it says the reader supervised (`supervising`,
  `private.says_you_supervised`); a sender or database from before NT-G leaves them out, and the notification has no button.
- `reset_password` forgets the account's phones, for these and the reminder, and a sign-in that has been ended can't register one. Changing
  your own password forgets the other phones (`forgetOtherPhones`).
- **The sender** is the Edge Function `job-notices` (`supabase/functions/job-notices/`; deployed with
  verify_jwt off, it checks the secret key itself). `take_notices` gives it each notification once. It logs why a push service refused one, and when its two keys are not a pair. The words are
  encrypted for the one phone (RFC 8291), so Apple, Google and the rest can't read them. It tries a
  failing push service twice, gives up after 5 seconds, sends to 20 phones side by side, and forgets phones that have gone. It sends only to known push services (SEC-H). Uses the reminder's `VAPID_PRIVATE_KEY`; the preview has its own pair (`docs/supabase.md`).

Tests: `tests/notices.test.js`, `tests/noticeAsk.test.js`, `tests/noticeAskOpening.test.js`, `tests/signOutPush.test.js`, `tests/jobNotices.test.js`, `npm run check:schema`.

## Decisions

- NT-A (owner, 25 Dec 2026, option A): one for each job shared, debrief to confirm or "Not mine", on phones where
  notifications are on, with a switch in Settings.
- NT-B (Claude): the name only, no skills or medicines. None for a change to a linked job (SK-BX) or "Ask your
  mentor to confirm": both show a dot in the app, and neither was asked for.
- NT-C (owner, 26 Dec 2026, option A): a debrief a mentor writes tells the mentee too ("Tap to see it in your log."). Claude: only a new
  one, not when the mentor confirms or changes one.
- NT-D (owner, 26 Dec 2026, plan 8.8): "Notifications split by type, a switch each". Claude: kept with each phone in the database, so
  what is off is never sent (`supabase/changes/2026-12-26-2-notice-kinds.sql`); a phone starts with all three.
- NT-E (owner, 26 Dec 2026): "End the phone's own notifications at every sign-out, and remove registered phones on a password reset." Claude:
  the browser's subscription itself ends, which needs no signal, and comes back at the next sign-in.
- NT-F (owner, 26 Dec 2026): "an hourly limit on notifications per sender" and "a 5-second limit". Claude: 30 an hour, enough for a shift's
  jobs with three others written up at once.
- NT-G (owner, 27 Dec 2026; feature 55): "the option to accept it from notifications without opening the app the way I can mark messages as
  read". For jobs they are down as supervising, from four options: "Say so on the notification" (not the same words for every job, a button only on
  jobs they didn't supervise, or always checking supervised jobs). Claude: it reaches the log when the app next opens, as only the app is signed in; debriefs have no button.
- NT-H (owner, 29 Dec 2026): "Can we make notifications default to on?" A phone allows them only after a tap and its own question, so from
  three options: "Once, just after signing in on the installed app. A short screen says what they're for, with 'Turn on' and 'Not now'"; people
  who already use the app but haven't turned them on are asked once too. Claude: the look of the Get the app screens; not over a link, a
  tapped notification, a round, a form or the last name card; blocked or closed without an answer, it says once where in Settings to change it.
