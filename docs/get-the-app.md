# Get the app (feature 40, planned)

One button that installs the app from its website, so it feels like downloading an app. Built before
the release (GA-C), at the new address with the new name and logo (feature 39): an iPhone copies the name, icon and address when the app is added, so earlier installs keep the old ones.

## The flow

- A first visit still lands on the demo.
- **Android and computers:** Make an account, then a "Get the app" screen with one Install button (the
  browser's `beforeinstallprompt`), which the person confirms. A browser without it shows its menu steps.
- **iPhone and iPad:** "Get the app" comes before sign-up, with a picture guide to the current Safari steps:
  Apple gives websites no install button, and Safari and the installed app do not share a sign-in. The
  installed app opens on the demo with Make an account.
- **Inside Facebook, Instagram and similar:** say to open the page in Safari or Chrome.
- "Not now" always works; the button stays in Settings and hides once the app is installed.
- Words: "Get the app" or "Install", not "Download".

## Building it

- One install guide only: replace the iPhone prompt in `src/pushSetup.js` and `src/views/reminderView.js`.
- Add tests, then a short check for the owner on a real iPhone and Android, with Google sign-in from the
  installed app.

## Decisions

- GA-A (owner, 24 Dec 2026): wants a single-button install from the website, without the app stores.
- GA-B (Claude, confirmed by the owner 24 Dec 2026): the flow above.
- GA-C (owner, 24 Dec 2026): built before the release, not after: "redesign the demo/ sign in so that it pushes
  people to download the app as an app then we can release". Installing the preview works on a Galaxy S22.
- GA-D (owner, 24 Dec 2026): a quiet release first; shared widely only after email confirmation and backups.
- GA-E (owner, 24 Dec 2026): no iPhone to test on yet, so the iPhone guide and Google sign-in from the installed
  iPhone app are unchecked until someone with one tries them.
