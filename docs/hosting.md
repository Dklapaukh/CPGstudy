# Hosting

- The app is a folder of plain files. `scripts/build-site.js` makes it: only the files the app
  uses, with a build number (`docs/content-updates.md`).
- `checks.yml` publishes it to Cloudflare once its checks pass: `main` is the live app (`study-app`)
  and `dev` the preview (`study-app-preview`), at https://uptoscratch.org.nz
  and https://preview.uptoscratch.org.nz, each with its own saved data on the phone and its own database (`docs/supabase.md`, "The test database"). `wrangler.jsonc` names the two; `_headers` holds the security headers.
- GitHub needs two things saved (Settings › Secrets and variables › Actions): the variable
  `CLOUDFLARE_ACCOUNT_ID` and the secret `CLOUDFLARE_API_TOKEN`. Without the first, nothing goes to
  Cloudflare. Both were saved 24 Dec 2026.
- Cloudflare is the only place it is published. The old site on GitHub Pages is off (HO-I): the owner
  unpublished it on 29 Dec 2026, and its address was checked the same day and shows "not found". Its workflow jobs are in git
  history before 29 Dec 2026.
- **Going back after a bad release:** Cloudflare › Workers › study-app › Deployments, choose the last
  good one, Roll back; phones follow, as they take any different build. Pause `edits-sync` and
  `pdf-check` on GitHub's Actions tab first. Do not undo it on `main`: `sync-dev` would carry the undo
  into `dev`.

## Decisions

- HO-A (owner, 23 Dec 2026): the app gets an address of its own, bought from Cloudflare.
- HO-B (owner, 23 Dec 2026: "We dont need that there's only one person currently using the app
  regularly and j can tell her"): the old address is not kept up and has no moving banner.
- HO-F (Claude, 24 Dec 2026): the repository goes private straight after the release, not before:
  going private switches GitHub Pages off, and with it the live app at the old address. Confirmed by the owner, 24 Dec 2026.
  Replaced by HO-H.
- HO-H (owner, 27 Dec 2026): the repository stays public.
- HO-I (owner, 29 Dec 2026): the old site, https://dklapaukh.github.io/CPGstudy/, is switched off with no
  redirect: no one uses it, and any patient details saved there are copied or not needed.
- HO-C (Claude, 23 Dec 2026): search engines are asked to leave the app out (`noindex`).
- HO-G (Claude, 24 Dec 2026): Cloudflare adds a visitor-counting script (Web Analytics) to every page by itself. The app's
  rules blocked it; `no-transform` in `_headers` stops it being added.
- HO-D (owner, 24 Dec 2026): the address is `uptoscratch.org.nz`, bought 24 Dec.
- HO-E (owner, 24 Dec 2026): the app becomes "Up to Scratch", with a new logo (`docs/logo.md`); the rest of its look stays.
