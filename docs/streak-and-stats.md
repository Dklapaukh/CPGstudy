# Streak and Data tab

## Study streak

- A **study day** is a local day on which at least one Quiz-tab activity was finished: a
  Medicines quiz session or Practise one medicine run, a guideline quiz play, a Pick the
  guideline round (Check), a Medicine test, a Draw up the dose round, or a scenario run (Save the run). Ending early
  counts nothing. `recordQuizFinished` in `src/streakState.js` is called by each one.
- The days are saved as one extra entry, `study-streak` (note = `{ "days": [day numbers] }`, the
  last 750 kept), merged like any other entry, so two phones on one tracker share the streak.
- The **streak** is the number of study days in a row ending today, stepping over days off (see
  below). Until something is finished today, a streak that ended yesterday still shows and can
  be kept going; a day on missed sets it back to 0.
- **Top bar:** the rat and the day count, sad until today's activity is done, powered up once
  it is. It opens the Data tab.
- **Celebration:** the first activity of the day shows a full-screen power-up with the count
  ticking over, until Continue.
- **Demo tracker:** a double tap on the rat switches today's streak off and on, to show the
  celebration (owner, 17 Nov 2026). One tap opens the Data tab as usual.

## Days off (feature 24)

A day off neither adds to the streak nor breaks it; a quiz finished on one still counts as a
study day. Set in Settings > General, "Roster" (`src/views/daysOffView.js`); the logic is
`src/daysOffState.js`. Saved as one extra entry, `study-days-off` (note = `{ roster, extraDays }`),
so it belongs to the tracker and every phone on it shares it.

- **Roster:** No roster, 4 on, 4 off, 3 on, 3 off, Custom cycle, or Days of the week.
  - **4 on, 4 off:** choose the shift. First days on (owner): Green 1 Dec 2026, Red 3 Dec,
    Brown 5 Dec, Blue 7 Dec; each repeats every 8 days (`FOUR_FOUR_SHIFTS` in
    `src/constants.js`). Saved as the shift's name, so a wrong date is fixed in one place.
  - **3 on, 3 off:** "Today is" day 1 to 6 of the cycle (days 1 to 3 on). Saved as the day
    number of a first day on.
  - **Custom cycle:** "Days in the cycle" (2 to 16, starting at 8: 4 on, 4 off), a round button
    per day of the cycle (tap the days you work), "Today is" day 1 to the cycle's
    length, then Save roster (nothing is saved until then; without today's day it says to choose
    it). Saved as `{ pattern: 'custom', anchor, days }`, `days` a string of '1' (on) and '0' (off),
    `anchor` the day number of the cycle's day 1.
  - Each day's button says On (filled green) or Off (dashed, muted) in words, so colour is never
    the only sign.
  - **Days of the week:** a button per weekday, Monday first (tap the days you work every
    week), saved at each tap as `{ pattern: 'weekly', daysOff: [0 to 6] }`, Monday 0.
  - A line says where today falls, such as "Today is day 2 of 8: on shift." or, for days of the
    week, "Today, Friday: on shift."
  - An app from before custom rosters reads a custom or weekly roster as no roster.
- **Make an account** asks for the shift too (a 4:4 colour, "Today is day 1 to 6" of a 3:3
  cycle, "Custom roster (set it up later in Settings > General)", or "Not on a shift roster");
  it is saved when the new account opens. The custom choice saves no roster yet.
- **Other days off** (leave, swaps, sick days): a first and last day and Add days off; at most 25
  days at a time, from 7 days ago up to a year ahead. Recent and coming runs are listed, each with
  Remove. The newest 500 marked days are kept.
- **On screen:** on a day off with no quiz yet, the rat's label and the Data tab say "Day off
  today: your streak is safe". The Data tab's 12-week grid shows days off striped; the longest
  streak also steps over them.

## Data tab (Settings, `#stats`)

Read only, drawn from what is already saved (`src/views/dataView.js`):

- **Streak:** the current streak, longest streak and number of study days; a grid of the last 12
  weeks; a light-hearted rank by study days: Lab rat (0), Maze runner (3), Street rat (10),
  Sewer sergeant (25), Pack leader (50), Rat king (100), with the days to the next.
- **Guidelines:** complete out of 180, guideline quizzes played, perfect scores, average best
  score.
- **Medicines:** cards learnt (interval above 0) and locked in (next review 21 or more days
  away).

## Decisions

- ST-D (owner, 17 Nov 2026): the power-up stays until Continue; no timeout.
- ST-E (owner, 17 Nov 2026): the rat is drawn from the owner's reference photo (inspiration, not
  a copy): dark fur, mint-framed shield sunglasses, aura, no gold hair.
- ST-F (owner; Claude chose the reset): on `demo`, a double tap takes today off and back on;
  earlier days are kept.
- ST-G (owner, 17 Nov 2026): top-bar rat side on with kit (`ratSvg`); power-up uses the hype rat
  (`hypeRatSvg`); both in `src/views/ratDrawings.js`.
- ST-H (owner, 18 Nov 2026): power-up moves like a super-Saiyan charge (no hair), burst at 2 s,
  plain CSS keyframes.
- ST-I (owner, 19 Nov 2026): any finished Quiz-tab activity counts, scenario runs included.
- ST-J (owner, 29 Nov 2026): days off by roster and by hand (Option C). 4 on, 4 off by colour
  with the dates above; 3 on, 3 off by asking which day of the 6-day cycle today is.
- ST-K (owner, 29 Nov 2026): days can be marked off from 7 days back (a forgotten sick day) to a
  year ahead, 25 at a time. A day off is stepped over, not counted, so the streak number counts
  study days only. On a shared tracker everyone shares one roster; per-person rosters come with
  Supabase accounts. The 3:3 shifts need no names.
- ST-L (owner, 29 Nov 2026): Make an account asks for the shift; the choice is required, with
  "Not on a shift roster" for anyone without one.
- ST-M (owner, 11 Dec 2026): custom rosters, both a cycle with each day ticked ("Build options 1
  and 3, max 16 day cycle": a custom cycle of 2 to 16 days, and days of the week off). Claude
  chose: the cycle is saved with Save roster, the weekdays at
  each tap; a new cycle starts as 8 days, 4 on and 4 off.
- ST-N (owner, 11 Dec 2026): sign-up offers "Custom roster (set it up later in Settings >
  General)", saved as no roster; the custom set-up lives only in Settings.
- ST-O (owner, 11 Dec 2026): the group is headed "Roster"; you tap the days on, not the days off,
  and those are highlighted; each day says On or Off, not just a colour.
