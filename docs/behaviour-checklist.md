# Behaviour checklist

The same result is expected before and after any tidy-up. Automated in `tests/app.test.js`
unless marked "by hand". `tests/app.test.js` drives the screens signed in to a stand-in Supabase
(`tests/fakeSupabaseBrowser.js`); sign-in itself is in `tests/accountSignIn.test.js`.

- Sign in with an email and password; a wrong password (or an email with no account) shows the
  message and keeps the email.
- A first visit opens the demo with Get the app; signing up offers the shift (optional, UR-O)
  and opens the new account (`tests/signup.test.js`). The sign-in screen offers "Try the demo".
  The green top names the screen; the Google note is one line with "Why?" (UR-N); Show / Hide
  shows and hides the password (UR-P).
- Get the app (`tests/getTheApp*.test.js`, `docs/get-the-app.md`): on Android the account, then one Install
  button, "Installing…" and "Installed"; on an iPhone the picture guide first, also from a sign-up link;
  shown once after signing in, never after "Not now", never in the installed app; the Settings card goes once
  installed. By hand: a real install on Android and a computer, and every step on an iPhone and an iPad.
- List shows 14 sections and 180 guidelines with correct counts; sections stay as left (by hand).
- Filters (All, Incomplete, Needs review, Complete) and search; a search lists title and number
  matches first under "Best matches" (AC-D). A row found by its text shows the matching line
  with the words marked, and opens the guideline at that line, highlighted for 2 s (UR-K, UR-L).
- A link to a guideline opened on a first visit opens it in the demo (AC-A, `tests/firstVisitLink.test.js`).
- Opening a guideline shows all content; headings fold and unfold by tap, Enter or Space;
  Previous and Next open the guidelines either side, none before the first or after the last.
- Changing status and notes saves, showing "Saving…" then "Saved" (nothing before a change on
  that guideline). Under the status buttons only "Marked complete <date>" once marked, no
  instructions. With empty notes only "Add a note" shows (no box, no "Updated" or "Saved"; UR-E,
  UR-F); it opens the box, Complete leaves it closed and Review opens it with the cursor.
- Review or Complete sets the marked date on the list row; opening or editing notes does not.
- The made-with-AI, study-only notice shows on the sign-in and sign-up screens, at the foot of
  Settings and at the bottom of each guideline page, not on the list (UR-R).
- Signing out or switching with unsent changes, removing a mentor and deleting a mentoring item
  ask in the app's own box; Stay or Keep leaves things as they were (UR-M).
- While a quiz, test, round or Medicines quiz session runs there is no tab bar: End, "‹ Back" at the top and
  the phone's Back are the ways out, all doing the same (NV-J, NV-T). Theme follows the phone until chosen (UR-Q).
- Scenarios' five level chips are never cut off (UR-S, by hand at a narrow width).
- The report button is under every screen, names the screen it is on (AC-B) and the page holds
  no whole email address.
- Every page carries the same Content Security Policy and nothing the app does is blocked by it
  (`tests/security.test.js`; by hand: no "Content Security Policy" errors in the browser console).
- Mentoring in the app (`tests/mentoringInApp.test.js`, MS-AH, MS-AI): the last-open space is read
  after the first screen, quietly offline, so the tab opens at once; Back and "‹ Home" lead back; it
  reads only while showing and a sync does not redraw it; typing is never lost to a tab, Back or
  another person without asking, nor to a failed save; old `mentoring.html` links open their
  section, signed out too (`tests/mentoringSignIn.test.js`); the report link names the section only;
  signing out forgets the space.
