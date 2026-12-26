-- Takes back 2026-12-27-1-entry-lock.sql: the five functions as they were before it, and what it added gone. No saved
-- row is touched, so nothing is lost; entries the app shows as locked stay so until the app from before is back.
begin;

drop trigger if exists refuse_late_debrief on public.mentoring_items;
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

-- An object with only the fields named, for a part of a shared job. Each is one value, but for who did and
-- witnessed a skill, which are lists of numbers; a time is a number.
create or replace function private.only_fields(item jsonb, fields text[]) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(f.key, f.value), '{}') from jsonb_each(
    case when jsonb_typeof(item) = 'object' then item else '{}' end) f
  where f.key = any (fields) and case
    when f.key in ('doers', 'witnesses') then jsonb_typeof(f.value) = 'array'
      and not jsonb_path_exists(f.value, '$.** ? (@.type() == "string" || @.type() == "object")')
    when f.key = 'at' then jsonb_typeof(f.value) = 'number'
    else jsonb_typeof(f.value) not in ('object', 'array') end;
$$;

-- What of a shared job is kept once it is added (SK-CO): the record both people add to, the written parts
-- too. An app from before that ("shared" is not 2) promised nothing written was sent on, so of its
-- copy only the facts stay. Never private notes, nor each person's crew position or what they want to learn.
create or replace function private.kept_part(job jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select case when job is null or job -> 'shared' is distinct from '2' then private.job_facts(job) else
    private.only_fields(job, '{shared,v,type,at,setting,notes,lesson}')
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
    body = case when s.status <> 'declined' or s.to_id <> excluded.to_id
      then excluded.body else s.body end,
    from_version = case when s.to_id <> excluded.to_id then 0
      when s.status = 'added' and private.kept_part(s.body) <> private.kept_part(excluded.body)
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

create or replace function public.keep_shared_job(
  job uuid, copy jsonb, is_change boolean, taken jsonb default null)
returns void
language sql security definer set search_path = '' as $$
  update public.shared_jobs s set status = 'added', to_body = copy,
    to_version = s.to_version + case when s.to_body is null then coalesce(is_change, false)::int
      else (private.kept_part(s.to_body) <> private.kept_part(copy))::int end,
    from_version = case when s.to_body is null and taken is not null
      then greatest(s.from_version, 1) else s.from_version end,
    from_taken = case when s.to_body is null then coalesce(taken, s.from_taken) else s.from_taken end,
    to_taken = case when s.to_body is null then coalesce(taken, s.to_taken) else s.to_taken end,
    updated_at = now()
  where s.id = job and s.to_id = auth.uid();
$$;

drop function private.refuse_late_debrief(),
  private.is_job_locked(public.shared_jobs),
  private.is_late_change(text, text, bigint),
  private.entry_locks_at(jsonb);

commit;
