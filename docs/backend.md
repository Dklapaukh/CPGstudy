# Retired: the Apps Script backend, demo and sign-up

The Google Apps Script backend (`backend/Code.gs`, passcodes kept in the Google Sheet) was retired
on 6 Dec 2026 (SB-O): its deployment is archived and its code, the passcode screens, `?signin=` and
`src/api.js` are removed from the app. Everyone signs in through Supabase (`docs/supabase.md`).
The Sheet is kept as a backup until at least 5 Jan 2027. How the backend worked, and how it was
redeployed, is in git history (the last commit that has `backend/Code.gs`).

What is still true: the demo (a first visit, or "Try the demo" on the sign-in screen) is kept on
the phone only and sends nothing anywhere (C8). The decisions below stay as a record.

## Decisions

- Extra entries: everything saved beyond a guideline's status and notes is an extra entry in the
  Data sheet (list in the README), so the backend never changes for a new feature. Entry fields
  stay `s`, `n`, `t`; the saved-on-phone format stays `{c, l, s, p}`.
- C2: edit times more than 5 minutes ahead of the backend's clock are cut back
  (`MAX_CLOCK_AHEAD_MS`).
- C4 (owner): passcodes stayed plain text in the Sheet (superseded by SB-A).
- C5: revisit reading the whole Data tab at about 20,000 rows or a sync over 3 seconds.
- C6 (28 Nov 2026): the lock is taken only for writes; a save reads the Data tab once and
  batches its writes; `since` trims load and save replies. A phone whose clock is more than an
  hour behind may have its edits reach other phones only when they next open the app.
- C7 (owner, 29 Nov 2026): this backend is to be replaced by Supabase (`docs/supabase.md`, SB-A);
  it stays in use, and is still redeployed, until the switch.
- C8 (owner, 29 Nov 2026): the demo saves nothing. The app never uploads its edits or keeps them
  on the phone (only its passcode, so a reload opens it fresh), and the backend's `save` writes
  nothing to the tracker labelled `demo`.
