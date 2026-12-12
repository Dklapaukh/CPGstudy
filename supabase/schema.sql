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
--   mentoring_items the shared mentoring space of each mentor link (feature 31, MS-A)
--   edits           the editors' changes to questions and scenarios (the Edits tab)
--   push_subscriptions each phone that turned on the Guideline of the day reminder (feature 33)
--   legacy_*        the Sheet's data, copied once, for "bring my old passcode's progress" (SB-B)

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
   'structure'));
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

-- The Sheet's data. Passcodes are kept only as a SHA-256 of the lower-case, trimmed passcode.
create table if not exists public.legacy_trackers (
  passcode_hash text primary key,
  label text not null
);
create table if not exists public.legacy_entries (
  passcode_hash text not null,
  id text not null,
  s text not null,
  n text not null,
  t bigint not null,
  primary key (passcode_hash, id)
);
create table if not exists public.legacy_history (
  passcode_hash text not null,
  entry_id text not null,
  value text not null,
  at bigint not null,
  source text not null default ''
);
create index if not exists legacy_history_passcode on public.legacy_history (passcode_hash);
create table if not exists public.legacy_claims (
  passcode_hash text not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  claimed_at timestamptz not null default now(),
  primary key (passcode_hash, user_id)
);
-- Wrong passcodes, so nobody can try passcodes over and over (claim_old_passcode).
create table if not exists public.claim_attempts (
  user_id uuid not null references public.profiles (id) on delete cascade,
  at timestamptz not null default now()
);
create index if not exists claim_attempts_user on public.claim_attempts (user_id, at);
create index if not exists claim_attempts_at on public.claim_attempts (at);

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
-- edit older than the one saved is skipped, so the newest edit wins (as the old backend).
create or replace function private.entries_newest_wins() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.t := least(new.t, (extract(epoch from now()) * 1000)::bigint + 5 * 60 * 1000);
  if tg_op = 'UPDATE' then
    if new.user_id <> old.user_id or new.id <> old.id then
      raise exception 'An entry cannot be moved';
    end if;
    if new.t < old.t then
      return null;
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
-- new scenario run. Notes are never copied into history. Skipped while an old passcode's
-- progress is being copied in (that copies the old history instead).
create or replace function private.entries_history() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  old_status text := 'i';
  old_note text := '';
  newest_saved_run bigint;
begin
  if coalesce(current_setting('cpg.copying_old_passcode', true), '') = 'on' then
    return null;
  end if;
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

-- A mentor saves a scenario run they ran for their mentee (MV-M): the run is added to the
-- mentee's own record of that scenario, as the app would save it on the mentee's phone, so the
-- history trigger logs it and the mentee's app picks it up at its next sync. Only a mentor
-- linked to that mentee may. Keeps the newest 3 runs and stays under the entry's 5000
-- characters, as the app does (withScenarioRun).
create or replace function public.add_mentee_run(mentee uuid, scenario text, run jsonb)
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
  if auth.uid() is null or not exists (
    select 1 from public.mentor_links ml where ml.mentor_id = auth.uid() and ml.mentee_id = mentee
  ) then
    raise exception 'Only their mentor can save a run for this person';
  end if;
  if scenario !~ '^[A-Za-z0-9_-]{1,27}$' or jsonb_typeof(run) <> 'object'
    or jsonb_typeof(run -> 'at') <> 'number' or jsonb_typeof(run -> 'struggled') <> 'array'
    or char_length(run::text) > 4000 then
    raise exception 'Not a scenario run';
  end if;
  select * into saved from public.entries e where e.user_id = mentee and e.id = entry_id for update;
  saved_record := private.try_json(saved.n);
  runs := case when jsonb_typeof(saved_record -> 'runs') = 'array' then saved_record -> 'runs' else '[]' end;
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
  values (mentee, entry_id, 'i', next_note,
    greatest(coalesce(saved.t, 0) + 1, (extract(epoch from clock_timestamp()) * 1000)::bigint))
  on conflict (user_id, id) do update set s = excluded.s, n = excluded.n, t = excluded.t;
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
-- cannot be moved to another pair or kind.
create or replace function private.mentoring_item_stamps() returns trigger
language plpgsql set search_path = '' as $$
begin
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
-- while "Confirm email" was on can sign in) and signs the account out everywhere. Returns false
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
  delete from auth.users u where u.id = person;
  return found;
end;
$$;

/* ---------- Manager and mentor page ---------- */

