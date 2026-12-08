# Instructions for Claude

- **Work on `dev`; `main` is the live app.** Push every change to the `dev` branch yourself,
  without asking (owner, 8 Dec 2026; replaces "push straight to `main`" of 14 Nov). Once its
  checks pass it is published as the preview at https://dklapaukh.github.io/CPGstudy/preview/
  (its own saved data on the phone, a "Preview" label; it uses the live Supabase). Users see
  nothing until the owner says "release": then merge `dev` into `main` (which goes live once
  `checks.yml` passes) and turn the changelog's "Unreleased" heading into "Release <date>".
  - Start each session with `git merge origin/main` on `dev`: content edits (edits-sync) and the
    daily PDF check's pull requests still go to `main`.
  - Straight to `main` only for an urgent fix for something broken for users (then merge `main`
    into `dev`) or a change to the publishing set-up itself.
  - A database change the live app would notice (changing tables it uses) is not tested on the
    live Supabase from the preview: raise it with the owner first. New tables are fine.
  - UX plan Phases 2 to 6 (plan section 14): the owner reviews them on the preview instead of
    screenshots.
  - Run each UX plan phase with the `ux-phase` skill (`.claude/skills/ux-phase/SKILL.md`): all
    of a phase's design questions are asked at its start, in one message.
- Before each push: `npm run check` must pass (formatting, lint, tests), and add an entry of at
  most two lines at the top of `CHANGELOG.md` (on `dev`, under the "Unreleased" heading).
- Read only the top of `CHANGELOG.md` (the newest entries); older history is in git.
- Working rules, open questions and next steps live in `NZCPG_study_app_improvement_plan.md`
  (section 0 rules, section 8 open items, section 13 where things stand). Code follows its
  section 10.
- Feature detail is in `docs/`, one file per feature, with its decisions at the end: read only
  the one the task needs.
- Never read `content/guidelines.js` whole: it is about 1.3 MB of guideline data. Use
  `npm run -s guideline -- <number>` (`--heading <text>`, `--headings`, `--find <phrase>`, `--list`).
- When giving the owner options, show the full text of every option.
- Before writing or changing scenarios, read its editors' grades: `npm run -s scenario -- <id>` prints
  one scenario as learners see it with its reviews (`--list` for all); the whole record is
  `content/scenario-reviews.yaml`.
- Set up with `npm ci` (the lock file is committed).
