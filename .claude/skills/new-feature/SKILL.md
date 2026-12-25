---
name: new-feature
description: Build a new feature or a change to one in the CPGstudy repo, from the owner's request to the hand-off. Use for any feature, improvement or behaviour change that is not a UX plan phase (that is ux-phase), a content-only edit or a small change (CLAUDE.md).
---

# Build a feature

First run `node scripts/session-start.js`, straight after cloning, unless a "Session start:" line has
already appeared in this chat: it runs `npm ci` and brings `dev` up to date with `main`. If it
reports a problem, fix that first (CLAUDE.md).

## 1. Find out (quietly, no narration)

1. Read plan section 13 ("Next" and open questions) and, if the feature exists, its `docs/` file.
   A new feature's number is the next one in plan 8.1.
2. Find the code it touches with grep, not whole files. Check the request does not clash with a
   Decisions list; if it does, that clash is a question for the owner. Go down `docs/ux-principles.md` too.
3. Note anything that changes tables the live app uses: that waits for the owner (CLAUDE.md).

## 2. Ask once, then build

- List every choice only the owner can make for the whole feature and ask them **all in one
  message** (one AskUserQuestion call, up to 4 questions; a second only if there are more), with
  the full text of every option and the recommended one first. No question where there is no
  real choice.
- A new look: show 2 or 3 pictures of it with the question and build only the one the owner picks.
- After the answers, build without stopping. Anything new only the owner could decide: pick the
  option closest to their answers, say so in the reply and record it as a decision.

## 3. Build in small pushes

- Tests first for anything with logic: a pure function gets a unit test, a screen change a
  behaviour check in `tests/app.test.js` (jsdom, fake Supabase). A bug fix starts with a test
  that fails.
- Code follows style guide section 10. A new `src/` file goes into `version.json`.
- While building, run only the tests you are working on: `node --test tests/<name>.test.js`
  (`--test-name-pattern <text>` for one test). Run the full `npm run check` once per push.
- A screen change: look once with
  `node scripts/screenshots.js shoot /tmp/shots name=hash!click@scroll` and Read a light and a
  dark picture. Screenshots go to the owner only if asked.
- After each working piece: `npm run check`, a changelog line (at most two lines, under
  "Unreleased"), commit with the session's attribution lines, push to `dev`.

## 4. Finish

- The feature's `docs/` file (new: how it works, then a Decisions list) with the owner's words
  for each decision (the skills log's go in `docs/skills-log-decisions.md`); the README list gains a new doc.
- Plan: the feature in 8.1, open questions out of 8.3, owner steps in 8.4, section 13 updated
  ("on `dev`, waiting for the owner on the preview"); `docs/behaviour-checklist.md` gains the
  new behaviour. Replace stale text rather than adding to it.
- Go down `docs/ux-principles.md` again on the preview: fix a "no", or record it as a decision.
- Check the `checks` run on `dev` passed (`gh run list --repo Dklapaukh/CPGstudy --branch dev`).
- Reply briefly: what changed, what to try on the preview, the 8.4 items that are new or due
  with exact steps, and a ready-to-paste prompt for the next chat if there is a next step on another
  topic, naming only the sections and files it needs.
- Never merge into `main` unless the owner says "release" (notes-only changes: CLAUDE.md).