- Mentoring space (`tests/mentoring.test.js`): a mentor sees the mentee's sections and progress
  cards; a goal is added, checked in on, achieved and deleted (after the box asks); a debrief uses the template
  headings and warns about patient details; on a phone, the Overview's cards reach every section
  and "‹ Home" leads back (MS-X); a form with a problem keeps what was typed (MS-Y); the header has the Settings cog only, and
  coming back to the app reads the space again unless a form is open (MS-Z); Settings opened
  from it leads back with "‹ Mentoring" (MS-AA, `tests/accountSignIn.test.js`); each section card
  has its own colour (MS-AB); what the other person changed shows "New" until its section is
  opened, with a dot on the study app's Mentoring tab (MS-AC); a run saved to a mentee adds a
  Timeline line, and a run opened from the space offers "‹ Back to Mentoring" (MS-AD,
  `tests/accountSignIn.test.js`); "Save a summary" prints everything shared but My notes
  (MS-AE); everyone has the Mentoring tab: with nobody linked, Start mentoring has a card that
  shows a mentor code and one that takes it and opens the space (MS-AM, `tests/mentoringStart.test.js`), and on the demo
  it says mentoring needs an account (MS-AF, `tests/app.test.js`). Who may reach what:
  `npm run check:schema`.
- Quicker debriefs (feature 54): the icon's shortcuts open the log form and the debrief form, and Close leads to Skills or Debriefs; with
  several people linked, Add a debrief stops at Debriefs (SK-CR, `tests/appShortcuts.test.js`). A mentor's set-up card ticks what is done
  and stays away once skipped; Our debrief structure is a card that opens its form (MS-AN, `tests/mentoring.test.js`).
- Manager page (`tests/manager.test.js`): a wrong password shows the message; the numbers hold
  no notes; a mentee outside the team is not shown and the Mentors section stays (MV-N); team numbers
  carry labels for the phone's person cards (MV-Q); the team page has no Scenarios section and
  the owner's Roles card ticks roles and teams (MV-R, `tests/supabaseStaff.test.js`); home cards
  open Team, Overall and Mentors; Set their study sends Learn next and recommendations; a
  recommended scenario sits atop Scenarios until run (MV-S, `tests/app.test.js`); a
  person page shows every part; the date range redraws the charts;
  sign out clears the numbers; a sign-in the database no longer accepts signs out. With the
  real database: by hand.
- Two phones on one account show the same data after a sync; when both change one guideline
  the newest change wins on both (`tests/syncAcrossPhones.test.js`).
- Offline: changes say "Waiting for signal", are kept on the phone (also when the app is closed)
  and are sent when signal returns (`tests/syncAcrossPhones.test.js`).
- Related guidelines (at most 5) show under a guideline as tiles with round number chips, an "Up
  next" line and a Done ring that counts (RG-A to RG-C); the + icons (✓ once listed, filling like Done; tapping it removes it, RG-F), "Add all", ticking off and emptying work; the progress card has a "Learn next · n of 10" row.
  The Learn next screen has its title and tab bar, and "Add a guideline" adds from a picker (UR-H).
- A guideline with a reviewed list (feature 35, `tests/app.test.js`) shows it in place of the
  automatic five: tiles under Used together, Can look like this and Similar, each with its reason
  (a clinical-knowledge tile marked); medicine chips that open the medicine (no-page ones marked);
  "Not given here" lines; the reversal line; "Add all" adds the tiles. A medicine page has
  only tiles, under Indications and Contraindications (RL-BP). One tile: "Finish this one…" (RL-BQ).
- Guideline text: a point's › is a coloured arrow with no circle, level with the point's middle
  (RG-D, RG-G).
- Settings (SR-L): the main screen fits one phone screen; Theme and Text size
  buttons move their pressed state; each row shows its value and opens a screen that goes back to Settings; theme, text
  size and font; the review-after-days wheel saves `app-settings` and is applied when a
  screen is drawn or new data arrives; Switch tracker.
- Comment button adds to the notes and highlights the point. It shows only on the point
  tapped (one at a time) and on points with a comment (CM-A). A comment can't take the notes past their limit (TL-B).
- A box with a limit over 100 counts down its last 100 characters, then says it is full; a shorter one only says it is full (TL-A).
- Activities: Today's study names its pick and starts it, the Medicines quiz first (NV-O).
- Medicines quiz: "Next:" milestones and the "Each medicine" fold; a run that reaches its last
  card ends on the finish screen (the rat hops once, numbers count up, once only), Done returns.
  End session with cards answered shows "Session ended" (no rat, "Left for later"); with none it
  goes straight back. "Quiz settings" unfolds Answer by and the daily amounts (DD-AC).
