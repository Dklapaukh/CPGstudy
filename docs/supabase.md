# Moving to Supabase (planned, not built)

The owner chose Supabase as the new backend (plan 8.3 item 3, Option C; 29 Nov 2026). Nothing is
built yet. This page says how it will work, in plain words, and the steps.

## How it works now and after

**Now:** the app (files on GitHub Pages) → a small Apps Script program that checks the passcode
→ the Google Sheet, which holds every tracker's data. Anyone with a passcode can read and change
that tracker.

**After:** the app stays on GitHub Pages and looks the same. Supabase replaces both the Apps
Script and the Sheet:

- **Auth** (sign-in) works out who someone is. It can hand sign-in to Microsoft, so people use
  their normal work login (and its MFA), or it can sign people in by email.
- **Database:** tables, like the Sheet's tabs, but faster and stricter (Postgres).
- **Row level security (RLS):** rules kept inside the database, such as "you can only read and
  change your own progress" and "a mentor can read their mentees' progress". They replace the
  passcode check. The app's key is public on purpose; RLS is what keeps data private.

When someone signs in, Supabase gives the app a signed pass (a token). The app sends it with
every request and the database checks its rules against it.

Terms: the **backend** is everything behind the app (here Supabase). **Microsoft Entra ID**
(once called Azure AD) is Microsoft's sign-in service; letting people use their work login is
**single sign-on (SSO)**. An **app registration** tells Microsoft the app exists.

## What changes in the app

- The passcode screen becomes a sign-in screen. The demo stays for visitors who are not signed
  in.
- `src/api.js` and `src/sync.js` talk to Supabase instead of the Apps Script. The screens, the
  extra entries and the merge rules stay the same, so most of the app does not change.
- The manager and editor pages sign in the same way; who is a manager or editor is a table
  instead of a Sheet tab.
- **Mentors** (SB-C, SB-E): a mentor can see where each mentee is up to, read only, using the
  manager page's tables for their mentees. A mentee can add their mentor in Settings (by the
  mentor's email) and remove them, and managers can assign mentors on the manager page.
- **Sign-in** (SB-D): Microsoft work accounts, plus an emailed code or link for anyone else
  (needs an email-sending service such as Resend or Brevo, usually with a domain of our own). If
  work IT must approve the Microsoft sign-in, email only, since approval would likely take too
  long.
- **Days off:** the roster becomes each person's own (today it is shared by a tracker).

## Carrying the history across (SB-B)

Every tracker's data and History rows are copied from the Sheet into Supabase by a script. The
first time someone signs in, the app asks "Do you have an old passcode?"; entering it copies that
tracker's progress into their account. A tracker shared by several people can be claimed by each
of them, and each gets a copy. The Sheet is kept, unchanged, as a backup for at least a month.

## Staying awake and costs

A Free project is paused after a week with too little database use; a paused project keeps its
data and can be restored. Daily study use should be enough, and the daily PDF check (GitHub
Actions) will also read the database once a day. If people come to rely on it, the Pro plan
(US$25 a month in Nov 2026) is never paused and adds daily backups.

Sign-in by email needs an email-sending service: Supabase's built-in one is for testing only (a
couple of emails an hour, to the project's own team). Microsoft or Google sign-in sends no email.

## Checking whether work IT must approve Microsoft sign-in

Many organisations stop staff approving apps themselves. The quickest check is to ask IT:

> "I'd like staff to sign in to a study app (CPG study app) with their work Microsoft account.
> It asks only for sign-in, name and email (openid, profile, email). Can staff consent to it
> themselves, or does it need admin consent? If it needs admin consent, could you grant it?"

The other way is to try it: once the app registration exists (step 2 below), open the sign-in
with a work account. Seeing "Permissions requested" with Accept means staff can consent; "Need
admin approval" means IT must approve. Either way nothing breaks: personal accounts can be the
fallback.

## Progress

- 4 Dec 2026: the owner turned on MFA for GitHub and Google, and created the Supabase project
  `cpg-study-app` (Sydney; address and publishable key in `src/constants.js`). Next: the
  Microsoft app registration, to test work sign-in (SB-F) on the test page
  <https://dklapaukh.github.io/CPGstudy/signin-test.html> (`src/supabase/signinTest.js`; not part
  of the app, deleted once the real sign-in screen exists). The Microsoft app is registered as
  multitenant ("any organizational directory") from the owner's own Azure account; the Supabase
  Azure Tenant URL is left blank for the test, then set to the work tenant.

## Steps

**Owner, before NZ:** ask IT the question above.

**Owner, back in NZ (about 1 hour, Claude gives each click):**

0. **Lock the doors first (about 15 minutes):** turn on MFA for GitHub and Google, and protect
   `main` on GitHub. What MFA is and every click are in `docs/security.md`, "Turning on MFA".
1. Create a free Supabase account and a project (region: Sydney, the nearest), and turn on MFA
   for the Supabase account straight away (`docs/security.md`). Send Claude the project URL and
   the publishable (anon) key; these are safe to share. Never share the `service_role` key or
   the database password.
2. For Microsoft sign-in: create a free Azure account (it asks for MFA as you set it up), register
   the app in Microsoft Entra ID, make a client secret and paste the client ID and secret into
   Supabase (Authentication > Providers > Azure). Limit sign-in to the work organisation's tenant.
3. Paste the database set-up file Claude writes (`supabase/schema.sql`) into Supabase's SQL
   Editor and press Run.
4. Download the Sheet's tabs as CSV files for the copy script.

**Claude:** the tables and RLS rules, the sign-in screen, switching sync over, the copy script,
the "old passcode" step, the manager, editor and mentor pages, tests with a test project, and
the Security Advisor check. Then the owner tests on their phone, and the switch-over follows.

## Decisions

- SB-A (owner, 29 Nov 2026): move the backend to Supabase (plan 8.3 item 3, Option C).
- SB-B (owner, 29 Nov 2026): all current history carries over.
- SB-C (owner, 29 Nov 2026): mentors can see where their mentees are up to, read only, through
  the manager page; accounts are personal (no shared trackers).
- SB-D (owner, 29 Nov 2026): sign-in is Option C, Microsoft work accounts plus an emailed code or
  link; if IT approval is needed, Option D, email only.
- SB-E (owner, 29 Nov 2026): mentee and mentor are linked both ways: the mentee adds their mentor
  in Settings, and managers can assign mentors.
- SB-F (owner, 4 Dec 2026): work IT has not replied, so try Microsoft sign-in with a work account
  as soon as the app registration exists; if it says "Need admin approval", switch to email only
  (SB-D).
