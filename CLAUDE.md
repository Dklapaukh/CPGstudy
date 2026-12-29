# Instructions for Claude

- **Work on `dev`; `main` is the live app.** Push every change to the `dev` branch yourself,
  without asking. Once its checks pass it is published as the preview at
  https://preview.uptoscratch.org.nz (its own saved data on the phone, a "Preview" label, and the test database, `docs/supabase.md`). Users see
  nothing until the owner says "release": then merge `dev` into `main` (which goes live once
  `checks.yml` passes) and turn the changelog's "Unreleased" heading into "Release <date>".
  - Each session starts on an up-to-date `dev` (content edits and PDF updates go to `main`).
    **Straight after cloning, run `node scripts/session-start.js`**: it runs `npm ci` when needed,
    switches to `dev` and merges `origin/dev` and `origin/main`; its "Session start:" line says what
    it did. The SessionStart hook runs it only when the repo is there before the chat starts, not
    when it is cloned afterwards. If it reports a problem, do that part by hand. A clone opens on
    `main`, so then read this file again if `git diff origin/main dev -- CLAUDE.md` shows changes.
  - Straight to `main` only for an urgent fix for something broken for users (then merge `main`
    into `dev`) or a change to the publishing set-up itself.
  - A database change goes on the test database (`cpg-study-test`) first and is tried on the preview. On the
    live one (`cpg-study-app`) it is run only with the owner's yes, at the start of the release that needs it.
  - **Small changes** (wording, colour, spacing, moving or removing something on a screen) skip the
    `new-feature` skill, even when the owner's prompt lists more to read: grep for the code and for
    its decision in the feature's `docs/` file, and read only those parts; make the change; update
    the tests it breaks; take one screenshot; `npm run check` once; one changelog line; push. Change
    other notes only where they are now wrong. Do several small changes as one push. Anything that
    touches saved data, patient details, medicines, doses, guideline content, sharing or the
    database is not small.
  - **Notes-only changes** (nothing but `.md` files): before pushing run only `npm run format:check`
    and `npm run audit -- --quiet`. GitHub skips the tests and publishing for them (`checks.yml`), so
    there is no `checks` run to wait for. One other file in the push makes it a normal change.
    They may go straight to `main` (owner, 25 Dec 2026): commit on an up-to-date `main`, push, then merge
    `main` into `dev` and push that too. Notes about something only on `dev` stay on `dev` with it.
  - **A new look:** show the owner 2 or 3 pictures first and build only the one they pick.
  - **One chat changes the app at a time.** If `dev` has moved on from another chat's work part way
    through, stop and tell the owner.
  - Build every other feature or behaviour change with the `new-feature` skill, and each UX plan phase
    with `ux-phase` (`.claude/skills/`): all design questions are asked at the start, in one
    message. The motion rules and the record of the finished UX plan are in `docs/motion.md`.
- While building, run only the tests being worked on (`node --test tests/<name>.test.js`); the
  full `npm run check` (about 160 s) once per push. If it takes far longer, find out why.
- Before each push: `npm run check` must pass (formatting, lint, tests; notes-only changes as above), and add an entry of at
  most two lines at the top of `CHANGELOG.md` (on `dev`, under the "Unreleased" heading).
- Read only the top of `CHANGELOG.md` (the newest entries); older history is in git.
- Working rules, open questions and next steps live in `NZCPG_study_app_improvement_plan.md`
  (section 0 rules, section 8 open items, section 13 now, next and open questions). Code follows its
  section 10.
- Feature detail is in `docs/`, one file per feature, with its decisions at the end: read only
  the one the task needs. The skills log's decisions are in `docs/skills-log-decisions.md`: search
  it for the code, only when a decision is in question.
- Never read `content/guidelines.js` whole: it is about 1.3 MB of guideline data. Use
  `npm run -s guideline -- <number>` (`--heading <text>`, `--headings`, `--find <phrase>`, `--list`).
- **Decision codes are never renumbered or used again.** When a newer decision has fully replaced an older one, shorten the old one to
  "replaced by <code>"; if part of it still stands, keep that part (owner, 29 Dec 2026).
- When giving the owner options, show the full text of every option.
- The owner rarely opens the repo: anything they must do goes in plan 8.4, and the end of each
  chat lists in the chat the 8.4 items that are new or now due, with exact steps.
- Suggest a new chat when the topic changes, not for small tweaks. Its ready-to-paste prompt names
  only the sections and files that step needs.
- Before writing or changing scenarios, read its editors' grades: `npm run -s scenario -- <id>` prints
  one scenario as learners see it with its reviews (`--list` for all); the whole record is
  `content/scenario-reviews.yaml`.