- Guideline page: To revisit and Done after the notes only, nothing under the title (UR-U, UR-V); tapping the selected one
  clears it; every change shows "Undo" for 5 s, which restores the status and marked date (UR-D).
- Offline (F8): the app opens at once from the copy on the phone, with or without signal; a different build is
  fetched whole in the background and used at the next opening (`tests/serviceWorker.test.js`). Install and airplane mode
  on a phone (by hand).
- Guideline quiz and "Change guideline": the picker narrows as you type, Learn next first; a tap
  starts it (PG-J). Dropdowns open the phone's picker (by hand).
- A later date in `version.json` shows the banner; "Update now" downloads every file and
  reloads (a failed download shows a message and does not reload); a changed guideline is
  tagged "Updated" until opened; the list footer shows the export date, last check and notice.
- Medicines quiz: Start shows a card; saying how sure you are reveals the answer; a rating saves the quiz entry; the
  new-medicines setting (Quiz settings) changes the count; Practice level EMT hides Adenosine and Fentanyl from
  the practice list and shows Adrenaline's asthma dose with its IV lines greyed under "ICP and
  CCP". The overview shows "X of Y mastered". Layout on a phone (by hand).
- **Offering notifications (NT-H, `tests/noticeAsk.test.js`, `tests/noticeAskOpening.test.js`):** once per account on each phone, in the installed
  app only, after a sign-in or as it opens on Guidelines or Activities; not over a link, a round, a form or another question, nor where
  notifications are allowed, blocked or turned off. Turn on asks the phone and turns on every kind, not the reminder; Not now and Back never
  ask again; a yes with no signal is finished at the next opening. By hand: the phone's own question on an iPhone and an Android phone.
- **Walkthrough (feature 60, `tests/tour.test.js`, `tests/tourInChrome.test.js`):** never opens by itself: "New here?" above the demo's banner
  offers it until it is taken, then a link by "You're in the demo" (not in the installed app or after "Not now"). Next, Back, a swipe and the phone's Back turn the
  cards; Skip and Escape close it and leave the Get the app banner; the last card opens Get the app, or Make an account.
- Guideline quiz: "Under which headings does this guideline give this instruction?" is tick all that apply, then Check: asthma's magnesium needs severe and immediately
  life-threatening; one missed shows "Missed:" and gives no mark; ticks survive a reload; COPD's "Do not administer midazolam" has one right answer (GQ-E).
- Guideline quiz: cards move with the arrows and to and from "Not in this guideline"; dragging
  by the grip on a phone (by hand); a perfect play scores 100% and saves `quiz-order-<id>`; the
  picker shows the best score, a new play shows best and most recent, the list row the most
  recent; "Quiz this guideline" (below the notes only, UR-V) opens the quiz and "Back
  to the guideline" returns to the same place; guidelines with no quiz have no link; a lead-in card ("For pain:") lists the lines under it
  (AC-C). Layout on a phone (by hand).
- Pick the guideline: Two or Three guidelines; each named once, heading its box (rows for
  three); a piece can be placed by its name, dragged onto a box and taken back; Change guideline starts
  a round with the one picked; Check marks every piece and gives "n of N right" at the
  top; the names do not move while pieces are placed (NV-Z).
- Answer by (`tests/pushAnswer.test.js`, `tests/pushAnswerApp.test.js`), in the Medicines quiz and its practice: on
  Moving, only a push past a line says how sure you are (a tap or a short push does nothing), the answer shows, then
  Missed it or Got it; on Tapping, three buttons ask it, then the usual four ratings. Guideline quiz questions are plain
  buttons on both. The phone ticks once as a finger passes a line and as a piece is placed in Pick the guideline, and for nothing else (MO-M). By hand, on an Android: the tick; the page does not scroll under the push; less motion; VoiceOver or TalkBack.
