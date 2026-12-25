-- A debrief a mentor writes tells the mentee too (NT-C, feature 41), cut from supabase/schema.sql, which
-- holds the same. Run after 2026-12-25-2-notices.sql. Adds one kind of notification and changes one
-- function; deletes nothing. A sender that does not know the kind yet passes over it.

alter table public.push_notices drop constraint if exists push_notices_kind_check;
alter table public.push_notices add constraint push_notices_kind_check
  check (kind in ('job', 'simulation', 'declined', 'debrief', 'mentor_debrief'));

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
