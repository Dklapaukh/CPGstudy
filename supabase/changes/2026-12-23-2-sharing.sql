-- Group 4 of the fixes (plan 8.7: F6, F19, F20, F24), cut from supabase/schema.sql, which holds the
-- same. Changes no table and no saved row. Run after 2026-12-23-1-safety-copy.sql.
-- add_mentee_run and recommend_scenario do what they did: the live copies were an older wording.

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
    or private.shift_of(p.id) = private.shift_of(auth.uid())
    or exists (select 1 from public.roles r
      where r.role = 'owner' and r.user_id in (auth.uid(), p.id)))
  order by lower(p.name);
$$;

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
  where e.user_id <> auth.uid() and private.can_view(e.user_id) and e.id not like 'skill-log-%'
  union all
  -- Nothing of the Skill tracker but when it was last used, so "Last active" stays right (F20).
  select e.user_id, max(p.name), 'last-active', 'i', '', max(e.t)
  from public.entries e
  join public.profiles p on p.id = e.user_id
  where e.user_id <> auth.uid() and private.can_view(e.user_id) and e.id like 'skill-log-%'
  group by e.user_id;
$$;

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

-- Nobody calls the helpers directly.
revoke execute on function private.mentoring_item_stamps(), private.limit_rows(),
  private.keep_newest_phones(), private.limit_waiting_offers() from public, anon, authenticated;