- Guideline quiz (questions with choices) and Medicine test: after an answer the yellow strip shows the
  guideline's line just above the bar; pulling it up or tapping it opens the page at the
  marked line; a pull down, a tap, Escape or Back returns to the same question (DD-N, DD-T).
- Marked answers in the quizzes carry a tick or cross box; statuses are coloured dots (DD-S, DD-U).
- Medicine test: a point with conditions shows them as "»" bullets under it (UR-I); wrong answers
  are of similar length (UR-J). The practice level can be changed on its screen; tick questions toggle and
  Check; choice questions mark at once; the end shows the score and the best, and the picker
  shows "best n%". A medicine guideline has "Test this medicine" below its notes: it starts that
  test, or at a level missing some of its cards first offers a button per level with its card
  count (own level main), offered again under "Go again" at the end; Back, End and "Back to
  the guideline" return to it. With no level ever chosen it first asks for one (levels, then All
  levels), saves it and goes on; Settings has the same "ATP you're studying to" (PL-A, PL-B, AC-J). Sign-up (email form and
  the name step after Google) asks the level after the shift and saves it (PL-C).
- Draw up the dose, by hand (DU-O): pick one of six syringes, marked in ml only; tap ampoules on and off the needle; pull up, dilute with
  saline, Ready to give, push down, Check. It moves by dragging, − and +, and arrow keys; an empty ampoule is tapped again for another; IM has
  the IM needle; Start again empties it. Check marks the amount drawn up, the dilution and the dose, with the guideline's lines.
- Draw up the dose from a powder: push saline into the vial, Shake, draw up; Ceftriaxone IM in two syringes, given one after the other. From a
  bag: push the medicine in, which labels the bag, Shake, then the same or a new syringe; both bags show. The ml drawn up or given show, and
  how much is medicine and how much saline (DU-W to DU-AE).
- Draw up the dose: the route is a coloured tag by the name; "Hand you draw up with" on the start screen puts the ampoules on that side and
  the magnifier on the other, and is kept on the phone (DU-AF, DU-AG).
- Draw up the dose of Enoxaparin or Tenecteplase asks the preparation first, then shows the marked syringe (DU-Q). For all, a
  miss comes back once at the end and the best score is saved per practice level.
- End (Guideline quiz, Medicine test, Draw up the dose, Pick the guideline): with an answer given it asks in the
  bar; Keep going or any answer drops the question; End in it ends. No answers: ends at once.
- Verbal scenarios (named so everywhere, SK-AM): in Activities; Level 1 to 5 chips; at most two up next (the benchmark set
  first), done ones folded; levels show as numbers to learners; a scenario shows its vitals, tags and guidelines; a guideline opened from it has
  "Back to verbal scenario", forgotten once another guideline is opened; Finish shows the PEARLS guide,
  the learner's level (starting on the last run's), what the scenario emphasises and one
  rating row per competency (six); Save the run gives the score, adds ticked guidelines to
  Learn next and shows the debrief; Cancel asks first once anything is rated, ticked or typed (NV-Z); the list shows the run, its score and the progress
  table.
- The screen stays awake while a scenario or its Finish form is open, until 30 minutes without a touch, and sleeps as usual everywhere
  else (SC-Z, `tests/screenAwake.test.js`). By hand on a phone: an iPhone and an Android.
- No activity has a settings cog; the settings it uses are on its start screen (SR-K). A round keeps the ATP it began with, a kept one
  too (SR-J, `tests/roundLevels.test.js`).
- Streak: the first finished activity of the day (any quiz, or a scenario run) shows the
  celebration and lights the rat; later ones do not; Settings > Data shows the streak, study
  days and stats (`tests/streak.test.js` for the sums).
- Roster: Settings, Notifications and roster sets a 4:4 or 3:3 roster, a custom cycle (2 to 16 days, the days on
  tapped, today's day chosen, then Save roster) or days of the week (the days on tapped, saved at
  each tap); each day says On or Off; the line under it says where today falls (`tests/app.test.js`).
