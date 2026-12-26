-- Skills-log entries lock 24 hours after they are first saved (feature 51, plan 8.10), cut from supabase/schema.sql,
-- which holds the same. Run after 2026-12-26-4-clear-leftover-job-text.sql. Adds four functions and a trigger, and
-- changes five functions; no table or saved row changes. AT THE RELEASE first set OLD_ENTRIES_LOCK_AT to 24 hours after it, here, in
-- schema.sql and in src/constants.js (a test checks they agree). The app from before goes on working; a change it
-- makes to a locked entry is not kept.
-- To take it back: 2026-12-27-1-entry-lock-undo.sql.
begin;

-- When a skills-log entry, shared job or debrief first saved at `saved_at` (milliseconds, as JSON) locks: 24 hours
-- after, and everything from before feature 51 at one moment. The app keeps the same rule (src/entryLock.js,
-- and OLD_ENTRIES_LOCK_AT in src/constants.js, which is set with it at the release).
create or replace function private.entry_locks_at(saved_at jsonb) returns timestamptz
language sql stable set search_path = '' as $$
  select greatest(
    to_timestamp(least(coalesce(private.json_number(saved_at), 0), 32503680000000) / 1000.0) + interval '24 hours',
    timestamptz '2026-12-27T10:00:00+13:00' -- OLD_ENTRIES_LOCK_AT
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

revoke execute on function
  private.entry_locks_at(jsonb),
  private.is_late_change(text, text, bigint),
  private.is_job_locked(public.shared_jobs),
  private.refuse_late_debrief()
  from public, anon, authenticated;

commit;
