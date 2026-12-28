-- CPG study app: the Supabase database (feature 25, docs/supabase.md).
-- Paste the whole file into Supabase > SQL Editor > New query and press Run. Running it again is
-- safe: it only adds what is missing and replaces the functions and rules with these.
--
-- How the data is kept private: every table has row level security (RLS) on. A table's rules
-- ("policies") say which rows a signed-in person may read or change; anything not allowed is
-- refused. The app's publishable key is public, so these rules are the protection.
--
-- Tables
--   profiles        one per account: the name shown to mentors and managers
--   entries         everything the app saves (as the Sheet's Data tab): id, s, n, t per person
--   history         status changes, quiz scores and scenario runs over time (the History tab)
--   roles           who is a manager, an editor or the owner (the owner sets them on the
--                   manager page, People and roles, or in the Table Editor)
--   team_members    which people each manager sees (set by the owner, the same ways)
--   mentor_links    which mentees each mentor sees (made by the app, SB-E)
--   mentor_codes    one-time codes a mentor shows a mentee (made and used by the app)
--   run_codes       a learner's code for saving a scenario run to them (CS-B): only for apps from before run
--                   requests, so it goes in the release after them
--   run_offers      a scenario run sent to someone who has not answered yet (CS-I)
--   mentoring_items the shared mentoring space of each mentor link (feature 31, MS-A)
--   edits           the editors' changes to questions and scenarios (the Edits tab)
--   custom_scenarios verbal scenarios staff write and run themselves (CS-A)
--   push_subscriptions each phone that turned on the Guideline of the day reminder (feature 33)
--   shared_jobs     a skills-log Job offered to the second person on it, to add to their log, and
--                   once added, each one's version, so a change can be offered to the other
--   kept_debriefs   debriefs of a mentor link just removed, until each person's app has them
--   notice_phones   each phone that gets a notification about jobs and debriefs
--   push_notices    notifications waiting to be sent (for a moment only)
--   shift_colours   the shift colour each person chose, and whether the owner or their manager
--                   has confirmed it
--   found_people    who each person has found by email, so they stay in their list

create extension if not exists pgcrypto with schema extensions;

-- Helper functions live in the schema "private", which the app cannot call directly (only the
-- public schema is reachable from the app). The functions the app may call stay in public.
create schema if not exists private;
grant usage on schema private to authenticated;

-- From the first version (5 Dec 2026), which kept the helpers in public: take them away. This
-- also takes away the rules and triggers that used them; they are made again below.
drop function if exists public.has_role(text) cascade;
drop function if exists public.can_view(uuid) cascade;
drop function if exists public.make_profile() cascade;
drop function if exists public.entries_newest_wins() cascade;
drop function if exists public.entries_history() cascade;
drop function if exists public.quiz_last(text) cascade;
drop function if exists public.scenario_runs(text) cascade;
drop function if exists public.json_number(jsonb) cascade;
drop function if exists public.try_json(text) cascade;

/* ---------- Tables ---------- */

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 60),
  created_at timestamptz not null default now()
);

-- One row per saved item, as the app's entries { s, n, t }: s status (i, v, c), n note, t the
-- time of the edit in milliseconds. The newest edit wins (trigger below).
create table if not exists public.entries (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  id text not null check (id ~ '^[A-Za-z0-9_.-]{1,40}$'),
  s text not null default 'i' check (s in ('i', 'v', 'c')),
  n text not null default '' check (char_length(n) <= 5000),
  t bigint not null,
  primary key (user_id, id)
);

-- value: a status code, a guideline quiz percent, or a scenario run's percent ('' when nothing
-- was rated). source: 'back-fill' for rows the old backend made from older data.
create table if not exists public.history (
  row_id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  entry_id text not null,
  value text not null default '',
  at bigint not null,
  source text not null default ''
);
create index if not exists history_user_id on public.history (user_id);

create table if not exists public.roles (
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('manager', 'editor', 'owner')),
  primary key (user_id, role)
);
-- From the first version, which allowed only manager and editor: allow owner too.
alter table public.roles drop constraint if exists roles_role_check;
alter table public.roles add constraint roles_role_check
  check (role in ('manager', 'editor', 'owner'));

create table if not exists public.team_members (
  manager_id uuid not null references public.profiles (id) on delete cascade,
  member_id uuid not null references public.profiles (id) on delete cascade,
  primary key (manager_id, member_id)
);

create table if not exists public.mentor_links (
  mentor_id uuid not null references public.profiles (id) on delete cascade,
  mentee_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (mentor_id, mentee_id),
  check (mentor_id <> mentee_id)
);
create index if not exists mentor_links_mentee on public.mentor_links (mentee_id);

create table if not exists public.mentor_codes (
  code text primary key,
  mentor_id uuid not null unique references public.profiles (id) on delete cascade,
  expires_at timestamptz not null
);

-- Run codes (CS-B): a learner's code, so anyone can save a scenario run to them for 30 minutes.
create table if not exists public.run_codes (
  code text primary key,
  learner_id uuid not null unique references public.profiles (id) on delete cascade,
  expires_at timestamptz not null
);

-- Scenario runs sent to someone else as a request (feature 58, CS-I, docs/custom-scenarios.md): nothing is in
-- their record until they add it. A row goes once it is answered, withdrawn or 30 days old. Nobody reads the
-- table directly: scores are private (MV-T), so once sent even the sender can't read the run back.
create table if not exists public.run_offers (
  id uuid primary key,
  from_id uuid not null references public.profiles (id) on delete cascade,
  to_id uuid not null references public.profiles (id) on delete cascade,
  scenario text not null check (scenario ~ '^[A-Za-z0-9_-]{1,27}$'),
  title text not null check (char_length(title) between 1 and 120),
  run jsonb not null check (char_length(run::text) <= 4000),
  created_at timestamptz not null default now(),
  check (from_id <> to_id)
);
create index if not exists run_offers_to on public.run_offers (to_id);
create index if not exists run_offers_created on public.run_offers (created_at);
-- The same run is sent once, however often the app tries.
create unique index if not exists run_offers_once
  on public.run_offers (from_id, to_id, scenario, (run -> 'at'));
-- The ids of those answered or withdrawn, with who sent them and nothing else, so one sent again after a lost
-- reply does not come back. Kept 30 days, and counted, so nobody can fill the table (send_run_offer).
create table if not exists private.answered_run_offers (
  id uuid primary key,
  sender uuid not null references public.profiles (id) on delete cascade,
  answered_at timestamptz not null default now()
);
create index if not exists answered_run_offers_sender on private.answered_run_offers (sender);
create index if not exists answered_run_offers_at on private.answered_run_offers (answered_at);

-- The shared mentoring space of one mentor link (feature 31, docs/mentoring.md): to-discuss
-- items, sessions, goals, debriefs, resources, the pair's debrief headings and the mentor's own
-- notes. Removing the link removes its space. body holds the item's fields as JSON (MS-B).
create table if not exists public.mentoring_items (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null,
  mentee_id uuid not null,
  kind text not null,
  body jsonb not null default '{}' check (length(body::text) <= 10000),
  done boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now(),
  foreign key (mentor_id, mentee_id)
    references public.mentor_links (mentor_id, mentee_id) on delete cascade
);
-- The kinds of item (src/mentoring/items.js). Replaced, not added, so a new kind needs only this.
alter table public.mentoring_items drop constraint if exists mentoring_items_kind_check;
alter table public.mentoring_items add constraint mentoring_items_kind_check check (kind in
  ('discuss', 'session', 'goal', 'debrief', 'resource', 'mentor_note', 'debrief_headings',
   'structure', 'skill_check'));
create index if not exists mentoring_items_pair on public.mentoring_items (mentor_id, mentee_id);
-- One set of debrief headings per pair.
create unique index if not exists mentoring_items_one_heading_set
  on public.mentoring_items (mentor_id, mentee_id) where kind = 'debrief_headings';

