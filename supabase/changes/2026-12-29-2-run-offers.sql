-- Scenario runs sent as a request the other person accepts, in place of the 6-letter run code (feature 58, step 1;
-- CS-I). Run it at the start of the release that needs it, before job-notices is deployed and the app is
-- published. It adds two tables and four functions, makes two runs of one scenario saved at once wait for each
-- other (add_scenario_run), and changes no data; run_codes and its functions stay for phones
-- still on the older app, and go in the release after. Undo: 2026-12-29-2-run-offers-undo.sql.
begin;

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

alter table public.run_offers enable row level security;
alter table private.answered_run_offers enable row level security;
revoke all on public.run_offers from anon, authenticated;
revoke all on private.answered_run_offers from public, anon, authenticated;

-- 'runs', a scenario run to answer, came with run requests (CS-I). Only an app that knows them asks for it.
alter table public.notice_phones drop constraint if exists notice_phones_wants_check;
alter table public.notice_phones add constraint notice_phones_wants_check
  check (wants <@ '{jobs,debriefs,declined,runs}'::text[]);
alter table public.push_notices drop constraint if exists push_notices_kind_check;
alter table public.push_notices add constraint push_notices_kind_check
  check (kind in ('job', 'simulation', 'declined', 'debrief', 'mentor_debrief', 'shift', 'run'));

-- The switch in Settings a kind of notification belongs to (NT-D). One about a shift colour, which only
-- the owner and managers get, has none: it comes to any phone with some kind on.
create or replace function private.notice_switch(notice text) returns text
language sql immutable set search_path = '' as $$
  select case when notice in ('job', 'simulation') then 'jobs'
    when notice in ('debrief', 'mentor_debrief') then 'debriefs'
    when notice = 'run' then 'runs'
    when notice = 'shift' then null else notice end;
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

-- The same as it is now: only the undo file changes it, so running this after that puts it back.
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

-- The NHI block covers what is sent (feature 53, NH-B).
drop trigger if exists refuse_nhi on public.run_offers;
create trigger refuse_nhi after insert or update on public.run_offers
  for each row execute function private.refuse_nhi('title', 'run');

revoke execute on function public.send_run_offer(uuid, uuid, text, text, jsonb), public.my_run_offers(),
  public.withdraw_run_offer(uuid), public.answer_run_offer(uuid, boolean)
  from public, anon;
grant execute on function public.send_run_offer(uuid, uuid, text, text, jsonb), public.my_run_offers(),
  public.withdraw_run_offer(uuid), public.answer_run_offer(uuid, boolean)
  to authenticated;
revoke execute on function private.is_run_to_send(jsonb), private.clear_old_run_offers(),
  private.notice_switch(text) from public, anon, authenticated;

commit;