- Editor page (`tests/editor.test.js`): sign in, tap a text to edit it, Edit all, leave out,
  undo; scenarios edited in place, new and deleted; a benchmark set changed and reset; the default debrief questions changed, refused
  when empty or over 8, and reset (MS-AO); no job sections; Needs
  review after a guidelines change. Related lists (`tests/relatedEditor.test.js`): batches with
  "n of N reviewed"; a list drawn as the learner card with close calls first and quoted words;
  saving refused without a verdict and a choice on every item; Keep, Change (label and reason),
  Remove, Add as a tile and + Add a guideline (checked); saved as `related|<id>`; a redrafted list
  under Needs review. Daily copy and fidelity check: `tests/relatedReview.test.js`.
- Anonymised jobs (`tests/app.test.js`): hidden in Activities while the addresses are
  placeholders; `#jobs` is gone. Once the real addresses are in `src/constants.js`, by hand:
  the row and the Add a job link appear and open the SharePoint page and work form in a new tab.
- Quiz feel (`tests/app.test.js`, `tests/motion.test.js`; MO-E to MO-H): the Medicines quiz answer
  and the next card only fade in; marks pop, shake and pulse once, then
  stay still; every quiz has a progress bar; cards moved with the arrows glide. By hand on a
  phone: a drag lifts the card, outlines the list and settles; with Reduce motion on, nothing moves.
- Navigation (`tests/app.test.js`): tab bar Guidelines · Activities on both homes, guideline
  pages, Settings and quiz start screens, hidden during a round; Back from a quiz goes to
  Activities; Settings goes back to the tab it was opened from. Layout at 390 px:
  `node scripts/screenshots.js`.
- Supabase sign-in (`tests/accountSignIn.test.js`, `tests/googleSignIn.test.js`, with a fake
  Supabase): the demo on a first visit, Make an account with email, name and shift, then straight
  to the tracker (no old passcode step, SB-P), syncing, Sign out, a wrong password; back from
  Google, the Welcome step, and a passcode tracker left on the phone is cleared. That real Google
  and email sign-in work: by hand on a phone.
- Guideline of the day (`tests/guidelineOfDay.test.js`, `tests/app.test.js`,
  `tests/reminderRules.test.js`, `tests/pushSetup.test.js`, `tests/reminderFunction.test.js`):
  the card in Today's study's place and in place of the Guidelines tab's ring and Random button
  (06:00 NZ, no repeats within a run), opening the guideline; the 2-week question, Give me another; marking it or
  finishing its quiz brings Today's study back; Part time and each weekday's shift in Roster; the reminder group (needs a
  roster, its switch moves at once (SR-M), saves this phone and then "Reminder on. Next one: …", Shift reminder time into the shift, shift times, days off at a time; "tap Allow" before asking,
  steps when blocked, and turning on by itself once allowed). By hand on a
  phone: Add to Home Screen on an iPhone, a reminder arrives at the chosen time into a shift and
  a tap opens Activities; none once the card is done.
- No NHI numbers (feature 53, `tests/nhiBlock.test.js`, `tests/nhiCheck.test.js`): ABC1234 or ABC12DE in the log form, a comment, a
  Finish form, Write your own, Mentoring or the editor page: the pop-up, one button, the number selected, nothing saved; a guideline note is
  kept without it; not in half-written forms on the phone; Dec2026 and TXA10mg save.
