-- The database refuses NHI numbers (feature 53, NH-B), cut from supabase/schema.sql, which holds the same. Run after
-- 2026-12-27-1-entry-lock.sql (it does not need it). Adds three functions and a trigger on four tables; no table or
-- saved row changes. The app from before goes on working; what it sends with an NHI stays on the phone, "not saved".
-- To take it back: 2026-12-27-2-no-nhi-undo.sql.
begin;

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

commit;
