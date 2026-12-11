# Instructions for Claude

- **Work on `dev`; `main` is the live app.** Push every change to the `dev` branch yourself,
  without asking. Once its checks pass it is published as the preview at
  https://dklapaukh.github.io/CPGstudy/preview/ (its own saved data on the phone, a "Preview" label; it uses the live Supabase). Users see
  nothing until the owner says "release": then merge `dev` into `main` (which goes live once
  `checks.yml` passes) and turn the changelog's "Unreleased" heading into "Release <date>".
  - Start each session with `git merge origin/main` on `dev` (content edits and PDF updates go
    to `main`). Once `sync-dev.yml` is on `main` it does this; then merge by hand only if its last
    run failed (`gh run list --repo Dklapaukh/CPGstudy --workflow sync-dev.yml --limit 1`).
  - Straight to `main` only for an urgent fix for something broken for users (then merge `main`
    into `dev`) or a change to the publishing set-up itself.
  - A database change the live app would notice (changing tables it uses) is not tested on the
    live Supabase from the preview: raise it with the owner first. New tables are fine.
  - Run each UX plan phase with the `ux-phase` skill (`.claude/skills/ux-phase/SKILL.md`): all
    of a phase's design questions are asked at its start, in one message. The motion rules and
    the record of the finished UX plan are in `docs/motion.md`.
- Before each push: `npm run check` must pass (formatting, lint, tests), and add an entry of at
  most two lines at the top of `CHANGELOG.md` (on `dev`, under the "Unreleased" heading).
- Read only the top of `CHANGELOG.md` (the newest entries); older history is in git.
- Working rules, open questions and next steps live in `NZCPG_study_app_improvement_plan.md`
  (section 0 rules, section 8 open items, section 13 now, next and open questions). Code follows its
  section 10.
- Feature detail is in `docs/`, one file per feature, with its decisions at the end: read only
  the one the task needs.
- Never read `content/guidelines.js` whole: it is about 1.3 MB of guideline data. Use
  `npm run -s guideline -- <number>` (`--heading <text>`, `--headings`, `--find <phrase>`, `--list`).
- When giving the owner options, show the full text of every option.
- The owner rarely opens the repo: anything they must do goes in plan 8.4, and the end of each
  chat lists in the chat the 8.4 items that are new or now due, with exact steps.
- Before writing or changing scenarios, read its editors' grades: `npm run -s scenario -- <id>` prints
  one scenario as learners see it with its reviews (`--list` for all); the whole record is
  `content/scenario-reviews.yaml`.
- Set up with `npm ci` (the lock file is committed).