- Skills tab (feature 30, `tests/skillsTab.test.js`, `tests/skillsLog.test.js`): the tab bar reads
  Guidelines · Activities · Skills · Mentoring; an empty tracker, + Log opens a Job with the patient
  box and "No names, NHI…" and the crew is On care or Offsider; Save with nothing asks
  for something first; skills chosen on the card page by group (tap again to take out, Done)
  and stepped; the Guidelines section starts folded with its count; a medicine searched drug
  first, then its indication, is its name and indication with an optional note that syncs, no
  dose (SK-AN); status at hospital only after a transport; Save uploads the entry
  without the patient (kept on the phone) and ticks Learn next; Your log lists medicines, skills and guidelines with jobs and dates, searched, sorted and each with a page (`tests/practiceTable.test.js`); entries searched by skill or person, as a list by day or a month's calendar (`tests/entryDays.test.js`); an entry reopens with its patient and deletes everywhere; a finished scenario offers
  "Log it in Skills", prefilled and talked through. Additions (SK-W to SK-AE): a Job
  takes several people, each skill saying who did it, their one supervisor and witnesses (SK-AW,
  `tests/skillPeople.test.js`); a skill
  you supervised counts as done, one witnessed as practice, text that may identify someone is asked about; practice targets
  are opt-in and show under Worth a refresh; Your numbers and Not met yet open. Layout A (SK-AO): the job then the
  patient, Supervised or Mentoring a switch that slides, How and Outcome in-line lists that start open and fold
  on a pick (SK-AS). The mentoring page
  (`tests/mentoring.test.js`) has Skill checks, confirmed by the mentor only. Preview notes (SK-AF
  to SK-AI): a Job shows the patient first, each field a one-row switch; the skills page has no
  Recent group (SK-AN) and the form no recent skills or medicines; from five jobs the three most used
  lead each page as Favourites (SK-AY); the medicine search shows names only and Aspirin's
  indications are its own; a logged scenario goes back to What next, marked logged; the
  guideline lists start folded and a search opens them (`tests/app.test.js`); SK-AI and SK-AJ: the home is Focus only (Next
  up, Recent, the menu; no totals, no switch) and each menu row opens a page that shows the saved
  or Learn next line; the skill groups start folded, show how many are chosen and the cards
  have no line icons (SK-AU), and sixteen have a realistic picture: laryngoscopy, PEEP, SGA, CPAP, IO, IV, intubation, BVM, haemorrhage control, needle chest decompression, finger thoracostomy, cricothyroidotomy, mechanical ventilation, chest seal, tracheostomy and stoma care, and PICC line (SK-AX); a scenario's entry leaves out situational techniques (SK-AU); no clinical desk; Additional notes sync, are checked for identifying text and
  come back on edit (`tests/skillsLog.test.js` too). Debriefs (SK-AK, `tests/skillsDebrief.test.js`,
  `tests/debriefLog.test.js`, `tests/mentoring.test.js`): a debrief the mentor wrote is in the
  mentee's log (theirs as written, the mentor's as observed), confirmed, with an ask for patient
  details and a dot on the Skills tab; adding them changes nothing shared; a new debrief from
  Mentoring has On care and Done by, the pair's headings, and is posted once, waiting for the
  mentor; deleting it asks and takes it from both; a mentor's save confirms; the mentoring card
  shows the log, Add and Change lead to the form and the mentor confirms. Guidelines used and
  Guidelines to learn (SK-AL): both fold with a count; "Add to learn" and an "Add note" box on a used one, or any one
  to learn only from its search; saving keeps both lists and puts those to learn in Learn next; a
  verbal scenario's struggled guidelines start the list; a debrief keeps both and its Mentoring card
  shows both, its buttons adding those to learn to either Learn next; saving a debrief puts new
  ones in both people's Learn next (AC-H, `tests/skillsDebrief.test.js`). No Role field; the
  medicines and doses follow Settings › ATP you're studying to; "Working under supervision"
  shows the steps and a Graduate or Supervised entry from before counts as on (AC-J,
  `tests/skillsLog.test.js`, `tests/skillsTab.test.js`). A guideline page lists the verbal scenarios that use it, three
  then "n more" (AC-F, `tests/app.test.js`). Form changes (SK-AQ): every typed note is one
  "Add note" box; the complaint is one box, "Working impression"; a medicine's indication
  sits under its name with the guidelines' arrow; Find a medicine and both guideline searches open
  as pages; "Lesson for the team?" syncs. A second person on a Job (SK-AR,
  `tests/skillsShared.test.js`, `tests/sharedJobs.test.js`): found by name among linked people or
  by whole email, with a sign-up link for someone not on the app; saving offers them their copy
  (skills mirrored, never the patient); taking them off takes the offer back; an offer shows on
  the Skills home with a dot, opens in the form to check, and is added on saving or turned down,
  never offered back. One form (SK-AS, `tests/skillsDebrief.test.js`, `tests/skillsShared.test.js`):
  every entry has Memorable quotes, opened with + Memorable quote (SK-CF), listed together on their own page (SK-BW);
  the log form is one white sheet that slides up and down, with a button to add each thing (SK-CB, `tests/sheetSlide.test.js`), with no outlines (SK-CE), a section for each kind of thing done, all open and all folding (SK-CJ);
  an empty entry is dropped, Close and Back ask about one with something in it, and pulling the form down keeps a draft (SK-CJ, `tests/leaveForm.test.js`);
  a note's box slides up above the keyboard when its button is tapped (SK-CC, `tests/aboveKeyboard.test.js`);
  every Job has a Debrief section, folded at first, which can be saved alone (SK-AT); its "Share
  with" switch, off at first, gives the same form as Mentoring's "+ Add a debrief"; with a mentor
  or mentee it is saved as their debrief, with anyone else it travels with the offered job; not
  shared, it stays in the writer's log. The search lists those confirmed on your shift colour, and anyone found by email before (SK-CL). Database rules: `npm run check:schema`. By hand on a phone: the screens
  look right.
