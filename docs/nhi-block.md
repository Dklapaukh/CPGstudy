# No NHI numbers

Feature 53 (owner, 27 Dec 2026: "Can we force no NHIs"). Text with an NHI number (a New Zealand patient's
health number) is never saved or sent.

## How it works

- **The pop-up:** "This looks like an NHI number. Take it out to save.", the number found, and one button, "Go back and take it
  out", which goes to the box with the number selected. Everything else typed stays. There is no "Save anyway".
- **What counts:** ABC1234 and the newer ABC12DE, in capitals or not, with no letter or digit on either side. An NHI has no I or O.
  Not a month and year (Dec2026), nor two digits and a unit (TXA10mg; mg, ml, kg, mm, cm, hr). All in capitals, ABC12MG counts as an NHI
  unless it starts TXA or GTN. Anything else of that shape is stopped too, such as CPG2026: with a space it is not.
- **Where:** the log form with your own part of a locked entry and debriefs; guideline notes and comments on a point, "Report a mistake"
  from one too; every Mentoring form; a verbal scenario's Finish form; Write your own; and what editors save on the editor page.
- **Guideline notes** save as they are typed, so the note is kept without the number ("Kept without the NHI number") and the
  pop-up comes on leaving the box. Leaving the guideline is never held up.
- **Half-written forms** kept on the phone (`src/keptDrafts.js`) are kept without the number.
- **The database** refuses it too, in entries, shared jobs, Mentoring items and written scenarios (`private.refuse_nhi`), so a phone
  with an older app can't save one: the entry stays on that phone, named in the "not saved" warning. It looks only at text
  being added or changed. The editors' `edits` table is checked by the app alone.
- "ABC 1234", with a space or dash, is asked about, not stopped, on the log form only, with the rest of the identifying-text check
  (SK-AD, `docs/skills-log.md`).

`src/nhiCheck.js` holds the rule and `src/nhiBlock.js` the pop-up. The database has its own copy of the rule in `supabase/schema.sql`;
`tests/nhiCheck.test.js` gives both the same examples. `tests/nhiBlock.test.js` tries each form.

## Decisions

- NH-A (owner, 27 Dec 2026, option A): the app won't save or send the text until the NHI is out; the rest of the entry stays; no "Save
  anyway". Rejected: B, also emptying the box; C, deleting the entry and locking the app. Replaces asking (SK-AD) for NHIs only.
- NH-B (owner, 27 Dec 2026, "Yes, everywhere"): the database refuses them too. Rejected: only what others see; the app only.
- NH-C (owner, 27 Dec 2026, "Save it without the NHI"): leaving a guideline with one in the note saves the rest. Rejected: staying on the page;
  dropping what was typed after it.
- NH-D (owner, 27 Dec 2026): nothing already saved is searched or cleaned: "There are no NHIs currently as the log form hasn't been
  used on any real jobs yet so any content present is from testing".
- NH-E (Claude, 27 Dec 2026): the pop-up shows the number it found, as it may be in a folded section. A link's address in Mentoring is
  not checked. The editor page is included, as anyone can read an edit.
- NH-F (Claude, 27 Dec 2026): "Never block the task" (UX principle 2) gives way here to the owner's choice (NH-A).
