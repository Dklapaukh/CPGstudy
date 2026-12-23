-- Group 5 of the fixes (plan 8.7, F23), cut from supabase/schema.sql, which holds the same: one new
-- table, and two new functions. delete_account (the owner's) also keeps the farewell copies.
-- Changes no saved row. The last part clears copies older than 30 days each night.

-- What a mentoring space held when one of its two people deleted their account (F23, owner 23 Dec
-- 2026: "both need the opportunity to export the record before it's deleted"): kept 30 days for the
-- other person to save, then deleted. items is [{ kind, body, done, created_at }].
create table if not exists public.farewell_copies (
  id uuid primary key default gen_random_uuid(),
  person uuid not null references public.profiles (id) on delete cascade,
  other_name text not null default '',
  was_mentor boolean not null,
  items jsonb not null,
  delete_after timestamptz not null default now() + interval '30 days'
);
create index if not exists farewell_copies_person on public.farewell_copies (person);

-- Copies each mentoring space of someone about to go to its other person. A mentor's own notes go
-- only to that mentor. A space with nothing in it is not copied.
create or replace function private.keep_farewell_copies(leaver uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.farewell_copies where delete_after < now();
  insert into public.farewell_copies (person, other_name, was_mentor, items)
  select
    case when i.mentor_id = leaver then i.mentee_id else i.mentor_id end,
    (select p.name from public.profiles p where p.id = leaver),
    i.mentor_id = leaver,
    jsonb_agg(jsonb_build_object('kind', i.kind, 'body', i.body, 'done', i.done,
      'created_at', i.created_at) order by i.created_at)
  from public.mentoring_items i
  where leaver in (i.mentor_id, i.mentee_id)
    and not (i.kind = 'mentor_note' and i.mentor_id = leaver)
  group by i.mentor_id, i.mentee_id;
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
  perform private.keep_farewell_copies(person);
  delete from auth.users u where u.id = person;
  return found;
end;
$$;

-- Anyone deletes their own account for good (F23), the same way; never the owner's, without whom
-- nobody could give roles or reset a password.
create or replace function public.delete_my_account() returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  if private.has_role('owner') then
    raise exception 'The owner cannot delete their own account';
  end if;
  perform private.keep_farewell_copies(auth.uid());
  delete from auth.users u where u.id = auth.uid();
  return found;
end;
$$;

alter table public.farewell_copies enable row level security;
-- Farewell copies: only your own, to read and to delete early; only the functions make them.
drop policy if exists "read your farewell copies" on public.farewell_copies;
create policy "read your farewell copies" on public.farewell_copies
  for select to authenticated using (person = auth.uid() and delete_after > now());
drop policy if exists "delete your farewell copies" on public.farewell_copies;
create policy "delete your farewell copies" on public.farewell_copies
  for delete to authenticated using (person = auth.uid());
revoke all on public.farewell_copies from anon;
revoke insert, update on public.farewell_copies from authenticated;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
revoke execute on function private.keep_farewell_copies(uuid) from public, anon, authenticated;

select cron.schedule('delete-farewell-copies', '17 15 * * *',
  $$delete from public.farewell_copies where delete_after < now()$$);