- **Clear of the keyboard (MO-L, `tests/aboveKeyboard.test.js`, `tests/app.test.js`):** any box to write in that the phone's
  keyboard covers slides up once, then stays while you type or scroll; searches, sign-in boxes, codes and dates are left alone; the
  comment panel sits above the keyboard, with Cancel and Save in sight. By hand on a phone: an iPhone and an Android.
- **The demo and accounts (GA-L, `tests/demoAccountAsk.test.js`):** Learn next and saving a log entry ask for an account; an
  entry typed first waits for the new account. **A removed mentoring link (SK-BU, `tests/skillsDebrief.test.js`):** its debriefs go,
  the jobs stay whole and open as Jobs. **Who a run is for (CS-H, `tests/accountSignIn.test.js`)** can be chosen first.
- **Locked entries (feature 51, SK-CQ, `tests/skillsLock.test.js`, `tests/entryLock.test.js`):** 24 hours after its first save an entry opens as a
  page to read, with Delete; a form left open saves once, up to an hour late; later changes are shown to copy; a shared job locks for everyone at
  once, with no late change offered; one added late leaves only patient details and private notes open, for a day.
- **Linked jobs (SK-BX, SK-BY, `tests/skillsLinked.test.js`):** the other person's change is offered, checked in the form, and taken or left;
  a change here is offered to them; a supervisor who added the job has confirmed it; a debrief from a link since removed arrives, and says so
  with a dot until Open or OK (SK-CH, `tests/skillsDebrief.test.js`). Once added, both people's later changes, notes and all, are put together when taken; private notes are never sent (SK-CO).
- **Shift colours (SK-CL, `tests/manager.test.js`):** the manager page's Shift colours has Confirm, Not right and Take back. In Settings someone confirmed can confirm a
  colleague by their whole email (SK-CN, `tests/shiftColour.test.js`).
- **Accepting a job in one tap (feature 55, `tests/skillsShared.test.js`, `tests/jobNotices.test.js`):** "Add to my log" on the Skills card adds it as it was logged, with
  no form, leaving an unfinished entry alone. The same on an Android notification opens nothing; the job is in the log when the app next opens.
- **Job notifications (feature 41, `tests/notices.test.js`):** a switch for each kind in Settings (NT-D); the reminder and they leave each other on;
  signing out takes the phone off and ends the browser's own, with no signal too (NT-E, `tests/signOutPush.test.js`). By hand: one arrives, and a tap opens Skills; a mentor's new debrief tells the mentee (NT-C).
