-- Who is working (feature 57, SK-CW): the names on the shift working at a job's time, with everyone's confirmed colour.
-- Run it at the start of the release that needs it, before the app is published. It adds one function and
-- changes no data; crew_people stays for apps not yet updated. Undo: 2026-12-28-1-crew-for-job-undo.sql.
begin;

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

revoke execute on function public.crew_for_job(text) from public, anon;
grant execute on function public.crew_for_job(text) to authenticated;

commit;
