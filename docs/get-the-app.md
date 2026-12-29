# Get the app (feature 40)

One way to install the app from its website, so it feels like downloading an app. An iPhone copies the
name, icon and address when the app is added, so installs made before feature 39 keep the old ones.

## How it works

- **The demo's banner** (every tab, banner A): the icon, "Get the app, free", "Only you can see your scores" (MV-U), and "I already have an
  account"; under it "You're in the demo: nothing you mark is kept." and, once the walkthrough has been taken, "Take the tour".
- **The walkthrough** (feature 60, `docs/walkthrough.md`) is offered above the banner to newcomers ("New here?") and ends in the same Get the app, or
  Make an account once installed or after "Not now" (`openAppOffer` in `src/getTheApp.js`, `isAppOffered` in `src/installState.js`). Skipping it is not a "Not now".
- **Android and computers:** Get the app makes the account first ("Step 1 of 2"), then the Install
  screen ("Step 2 of 2") has one Install button, which opens the browser's own question. Then
  "Installing…", then "Installed". Until the browser is ready to offer it, or where it never does, the
  screen shows the steps in the browser's menu (File, Add to Dock in Safari on a Mac).
- **iPhone and iPad:** the picture guide comes before the account, as Safari and the installed app do not
  share a sign-in. The app then opens on the demo: "You've got the app. Now make your account".
- **Inside Facebook, Instagram and similar**, and in iPhone browsers other than Safari and Chrome: "Open
  this page in Safari" (Chrome on Android), with a button that copies the address.
- **After signing in**, the screen shows by itself once on a phone, unless the app is installed or "Not
  now" was ever tapped. The installed app offers notifications there instead (NT-H, `docs/notifications.md`).
- **A crewmate's sign-up link** (`?signup`) opens the guide first on an iPhone or iPad (or "Open this page
  in Safari" inside another app), then Make an account after "Not now"; elsewhere Make an account at once.
- **What the demo asks an account for (GA-L):** saving a skills-log entry, Learn next and Mentoring. Tapping one asks "… needs an
  account. Make one?" (`offerAccount` in `src/getTheApp.js`). Reading, quizzes and scenarios stay open. An entry typed on the demo is
  waiting on the Skills home after signing in with a password on the same phone; one typed in an iPhone's browser, or before
  signing in with Google, is lost.
- **"Not now"** is never followed by another ask on that phone: the banner and sign-in then offer Make an
  account. The card at the top of Settings stays until the app is installed. A browser learns
  that from the install, or on Android from the app being opened; an iPhone's Safari cannot tell, so
  there the card stays.
- The Guideline of the day reminder in an iPhone's browser has a Get the app button to the same guide.
- Words: "Get the app" or "Install", never "Download"; no mention of shift reminders.

## The iPhone and iPad steps

Safari reports its own version truthfully (`Version/27`) but its system as 18 for ever from version 26, so
only the first is read. Chrome reports the system's version. An unknown version gets the newest steps.

| Phone and browser      | Steps                                                                       |
| ---------------------- | --------------------------------------------------------------------------- |
| iPhone, Safari 27      | Three lines beside the address, Share, View More, Add to Home Screen, Add   |
| iPhone, Safari 26      | ••• beside the address, Share, View More, Add to Home Screen, Add           |
| iPhone, Safari 18      | Share in the bottom bar, Add to Home Screen, Add (no Open as Web App there) |
| iPad, Safari 26 and 27 | Share at the top, View More, Add to Home Screen, Add                        |
| iPad, Safari 18        | Share at the top, Add to Home Screen, Add                                   |
| Chrome, iOS 26 and 27  | Share beside the address, View More, Add to Home Screen, Add                |
| Chrome, iOS 18         | Share beside the address, Add to Home Screen, Add                           |

Checked 24 Dec 2026 against Apple's iPhone and iPad user guides (iOS 27) and written guides for the rest, and by the
owner on an up to date iPhone 18 (GA-J). **Not tried on a real iPad or on older iPhone software.** Safari can also be set to other layouts, so "Your Safari looks
different?" covers those. When a new Safari moves the buttons, change `guideFor` in
`src/installGuide.js` and `GUIDE_STEPS` in `src/views/getTheAppView.js`.

## Files

`src/installGuide.js` (pure rules), `src/installState.js` (what this phone answered, the browser's offer),
`src/getTheApp.js` (opening and leaving), `src/views/getTheAppView.js` and `installPictures.js` (markup).
Tests: `tests/getTheApp*.test.js`; `tests/phones.js` holds what each browser says it is.

## Decisions

- GA-A (owner, 24 Dec 2026): wants a single-button install from the website, without the app stores.
- GA-B (Claude, confirmed by the owner 24 Dec 2026): the flow above.
- GA-C (owner, 24 Dec 2026): built before the release, not after: "redesign the demo/ sign in so that it pushes
  people to download the app as an app then we can release". Installing the preview works on a Galaxy S22.
- GA-D (owner, 24 Dec 2026): a quiet release first; shared widely only after email confirmation and backups.
- GA-F (owner, 24 Dec 2026, the "Get the app design" canvas with no changes): banner A; the rat icon on these
  screens (an exception to LG-C); after "Not now", "never ask again".
- GA-G (owner, 24 Dec 2026): the Install screen once after signing in; the guide first for a crewmate's
  sign-up link on iPhone and iPad; steps by Safari's version, with their own for iPad and for Chrome;
  one guide in place of the old reminder prompt; shift reminders left out of the wording; dark mode.
- GA-H (Claude): after "Not now" the demo and sign-in offer Make an account, or an iPhone would have no way
  to one in Safari. "Step 2 of 2" and "Your account is ready" show only to someone who has just made an
  account. Other iPhone browsers (Firefox, Edge) are sent to Safari. "Your Safari looks different?" also
  says how to bring back hidden buttons, as Safari hides them while the guide is scrolled.
- GA-I (Claude): a sign-up link now also works on a phone that has only opened the demo, which it used to ignore.
- GA-J (owner, 24 Dec 2026): the computer install and the look on the owner's phone "worked well"; the iPhone test "worked
  perfectly on an up to date iPhone 18". Replaces GA-E (no iPhone to test on).
- GA-K (owner, 24 Dec 2026, "can the guideline titles be aligned to the border of the cards above them"): on the
  Guidelines tab, a section's guidelines start at the cards' edge, like the section's name. Claude: the status dot
  sits on that edge and the title follows it.
- GA-L (owner, 25 Dec 2026, option A): "reading, quizzes and scenarios stay open; saving a log entry, mentoring and Learn next ask
  them to make an account" (rejected: everything open until it closes). Claude: the log form can still be filled in, and says at
  the top that saving needs an account.
