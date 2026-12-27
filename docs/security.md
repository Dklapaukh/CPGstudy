# Security

What keeps the app and people's data safe. Patient details typed in the skills log stay on the phone; the
database holds names, email addresses and study progress, and may come to hold staff details and documents.
The app's own files are public, whatever the repository is: anyone can read them, and `noindex` only keeps
them out of search results. Sign-in and row level security (RLS) in Supabase are what keep data private.

## Checklist

**Accounts and the repo (owner)**

- [x] MFA on GitHub, Supabase and Google (owner, 8 Dec 2026).
- [x] Protect `main` on GitHub: no force-push or deletion (ruleset, owner, 8 Dec 2026).
- [x] Secret scanning and push protection (owner, 8 Dec 2026).
- [ ] Nothing private ever goes into the repo or `content/`: staff details and service
      documents live only behind sign-in. A private repo does not help, since the published
      files stay public. (Always applies.)

**Database (Claude)**

- [x] RLS on every table: people read and change only their own data; managers and mentors only
      those assigned to them, read only; only editors change content.
- [x] Run Supabase's Security Advisor before switching over; no table without RLS (5 Dec 2026).
- [x] The `service_role` key and database password never in the repo or the app.
- Dropped: Microsoft work sign-in (SB-G, 5 Dec 2026); everyone uses email or Google.

**The app (Claude)**

- [ ] Documents in a private Supabase Storage bucket with RLS per role, opened by short-lived
      signed links, never public URLs; downloaded, not shown inside the app's pages. Built with
      the first feature that stores documents (SEC-F); nothing stores any yet.
- [x] Every `innerHTML` passes typed text through `escapeHtml` (review, 11 Dec 2026, SEC-G).
- [x] A Content Security Policy in each page (11 Dec 2026, SEC-D; see below).
- [x] `npm audit` in the checks: its own `npm-audit` check, which warns but never blocks
      publishing (11 Dec 2026, SEC-E).

**Privacy (owner)**

- [ ] Staff details are personal information under the NZ Privacy Act 2020: collect only what
      is needed, and agree with the service what goes in.
- [ ] Backups: a weekly private copy, locked with the owner's passphrase (27 Dec 2026, `docs/backups.md`). A restore was
      practised on the test database (27 Dec 2026); ticked once the first copy is made (plan 8.4 item 79).
- [ ] The employer's agreement on patient details (plan 8.4 item 74).
- [ ] Know who to tell, and how, if data gets out (plan 8.4 item 75).

## Keeping the accounts locked

MFA (a second step at sign-in, from an authenticator app or passkey) is on for GitHub, Google, Supabase, Cloudflare and Resend:
whoever gets into GitHub can change the app on every phone, and whoever gets into Supabase can read
everyone's progress. Keep each site's recovery codes somewhere safe that is not your phone; they are the only
way in if you lose it. `main` cannot be deleted or force-pushed ("protect main" ruleset); the repo
stays public (HO-H), which keeps that rule on GitHub's free plan. The click-by-click steps are in this file's git history (before 25 Dec 2026).

## Content Security Policy

Each page (`index.html`, `manager.html`, `editor.html`, `mentoring.html`, `privacy.html`) starts
with the same `<meta http-equiv="Content-Security-Policy">`. It tells the browser:

- **Scripts only from the app** (`script-src 'self'`): no inline scripts, no `onclick=`-style
  handlers, no `eval`. If text ever slipped past `escapeHtml`, a script hidden in it still would
  not run, so it could not take over a signed-in session.
- **Requests only to the app and Supabase** (`connect-src`), so nothing can send data elsewhere.
- Styles and fonts from the app only (F9: the fonts are in `fonts/`), pictures from the app or
  `data:` (the page icons); no plugins (`object-src 'none'`); `<base>` and form posts only to
  the app. Signing in with Google is a page change, which the policy does not limit.

Inline styles stay allowed (`'unsafe-inline'` in `style-src`): the guideline colours, progress
bars and quiz marks are set as `style="--…"` in the markup, and a style cannot run code.
The policy is a `<meta>` tag, from when GitHub Pages published the app. What only works as a header
(`frame-ancestors`, which stops other sites showing the app in a frame, and a few more) is in `_headers`,
which Cloudflare sends.

`tests/security.test.js` checks every page has the policy before anything it loads, that it is
the same everywhere, and that no page or `src/` file uses inline scripts, `on…=` handlers,
`javascript:` links or `eval`. A new outside address (another service) must be added to
the policy in every page, or the browser blocks it.

## Accepted risks

- **Account pre-takeover** (review, 6 Dec 2026, SEC-B). With "Confirm email" off, someone can
  make an email and password account under another person's address. If that person later signs
  in with Google, Supabase joins the two accounts and the first password still works, so the
  stranger can read and change their progress. "Confirm email" is on since 27 Dec 2026 (F7). To see accounts
  with more than one way in, run in Supabase > SQL Editor:
  `select u.email, array_agg(i.provider) from auth.users u join auth.identities i on i.user_id = u.id group by u.id having count(*) > 1;`

## Decisions

- SEC-A (owner, 3 Dec 2026): security work follows the Supabase move; the "now" items can be
  done any time.
- SEC-B (owner, 6 Dec 2026): account pre-takeover is accepted for now (see Accepted risks).
- SEC-C (owner, 6 Dec 2026): the app is published by `checks.yml` only after its checks pass on
  `main` (GitHub Pages source "GitHub Actions"); pushing straight to `main` stays.
- SEC-D (Claude, 11 Dec 2026): the Content Security Policy above, as a `<meta>` tag in each page;
  inline styles stay allowed, since the markup sets colours that way and styles cannot run code.
- SEC-E (owner, 11 Dec 2026): `npm audit` "warns, doesn't block": its own check on every push and
  weekly; a problem shows as a failed check (GitHub emails the owner), and the app still publishes, since
  phones load no npm packages.
- SEC-F (owner, 11 Dec 2026): the private documents bucket is built "with the first document
  feature", with its per-role rules and short-lived download links.
- SEC-G (Claude, 11 Dec 2026): the escaping review found every typed text escaped (names, notes,
  mentoring items, comments, reviews, emails, editors' edits); guideline text comes from the
  repo and is checked by `isValidBlock`. Screens that show typed text keep an escaping test
  (`tests/mentoring.test.js`, `tests/manager.test.js`, `tests/editor.test.js`).
- SEC-H (owner, 26 Dec 2026): job notifications go only to known push services (`isPushService` in
  `supabase/functions/job-notices/webPush.js`: Google, Mozilla, Apple, Microsoft); a phone at any other address is
  forgotten. A browser with another service needs its host added there. The guideline reminder's sender has no such list yet (plan 8.9).
