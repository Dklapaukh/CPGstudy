# Security

The app holds no patient data, but it may come to hold staff details and documents the service
does not want found easily. This page lists what keeps them safe. Most of it is done with or
just after the Supabase move (`docs/supabase.md`, done 5 Dec 2026); tick items off here as they
are done.

## Why the move matters

The app's files (GitHub Pages) and the repo are public: anyone can read every file, and
`noindex` only keeps a page out of search results. Before the move, a passcode kept in plain text
in the Sheet was full access to its tracker; Supabase sign-in and row level security (RLS) are
what make private data possible.

## Checklist

**Can be done now (owner, by hand)**

- [x] MFA on GitHub, Supabase and Google (owner, 8 Dec 2026).
- [x] Protect `main` on GitHub: no force-push or deletion (ruleset, owner, 8 Dec 2026).
- [x] Secret scanning and push protection (owner, 8 Dec 2026).
- [ ] Nothing private ever goes into the repo or `content/`: staff details and service
      documents live only behind sign-in. A private repo does not help, since Pages stays
      public.

**Part of the Supabase move (Claude)**

- [x] RLS on every table: people read and change only their own data; managers and mentors only
      those assigned to them, read only; only editors change content.
- [x] Run Supabase's Security Advisor before switching over; no table without RLS (5 Dec 2026).
- [x] The `service_role` key and database password never in the repo or the app.
- Dropped: Microsoft work sign-in (SB-G, 5 Dec 2026); everyone uses email or Google.

**After the move (Claude)**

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
- [ ] Pro plan for daily backups once people rely on it.
- [ ] Know who to tell, and how, if data gets out.

## Turning on MFA

**What it is.** MFA (multi-factor authentication, also called 2-step verification or two-factor)
means signing in needs your password **and** something only you have, usually your phone. If
someone steals or guesses your password, they still cannot get in. It matters here because
whoever gets into your GitHub can change the app on every phone, and whoever gets into your
Supabase account can read everyone's progress.

**Before you start.** Put an authenticator app on your phone: Microsoft Authenticator or Google
Authenticator (free; use one for everything). Each site shows a square barcode (QR code); the app
scans it and from then on shows a 6-digit code that changes every 30 seconds. When signing in,
type the code after your password. Some sites offer a **passkey** instead (your phone's face or
fingerprint unlock); that is just as good and quicker.

**Recovery codes.** Every site gives you a list of one-time backup codes when you turn MFA on.
They are the only way in if you lose your phone. Save them somewhere safe that is not your phone
(a password manager, or printed and kept at home). Menu names below may differ slightly; look for
"Security", "Two-factor" or "2-Step Verification".

1. **GitHub** (most important): top-right picture > Settings > Password and authentication >
   Enable two-factor authentication. Choose "Authenticator app", scan the code, type the 6
   digits, then download the recovery codes. GitHub may also offer a passkey; add it too.
2. **Google** (the account that owns the Sheet, kept as a backup): go to
   <https://myaccount.google.com/security> > 2-Step Verification > Get started. Add the
   authenticator app ("Authenticator") rather than text messages, which can be intercepted.
   Save the backup codes from the same page.
3. **Supabase**: your account menu > Account preferences > Security > add an authenticator app.

**Protect `main` on GitHub** (stops anyone, or a mistake, deleting or overwriting the app's
history): on <https://github.com/Dklapaukh/CPGstudy> > Settings > Rules > Rulesets > New ruleset

> New branch ruleset. Name it "protect main", Enforcement status "Active", Target branches > Add
> target > Include default branch. Tick **Restrict deletions** and **Block force pushes** only
> (leave "Require a pull request" off, so Claude can keep pushing updates). Press Create.

**Secret scanning** (warns if a password or key is ever pushed): Settings > Code security (or
Advanced Security) > turn on Secret scanning and Push protection. Free for public repos.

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
GitHub Pages cannot send headers, so the policy is a `<meta>` tag; `frame-ancestors` (stopping
other sites showing the app in a frame) only works as a header and is not set.

`tests/security.test.js` checks every page has the policy before anything it loads, that it is
the same everywhere, and that no page or `src/` file uses inline scripts, `on…=` handlers,
`javascript:` links or `eval`. A new outside address (another service) must be added to
the policy in every page, or the browser blocks it.

## Accepted risks

- **Account pre-takeover** (review, 6 Dec 2026, SEC-B). With "Confirm email" off, someone can
  make an email and password account under another person's address. If that person later signs
  in with Google, Supabase joins the two accounts and the first password still works, so the
  stranger can read and change their progress. Ends when "Confirm email" is on (F7, ready on `dev`). Until then: revisit (turn on
  "Confirm email" with an email service, or Google only) if it starts to earn. To see accounts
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
