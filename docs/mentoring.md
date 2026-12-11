# Mentoring space (feature 31)

A page of its own, `mentoring.html`, where a mentor and a mentee share one private space for
their mentoring relationship. It replaces the mentor's use of the manager page; the progress
numbers still come from the same place. Built function first; the design pass comes after the
owner has tried it (MS-J).

## How it works

- **Getting there:** the Mentoring tab, third in the study app's tab bar, for anyone with a
  mentor or mentee (MS-K); or Settings > Mentors.
- **Who:** each mentor link (made with a mentor code, or by a manager) has one space, shared by
  just those two people. Someone with several mentors or mentees picks the person at the top.
  Removing the link deletes its space, so Remove asks first.
- **Sections** (tabs on a phone, a side list on a wide screen):
  - **Overview:** the mentee's progress by study area (guidelines, guideline quizzes,
    scenarios), open goals and the newest to-discuss items. The mentor also has a "Full
    progress" link to the manager page's person page. New study areas become new cards.
  - **To discuss:** a list either person adds to; ticked off when talked about.
  - **Sessions:** a dated note of what was done together, newest first.
  - **Goals:** a title, what it means, a target date, and dated check-ins; marked done.
  - **Debriefs:** the pair agrees their headings once (starting from a template, MS-E); after a
    job either person adds a few notes under them, and either can add to the same debrief.
  - **Resources:** a title, a web address and a note.
  - **My notes** (mentor only): notes the mentee never sees.
- **Privacy:** the mentee's notes on guidelines stay private; the mentor sees progress numbers
  only, as before. Debriefs warn against anything that could identify a patient.

## Where the code lives

| Part                                  | File                                      |
| ------------------------------------- | ----------------------------------------- |
| Page                                  | `mentoring.html`, `styles/mentoring.css`  |
| Start-up, state and events            | `src/mentoring/main.js`                   |
| Items: shapes, sorting, checks (pure) | `src/mentoring/items.js`                  |
| Progress cards (pure)                 | `src/mentoring/overview.js`               |
| Drawing                               | `src/mentoring/view.js`                   |
| Table and rules                       | `supabase/schema.sql` (`mentoring_items`) |

The table `mentoring_items` holds every item of every space: `mentor_id`, `mentee_id`, `kind`
(`discuss`, `session`, `goal`, `debrief`, `resource`, `mentor_note`, `debrief_headings`), `body`
(the item's fields as JSON, at most 10,000 characters), `done`, and who wrote and last changed it
and when (set by the database). Row level security lets only the two people of the link reach
it, and only the mentor reach `mentor_note`.

## Decisions

- MS-A (owner, 11 Dec 2026): one private shared space per mentor–mentee pair; the mentor sees
  where the mentee is up to across all study (more study areas may come), what was done
  together, goals and collected resources; the mentee sees the mentor's notes, looks up
  resources and leaves things to discuss. It should feel like its own app, with phone and PC
  layouts suited to the work.
- MS-B (Claude, 11 Dec 2026): one table for all kinds of item, the fields as JSON, so new kinds
  need no database change. Either person may change or remove any shared item (it is
  collaborative); the database records who wrote and last changed it.
- MS-C (owner, 11 Dec 2026): debriefs are not compulsory records: the pair agrees a structure,
  then makes a few notes together at the end of a job.
- MS-D (owner, 11 Dec 2026, option A): the mentor has private notes the mentee never sees.
- MS-E (owner, 11 Dec 2026, option A): debrief headings start from a template the pair edits.
  Template: What happened · What went well · What I'd do differently · CPGs to review.
- MS-F (owner, 11 Dec 2026): mentors still do not see the mentee's guideline notes.
- MS-G (Claude, 11 Dec 2026): removing a mentor link deletes its space (privacy), so Remove in
  Settings now asks first.
- MS-H (Claude, 11 Dec 2026): debriefs carry a reminder to leave out anything that could
  identify a patient (names, addresses, dates of birth, NHIs, exact times and places).
- MS-I (Claude, 11 Dec 2026): changes by the other person show when the page is reopened or
  Refresh is tapped; there is no live updating (as the manager page).
- MS-K (owner, 11 Dec 2026): someone with a mentor or mentee has Mentoring as the third tab of
  the study app's tab bar, opening the space; the space shows the same tab bar, Mentoring
  current. The links are read when the account opens and remembered on the phone, so the tab
  shows at once next time.
- MS-J (owner, 11 Dec 2026): function first, then a design pass; the space should look and feel
  slightly different from the study app.
