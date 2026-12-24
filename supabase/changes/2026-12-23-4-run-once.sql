-- A scenario run sent twice, because the first reply was lost, is saved once (plan 8.7, T11). Cut from
-- supabase/schema.sql, which holds the same. Changes one function and no saved row.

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
