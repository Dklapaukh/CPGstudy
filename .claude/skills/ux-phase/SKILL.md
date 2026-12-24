---
name: ux-phase
description: Run one phase of a UX plan in the CPGstudy repo, from set-up to the hand-off prompt. Use when asked to continue a UX plan or do Phase N.
---

# Run a UX plan phase

The phase number comes from the request (`/ux-phase 4`) or from plan section 13 ("Phase N next").
A UX plan under way lists its phases and items as an open item in plan section 8 (8.5 or its own
item). The first UX plan (feature 28, 23 items in six phases) is finished; its record and the
motion rules are in `docs/motion.md`, "The UX plan".

## 1. Set up (quietly, no narration)

1. `node scripts/session-start.js`, unless a "Session start:" line has already appeared (CLAUDE.md).
2. Read the phase's items where the plan lists them (section 8) and section 13's Now and Next.
   Read only the `docs/` files the items touch, and `docs/motion.md` always (motion rules).
3. Find the code for each item (grep, not whole files) and check each finding still holds
   and does not clash with a Decisions list. Drop or reword items that no longer apply.

## 2. Ask once, then build

- List every design choice in the whole phase and ask them **all in one message** (one
  AskUserQuestion call, up to 4 questions; a second call only if there are more), with the full
  text of every option and the recommended one first. Items with no real choice are not asked.
- After the answers, build without stopping. If something new comes up that only the owner can
  decide, pick the option closest to their answers, say so in the reply, and record it.

## 3. Build each item

- Follow style guide section 10 and `docs/motion.md`: `--motion-*` timings, the single
  reduced-motion rule, `markJustChanged` / `justChangedClass` for animating across redraws,
  transitions for changes on the same element. No new libraries.
- A behaviour check for each item in `tests/app.test.js` (jsdom), pure logic in unit tests.
- A new `src/` file goes into `version.json`.
- Look at the result once: `node scripts/screenshots.js shoot /tmp/shots name=hash!click@scroll`
  and Read a light and a dark picture. Screenshots go to the owner only if asked.
- Push small: after the groundwork or each item, `npm run check`, a changelog line (at most two
  lines, under "Unreleased"), commit with the session's attribution lines, push to `dev`.

## 4. Finish the phase

- Decisions (prefix as in `docs/motion.md`, or the feature's own doc) with the owner's words.
- Plan: mark items done where they are listed (section 8), update section 13's Now and Next
  ("Phase N done on `dev`, waiting for the owner on the preview; Phase N+1 next"), add the phase
  to the owner's to-do list (plan 8.4, "Before the next release"), and update
  `docs/behaviour-checklist.md`. When the last phase is live, move the plan's items out of
  section 8 into a record in the feature's doc, as `docs/motion.md` does for the first.
- Check the `checks` run on `dev` passed (`gh run list --repo Dklapaukh/CPGstudy --branch dev`).
- Reply briefly: what changed per item, what to try on the preview, and the next prompt:
  `/ux-phase N+1` plus any one-off notes for that phase.
- Never merge into `main` unless the owner says "release".
