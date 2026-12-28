-- Takes back 2026-12-29-2-run-offers.sql. Publish the app from before run requests first: this one needs these
-- functions. Any run still waiting for an answer is deleted; those already added stay in people's
-- records. It leaves the database as before but for set_notice_phone, which now leaves out kinds it does not know.
begin;

drop function if exists public.send_run_offer(uuid, uuid, text, text, jsonb), public.my_run_offers(),
  public.withdraw_run_offer(uuid), public.answer_run_offer(uuid, boolean);
drop table if exists public.run_offers, private.answered_run_offers;
drop function if exists private.is_run_to_send(jsonb), private.clear_old_run_offers();

delete from public.push_notices where kind = 'run';
alter table public.push_notices drop constraint if exists push_notices_kind_check;
alter table public.push_notices add constraint push_notices_kind_check
  check (kind in ('job', 'simulation', 'declined', 'debrief', 'mentor_debrief', 'shift'));
create or replace function private.notice_switch(notice text) returns text
language sql immutable set search_path = '' as $$
  select case when notice in ('job', 'simulation') then 'jobs'
    when notice in ('debrief', 'mentor_debrief') then 'debriefs'
    when notice = 'shift' then null else notice end;
$$;

update public.notice_phones set wants = array_remove(wants, 'runs') where 'runs' = any (wants);
alter table public.notice_phones drop constraint if exists notice_phones_wants_check;
alter table public.notice_phones add constraint notice_phones_wants_check
  check (wants <@ '{jobs,debriefs,declined}'::text[]);

-- A phone still on the app with run requests goes on asking for 'runs' until it updates: what the table does not
-- know is left out, so it keeps its other notifications.
create or replace function public.set_notice_phone(
  address text, p256dh_key text, auth_key text, kinds text[] default null)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not private.is_sign_in_open() then
    raise exception 'Not signed in';
  end if;
  if kinds is not null then
    kinds := array(select kind from unnest(kinds) as kind where kind in ('jobs', 'debriefs', 'declined'));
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

-- Adds one scenario run to a person's own record of that scenario, as the app would save it on
-- their phone, so the history trigger logs it and their app picks it up at its next sync.
-- Keeps the newest 3 runs and stays under the entry's 5000 characters, as the app does
-- (withScenarioRun). Called by add_mentee_run and add_run_by_code, which check who may.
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

commit;