-- The entries of everyone the signed-in person may see (not their own), for the manager page's
-- numbers. Notes are left out except the numbers in them: the date a guideline was marked, quiz
-- scores and flashcard timings, and each scenario run's time and ratings (no debrief words).
create or replace function public.viewer_entries()
returns table (user_id uuid, name text, id text, s text, n text, t bigint)
language sql stable security definer set search_path = '' as $$
  select e.user_id, p.name, e.id, e.s,
    case
      when e.id like 'marked-%' or (e.id like 'quiz-%' and e.id <> 'quiz-settings')
        or e.id in ('review-queue', 'recommended-scenarios') then e.n
      when e.id like 'scenario-run-%' then coalesce((
        select jsonb_build_object(
          'count', saved -> 'count',
          'runs', coalesce((
            select jsonb_agg(jsonb_build_object(
              'at', run -> 'at',
              'rated', run -> 'rated',
              'ratings', run -> 'ratings',
              'struggled', run -> 'struggled'
            ))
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
  where e.user_id <> auth.uid() and private.can_view(e.user_id);
$$;

/* ---------- Bringing an old passcode's progress across (SB-B) ---------- */

-- Copies an old passcode's tracker into the signed-in account: its entries (the newest edit of
-- each wins, so nothing newer is overwritten) and its history. Several people may claim one
-- shared tracker; each gets a copy. Returns { ok, label, copied } or { ok: false, error } with
-- error 'not-found' or 'busy': 10 wrong passcodes in an hour from this account, or 30 from
-- everyone together, as new accounts would otherwise each get 10 more guesses (review,
-- 6 Dec 2026). Someone guessing can hold up real claims for the hour; claiming ends 5 Jan 2027.
create or replace function public.claim_old_passcode(passcode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  hash text := encode(extensions.digest(lower(trim(passcode)), 'sha256'), 'hex');
  tracker_label text;
  copied integer;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  if (select count(*) from public.claim_attempts a
      where a.user_id = auth.uid() and a.at > now() - interval '1 hour') >= 10
    or (select count(*) from public.claim_attempts a
      where a.at > now() - interval '1 hour') >= 30 then
    return jsonb_build_object('ok', false, 'error', 'busy');
  end if;
  select lt.label into tracker_label from public.legacy_trackers lt where lt.passcode_hash = hash;
  if tracker_label is null or lower(trim(tracker_label)) = 'demo' then
    insert into public.claim_attempts (user_id) values (auth.uid());
    return jsonb_build_object('ok', false, 'error', 'not-found');
  end if;
  perform set_config('cpg.copying_old_passcode', 'on', true);
  insert into public.entries (user_id, id, s, n, t)
  select auth.uid(), le.id,
    case when le.s in ('v', 'c') then le.s else 'i' end,
    left(le.n, 5000), le.t
  from public.legacy_entries le
  where le.passcode_hash = hash and le.id ~ '^[A-Za-z0-9_.-]{1,40}$'
  on conflict (user_id, id) do update set s = excluded.s, n = excluded.n, t = excluded.t;
  get diagnostics copied = row_count;
  if not exists (
    select 1 from public.legacy_claims c where c.passcode_hash = hash and c.user_id = auth.uid()
  ) then
    insert into public.history (user_id, entry_id, value, at, source)
    select auth.uid(), lh.entry_id, lh.value, lh.at, lh.source
    from public.legacy_history lh
    where lh.passcode_hash = hash;
    insert into public.legacy_claims (passcode_hash, user_id) values (hash, auth.uid());
  end if;
  perform set_config('cpg.copying_old_passcode', 'off', true);
  return jsonb_build_object('ok', true, 'label', tracker_label, 'copied', copied);
end;
$$;

/* ---------- Row level security: who may read and change what ---------- */

alter table public.profiles enable row level security;
alter table public.entries enable row level security;
alter table public.history enable row level security;
alter table public.roles enable row level security;
alter table public.team_members enable row level security;
alter table public.mentor_links enable row level security;
alter table public.mentor_codes enable row level security;
alter table public.edits enable row level security;
alter table public.mentoring_items enable row level security;
alter table public.legacy_trackers enable row level security;
alter table public.legacy_entries enable row level security;
alter table public.legacy_history enable row level security;
alter table public.legacy_claims enable row level security;
alter table public.claim_attempts enable row level security;
alter table public.push_subscriptions enable row level security;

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

-- History: read your own and that of people you may see. Only the database writes it.
drop policy if exists "read history you may see" on public.history;
create policy "read history you may see" on public.history
  for select to authenticated using (private.can_view(user_id));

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

-- Push subscriptions: only your own phones, to add, read and remove.
drop policy if exists "your own push subscriptions" on public.push_subscriptions;
create policy "your own push subscriptions" on public.push_subscriptions
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- mentor_codes, legacy_* and claim_attempts have no rules, so nobody can read or change them
-- directly; only the functions above use them.
revoke all on public.mentor_codes, public.legacy_trackers, public.legacy_entries,
  public.legacy_history, public.legacy_claims, public.claim_attempts from anon, authenticated;
-- Nothing is open to visitors who are not signed in, except reading edits.
revoke all on public.profiles, public.entries, public.history, public.roles,
  public.team_members, public.mentor_links, public.mentoring_items from anon;

-- Functions: only signed-in people may call the ones the app uses; each checks who is asking.
revoke execute on function public.new_mentor_code(), public.add_mentor(text),
  public.assign_mentor(uuid, uuid), public.unassign_mentor(uuid, uuid),
  public.my_mentor_links(), public.team_mentor_links(), public.all_mentor_links(),
  public.viewer_entries(),
  public.claim_old_passcode(text), public.reset_password(text, text),
  public.owner_people(), public.set_role(uuid, text, boolean),
  public.set_team_member(uuid, uuid, boolean), public.add_mentee_run(uuid, text, jsonb),
  public.add_to_learn(uuid, text[]), public.recommend_scenario(uuid, text, boolean),
  public.delete_account(uuid)
  from public, anon;
grant execute on function public.new_mentor_code(), public.add_mentor(text),
  public.assign_mentor(uuid, uuid), public.unassign_mentor(uuid, uuid),
  public.my_mentor_links(), public.team_mentor_links(), public.all_mentor_links(),
  public.viewer_entries(),
  public.claim_old_passcode(text), public.reset_password(text, text),
  public.owner_people(), public.set_role(uuid, text, boolean),
  public.set_team_member(uuid, uuid, boolean), public.add_mentee_run(uuid, text, jsonb),
  public.add_to_learn(uuid, text[]), public.recommend_scenario(uuid, text, boolean),
  public.delete_account(uuid)
  to authenticated;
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