- **Custom verbal scenarios (feature 36, `docs/custom-scenarios.md`):** for an
  account, Verbal scenarios has + Write your own: the editors' form; saving needs "It's made up"
  ticked and every box, saves to `custom_scenarios` (Suggest it for the bank as ticked) and opens
  the scenario to run, with its "Your own scenario" card; Your own (n) lists it and a scenario
  someone ran with you (read by id); its writer deletes it after asking (`tests/customScenarios.test.js`,
  `tests/accountSignIn.test.js`). Editor page: Suggested by staff
  lists those waiting; one opens filled in, needs a level, and Add to the bank saves
  `scenario|<same id>` with its levels and marks it added; Not for the bank asks, then marks it
  declined (`tests/editor.test.js`). Database rules: `npm run check:schema`. By hand on a phone:
  the screens look right.
- **Scenario runs for someone else (feature 58, `tests/runOffers.test.js`):** Save this run to › Someone else opens a search (names, or a whole email) and Save sends
  the run as a request; a mentee's still saves straight away. With no signal it is kept and goes later; one refused stays with why, Try again and Delete. Sent, waiting
  for an answer never shows the score; Withdraw asks first. The learner has a dot on Activities and a card with the score: Add to my record (a scenario someone wrote
  then opens) or No thanks, asked first; one no longer waiting says nothing was added. Database rules: `npm run check:schema`. By hand: the notification says only
  who, a tap opens Verbal scenarios, and with that already open the card appears by itself.
- Back (NV-R): from every screen the phone's Back returns to the one before; it closes a search
  page, question box or comment panel first, and is End during a round, wherever it was started from, as is
  "‹ Back" at the top (NV-T, `tests/roundBack.test.js`): End's question shows in the bar at the foot and nothing
  moves, and a round opened from a guideline ends back on it.
- The bar at the foot of a round (NV-X, `tests/roundBar.test.js`): the main button is in one place at every step of all five, greyed
  until it can be used; a second tap there skips no step; End is never where Next was. On a finish screen "‹ Medicine test" goes
  to the start screen, and Back from there to Activities (NV-Y). By hand: nothing at the foot of a page is out of reach.
- In a real Chrome (feature 47, `tests/inChrome.test.js`): accessibility, tap areas, layout shift, tap speed and 320 px width, against the
  targets in `docs/ux-principles.md`, which lists what is left to check by eye.
- Unfinished rounds (feature 42, `docs/unfinished-rounds.md`, `tests/keptRounds.test.js`): each of the four kinds is kept from
  its first answer, comes back at the same question after a reload, waits after Keep for later, shows on its row in
  Activities, asks before a new one, and goes after 7 days or an update. By hand: close the app on a phone part way
  through a round, and open it again.
- Focus and reading out (F18, `src/keepFocus.js`, `tests/keepFocus.test.js`): after a redraw the focus is on the
  same control, else on the result, the next question or the title; new results and messages are read out.
- Settings, the name and Privacy and data (F23, `tests/myAccount.test.js`): Change password needs the one now; Download my data gives one
  page with everything or none; Delete my account names who shares the mentoring, needs DELETE typed, and clears
  this phone of that account only. The partner can save the record on Mentoring for 30 days.
- Small fixes (F9, F17, F21, F25 to F27, F39: `tests/smallFixes.test.js`, `tests/security.test.js`, `tests/drawUp.test.js`).
- The owner's phone tests of 25 Dec 2026 (GD-46, SK-BN to SK-BT, NV-U, DD-AC, MS-AL): `tests/crewToday.test.js`,
  `tests/skillsShared.test.js`, `tests/skillsTab.test.js`, `tests/skillPeople.test.js`, `tests/roundBack.test.js`, `tests/app.test.js`.
- **Who is working (feature 57, `tests/crewShift.test.js`, `tests/skillsShared.test.js`, `tests/lastName.test.js`, `supabase/check-schema.mjs`):** the
  search for people on a job is titled with the shift at the job's time and lists it first, the rest folded by colour; everyone's confirmed
  colour shows as a dot and a word; the first person's button is solid, then pale; someone not confirmed gets no names by colour. Names have
  two boxes; an account with one name is asked for the last, and Settings changes it (SK-CW, SK-CX).
