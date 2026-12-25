# Notifications about jobs and debriefs (feature 41)

A notification on the phone when someone logs a job or simulation with you, your mentor or mentee
writes a debrief, or someone says a job you logged wasn't theirs. It says who, never what the job was,
as a locked phone may show it. Tapping it opens Skills, where the same thing is asked with a dot.

## On the phone

- **On by themselves**, all three kinds, on a phone that already allows the app's notifications. Settings › Notifications and roster
  (`src/views/noticeView.js`) has a switch each, for that phone only (NT-D): Jobs shared with you (jobs and simulations), Debriefs
  (yours to confirm, or your mentor's), and "Not mine" answers. With the last one off, the phone's row goes.
- A browser has one push subscription, shared with the guideline reminder. `src/pushUses.js` keeps what
  each account uses it for on this phone, so turning one off never ends the other.
- `src/noticeState.js` registers the phone as the app opens, signing it up again if the app's public key has changed since (`workingSubscription`). Signing out takes it off.
- The service worker shows a push with words as it is, and opens Skills; one without is the reminder.

## In Supabase

- `notice_phones`: the phones, one row each, changed only by `set_notice_phone` (a phone someone else used
  before changes hands). `wants` holds the kinds it gets; an app from before NT-D sends none, which leaves them as they are. It is apart from `push_subscriptions` because a phone there may run an app
  from before this feature.
- Triggers on `shared_jobs` (a new offer, "Not mine") and `mentoring_items` (a mentee's debrief, new or changed
  after it was confirmed; a mentor's new one) put a row in `push_notices` when the person has a phone set up, and call the sender. A failure there never
  stops the save.
- **The sender** is the Edge Function `job-notices` (`supabase/functions/job-notices/`; deployed with
  verify_jwt off, it checks the secret key itself). `take_notices` gives it each notification once. It logs why a push service refused one, and when its two keys are not a pair. The words are
  encrypted for the one phone (RFC 8291), so Apple, Google and the rest can't read them. It tries a
  failing push service twice, and forgets phones that have gone. Uses the reminder's `VAPID_PRIVATE_KEY`; the preview has its own pair (`docs/supabase.md`).

Tests: `tests/notices.test.js`, `tests/jobNotices.test.js`, `npm run check:schema`.

## Decisions

- NT-A (owner, 25 Dec 2026, option A): one for each job shared, debrief to confirm or "Not mine", on phones where
  notifications are on, with a switch in Settings.
- NT-B (Claude): the name only, no skills or medicines. None for a change to a linked job (SK-BX) or "Ask your
  mentor to confirm": both show a dot in the app, and neither was asked for.
- NT-C (owner, 26 Dec 2026, option A): a debrief a mentor writes tells the mentee too ("Tap to see it in your log."). Claude: only a new
  one, not when the mentor confirms or changes one.
- NT-D (owner, 26 Dec 2026, plan 8.8): "Notifications split by type, a switch each". Claude: kept with each phone in the database, so
  what is off is never sent (`supabase/changes/2026-12-26-2-notice-kinds.sql`); a phone starts with all three.