create table if not exists public.edits (
  id text primary key check (id ~ '^[A-Za-z0-9_.|-]{1,120}$'),
  edit jsonb not null check (jsonb_typeof(edit) = 'object' and char_length(edit::text) <= 20000),
  editor_id uuid default auth.uid() references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Verbal scenarios staff write and run themselves (CS-A, docs/custom-scenarios.md): the whole
-- scenario as the editor page's New scenario form makes it, under an id that is never a bank
-- scenario's. suggested: offered to the editors for the bank; status: what the editors did
-- (added to the bank under the same id, or not for the bank).
create table if not exists public.custom_scenarios (
  id text primary key check (id ~ '^[a-z0-9-]{1,27}$'),
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  scenario jsonb not null
    check (jsonb_typeof(scenario) = 'object' and char_length(scenario::text) <= 20000),
  suggested boolean not null default true,
  status text not null default 'new' check (status in ('new', 'added', 'declined')),
  created_at timestamptz not null default now()
);
create index if not exists custom_scenarios_author on public.custom_scenarios (author_id);

-- The Sheet's data copied for "bring progress from an old passcode" (SB-B), and its wrong-guess
-- log: taken away when old passcode claims ended (SB-P, 14 Dec 2026).
drop function if exists public.claim_old_passcode(text);
drop table if exists public.legacy_claims, public.legacy_history, public.legacy_entries,
  public.legacy_trackers, public.claim_attempts;

-- Guideline of the day reminders (feature 33, GD-E): one row per phone that turned the reminder
-- on, as the browser gave it (endpoint, p256dh, auth). The reminder Edge Function reads them with
-- the service key and notes the last day it sent to each phone (a day number, as the app counts).
create table if not exists public.push_subscriptions (
  endpoint text primary key check (endpoint ~ '^https://' and char_length(endpoint) <= 1000),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100),
  last_sent_day integer,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user on public.push_subscriptions (user_id);

-- Shared jobs (feature 30, docs/skills-log.md, 21 Dec 2026): a Job in the skills log logged with
-- a second person, offered to them as their own copy (body, never the patient). Nothing is in
-- their log until they add it (added) or say it isn't theirs (declined). One per writer's entry;
-- only the functions below change it.
create table if not exists public.shared_jobs (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles (id) on delete cascade,
  to_id uuid not null references public.profiles (id) on delete cascade,
  entry_id text not null check (char_length(entry_id) <= 40),
  body jsonb not null default '{}' check (length(body::text) <= 20000),
  status text not null default 'waiting' check (status in ('waiting', 'added', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (from_id, entry_id),
  check (from_id <> to_id)
);
create index if not exists shared_jobs_to on public.shared_jobs (to_id);
-- Once added, the job stays linked (SK-BX, 25 Dec 2026): body is the writer's version, as the other
-- person keeps it, and to_body the other person's, as the writer keeps it. Each side's version
-- number goes up when it changes; *_seen is the newest of the other's that this side has dealt with.
alter table public.shared_jobs
  add column if not exists to_body jsonb check (length(to_body::text) <= 20000),
  add column if not exists from_version int not null default 0,
  add column if not exists to_version int not null default 0,
  add column if not exists from_seen int not null default 0,
  add column if not exists to_seen int not null default 0;
-- What each last took in, or turned down, of the other's version, as short codes the app makes (SK-CO): it tells
-- what either changed since, on any of their phones.
alter table public.shared_jobs
  add column if not exists from_taken jsonb check (length(from_taken::text) <= 20000),
  add column if not exists to_taken jsonb check (length(to_taken::text) <= 20000);

-- The debriefs of a mentor link just removed (SK-BY, 25 Dec 2026), for each of its two people, so one
-- whose phone had not read them yet still gets the job in their Skills. Their app deletes each
-- once it has it; any left go after a year.
create table if not exists public.kept_debriefs (
  person uuid not null references public.profiles (id) on delete cascade,
  item_id uuid not null,
  item jsonb not null,
  other_name text not null default '',
  delete_after timestamptz not null default now() + interval '1 year',
  primary key (person, item_id)
);

-- Notifications about jobs and debriefs (feature 41, 25 Dec 2026). notice_phones: each phone that
-- gets them, as the browser gave it; apart from push_subscriptions, whose phones may run an app
-- that shows every push as the guideline reminder. push_notices: those waiting for the job-notices
-- Edge Function, which takes them within seconds; the names only, nothing of the job.
create table if not exists public.notice_phones (
  endpoint text primary key check (endpoint ~ '^https://' and char_length(endpoint) <= 1000),
  user_id uuid not null references public.profiles (id) on delete cascade,
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100),
  created_at timestamptz not null default now()
);
create index if not exists notice_phones_user on public.notice_phones (user_id);
-- Which kinds a phone wants, a switch each in Settings (NT-D, 26 Dec 2026): all of them to start with.
alter table public.notice_phones add column if not exists wants text[] not null
  default '{jobs,debriefs,declined}' check (wants <@ '{jobs,debriefs,declined}'::text[]);
-- 'runs', a scenario run to answer, came with run requests (CS-I). Only an app that knows them asks for it.
alter table public.notice_phones drop constraint if exists notice_phones_wants_check;
alter table public.notice_phones add constraint notice_phones_wants_check
  check (wants <@ '{jobs,debriefs,declined,runs}'::text[]);
create table if not exists public.push_notices (
  id bigint generated always as identity primary key,
  to_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('job', 'simulation', 'declined', 'debrief')),
  from_name text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists push_notices_to on public.push_notices (to_id);
-- 'mentor_debrief' came a day after the table (NT-C, 26 Dec 2026).
-- 'shift' came with the confirming of shift colours (SK-CL), 'run' with run requests (CS-I).
alter table public.push_notices drop constraint if exists push_notices_kind_check;
alter table public.push_notices add constraint push_notices_kind_check
  check (kind in ('job', 'simulation', 'declined', 'debrief', 'mentor_debrief', 'shift', 'run'));
-- The shared job a 'job' or 'simulation' is about, so it can be accepted from the notification, and whether
-- it says they supervised, which accepting confirms (NT-G, 27 Dec 2026).
alter table public.push_notices add column if not exists job uuid;
alter table public.push_notices add column if not exists supervising boolean not null default false;
-- When each person's doings last put a notification in line, for the hourly limit (NT-F).
create table if not exists private.notice_sends (
  sender uuid not null references public.profiles (id) on delete cascade,
  sent_at timestamptz not null default now()
);
-- Those about a shift colour are counted apart (SK-CN).
alter table private.notice_sends add column if not exists is_shift boolean not null default false;
create index if not exists notice_sends_sender on private.notice_sends (sender, sent_at);

-- The shift colour (4 on, 4 off) each person chose, kept in step with their roster by the trigger
-- below. It lists them for others on it only once the owner, their manager or a colleague confirmed on it
-- says it is right (SK-CL, SK-CN, 26 Dec 2026).
create table if not exists public.shift_colours (
  person uuid primary key references public.profiles (id) on delete cascade,
  shift text not null check (shift in ('green', 'red', 'brown', 'blue')),
  status text not null default 'waiting' check (status in ('waiting', 'confirmed', 'declined')),
  asked_at timestamptz not null default now(),
  confirmed_by uuid references public.profiles (id) on delete set null
);
alter table public.shift_colours add column if not exists
  confirmed_by uuid references public.profiles (id) on delete set null;
create index if not exists shift_colours_shift on public.shift_colours (shift);
-- The colours the owner or a manager said are not someone's. Kept apart from shift_colours, so choosing another
-- and coming back does not lose the no, which only they can end (SK-CN).
create table if not exists private.shift_refusals (
  person uuid not null references public.profiles (id) on delete cascade,
  shift text not null,
  primary key (person, shift)
);
-- The people each person has found by their whole email: they stay in that person's list (SK-CL).
create table if not exists public.found_people (
  finder uuid not null references public.profiles (id) on delete cascade,
  person uuid not null references public.profiles (id) on delete cascade,
  found_at timestamptz not null default now(),
  primary key (finder, person)
);
create index if not exists found_people_person on public.found_people (person);

-- What a mentoring space held when one of its two people deleted their account (F23, owner 23 Dec
-- 2026: "both need the opportunity to export the record before it's deleted"): kept 30 days for the
-- other person to save, then deleted. items is [{ kind, body, done, created_at }].
create table if not exists public.farewell_copies (
  id uuid primary key default gen_random_uuid(),
  person uuid not null references public.profiles (id) on delete cascade,
  other_name text not null default '',
  was_mentor boolean not null,
  items jsonb not null,
  delete_after timestamptz not null default now() + interval '30 days'
);
create index if not exists farewell_copies_person on public.farewell_copies (person);

/* ---------- Who may see whom ---------- */

-- True when the signed-in person has this role.
create or replace function private.has_role(wanted text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.roles r where r.user_id = auth.uid() and r.role = wanted
  );
$$;

-- True when the signed-in person may see this person's progress: themselves, the owner (who
-- sees everyone, MV-P), a manager whose team they are in, or a mentor they added.
create or replace function private.can_view(person uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select person = auth.uid()
    or exists (select 1 from public.roles r where r.user_id = auth.uid() and r.role = 'owner')
    or exists (
      select 1 from public.team_members tm
      join public.roles r on r.user_id = tm.manager_id and r.role = 'manager'
      where tm.manager_id = auth.uid() and tm.member_id = person
    )
    or exists (
      select 1 from public.mentor_links ml
      where ml.mentor_id = auth.uid() and ml.mentee_id = person
    );
$$;

/* ---------- New accounts ---------- */

-- Makes the profile when someone signs up: the name typed in the app, or Google's name.
create or replace function private.make_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    left(coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      ''
    ), 60)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists make_profile on auth.users;
create trigger make_profile after insert on auth.users
  for each row execute function private.make_profile();

/* ---------- Saving entries ---------- */

-- A phone's clock may be a little fast: edit times more than 5 minutes ahead are cut back. An
-- edit older than the one saved is skipped, so the newest edit wins (as the old backend). A change to a
-- skills-log entry after it locked leaves it as it was, dated just after the edit, so the phone that sent it
-- reads it back (feature 51).
create or replace function private.entries_newest_wins() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.t := least(new.t, (extract(epoch from now()) * 1000)::bigint + 5 * 60 * 1000);
  if tg_op = 'UPDATE' then
    if new.user_id <> old.user_id or new.id <> old.id then
      raise exception 'An entry cannot be moved';
    end if;
    if new.t < old.t then
      return null;
    end if;
    if old.id like 'skill-log-%' and private.is_late_change(old.n, new.n, new.t) then
      new.s := old.s;
      new.n := old.n;
      new.t := new.t + 1;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists entries_newest_wins on public.entries;
create trigger entries_newest_wins before insert or update on public.entries
  for each row execute function private.entries_newest_wins();

-- Text as JSON, or null when it is not JSON (a note typed by hand).
create or replace function private.try_json(note text) returns jsonb
language plpgsql immutable set search_path = '' as $$
begin
  return note::jsonb;
exception when others then
  return null;
end;
$$;

-- A JSON number as a number, or null for anything else.
create or replace function private.json_number(value jsonb) returns numeric
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(value) = 'number' then value::numeric end;
$$;

/* ---------- Entries lock (feature 51, SK-CQ) ---------- */

-- When a skills-log entry, shared job or debrief first saved at `saved_at` (milliseconds, as JSON) locks: 24 hours
-- after, and everything from before feature 51 at one moment. The app keeps the same rule (src/entryLock.js,
-- and OLD_ENTRIES_LOCK_AT in src/constants.js, which is set with it at the release).
create or replace function private.entry_locks_at(saved_at jsonb) returns timestamptz
language sql stable set search_path = '' as $$
  select greatest(
    to_timestamp(least(coalesce(private.json_number(saved_at), 0), 32503680000000) / 1000.0) + interval '24 hours',
    timestamptz '2026-12-29T17:30:00+13:00' -- OLD_ENTRIES_LOCK_AT
  );
$$;

-- True when an entry's change from `before` to `after`, made at `edited_at` (milliseconds), came too late: over an
-- hour after it locked (a form still open then can be saved once), with 5 minutes for a phone's clock. Its owner's
-- private notes have 24 hours from when someone else's job reached them (addedAt). Never too late: deleting it, and
-- an entry the app makes from a mentoring debrief, which is locked where the debrief is kept; nor the log's settings.
create or replace function private.is_late_change(before text, after text, edited_at bigint) returns boolean
language plpgsql stable set search_path = '' as $$
declare
  old_entry jsonb := private.try_json(before);
  new_entry jsonb := private.try_json(after);
  locks timestamptz;
begin
  if after = '' or before = after or jsonb_typeof(old_entry) is distinct from 'object'
    or old_entry ? 'debrief' or not old_entry ? 'skills' then
    return false;
  end if;
  locks := private.entry_locks_at(old_entry -> 'savedAt');
  if old_entry - 'privateNotes' = new_entry - 'privateNotes' then
    locks := greatest(locks, private.entry_locks_at(old_entry -> 'addedAt'));
  end if;
  return to_timestamp(edited_at / 1000.0) > locks + interval '65 minutes';
end;
$$;

-- A guideline quiz note's most recent score and its time (src/guidelineQuizState.js). Older
-- notes have only the best score, which then stands in for the most recent. No row when the
-- note holds no score.
create or replace function private.quiz_last(note text)
returns table (last numeric, last_at bigint)
language sql immutable set search_path = '' as $$
  with saved as (select private.try_json(note) as v)
  select
    coalesce(private.json_number(v -> 'last'), private.json_number(v -> 'best')),
    coalesce(
      case when private.json_number(v -> 'last') is not null
        then private.json_number(v -> 'lastAt') else private.json_number(v -> 'at') end,
      0
    )::bigint
  from saved
  where private.json_number(v -> 'best') is not null;
$$;

-- A scenario note's runs (src/scenarioLogic.js) with each run's score: its ratings (0 to 3) as
-- a percentage of the most possible, counting only what was rated; '' when nothing was.
create or replace function private.scenario_runs(note text)
returns table (at bigint, score text)
language sql immutable set search_path = '' as $$
  with saved as (select private.try_json(note) as v)
  select
    private.json_number(run -> 'at')::bigint,
    -- Each rating goes through json_number first, so a blank competency (a JSON null) is never
    -- cast to a number: Postgres may test the conditions in any order (fixed 10 Dec 2026).
    coalesce((
      select round(sum(rated.value) / (count(*) * 3) * 100)::text
      from jsonb_array_elements(
        case when jsonb_typeof(run -> 'ratings') = 'array' then run -> 'ratings' else '[]' end
      ) as ratings (rating),
        lateral (select private.json_number(rating) as value) as rated
      where rated.value between 0 and 3 and rated.value = floor(rated.value)
    ), '')
  from saved,
    jsonb_array_elements(
      case when jsonb_typeof(v -> 'runs') = 'array' then v -> 'runs' else '[]' end
    ) as runs (run)
  where private.json_number(run -> 'at') is not null;
$$;

-- Adds history rows for one saved entry: a status change, a new guideline quiz score, and each
-- new scenario run. Notes are never copied into history.
create or replace function private.entries_history() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  old_status text := 'i';
  old_note text := '';
  newest_saved_run bigint;
begin
  if tg_op = 'UPDATE' then
    old_status := old.s;
    old_note := old.n;
  end if;
  if new.s <> old_status then
    insert into public.history (user_id, entry_id, value, at)
    values (new.user_id, new.id, new.s, new.t);
  end if;
  if new.id like 'quiz-order-%' then
    insert into public.history (user_id, entry_id, value, at)
    select new.user_id, new.id, q.last::text, q.last_at
    from private.quiz_last(new.n) q
    where q.last_at > 0
      and q.last_at is distinct from (select o.last_at from private.quiz_last(old_note) o);
  end if;
  if new.id like 'scenario-run-%' then
    newest_saved_run := coalesce((select max(r.at) from private.scenario_runs(old_note) r), 0);
    insert into public.history (user_id, entry_id, value, at)
    select new.user_id, new.id, r.score, r.at
    from private.scenario_runs(new.n) r
    where r.at > newest_saved_run
    order by r.at;
  end if;
  return null;
end;
$$;
drop trigger if exists entries_history on public.entries;
create trigger entries_history after insert or update on public.entries
  for each row execute function private.entries_history();

/* ---------- Mentors (SB-E) ---------- */

-- A mentor's one-time code for a mentee to type in, valid for a day. Making a new one replaces
-- the old. Letters and digits that cannot be mistaken for each other.
create or replace function public.new_mentor_code() returns text
language plpgsql security definer set search_path = '' as $$
declare
  letters constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  made text := '';
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  for i in 1..8 loop
    made := made || substr(letters, 1 + floor(random() * length(letters))::int, 1);
  end loop;
  insert into public.mentor_codes (code, mentor_id, expires_at)
  values (made, auth.uid(), now() + interval '1 day')
  on conflict (mentor_id) do update set code = excluded.code, expires_at = excluded.expires_at;
  return made;
end;
$$;

-- A mentee adds the mentor whose code this is. Returns the mentor's name, or null for a wrong
-- or expired code. The code can be used once.
create or replace function public.add_mentor(mentor_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  found_mentor uuid;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from public.mentor_codes c
  where c.code = upper(trim(mentor_code)) and c.expires_at > now() and c.mentor_id <> auth.uid()
  returning c.mentor_id into found_mentor;
  if found_mentor is null then
    return null;
  end if;
  insert into public.mentor_links (mentor_id, mentee_id)
  values (found_mentor, auth.uid())
  on conflict do nothing;
  return (select p.name from public.profiles p where p.id = found_mentor);
end;
$$;

-- A manager makes one of their team the mentor of another (SB-E); the owner may link any two
-- people (MV-N).
create or replace function public.assign_mentor(mentor uuid, mentee uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if mentor = mentee or not (private.has_role('owner') or (private.has_role('manager') and exists (
    select 1 from public.team_members tm where tm.manager_id = auth.uid() and tm.member_id = mentor
  ) and exists (
    select 1 from public.team_members tm where tm.manager_id = auth.uid() and tm.member_id = mentee
  ))) then
    raise exception 'Only a manager can assign mentors within their team';
  end if;
  insert into public.mentor_links (mentor_id, mentee_id)
  values (mentor, mentee)
  on conflict do nothing;
end;
$$;

-- Adds one scenario run to a person's own record of that scenario, as the app would save it on
-- their phone, so the history trigger logs it and their app picks it up at its next sync.
-- Keeps the newest 3 runs and stays under the entry's 5000 characters, as the app does
-- (withScenarioRun). Called by add_mentee_run, add_run_by_code and answer_run_offer, which check who may.
create or replace function private.add_scenario_run(person uuid, scenario text, run jsonb)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  entry_id text := 'scenario-run-' || scenario;
  saved public.entries%rowtype;
  saved_record jsonb;
  runs jsonb;
  saved_count int;
  next_note text;
  kept int;
begin
  if scenario !~ '^[A-Za-z0-9_-]{1,27}$' or jsonb_typeof(run) <> 'object'
    or jsonb_typeof(run -> 'at') <> 'number' or jsonb_typeof(run -> 'struggled') <> 'array'
    or char_length(run::text) > 4000 then
    raise exception 'Not a scenario run';
  end if;
  -- Two runs of one scenario added at once wait for each other: with no record yet there is no row to lock.
  perform pg_advisory_xact_lock(hashtextextended('scenario run ' || person || ' ' || scenario, 0));
  select * into saved from public.entries e where e.user_id = person and e.id = entry_id for update;
  saved_record := private.try_json(saved.n);
  runs := case when jsonb_typeof(saved_record -> 'runs') = 'array' then saved_record -> 'runs' else '[]' end;
  -- Sent again because the first reply was lost: already saved (T11).
  if exists (select 1 from jsonb_array_elements(runs) r where r.value -> 'at' = run -> 'at') then
    return;
  end if;
  saved_count := greatest(
    coalesce(case when jsonb_typeof(saved_record -> 'count') = 'number' then (saved_record ->> 'count')::int end, 0),
    jsonb_array_length(runs)
  );
  runs := jsonb_build_array(run) || runs;
  kept := least(jsonb_array_length(runs), 3);
  loop
    next_note := jsonb_build_object(
      'count', saved_count + 1,
      'runs', (select coalesce(jsonb_agg(r.value order by r.ord), '[]')
               from jsonb_array_elements(runs) with ordinality r(value, ord) where r.ord <= kept)
    )::text;
    exit when kept <= 1 or char_length(next_note) <= 4500;
    kept := kept - 1;
  end loop;
  insert into public.entries (user_id, id, s, n, t)
  values (person, entry_id, 'i', next_note,
    greatest(coalesce(saved.t, 0) + 1, (extract(epoch from clock_timestamp()) * 1000)::bigint))
  on conflict (user_id, id) do update set s = excluded.s, n = excluded.n, t = excluded.t;
end;
$$;

-- A mentor saves a scenario run they ran for their mentee (MV-M) to the mentee's own record.
-- Only a mentor linked to that mentee may.
create or replace function public.add_mentee_run(mentee uuid, scenario text, run jsonb)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.mentor_links ml where ml.mentor_id = auth.uid() and ml.mentee_id = mentee
  ) then
    raise exception 'Only their mentor can save a run for this person';
  end if;
  perform private.add_scenario_run(mentee, scenario, run);
end;
$$;

-- Run codes (CS-B, docs/custom-scenarios.md): anyone can run a scenario for anyone else, not
-- only a mentor for a mentee. The learner shows a code that lasts 30 minutes; the person running
-- it types it to save the run to the learner's record. A new code replaces the old one.
create or replace function public.new_run_code() returns text
language plpgsql security definer set search_path = '' as $$
declare
  letters constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  made text := '';
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  for i in 1..6 loop
    made := made || substr(letters, 1 + floor(random() * length(letters))::int, 1);
  end loop;
  insert into public.run_codes (code, learner_id, expires_at)
  values (made, auth.uid(), now() + interval '30 minutes')
  on conflict (learner_id) do update set code = excluded.code, expires_at = excluded.expires_at;
  return made;
end;
$$;

-- The learner a run code belongs to, or null for a wrong or expired code.
create or replace function private.run_code_learner(run_code text) returns uuid
language sql stable security definer set search_path = '' as $$
  select c.learner_id from public.run_codes c
  where c.code = upper(trim(run_code)) and c.expires_at > now();
$$;

-- The name of the learner a run code belongs to, so the person running the scenario sees who
-- the run goes to; null for a wrong or expired code.
create or replace function public.run_code_name(run_code text) returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  return (select coalesce(nullif(p.name, ''), 'Someone') from public.profiles p
    where p.id = private.run_code_learner(run_code));
end;
$$;

-- Saves a run to the learner whose code this is, for as long as the code lasts (several runs
-- may be saved with one code). Returns the learner's name, or null for a wrong or expired code.
create or replace function public.add_run_by_code(run_code text, scenario text, run jsonb)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  learner uuid;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  learner := private.run_code_learner(run_code);
  if learner is null then
    return null;
  end if;
  perform private.add_scenario_run(learner, scenario, run);
  return (select coalesce(nullif(p.name, ''), 'Someone') from public.profiles p where p.id = learner);
end;
$$;

-- Custom scenarios by id (CS-A), for whoever has a run of one saved to them (by a run code or a
-- mentor): the scenario itself, so it can be shown and run again. Only signed-in people, and
-- only by id, so nobody can list everyone's scenarios.
/* ---------- Shared jobs (skills log) ---------- */

-- The shift colour (4 on, 4 off) someone set in Study days off, or null. Read from the text, so
-- a note that is empty or not JSON never raises an error; only that roster has a "shift".
create or replace function private.shift_of(owner_of uuid) returns text
language sql stable security definer set search_path = '' as $$
  select substring(e.n from '"shift" *: *"([a-z]+)"') from public.entries e
  where e.user_id = owner_of and e.id = 'study-days-off';
$$;

-- Keeps shift_colours in step with someone's saved roster. A new colour waits to be confirmed, and
-- the owner and their own managers are told; saving the same one again changes nothing, and one already
-- said not to be theirs stays so.
create or replace function private.note_shift() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  who uuid := case when tg_op = 'DELETE' then old.user_id else new.user_id end;
  colour text := private.shift_of(who);
  is_refused boolean;
begin
  if colour is null or colour not in ('green', 'red', 'brown', 'blue') then
    delete from public.shift_colours c where c.person = who;
    return null;
  end if;
  is_refused := exists (select 1 from private.shift_refusals r
    where r.person = who and r.shift = colour);
  insert into public.shift_colours as c (person, shift, status)
  values (who, colour, case when is_refused then 'declined' else 'waiting' end)
  on conflict (person) do update
    set shift = excluded.shift, status = excluded.status, asked_at = now(), confirmed_by = null
    where c.shift <> excluded.shift;
  if found and not is_refused then
    perform private.add_notice(staff.id, 'shift', who) from (
      select r.user_id as id from public.roles r where r.role = 'owner'
      union
      select tm.manager_id from public.team_members tm
      join public.roles r on r.user_id = tm.manager_id and r.role = 'manager'
      where tm.member_id = who
    ) staff where staff.id <> who;
  end if;
  return null;
end;
$$;
drop trigger if exists note_shift on public.entries;
drop trigger if exists note_shift_gone on public.entries;
create trigger note_shift after insert or update on public.entries
  for each row when (new.id = 'study-days-off') execute function private.note_shift();
create trigger note_shift_gone after delete on public.entries
  for each row when (old.id = 'study-days-off') execute function private.note_shift();

-- Everyone who had a colour before this waits too, without a notification for each.
insert into public.shift_colours (person, shift)
select e.user_id, private.shift_of(e.user_id) from public.entries e
where e.id = 'study-days-off' and private.shift_of(e.user_id) in ('green', 'red', 'brown', 'blue')
on conflict do nothing;

-- The shift colours for the signed-in owner (everyone's) or manager (their team's) to confirm, the
-- waiting ones first, with who confirmed the rest; never their own. Only the owner sees email addresses.
drop function if exists public.shifts_to_confirm(); -- it may be here with fewer columns
create or replace function public.shifts_to_confirm()
returns table (person uuid, name text, email text, shift text, status text, confirmed_by text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (private.has_role('owner') or private.has_role('manager')) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return query
    select c.person, p.name, case when private.has_role('owner') then u.email::text end,
      c.shift, c.status, coalesce((
        select case when v.id = auth.uid() then 'you' else coalesce(nullif(trim(v.name), ''), 'someone')
          || case when private.has_role('owner') then ' (' || vu.email || ')' else '' end end
        from public.profiles v join auth.users vu on vu.id = v.id where v.id = c.confirmed_by), '')
    from public.shift_colours c
    join public.profiles p on p.id = c.person
    join auth.users u on u.id = c.person
    where c.person <> auth.uid() and private.manages(c.person)
    order by c.status <> 'waiting', lower(p.name);
end;
$$;

-- The owner, or someone's own manager, says whether their shift colour is right. `colour` is the one
-- they were shown: false when the person has chosen another since. A no lasts, and whoever that person
-- had confirmed on the colour, and they in turn, wait to be confirmed again (SK-CN).
create or replace function public.confirm_shift(person uuid, colour text, is_right boolean)
returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or confirm_shift.person = auth.uid()
    or not private.manages(confirm_shift.person) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  update public.shift_colours c
  set status = case when is_right then 'confirmed' else 'declined' end,
    confirmed_by = case when is_right then auth.uid() end
  where c.person = confirm_shift.person and c.shift = colour;
  if not found then
    return false;
  end if;
  if is_right then
    delete from private.shift_refusals r
    where r.person = confirm_shift.person and r.shift = colour;
    return true;
  end if;
  insert into private.shift_refusals values (confirm_shift.person, colour) on conflict do nothing;
  with recursive theirs as (
    select c.person from public.shift_colours c
    where c.confirmed_by = confirm_shift.person and c.shift = colour and c.status = 'confirmed'
    union
    select c.person from public.shift_colours c join theirs t on c.confirmed_by = t.person
    where c.shift = colour and c.status = 'confirmed'
  )
  update public.shift_colours c set status = 'waiting', confirmed_by = null
  where c.person in (select t.person from theirs t) and c.person <> confirm_shift.person;
  return true;
end;
$$;

-- Someone confirmed on a shift colour confirms a colleague who chose the same one, by the whole email of
-- their account (SK-CN). Says 'confirmed', 'no-account', or 'not-yet' when they chose another colour or
-- none, or the owner or their manager said no, which stands.
create or replace function public.confirm_on_my_shift(address text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  colour text;
  colleague uuid;
begin
  select c.shift into colour from public.shift_colours c
  where c.person = auth.uid() and c.status = 'confirmed';
  if colour is null then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  select u.id into colleague from auth.users u
  where lower(u.email) = lower(trim(address)) and u.id <> auth.uid();
  if colleague is null then
    return 'no-account';
  end if;
  update public.shift_colours c set status = 'confirmed', confirmed_by = auth.uid()
  where c.person = colleague and c.shift = colour and c.status = 'waiting';
  if found or exists (select 1 from public.shift_colours c
    where c.person = colleague and c.shift = colour and c.status = 'confirmed') then
    return 'confirmed';
  end if;
  return 'not-yet';
end;
$$;

-- The people the second-person search lists by name (SK-AS): your mentors and mentees, your
-- manager or the people you manage, everyone on your own shift colour once both of you are confirmed on
-- it, and anyone you have found by email before (SK-CL). The owner is everyone's manager here: they
-- find everyone, and everyone finds them (F6, owner 23 Dec 2026). Anyone else only by their whole email (below).
create or replace function public.crew_people()
returns table (person uuid, name text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.name from public.profiles p
  where auth.uid() is not null and p.id <> auth.uid() and (
    exists (select 1 from public.mentor_links ml
      where (ml.mentor_id = auth.uid() and ml.mentee_id = p.id)
         or (ml.mentee_id = auth.uid() and ml.mentor_id = p.id))
    or exists (select 1 from public.team_members tm
      where (tm.manager_id = auth.uid() and tm.member_id = p.id)
         or (tm.member_id = auth.uid() and tm.manager_id = p.id))
    or exists (select 1 from public.shift_colours mine
      join public.shift_colours theirs on theirs.shift = mine.shift
      where mine.person = auth.uid() and mine.status = 'confirmed'
        and theirs.person = p.id and theirs.status = 'confirmed')
    or exists (select 1 from public.found_people f
      where f.finder = auth.uid() and f.person = p.id)
    or exists (select 1 from public.roles r
      where r.role = 'owner' and r.user_id in (auth.uid(), p.id)))
  order by lower(p.name);
$$;

-- The people the search on a job lists (SK-CW): everyone crew_people finds, and, for someone confirmed on a
-- shift colour, those confirmed on `colour`, the one working at the job's time, which the app works out. Each
-- with their confirmed colour, or null: none, not confirmed, or not this person's to see. Someone not
-- confirmed gets no names by colour, and sees the colours only of people whose progress they may see.
create or replace function public.crew_for_job(colour text)
returns table (person uuid, name text, shift text)
language sql stable security definer set search_path = '' as $$
  with me as (
    select exists (select 1 from public.shift_colours c
      where c.person = auth.uid() and c.status = 'confirmed') as is_confirmed
  )
  select p.id, p.name,
    case when me.is_confirmed or private.can_view(p.id) then theirs.shift end
  from me cross join public.profiles p
  left join public.shift_colours theirs on theirs.person = p.id and theirs.status = 'confirmed'
  where auth.uid() is not null and p.id <> auth.uid() and (
    p.id in (select known.person from public.crew_people() known)
    or (me.is_confirmed and theirs.shift = crew_for_job.colour))
  order by lower(p.name);
$$;

-- The account with exactly this email (any letter case), other than your own: its id and name. Whoever
-- is found stays in the finder's list from then on (SK-CL).
create or replace function public.crew_person_by_email(address text)
returns table (person uuid, name text)
language sql volatile security definer set search_path = '' as $$
  with one as (
    select p.id, p.name from auth.users u join public.profiles p on p.id = u.id
    where auth.uid() is not null and u.id <> auth.uid()
      and lower(u.email) = lower(trim(address))
    limit 1
  ), kept as (
    insert into public.found_people (finder, person) select auth.uid(), one.id from one
    on conflict do nothing
  )
  select one.id, one.name from one;
$$;

/* ---------- Scenario runs sent as a request (feature 58, CS-I) ---------- */

-- True when `run` is a run as the app saves one (runForSaving in src/scenarioLogic.js) and nothing more, so
-- whoever it is for can always add it. A new field there is added here first.
create or replace function private.is_run_to_send(run jsonb) returns boolean
language plpgsql stable set search_path = '' as $$
begin
  if jsonb_typeof(run) is distinct from 'object' or char_length(run::text) > 4000 then
    return false;
  end if;
  if exists (select 1 from jsonb_object_keys(run) as field(name) where field.name not in
      ('at', 'struggled', 'rated', 'ratings', 'level', 'plus', 'delta', 'takeaway'))
    or jsonb_typeof(run -> 'at') is distinct from 'number'
    or jsonb_typeof(run -> 'struggled') is distinct from 'array'
    or jsonb_typeof(run -> 'ratings') is distinct from 'array' then
    return false;
  end if;
  -- When it was run: whole milliseconds, and no more than a day ahead, for a wrong clock.
  if (run ->> 'at')::numeric <> floor((run ->> 'at')::numeric)
    or (run ->> 'at')::numeric not between 0 and extract(epoch from now() + interval '1 day') * 1000 then
    return false;
  end if;
  return jsonb_array_length(run -> 'struggled') <= 60
    and jsonb_array_length(run -> 'ratings') <= 20
    and not exists (select 1 from jsonb_array_elements(run -> 'struggled') as one(guideline)
      where jsonb_typeof(one.guideline) <> 'string' or one.guideline #>> '{}' !~ '^[A-Za-z0-9_.-]{1,60}$')
    and not exists (select 1 from jsonb_array_elements(run -> 'ratings') as one(rating)
      where one.rating not in ('null', '0', '1', '2', '3'))
    and coalesce(run ->> 'rated', 'competencies') in ('competencies', 'outcomes')
    and coalesce(run ->> 'level', '') ~ '^[a-z]{0,20}$'
    and not exists (select 1 from jsonb_each(run) as field(name, value)
      where field.name in ('plus', 'delta', 'takeaway')
        and (jsonb_typeof(field.value) <> 'string' or char_length(field.value #>> '{}') > 400));
end;
$$;

-- Deletes the requests nobody answered in 30 days (owner, 29 Dec 2026), and the ids of answered ones as old.
-- Called whenever anyone sends, reads or answers one, which every opening of the app does.
create or replace function private.clear_old_run_offers() returns void
language sql volatile security definer set search_path = '' as $$
  delete from public.run_offers o where o.created_at <= now() - interval '30 days';
  delete from private.answered_run_offers a where a.answered_at <= now() - interval '30 days';
$$;

-- Sends a run you ran to `person`, one of those crew_people lists (someone found by their whole email is in it
-- from then on). `offer` is an id the app makes, so the same one sent again is kept once. At most 10 wait for
-- one person from you, and 50 in all; and none go once 200 of yours were answered or withdrawn in 30 days.
create or replace function public.send_run_offer(
  offer uuid, person uuid, scenario text, title text, run jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me constant uuid := auth.uid();
begin
  if me is null or person is null or person = me
    or not exists (select 1 from public.crew_people() known where known.person = send_run_offer.person) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if offer is null or scenario is null or scenario !~ '^[A-Za-z0-9_-]{1,27}$'
    or trim(coalesce(title, '')) = '' or not private.is_run_to_send(run) then
    raise exception 'Not a scenario run';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('run offers ' || me, 0)); -- two at once count each other
  perform private.clear_old_run_offers();
  if exists (select 1 from private.answered_run_offers a where a.id = offer)
    or exists (select 1 from public.run_offers o where o.id = offer
      or (o.from_id = me and o.to_id = person and o.scenario = send_run_offer.scenario
        and o.run -> 'at' = send_run_offer.run -> 'at')) then
    return; -- sent before: only the reply was lost
  end if;
  if (select count(*) from public.run_offers o where o.from_id = me) >= 50
    or (select count(*) from public.run_offers o where o.from_id = me and o.to_id = person) >= 10
    or (select count(*) from private.answered_run_offers a where a.sender = me) >= 200 then
    raise exception 'Too many runs sent' using errcode = '54000';
  end if;
  insert into public.run_offers (id, from_id, to_id, scenario, title, run)
  values (offer, me, person, scenario, left(trim(title), 120), run);
  perform private.add_notice(person, 'run', me);
end;
$$;

-- The runs waiting for you to answer, whole, and those you sent that wait for an answer: only who, which
-- scenario and when, never the run or its score (MV-T).
create or replace function public.my_run_offers()
returns table (id uuid, is_sent boolean, name text, scenario text, title text, run jsonb,
  sent_at timestamptz)
language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  perform private.clear_old_run_offers();
  return query
    select o.id, o.from_id = auth.uid(), p.name, o.scenario, o.title,
      case when o.to_id = auth.uid() then o.run end, o.created_at
    from public.run_offers o
    join public.profiles p on p.id = case when o.from_id = auth.uid() then o.to_id else o.from_id end
    where auth.uid() in (o.from_id, o.to_id)
    order by o.created_at;
end;
$$;

-- Takes back a run you sent, unless it has been answered. One not here yet is noted too, so a send still on its
-- way when it was withdrawn is not kept when it comes.
create or replace function public.withdraw_run_offer(offer uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('run offers ' || auth.uid(), 0)); -- as send_run_offer
  delete from public.run_offers o where o.id = offer and o.from_id = auth.uid();
  if found or (offer is not null and not exists (select 1 from public.run_offers o where o.id = offer)
    and (select count(*) from private.answered_run_offers a where a.sender = auth.uid()) < 200) then
    insert into private.answered_run_offers (id, sender) values (offer, auth.uid()) on conflict do nothing;
  end if;
end;
$$;

-- Answers a run sent to you: added to your own record, or not. Either way the request goes, so a second
-- answer finds nothing and does nothing. True when there was one to answer.
create or replace function public.answer_run_offer(offer uuid, is_accepted boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  answered public.run_offers%rowtype;
begin
  if auth.uid() is null or is_accepted is null then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  perform private.clear_old_run_offers();
  delete from public.run_offers o where o.id = offer and o.to_id = auth.uid() returning o.* into answered;
  if not found then
    return false;
  end if;
  insert into private.answered_run_offers (id, sender) values (offer, answered.from_id) on conflict do nothing;
  if is_accepted then
    perform private.add_scenario_run(answered.to_id, answered.scenario, answered.run);
  end if;
  return true;
end;
$$;

/* ---------- Jobs logged with other people ---------- */

-- An object with only the fields named, for a part of a shared job. Each is one value, but for who did and
-- witnessed a skill, which are lists of numbers; a time is a number.
create or replace function private.only_fields(item jsonb, fields text[]) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(f.key, f.value), '{}') from jsonb_each(
    case when jsonb_typeof(item) = 'object' then item else '{}' end) f
  where f.key = any (fields) and case
    when f.key in ('doers', 'witnesses') then jsonb_typeof(f.value) = 'array'
      and not jsonb_path_exists(f.value, '$.** ? (@.type() == "string" || @.type() == "object")')
    when f.key in ('at', 'savedAt') then jsonb_typeof(f.value) = 'number'
    else jsonb_typeof(f.value) not in ('object', 'array') end;
$$;

-- Each part of a shared job's list with only the fields named, in the same order.
create or replace function private.only_fields_of_each(list jsonb, fields text[]) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(private.only_fields(part.value, fields) order by part.place), '[]')
  from jsonb_array_elements(case when jsonb_typeof(list) = 'array' then list else '[]' end)
    with ordinality part (value, place);
$$;

-- The facts of a shared job from an app before SK-CO: when, where, who was there,
-- who did what and how it went, and the medicines. Never notes, quotes, a debrief, the lesson,
-- guidelines or what to learn, which are each person's own (SK-CM).
create or replace function private.job_facts(job jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select case when job is null then null else
    private.only_fields(job, '{v,type,at,setting}')
    || jsonb_build_object(
      'people', private.only_fields_of_each(job -> 'people', '{id,name,from,first}'),
      'skills', (select coalesce(jsonb_agg(skill.value || '{"complication": ""}' order by skill.place), '[]')
        from jsonb_array_elements(private.only_fields_of_each(job -> 'skills',
          '{id,name,level,by,attempts,success,doers,witnesses}')) with ordinality skill (value, place)),
      'meds', private.only_fields_of_each(job -> 'meds',
        '{card,medicineId,medicine,indication,guideline}'),
      'guidelines', '[]'::jsonb)
    -- An app from before several people could be on a job names the other person here.
    || case when jsonb_typeof(job -> 'partner') = 'object' then jsonb_build_object('partner',
      private.only_fields(job -> 'partner', '{id,name,from,first}')) else '{}' end
  end;
$$;

-- What of a shared job is kept once it is added (SK-CO): the record both people add to, the written parts
-- too. An app from before that ("shared" is not 2) promised nothing written was sent on, so of its
-- copy only the facts stay. Never private notes, nor each person's crew position or what they want to learn.
create or replace function private.kept_part(job jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select case when job is null or job -> 'shared' is distinct from '2' then private.job_facts(job) else
    private.only_fields(job, '{shared,v,type,at,savedAt,setting,notes,lesson}')
    || jsonb_build_object(
      'people', private.only_fields_of_each(job -> 'people', '{id,name,from,first}'),
      'skills', private.only_fields_of_each(job -> 'skills',
        '{id,name,level,by,attempts,success,doers,witnesses,complication}'),
      'meds', private.only_fields_of_each(job -> 'meds',
        '{card,medicineId,medicine,indication,guideline,note}'),
      'guidelines', private.only_fields_of_each(job -> 'guidelines', '{id,deviated,why}'),
      'quotes', private.only_fields_of_each(job -> 'quotes', '{text}'),
      'debriefNotes', private.only_fields_of_each(job -> 'debriefNotes', '{heading,text}'))
  end;
$$;

-- However a shared job is saved: private notes are never in it, once added it holds only what both people
-- share (kept_part), both ways, and one that is not theirs holds nothing.
create or replace function private.trim_shared_job() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'waiting' then
    new.body := new.body - 'privateNotes';
  elsif new.status = 'added' then
    new.body := case when new.body = '{}' then new.body else private.kept_part(new.body) end;
    new.to_body := private.kept_part(new.to_body);
  elsif new.status = 'declined' then
    new.body := '{}';
    new.to_body := null;
    new.from_taken := null;
    new.to_taken := null;
  end if;
  return new;
end;
$$;
drop trigger if exists trim_shared_job on public.shared_jobs;
create trigger trim_shared_job before insert or update on public.shared_jobs
  for each row execute function private.trim_shared_job();

-- True once a shared job is locked for everyone on it (feature 51): a later version is offered to nobody.
create or replace function private.is_job_locked(job public.shared_jobs) returns boolean
language sql stable set search_path = '' as $$
  select now() >= private.entry_locks_at(job.body -> 'savedAt');
$$;

-- Offers your entry's Job to `person`, or brings the offer in line when it is saved again: a
-- waiting offer takes the new copy; one already added too (what trim_shared_job leaves of it), as a new
-- version to offer them when those changed (SK-BX); a new person gets a new offer; one they said was
-- not theirs stays empty.
create or replace function public.share_job(person uuid, entry text, job jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or person is null or person = auth.uid()
    or not exists (select 1 from public.profiles p where p.id = person) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  insert into public.shared_jobs as s (from_id, to_id, entry_id, body)
  values (auth.uid(), person, entry, job)
  on conflict (from_id, entry_id) do update set
    body = case when s.to_id <> excluded.to_id then excluded.body
      when s.status = 'declined' then s.body
      -- (One still waiting takes a change made in time but sent late, as from a phone with no signal.)
      when s.status = 'added' and private.is_job_locked(s) then s.body
      else excluded.body end,
    from_version = case when s.to_id <> excluded.to_id then 0
      when s.status = 'added' and not private.is_job_locked(s)
        and private.kept_part(s.body) <> private.kept_part(excluded.body)
        then s.from_version + 1
      else s.from_version end,
    to_version = case when s.to_id <> excluded.to_id then 0 else s.to_version end,
    from_seen = case when s.to_id <> excluded.to_id then 0 else s.from_seen end,
    to_seen = case when s.to_id <> excluded.to_id then 0 else s.to_seen end,
    to_body = case when s.to_id <> excluded.to_id then null else s.to_body end,
    from_taken = case when s.to_id <> excluded.to_id then null else s.from_taken end,
    to_taken = case when s.to_id <> excluded.to_id then null else s.to_taken end,
    status = case when s.to_id <> excluded.to_id then 'waiting' else s.status end,
    to_id = excluded.to_id,
    updated_at = now();
end;
$$;

-- Takes back your offer of an entry's Job, unless the other person has already answered it.
create or replace function public.unshare_job(entry text) returns void
language sql security definer set search_path = '' as $$
  delete from public.shared_jobs
  where from_id = auth.uid() and entry_id = entry and status = 'waiting';
$$;

-- The jobs others offered you that you have not answered, with the writer's name.
create or replace function public.shared_jobs_for_me()
returns table (id uuid, from_name text, body jsonb, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select j.id, p.name, j.body, j.updated_at from public.shared_jobs j
  join public.profiles p on p.id = j.from_id
  where j.to_id = auth.uid() and j.status = 'waiting'
  order by j.created_at;
$$;

-- Answers an offer made to you: 'added' (it is in your log now) or 'declined' (not yours, which
-- empties it).
create or replace function public.answer_shared_job(job uuid, answer text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if answer not in ('added', 'declined') then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  update public.shared_jobs set status = answer, updated_at = now()
  where id = job and to_id = auth.uid();
end;
$$;

-- Keeps your version of a job someone offered you (SK-BX): when you add it, and whenever you change
-- it after. `copy` is it as the writer would keep it, so theirs can be compared with it; `is_change`
-- says it differs from what the writer has, so it is offered to them as a new version.
-- Once the job is locked it can still be added, as they corrected it, but that is not offered on (feature 51).
-- `taken` is what they started from, as codes: both of you go on from there. The writer's version then counts as
-- new once, as it may have been saved again meanwhile.
drop function if exists public.keep_shared_job(uuid, jsonb, boolean);
create or replace function public.keep_shared_job(
  job uuid, copy jsonb, is_change boolean, taken jsonb default null)
returns void
language sql security definer set search_path = '' as $$
  update public.shared_jobs s set status = 'added',
    to_body = case when s.to_body is not null and private.is_job_locked(s) then s.to_body else copy end,
    to_version = s.to_version + case when private.is_job_locked(s) then 0
      when s.to_body is null then coalesce(is_change, false)::int
      else (private.kept_part(s.to_body) <> private.kept_part(copy))::int end,
    from_version = case when s.to_body is null and taken is not null
      then greatest(s.from_version, 1) else s.from_version end,
    from_taken = case when s.to_body is null then coalesce(taken, s.from_taken) else s.from_taken end,
    to_taken = case when s.to_body is null then coalesce(taken, s.to_taken) else s.to_taken end,
    updated_at = now()
  where s.id = job and s.to_id = auth.uid();
$$;

-- The jobs you share with someone who has added theirs, either way round, changed since `since`:
-- the other person's version as you would keep it (null from an app before SK-BX), its number and
-- the newest you have dealt with, with what you took in of it, what they took in of yours, and whether
-- that was your newest version. entry_id is your entry's for a job you wrote, else ''.
drop function if exists public.linked_jobs(timestamptz); -- it may be here with fewer columns
create or replace function public.linked_jobs(since timestamptz default '-infinity')
returns table (id uuid, entry_id text, other_id uuid, other_name text, their_body jsonb,
  their_version int, seen int, updated_at timestamptz, taken jsonb, their_taken jsonb,
  mine_seen boolean)
language sql stable security definer set search_path = '' as $$
  select j.id, case when mine then j.entry_id else '' end, p.id, p.name,
    case when mine then j.to_body else j.body end,
    case when mine then j.to_version else j.from_version end,
    case when mine then j.from_seen else j.to_seen end,
    j.updated_at,
    case when mine then j.from_taken else j.to_taken end,
    case when mine then j.to_taken else j.from_taken end,
    case when mine then j.to_seen >= j.from_version else j.from_seen >= j.to_version end
  from public.shared_jobs j
  cross join lateral (select j.from_id = auth.uid() as mine) side
  join public.profiles p on p.id = case when mine then j.to_id else j.from_id end
  where auth.uid() in (j.from_id, j.to_id) and j.status = 'added' and j.updated_at >= since
  order by j.updated_at desc
  limit 300;
$$;

-- You have dealt with the other person's version `version` of a job: yours is up to date with it, or stays as it is.
-- `taken` is that version as codes; an app from before leaves it out.
drop function if exists public.see_linked_job(uuid, int);
create or replace function public.see_linked_job(job uuid, version int, taken jsonb default null)
returns void
language sql security definer set search_path = '' as $$
  update public.shared_jobs s set
    from_seen = case when s.from_id = auth.uid()
      then greatest(s.from_seen, least(version, s.to_version)) else s.from_seen end,
    to_seen = case when s.to_id = auth.uid()
      then greatest(s.to_seen, least(version, s.from_version)) else s.to_seen end,
    from_taken = case when s.from_id = auth.uid() and version >= s.from_seen
      then coalesce(taken, s.from_taken) else s.from_taken end,
    to_taken = case when s.to_id = auth.uid() and version >= s.to_seen
      then coalesce(taken, s.to_taken) else s.to_taken end,
    updated_at = now()
  where s.id = job and auth.uid() in (s.from_id, s.to_id);
$$;

create or replace function public.custom_scenarios_by_id(wanted text[])
returns table (id text, scenario jsonb)
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  if coalesce(array_length(wanted, 1), 0) > 100 then
    raise exception 'Ask for at most 100 scenarios';
  end if;
  return query select c.id, c.scenario from public.custom_scenarios c where c.id = any (wanted);
end;
$$;

-- An editor marks a suggested custom scenario as added to the bank or not for the bank (CS-D).
create or replace function public.set_custom_scenario_status(scenario_id text, new_status text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role('editor') then
    raise exception 'Only editors decide on suggested scenarios';
  end if;
  if new_status not in ('new', 'added', 'declined') then
    raise exception 'Not a status';
  end if;
  update public.custom_scenarios c set status = new_status
  where c.id = scenario_id and c.suggested;
  if not found then
    raise exception 'No suggested scenario with that id';
  end if;
end;
$$;

-- The signed-in person's mentors and mentees, with names, for Settings > Account. A mentee
-- cannot read their mentor's profile (the rules let mentors see mentees, not the other way), so
-- the names come through here. relation is 'mentor' (they mentor me) or 'mentee'.
create or replace function public.my_mentor_links()
returns table (person uuid, name text, relation text)
language sql stable security definer set search_path = '' as $$
  select ml.mentor_id, p.name, 'mentor' from public.mentor_links ml
  join public.profiles p on p.id = ml.mentor_id where ml.mentee_id = auth.uid()
  union all
  select ml.mentee_id, p.name, 'mentee' from public.mentor_links ml
  join public.profiles p on p.id = ml.mentee_id where ml.mentor_id = auth.uid();
$$;

-- For a manager: every mentor link between two people of their team, with names.
create or replace function public.team_mentor_links()
returns table (mentor_id uuid, mentor_name text, mentee_id uuid, mentee_name text)
language sql stable security definer set search_path = '' as $$
  select ml.mentor_id, mp.name, ml.mentee_id, ep.name
  from public.mentor_links ml
  join public.profiles mp on mp.id = ml.mentor_id
  join public.profiles ep on ep.id = ml.mentee_id
  where private.has_role('manager')
    and exists (select 1 from public.team_members tm
      where tm.manager_id = auth.uid() and tm.member_id = ml.mentor_id)
    and exists (select 1 from public.team_members tm
      where tm.manager_id = auth.uid() and tm.member_id = ml.mentee_id);
$$;

-- For the owner: every mentor link, with names (MV-N).
create or replace function public.all_mentor_links()
returns table (mentor_id uuid, mentor_name text, mentee_id uuid, mentee_name text)
language sql stable security definer set search_path = '' as $$
  select ml.mentor_id, mp.name, ml.mentee_id, ep.name
  from public.mentor_links ml
  join public.profiles mp on mp.id = ml.mentor_id
  join public.profiles ep on ep.id = ml.mentee_id
  where private.has_role('owner')
  order by lower(mp.name), lower(ep.name);
$$;

-- A manager ends a mentor link between two people of their team; the owner, any link (MV-N).
create or replace function public.unassign_mentor(mentor uuid, mentee uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not (private.has_role('owner') or (private.has_role('manager') and exists (
    select 1 from public.team_members tm where tm.manager_id = auth.uid() and tm.member_id = mentor
  ) and exists (
    select 1 from public.team_members tm where tm.manager_id = auth.uid() and tm.member_id = mentee
  ))) then
    raise exception 'Only a manager can remove mentors within their team';
  end if;
  delete from public.mentor_links ml where ml.mentor_id = mentor and ml.mentee_id = mentee;
end;
$$;

/* ---------- The shared mentoring space (feature 31) ---------- */

-- Who wrote and last changed an item, and when, come from the database, not the app. An item
-- cannot be moved to another pair or kind. Only the mentor confirms a skill check or a debrief
-- (F19): the mentee's own save never does, and a change of theirs takes the confirmation off.
create or replace function private.mentoring_item_stamps() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.kind in ('skill_check', 'debrief') and auth.uid() is distinct from new.mentor_id then
    new.done := tg_op = 'UPDATE' and old.done and new.done and new.body = old.body;
  end if;
  if tg_op = 'INSERT' then
    new.created_by := auth.uid();
    new.created_at := now();
  else
    new.mentor_id := old.mentor_id;
    new.mentee_id := old.mentee_id;
    new.kind := old.kind;
    new.created_by := old.created_by;
    new.created_at := old.created_at;
  end if;
  new.updated_by := auth.uid();
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists mentoring_item_stamps on public.mentoring_items;
create trigger mentoring_item_stamps before insert or update on public.mentoring_items
  for each row execute function private.mentoring_item_stamps();

-- A locked debrief can be confirmed or deleted, but nothing in it changed (feature 51).
create or replace function private.refuse_late_debrief() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.kind = 'debrief' and new.body is distinct from old.body and now() > interval '65 minutes'
    + private.entry_locks_at(to_jsonb((extract(epoch from old.created_at) * 1000)::bigint)) then
    raise exception 'locked' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists refuse_late_debrief on public.mentoring_items;
create trigger refuse_late_debrief before update on public.mentoring_items
  for each row execute function private.refuse_late_debrief();

/* ---------- No NHI numbers (feature 53, NH-B) ---------- */

-- True when a text has an NHI: ABC1234 or the newer ABC12DE, in capitals or not. Not a month and year (Dec2026)
-- or an amount (TXA10mg). The app keeps the same rule (src/nhiCheck.js; tests/nhiCheck.test.js runs both).
create or replace function private.has_nhi(typed text) returns boolean
language sql immutable set search_path = '' as $$
  select exists (
    select 1 from regexp_matches(coalesce(typed, ''),
      '(?<![a-z0-9])(?:nhi)?([a-hj-np-z]{3})([0-9]{4}|[0-9]{2}[a-hj-np-z]{2})(?![a-z0-9])', 'gi') as part
    where not (part[1] ~* '^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)$' and part[2] ~ '^(19|20)[0-9]{2}$')
      and not (part[2] ~* '^[0-9]{2}(mg|ml|kg|mm|cm|hr)$'
        and (part[1] || part[2] <> upper(part[1] || part[2]) or part[1] ~* '^(txa|gtn)$'))
  );
$$;

-- True when any text in a JSON value has an NHI, except ids, codes and links the app makes (as src/nhiCheck.js).
create or replace function private.has_nhi_in(typed jsonb) returns boolean
language sql immutable set search_path = '' as $$
  with recursive parts(part) as (
    select typed
    union all
    select inner_part from parts cross join lateral (
      select value from jsonb_each(case when jsonb_typeof(part) = 'object' then part else '{}' end)
      where key not in ('id', 'url', 'taken')
      union all
      select value from jsonb_array_elements(case when jsonb_typeof(part) = 'array' then part else '[]' end)
    ) as inside(inner_part)
  )
  select coalesce(bool_or(private.has_nhi(part #>> '{}')), false) from parts where jsonb_typeof(part) = 'string';
$$;

-- Refuses a skills-log entry, guideline note, scenario run, shared job, debrief, mentoring item or written
-- scenario with an NHI in it. Only text being added or changed is looked at, so nothing else about an older row
-- is held up. The app says "not saved" and keeps it on the phone (23514: never sent again unchanged).
create or replace function private.refuse_nhi() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  before jsonb := case when tg_op = 'UPDATE' then to_jsonb(old) end;
  after jsonb := to_jsonb(new);
  part text;
  typed jsonb;
begin
  if tg_table_name = 'entries' and after ->> 'id' !~ '^(cpg-|skill-log-|scenario-run-)' then
    return null; -- the app's own records: quiz times, settings, lists
  end if;
  foreach part in array tg_argv loop
    typed := after -> part;
    if typed is distinct from before -> part then
      if tg_table_name = 'entries' then -- JSON kept as text, or a note typed by hand
        typed := case when jsonb_typeof(private.try_json(after ->> part)) in ('object', 'array')
          then private.try_json(after ->> part) else typed end;
      end if;
      if private.has_nhi_in(typed) then
        raise exception 'This has an NHI number in it' using errcode = '23514';
      end if;
    end if;
  end loop;
  return null;
end;
$$;
drop trigger if exists refuse_nhi on public.entries;
create trigger refuse_nhi after insert or update on public.entries
  for each row execute function private.refuse_nhi('n');
drop trigger if exists refuse_nhi on public.shared_jobs;
create trigger refuse_nhi after insert or update on public.shared_jobs
  for each row execute function private.refuse_nhi('body', 'to_body');
drop trigger if exists refuse_nhi on public.mentoring_items;
create trigger refuse_nhi after insert or update on public.mentoring_items
  for each row execute function private.refuse_nhi('body');
drop trigger if exists refuse_nhi on public.custom_scenarios;
create trigger refuse_nhi after insert or update on public.custom_scenarios
  for each row execute function private.refuse_nhi('scenario');
drop trigger if exists refuse_nhi on public.run_offers;
create trigger refuse_nhi after insert or update on public.run_offers
  for each row execute function private.refuse_nhi('title', 'run');

-- Keeps the debriefs of a link about to go for both its people (SK-BY), with the other's name. One
-- whose account is being deleted has no profile by now, so gets none; keep_farewell_copies has
-- already kept them, with that person's name, for the other.
create or replace function private.keep_debriefs(mentor uuid, mentee uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.kept_debriefs where delete_after < now();
  insert into public.kept_debriefs (person, item_id, item, other_name)
  select p.id, i.id, to_jsonb(i),
    coalesce((select o.name from public.profiles o
      where o.id = case when p.id = i.mentor_id then i.mentee_id else i.mentor_id end), '')
  from public.mentoring_items i
  join public.profiles p on p.id in (i.mentor_id, i.mentee_id)
  where i.mentor_id = mentor and i.mentee_id = mentee and i.kind = 'debrief'
  on conflict do nothing;
$$;

create or replace function private.keep_debriefs_of_link() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.keep_debriefs(old.mentor_id, old.mentee_id);
  return old;
end;
$$;
drop trigger if exists keep_debriefs_of_link on public.mentor_links;
create trigger keep_debriefs_of_link before delete on public.mentor_links
  for each row execute function private.keep_debriefs_of_link();

-- True when the signed-in person may set someone's study for them from the manager page
-- (MV-S): the owner, for anyone, or a manager, for someone in their team.
create or replace function private.manages(person uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_role('owner') or (private.has_role('manager') and exists (
    select 1 from public.team_members tm where tm.manager_id = auth.uid() and tm.member_id = person
  ));
$$;

-- Adds guidelines to someone's "Guidelines to learn" list (the review-queue entry, src/queue.js)
-- from a debrief (MS-P): their own, or that of the other person of a mentor link, either way;
-- or from the manager page, by their manager or the owner (MV-S). Guidelines already listed are
-- skipped and the list keeps at most 10, as the app does (MV-S). Returns how many were added;
-- the person's app picks the list up at its next sync.
create or replace function public.add_to_learn(person uuid, guideline_ids text[])
returns int
language plpgsql security definer set search_path = '' as $$
declare
  saved public.entries%rowtype;
  queue jsonb;
  guideline text;
  added int := 0;
begin
  if auth.uid() is null or not (person = auth.uid() or private.manages(person) or exists (
    select 1 from public.mentor_links ml
    where (ml.mentor_id = auth.uid() and ml.mentee_id = person)
       or (ml.mentee_id = auth.uid() and ml.mentor_id = person)
  )) then
    raise exception 'Only this person, their mentor or mentee, or their manager can add to their list';
  end if;
  if coalesce(array_length(guideline_ids, 1), 0) > 10
    or exists (select 1 from unnest(guideline_ids) g where g !~ '^[A-Za-z0-9._-]{1,40}$') then
    raise exception 'Not a list of guidelines';
  end if;
  select * into saved from public.entries e
  where e.user_id = person and e.id = 'review-queue' for update;
  queue := private.try_json(saved.n);
  if jsonb_typeof(queue) is distinct from 'array' then queue := '[]'; end if;
  foreach guideline in array coalesce(guideline_ids, '{}') loop
    exit when jsonb_array_length(queue) >= 10;
    if not exists (select 1 from jsonb_array_elements(queue) q where q ->> 'id' = guideline) then
      queue := queue || jsonb_build_array(jsonb_build_object('id', guideline, 'done', false));
      added := added + 1;
    end if;
  end loop;
  if added > 0 then
    insert into public.entries (user_id, id, s, n, t)
    values (person, 'review-queue', 'i', queue::text,
      greatest(coalesce(saved.t, 0) + 1, (extract(epoch from clock_timestamp()) * 1000)::bigint))
    on conflict (user_id, id) do update set s = excluded.s, n = excluded.n, t = excluded.t;
  end if;
  return added;
end;
$$;

/* ---------- The owner's password reset (SB-H) ---------- */

-- No emails are sent, so a forgotten password is reset by the owner (role 'owner' in roles) on
-- the manager page. Sets the new password, marks the email as confirmed (so an account made
-- while "Confirm email" was on can sign in), signs the account out everywhere and forgets its phones, so
-- none goes on getting its notifications (NT-E): each comes back when it signs in. Returns false
-- when no account has that email.
create or replace function public.reset_password(account_email text, new_password text)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  found_id uuid;
begin
  if not private.has_role('owner') then
    raise exception 'Only the owner can reset passwords';
  end if;
  if char_length(coalesce(new_password, '')) < 8 then
    raise exception 'The new password must be at least 8 characters';
  end if;
  update auth.users u
  set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')),
    email_confirmed_at = coalesce(u.email_confirmed_at, now()),
    updated_at = now()
  where lower(u.email) = lower(trim(account_email))
  returning u.id into found_id;
  if found_id is null then
    return false;
  end if;
  delete from auth.sessions s where s.user_id = found_id;
  delete from public.notice_phones n where n.user_id = found_id;
  delete from public.push_subscriptions s where s.user_id = found_id;
  return true;
end;
$$;

/* ---------- The owner's People and roles (manager page, 7 Dec 2026) ---------- */

-- Every account, for the owner only: name, email, roles, and the managers whose team they are in.
-- Lets the owner give roles and fill teams on the manager page instead of the Table Editor.
create or replace function public.owner_people()
returns table (id uuid, name text, email text, roles text[], managers uuid[])
language sql stable security definer set search_path = '' as $$
  select p.id, p.name, u.email::text,
    coalesce((select array_agg(r.role order by r.role) from public.roles r where r.user_id = p.id),
      '{}'),
    coalesce((select array_agg(tm.manager_id) from public.team_members tm
      where tm.member_id = p.id), '{}')
  from public.profiles p
  join auth.users u on u.id = p.id
  where private.has_role('owner')
  order by lower(p.name), u.email;
$$;

-- The owner gives (has = true) or takes away a role. The owner cannot take their own owner role
-- away, so the app always has an owner. Taking away manager leaves the team rows, unused.
create or replace function public.set_role(person uuid, role_name text, has boolean)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role('owner') then
    raise exception 'Only the owner can change roles';
  end if;
  if role_name not in ('manager', 'editor', 'owner') then
    raise exception 'Unknown role';
  end if;
  if not has and role_name = 'owner' and person = auth.uid() then
    raise exception 'You cannot take away your own owner role';
  end if;
  if has then
    insert into public.roles (user_id, role) values (person, role_name) on conflict do nothing;
  else
    delete from public.roles r where r.user_id = person and r.role = role_name;
  end if;
end;
$$;

-- The owner puts someone in a manager's team (is_member = true) or takes them out.
create or replace function public.set_team_member(manager uuid, member uuid, is_member boolean)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role('owner') then
    raise exception 'Only the owner can change teams';
  end if;
  if manager = member then
    raise exception 'A manager is not in their own team';
  end if;
  if is_member then
    insert into public.team_members (manager_id, member_id) values (manager, member)
    on conflict do nothing;
  else
    delete from public.team_members tm where tm.manager_id = manager and tm.member_id = member;
  end if;
end;
$$;

-- The scenarios a manager or the owner recommends to someone (MV-S): the
-- recommended-scenarios entry, a list of { id, at }, shown at the top of their Scenarios screen
-- until they run it. Recommendations already run since are dropped whenever the list changes.
-- keep = true adds one (at most 5 waiting, no repeats); false takes it off. Returns how many
-- are waiting, or -1 when the list was full.
create or replace function public.recommend_scenario(person uuid, scenario text, keep boolean)
returns int
language plpgsql security definer set search_path = '' as $$
declare
  saved public.entries%rowtype;
  waiting jsonb;
begin
  if auth.uid() is null or not private.manages(person) then
    raise exception 'Only their manager or the owner can recommend scenarios to this person';
  end if;
  if scenario !~ '^[A-Za-z0-9_-]{1,27}$' then
    raise exception 'Not a scenario';
  end if;
  select * into saved from public.entries e
  where e.user_id = person and e.id = 'recommended-scenarios' for update;
  waiting := private.try_json(saved.n);
  if jsonb_typeof(waiting) is distinct from 'array' then waiting := '[]'; end if;
  -- Keep those not run since they were recommended, and not the one being taken off.
  select coalesce(jsonb_agg(r.value), '[]') into waiting
  from jsonb_array_elements(waiting) r
  where jsonb_typeof(r.value -> 'at') = 'number'
    and (keep or r.value ->> 'id' <> scenario)
    and not exists (
      select 1 from public.entries run_entry,
        jsonb_array_elements(case when jsonb_typeof(private.try_json(run_entry.n) -> 'runs') = 'array'
          then private.try_json(run_entry.n) -> 'runs' else '[]' end) run
      where run_entry.user_id = person and run_entry.id = 'scenario-run-' || (r.value ->> 'id')
        and jsonb_typeof(run -> 'at') = 'number'
        and (run ->> 'at')::numeric > (r.value ->> 'at')::numeric
    );
  if keep and not exists (select 1 from jsonb_array_elements(waiting) r where r.value ->> 'id' = scenario) then
    if jsonb_array_length(waiting) >= 5 then
      return -1;
    end if;
    waiting := waiting || jsonb_build_array(jsonb_build_object(
      'id', scenario, 'at', (extract(epoch from clock_timestamp()) * 1000)::bigint));
  end if;
  insert into public.entries (user_id, id, s, n, t)
  values (person, 'recommended-scenarios', 'i', waiting::text,
    greatest(coalesce(saved.t, 0) + 1, (extract(epoch from clock_timestamp()) * 1000)::bigint))
  on conflict (user_id, id) do update set s = excluded.s, n = excluded.n, t = excluded.t;
  return jsonb_array_length(waiting);
end;
$$;

-- Copies each mentoring space of someone about to go to its other person. A mentor's own notes go
-- only to that mentor. A space with nothing in it is not copied.
create or replace function private.keep_farewell_copies(leaver uuid) returns void
language sql security definer set search_path = '' as $$
  select private.keep_debriefs(l.mentor_id, l.mentee_id) from public.mentor_links l
  where leaver in (l.mentor_id, l.mentee_id);
  delete from public.farewell_copies where delete_after < now();
  insert into public.farewell_copies (person, other_name, was_mentor, items)
  select
    case when i.mentor_id = leaver then i.mentee_id else i.mentor_id end,
    (select p.name from public.profiles p where p.id = leaver),
    i.mentor_id = leaver,
    jsonb_agg(jsonb_build_object('kind', i.kind, 'body', i.body, 'done', i.done,
      'created_at', i.created_at) order by i.created_at)
  from public.mentoring_items i
  where leaver in (i.mentor_id, i.mentee_id)
    and not (i.kind = 'mentor_note' and i.mentor_id = leaver)
  group by i.mentor_id, i.mentee_id;
$$;

-- The owner deletes someone's account for good (MV-S): their sign-in and, through the tables'
-- cascades, their profile, study, history, roles, teams, mentor links and mentoring spaces.
-- Never the owner's own account. Returns false when there was no such account.
create or replace function public.delete_account(person uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role('owner') then
    raise exception 'Only the owner can delete accounts';
  end if;
  if person = auth.uid() then
    raise exception 'The owner cannot delete their own account';
  end if;
  perform private.keep_farewell_copies(person);
  delete from auth.users u where u.id = person;
  return found;
end;
$$;

-- Anyone deletes their own account for good (F23), the same way; never the owner's, without whom
-- nobody could give roles or reset a password.
create or replace function public.delete_my_account() returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  if private.has_role('owner') then
    raise exception 'The owner cannot delete their own account';
  end if;
  perform private.keep_farewell_copies(auth.uid());
  delete from auth.users u where u.id = auth.uid();
  return found;
end;
$$;

/* ---------- Manager and mentor page ---------- */

-- The entries of everyone the signed-in person may see (not their own), for the manager page and
-- the mentoring space: what they have done, never how they scored (MV-T). Notes are left out except
-- the date a guideline was marked, when a guideline quiz was last played, flashcard timings, and
-- the number and times of scenario runs (no ratings, struggled guidelines or debrief words).
create or replace function public.viewer_entries()
returns table (user_id uuid, name text, id text, s text, n text, t bigint)
language sql stable security definer set search_path = '' as $$
  select e.user_id, p.name, e.id, e.s,
    case
      when e.id like 'quiz-order-%' then coalesce((
        select jsonb_build_object('lastAt', q.last_at)::text from private.quiz_last(e.n) q
      ), '')
      when e.id like 'marked-%' or (e.id like 'quiz-%' and e.id <> 'quiz-settings')
        or e.id in ('review-queue', 'recommended-scenarios') then e.n
      when e.id like 'scenario-run-%' then coalesce((
        select jsonb_build_object(
          'count', saved -> 'count',
          'runs', coalesce((
            select jsonb_agg(jsonb_build_object('at', run -> 'at'))
            from jsonb_array_elements(
              case when jsonb_typeof(saved -> 'runs') = 'array' then saved -> 'runs' else '[]' end
            ) as runs (run)
          ), '[]'::jsonb)
        )::text
        from (select private.try_json(e.n) as saved) parsed
        where jsonb_typeof(saved) = 'object'
      ), '')
      else ''
    end,
    e.t
  from public.entries e
  join public.profiles p on p.id = e.user_id
  where e.user_id <> auth.uid() and private.can_view(e.user_id) and e.id not like 'skill-log-%'
  union all
  -- Nothing of the Skill tracker but when it was last used, so "Last active" stays right (F20).
  select e.user_id, max(p.name), 'last-active', 'i', '', max(e.t)
  from public.entries e
  join public.profiles p on p.id = e.user_id
  where e.user_id <> auth.uid() and private.can_view(e.user_id) and e.id like 'skill-log-%'
  group by e.user_id;
$$;

-- The history of everyone the signed-in person may see (not their own), for the manager page's
-- charts. A quiz play or scenario run is there with its time but not its score (MV-T).
create or replace function public.viewer_history()
returns table (row_id bigint, user_id uuid, entry_id text, value text, at bigint, source text)
language sql stable security definer set search_path = '' as $$
  select h.row_id, h.user_id, h.entry_id,
    case when h.entry_id like 'quiz-order-%' or h.entry_id like 'scenario-run-%' then '' else h.value end,
    h.at, h.source
  from public.history h
  where h.user_id <> auth.uid() and private.can_view(h.user_id);
$$;

/* ---------- Notifications about jobs and debriefs (feature 41) ---------- */

-- False when the sign-in making this request has been ended (signed out, or a password reset): its token
-- goes on working for up to an hour, which must not register a phone again.
create or replace function private.is_sign_in_open() returns boolean
language sql stable security definer set search_path = '' as $$
  select claim.id is null or exists (select 1 from auth.sessions s where s.id::text = claim.id)
  from (select nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'session_id' as id) claim;
$$;

-- The reminder's phones are added by the app itself, so the same check is a trigger there. Its sender, which
-- has no sign-in, is let through.
create or replace function private.refuse_ended_sign_in() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_sign_in_open() then
    raise exception 'Not signed in';
  end if;
  return new;
end;
$$;
drop trigger if exists refuse_ended_sign_in on public.push_subscriptions;
create trigger refuse_ended_sign_in before insert or update on public.push_subscriptions
  for each row execute function private.refuse_ended_sign_in();

-- This phone gets notifications for whoever is signed in on it now. A phone someone else used
-- before changes hands: only it knows its own address. The oldest beyond ten is forgotten.
-- `kinds` is what this phone wants (NT-D); an app from before that leaves it out, and it stays as it was.
drop function if exists public.set_notice_phone(text, text, text);
create or replace function public.set_notice_phone(
  address text, p256dh_key text, auth_key text, kinds text[] default null)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not private.is_sign_in_open() then
    raise exception 'Not signed in';
  end if;
  insert into public.notice_phones as n (endpoint, user_id, p256dh, auth, wants)
  values (address, auth.uid(), p256dh_key, auth_key, coalesce(kinds, '{jobs,debriefs,declined}'))
  on conflict (endpoint) do update set
    user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
    wants = case when kinds is null and n.user_id = excluded.user_id then n.wants
      else excluded.wants end;
  delete from public.notice_phones n where n.user_id = auth.uid() and n.endpoint in (
    select o.endpoint from public.notice_phones o where o.user_id = auth.uid()
    order by (o.endpoint = address) desc, o.created_at desc offset 10);
end;
$$;

-- Calls the job-notices Edge Function, as the reminder's schedule calls its own (the same key in
-- Vault). Never stops the save that led to it: at worst the notification waits for the next one.
create or replace function private.wake_notice_sender() returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(
    url := 'https://ntivdqtfkczabisjbzeh.supabase.co/functions/v1/job-notices',
    headers := jsonb_build_object('Content-Type', 'application/json', 'apikey',
      (select decrypted_secret from vault.decrypted_secrets where name = 'reminder_secret_key')),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000
  );
exception when others then
  raise warning 'The notification could not be sent on: %', sqlerrm;
end;
$$;

-- The switch in Settings a kind of notification belongs to (NT-D). One about a shift colour, which only
-- the owner and managers get, has none: it comes to any phone with some kind on.
create or replace function private.notice_switch(notice text) returns text
language sql immutable set search_path = '' as $$
  select case when notice in ('job', 'simulation') then 'jobs'
    when notice in ('debrief', 'mentor_debrief') then 'debriefs'
    when notice = 'run' then 'runs'
    when notice = 'shift' then null else notice end;
$$;

-- Puts a notification in line for `person`, about something `who` did, if a phone of theirs wants it.
-- At most 30 an hour come from one person (NT-F), and 10 about their shift colour, counted apart so
-- neither uses up the other; past that the app still shows it.
-- `about` is the shared job, and `is_supervising` whether it says `person` supervised (NT-G).
drop function if exists private.add_notice(uuid, text, uuid);
create or replace function private.add_notice(
  person uuid, notice text, who uuid, about uuid default null, is_supervising boolean default false)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('notice ' || who, 0)); -- two at once count each other
  delete from private.notice_sends n where n.sender = who and n.sent_at < now() - interval '1 hour';
  if (select count(*) from private.notice_sends n where n.sender = who
      and n.is_shift = (notice = 'shift')) >= (case when notice = 'shift' then 10 else 30 end) then
    return;
  end if;
  insert into public.push_notices (to_id, kind, from_name, job, supervising)
  select person, notice, coalesce((select p.name from public.profiles p where p.id = who), ''),
    about, is_supervising
  where exists (select 1 from public.notice_phones n
    where n.user_id = person and coalesce(private.notice_switch(notice) = any (n.wants), true));
  if found then
    insert into private.notice_sends (sender, is_shift) values (who, notice = 'shift');
    perform private.wake_notice_sender();
  end if;
end;
$$;

-- True when an offered job says its reader supervised someone: place 0 in its people is the reader
-- (src/skillPeople.js, packPeople), and an older app gave only the level.
create or replace function private.says_you_supervised(job jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_path_exists(job, '$.skills[*].doers[*][1] ? (@ == 0)')
    or jsonb_path_exists(job, '$.skills[*].level ? (@ == "supervisor")'), false);
$$;

-- A job offered to someone tells them; "Not mine" tells its writer.
create or replace function private.notice_of_shared_job() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'waiting' and (tg_op = 'INSERT' or new.to_id <> old.to_id) then
    perform private.add_notice(new.to_id,
      case when new.body ->> 'type' = 'sim' then 'simulation' else 'job' end, new.from_id,
      new.id, private.says_you_supervised(new.body));
  elsif tg_op = 'UPDATE' and new.status = 'declined' and old.status <> 'declined' then
    perform private.add_notice(new.from_id, 'declined', new.to_id);
  end if;
  return null;
end;
$$;
drop trigger if exists notice_of_shared_job on public.shared_jobs;
create trigger notice_of_shared_job after insert or update on public.shared_jobs
  for each row execute function private.notice_of_shared_job();

-- A debrief a mentee wrote, or changed after it was confirmed, tells the mentor to confirm it; a new
-- one a mentor wrote tells the mentee (NT-C).
create or replace function private.notice_of_debrief() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.kind <> 'debrief' then
    return null;
  end if;
  if not new.done and new.updated_by = new.mentee_id and (tg_op = 'INSERT' or old.done) then
    perform private.add_notice(new.mentor_id, 'debrief', new.mentee_id);
  elsif tg_op = 'INSERT' and new.updated_by = new.mentor_id then
    perform private.add_notice(new.mentee_id, 'mentor_debrief', new.mentor_id);
  end if;
  return null;
end;
$$;
drop trigger if exists notice_of_debrief on public.mentoring_items;
create trigger notice_of_debrief after insert or update on public.mentoring_items
  for each row execute function private.notice_of_debrief();

-- For the job-notices Edge Function only (its secret key): takes what waits, once, with each phone
-- to send it to. Anything over a day old is dropped, and so is what the hourly limit no longer needs.
drop function if exists public.take_notices(); -- it may be here with fewer columns
create or replace function public.take_notices()
returns table (kind text, from_name text, endpoint text, p256dh text, auth text, job uuid,
  supervising boolean)
language sql security definer set search_path = '' as $$
  delete from private.notice_sends s where s.sent_at < now() - interval '1 hour';
  -- Supabase refuses a delete without a "where" from the API, so this one names every row.
  with taken as (delete from public.push_notices n where n.id is not null returning n.*)
  select t.kind, t.from_name, p.endpoint, p.p256dh, p.auth, t.job, t.supervising
  from taken t join public.notice_phones p
    on p.user_id = t.to_id and coalesce(private.notice_switch(t.kind) = any (p.wants), true)
  where t.created_at > now() - interval '1 day'
  order by t.id;
$$;

/* ---------- Limits (F24) ---------- */

-- Far above any real use, so one account cannot fill the database. Counted once per save, for the
-- rows just added: { table, whose rows, how many }. Phones with a reminder are not refused: the
-- oldest beyond ten is forgotten, as it is a browser no longer used.
create or replace function private.limit_rows() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  owner_column text := tg_argv[0];
  most int := tg_argv[1]::int;
  is_over boolean;
begin
  execute format(
    'select exists (select 1 from (select distinct %1$I as who from added) a
      where (select count(*) from %2$I.%3$I t where t.%1$I = a.who) > %4$s)',
    owner_column, tg_table_schema, tg_table_name, most) into is_over;
  if is_over then
    raise exception 'Too many saved in %', tg_table_name using errcode = '54000';
  end if;
  return null;
end;
$$;
drop trigger if exists limit_entries on public.entries;
create trigger limit_entries after insert on public.entries referencing new table as added
  for each statement execute function private.limit_rows('user_id', '20000');
drop trigger if exists limit_shared_jobs on public.shared_jobs;
create trigger limit_shared_jobs after insert on public.shared_jobs referencing new table as added
  for each statement execute function private.limit_rows('from_id', '10000');
drop trigger if exists limit_custom_scenarios on public.custom_scenarios;
create trigger limit_custom_scenarios after insert on public.custom_scenarios
  referencing new table as added
  for each statement execute function private.limit_rows('author_id', '500');
drop trigger if exists limit_mentoring_items on public.mentoring_items;
create trigger limit_mentoring_items after insert on public.mentoring_items
  referencing new table as added
  for each statement execute function private.limit_rows('mentor_id', '20000');

drop trigger if exists limit_found_people on public.found_people;
create trigger limit_found_people after insert on public.found_people
  referencing new table as added
  for each statement execute function private.limit_rows('finder', '1000');

create or replace function private.keep_newest_phones() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.push_subscriptions s where s.user_id = new.user_id and s.endpoint in (
    select o.endpoint from public.push_subscriptions o where o.user_id = new.user_id
    order by (o.endpoint = new.endpoint) desc, o.created_at desc offset 10);
  return null;
end;
$$;
drop trigger if exists keep_newest_phones on public.push_subscriptions;
create trigger keep_newest_phones after insert on public.push_subscriptions
  for each row execute function private.keep_newest_phones();

-- Offers one person may have waiting for another: more than this is not real use.
create or replace function private.limit_waiting_offers() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.shared_jobs j where j.from_id = new.from_id
      and j.to_id = new.to_id and j.status = 'waiting') > 100 then
    raise exception 'Too many jobs waiting for this person' using errcode = '54000';
  end if;
  return null;
end;
$$;
drop trigger if exists limit_waiting_offers on public.shared_jobs;
create trigger limit_waiting_offers after insert on public.shared_jobs
  for each row execute function private.limit_waiting_offers();

/* ---------- Row level security: who may read and change what ---------- */

alter table public.profiles enable row level security;
alter table public.entries enable row level security;
alter table public.history enable row level security;
alter table public.roles enable row level security;
alter table public.team_members enable row level security;
alter table public.mentor_links enable row level security;
alter table public.mentor_codes enable row level security;
alter table public.run_codes enable row level security;
alter table public.run_offers enable row level security;
alter table public.edits enable row level security;
alter table public.mentoring_items enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.custom_scenarios enable row level security;
alter table public.shared_jobs enable row level security;
alter table public.farewell_copies enable row level security;
alter table public.kept_debriefs enable row level security;
alter table public.notice_phones enable row level security;
alter table public.push_notices enable row level security;
alter table public.shift_colours enable row level security;
alter table public.found_people enable row level security;
alter table private.notice_sends enable row level security;
alter table private.shift_refusals enable row level security;
alter table private.answered_run_offers enable row level security;

-- Profiles: read your own and those you may see; change only your own name.
drop policy if exists "read profiles you may see" on public.profiles;
create policy "read profiles you may see" on public.profiles
  for select to authenticated using (private.can_view(id));
drop policy if exists "change your own name" on public.profiles;
create policy "change your own name" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Entries: only your own, to read, add, change and remove. Others see numbers only, through
-- viewer_entries().
drop policy if exists "your own entries" on public.entries;
create policy "your own entries" on public.entries
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- History: read your own, as it holds scores (MV-T); others' through viewer_history(), without
-- them. Only the database writes it.
drop policy if exists "read history you may see" on public.history;
drop policy if exists "read your own history" on public.history;
create policy "read your own history" on public.history
  for select to authenticated using (user_id = auth.uid());

-- Roles and teams: read the rows about you. Only the owner changes them (set_role and
-- set_team_member, or the Table Editor).
drop policy if exists "read your roles" on public.roles;
create policy "read your roles" on public.roles
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "read your teams" on public.team_members;
create policy "read your teams" on public.team_members
  for select to authenticated using (manager_id = auth.uid() or member_id = auth.uid());

-- Mentor links: read and remove your own (as mentor or mentee); made only by add_mentor and
-- assign_mentor.
drop policy if exists "read your mentor links" on public.mentor_links;
create policy "read your mentor links" on public.mentor_links
  for select to authenticated using (mentor_id = auth.uid() or mentee_id = auth.uid());
drop policy if exists "remove your mentor links" on public.mentor_links;
create policy "remove your mentor links" on public.mentor_links
  for delete to authenticated using (mentor_id = auth.uid() or mentee_id = auth.uid());

-- The mentoring space: both people of the pair read and change its items; the mentor's own
-- notes (mentor_note) only the mentor (MS-D). The link must exist (the foreign key).
drop policy if exists "the pair shares its mentoring space" on public.mentoring_items;
create policy "the pair shares its mentoring space" on public.mentoring_items
  for all to authenticated
  using ((mentor_id = auth.uid() or mentee_id = auth.uid())
    and (kind <> 'mentor_note' or mentor_id = auth.uid()))
  with check ((mentor_id = auth.uid() or mentee_id = auth.uid())
    and (kind <> 'mentor_note' or mentor_id = auth.uid()));

-- Edits: anyone may read them (they are published in the app anyway); only editors change them.
drop policy if exists "anyone reads edits" on public.edits;
create policy "anyone reads edits" on public.edits
  for select to anon, authenticated using (true);
drop policy if exists "editors change edits" on public.edits;
create policy "editors change edits" on public.edits
  for all to authenticated using (private.has_role('editor')) with check (private.has_role('editor'));

-- Custom scenarios (CS-A): each person writes, reads and deletes their own (not once added to
-- the bank); editors read those suggested for the bank. Changes after that go through
-- set_custom_scenario_status.
drop policy if exists "write your own scenarios" on public.custom_scenarios;
create policy "write your own scenarios" on public.custom_scenarios
  for insert to authenticated with check (author_id = auth.uid() and status = 'new');
drop policy if exists "read your own scenarios, editors the suggested" on public.custom_scenarios;
create policy "read your own scenarios, editors the suggested" on public.custom_scenarios
  for select to authenticated
  using (author_id = auth.uid() or (suggested and private.has_role('editor')));
drop policy if exists "delete your own scenarios" on public.custom_scenarios;
create policy "delete your own scenarios" on public.custom_scenarios
  for delete to authenticated using (author_id = auth.uid() and status <> 'added');

-- Shared jobs: the writer and the other person read theirs; only the functions change them.
drop policy if exists "read your shared jobs" on public.shared_jobs;
create policy "read your shared jobs" on public.shared_jobs
  for select to authenticated using (from_id = auth.uid() or to_id = auth.uid());

-- Farewell copies: only your own, to read and to delete early; only the functions make them.
drop policy if exists "read your farewell copies" on public.farewell_copies;
create policy "read your farewell copies" on public.farewell_copies
  for select to authenticated using (person = auth.uid() and delete_after > now());
drop policy if exists "delete your farewell copies" on public.farewell_copies;
create policy "delete your farewell copies" on public.farewell_copies
  for delete to authenticated using (person = auth.uid());

-- Kept debriefs: only your own, to read, and to delete once your app has them.
drop policy if exists "read your kept debriefs" on public.kept_debriefs;
create policy "read your kept debriefs" on public.kept_debriefs
  for select to authenticated using (person = auth.uid());
drop policy if exists "delete your kept debriefs" on public.kept_debriefs;
create policy "delete your kept debriefs" on public.kept_debriefs
  for delete to authenticated using (person = auth.uid());

-- Phones that get notifications: read and remove your own; added only by set_notice_phone.
drop policy if exists "read your notice phones" on public.notice_phones;
create policy "read your notice phones" on public.notice_phones
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "remove your notice phones" on public.notice_phones;
create policy "remove your notice phones" on public.notice_phones
  for delete to authenticated using (user_id = auth.uid());

-- Shift colours and the people found by email: read your own, and take someone off your list; only the
-- functions change them otherwise.
drop policy if exists "read your shift colour" on public.shift_colours;
create policy "read your shift colour" on public.shift_colours
  for select to authenticated using (person = auth.uid());
drop policy if exists "read who you found" on public.found_people;
create policy "read who you found" on public.found_people
  for select to authenticated using (finder = auth.uid());
drop policy if exists "forget who you found" on public.found_people;
create policy "forget who you found" on public.found_people
  for delete to authenticated using (finder = auth.uid());

-- Push subscriptions: only your own phones, to add, read and remove.
drop policy if exists "your own push subscriptions" on public.push_subscriptions;
create policy "your own push subscriptions" on public.push_subscriptions
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- mentor_codes, run_codes and run_offers have no rules, so nobody can read or change them directly; only the
-- functions above use them.
revoke all on public.mentor_codes, public.run_codes, public.run_offers from anon, authenticated;
-- Nor push_notices, which only the Edge Function takes from.
revoke all on public.push_notices from anon, authenticated;
-- Nothing is open to visitors who are not signed in, except reading edits.
revoke all on public.profiles, public.entries, public.history, public.roles,
  public.team_members, public.mentor_links, public.mentoring_items, public.custom_scenarios,
  public.shared_jobs, public.farewell_copies, public.kept_debriefs, public.notice_phones,
  public.shift_colours, public.found_people
  from anon;
revoke all on private.notice_sends, private.shift_refusals, private.answered_run_offers
  from public, anon, authenticated;
revoke insert, update, delete on public.shared_jobs, public.shift_colours from authenticated;
revoke insert, update on public.farewell_copies, public.kept_debriefs, public.notice_phones,
  public.found_people
  from authenticated;
-- Custom scenarios change only through their rules and set_custom_scenario_status.
revoke update on public.custom_scenarios from authenticated;

-- Functions: only signed-in people may call the ones the app uses; each checks who is asking.
revoke execute on function public.new_mentor_code(), public.add_mentor(text),
  public.custom_scenarios_by_id(text[]), public.set_custom_scenario_status(text, text),
  public.new_run_code(), public.run_code_name(text), public.add_run_by_code(text, text, jsonb),
  public.send_run_offer(uuid, uuid, text, text, jsonb), public.my_run_offers(),
  public.withdraw_run_offer(uuid), public.answer_run_offer(uuid, boolean),
  public.assign_mentor(uuid, uuid), public.unassign_mentor(uuid, uuid),
  public.my_mentor_links(), public.team_mentor_links(), public.all_mentor_links(),
  public.viewer_entries(), public.viewer_history(),
  public.reset_password(text, text),
  public.owner_people(), public.set_role(uuid, text, boolean),
  public.set_team_member(uuid, uuid, boolean), public.add_mentee_run(uuid, text, jsonb),
  public.add_to_learn(uuid, text[]), public.recommend_scenario(uuid, text, boolean),
  public.delete_account(uuid), public.delete_my_account(), public.crew_people(), public.crew_for_job(text),
  public.crew_person_by_email(text),
  public.share_job(uuid, text, jsonb), public.unshare_job(text), public.shared_jobs_for_me(),
  public.answer_shared_job(uuid, text), public.keep_shared_job(uuid, jsonb, boolean, jsonb),
  public.linked_jobs(timestamptz), public.see_linked_job(uuid, int, jsonb),
  public.set_notice_phone(text, text, text, text[]),
  public.shifts_to_confirm(), public.confirm_shift(uuid, text, boolean),
  public.confirm_on_my_shift(text)
  from public, anon;
grant execute on function public.new_mentor_code(), public.add_mentor(text),
  public.custom_scenarios_by_id(text[]), public.set_custom_scenario_status(text, text),
  public.new_run_code(), public.run_code_name(text), public.add_run_by_code(text, text, jsonb),
  public.send_run_offer(uuid, uuid, text, text, jsonb), public.my_run_offers(),
  public.withdraw_run_offer(uuid), public.answer_run_offer(uuid, boolean),
  public.assign_mentor(uuid, uuid), public.unassign_mentor(uuid, uuid),
  public.my_mentor_links(), public.team_mentor_links(), public.all_mentor_links(),
  public.viewer_entries(), public.viewer_history(),
  public.reset_password(text, text),
  public.owner_people(), public.set_role(uuid, text, boolean),
  public.set_team_member(uuid, uuid, boolean), public.add_mentee_run(uuid, text, jsonb),
  public.add_to_learn(uuid, text[]), public.recommend_scenario(uuid, text, boolean),
  public.delete_account(uuid), public.delete_my_account(), public.crew_people(), public.crew_for_job(text),
  public.crew_person_by_email(text),
  public.share_job(uuid, text, jsonb), public.unshare_job(text), public.shared_jobs_for_me(),
  public.answer_shared_job(uuid, text), public.keep_shared_job(uuid, jsonb, boolean, jsonb),
  public.linked_jobs(timestamptz), public.see_linked_job(uuid, int, jsonb),
  public.set_notice_phone(text, text, text, text[]),
  public.shifts_to_confirm(), public.confirm_shift(uuid, text, boolean),
  public.confirm_on_my_shift(text)
  to authenticated;
revoke execute on function public.take_notices() from public, anon, authenticated;
-- The helpers: the rules need has_role and can_view; nobody calls the rest directly.
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.has_role(text), private.can_view(uuid) to authenticated;

-- rls_auto_enable() is Supabase's own (it switches RLS on for new tables). It cannot be called
-- from the app anyway, but the Security Advisor lists it; this takes it off the list.
do $$
begin
  if exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'rls_auto_enable'
  ) then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;
