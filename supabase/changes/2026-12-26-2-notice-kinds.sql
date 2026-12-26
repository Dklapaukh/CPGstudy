-- Notifications split by type: each phone says which kinds it wants (NT-D, feature 49), cut from
-- supabase/schema.sql, which holds the same. Run after 2026-12-26-1-mentor-debrief-notice.sql. Adds a column
-- (every phone starts wanting all) and changes three functions, one with a small new one; deletes no data. The app from before it goes on working.

-- Which kinds a phone wants, a switch each in Settings (NT-D, 26 Dec 2026): all of them to start with.
alter table public.notice_phones add column if not exists wants text[] not null
  default '{jobs,debriefs,declined}' check (wants <@ '{jobs,debriefs,declined}'::text[]);

-- This phone gets notifications for whoever is signed in on it now. A phone someone else used
-- before changes hands: only it knows its own address. The oldest beyond ten is forgotten.
-- `kinds` is what this phone wants (NT-D); an app from before that leaves it out, and it stays as it was.
drop function if exists public.set_notice_phone(text, text, text);
create or replace function public.set_notice_phone(
  address text, p256dh_key text, auth_key text, kinds text[] default null)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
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

revoke execute on function public.set_notice_phone(text, text, text, text[]) from public, anon;
grant execute on function public.set_notice_phone(text, text, text, text[]) to authenticated;

-- The switch in Settings a kind of notification belongs to (NT-D).
create or replace function private.notice_switch(notice text) returns text
language sql immutable set search_path = '' as $$
  select case when notice in ('job', 'simulation') then 'jobs'
    when notice in ('debrief', 'mentor_debrief') then 'debriefs' else notice end;
$$;
revoke execute on function private.notice_switch(text) from public, anon, authenticated;

-- Puts a notification in line for `person`, about something `who` did, if a phone of theirs wants it.
create or replace function private.add_notice(person uuid, notice text, who uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.push_notices (to_id, kind, from_name)
  select person, notice, coalesce((select p.name from public.profiles p where p.id = who), '')
  where exists (select 1 from public.notice_phones n
    where n.user_id = person and private.notice_switch(notice) = any (n.wants));
  if found then
    perform private.wake_notice_sender();
  end if;
end;
$$;

-- For the job-notices Edge Function only (its secret key): takes what waits, once, with each phone
-- to send it to. Anything over a day old is dropped.
create or replace function public.take_notices()
returns table (kind text, from_name text, endpoint text, p256dh text, auth text)
language sql security definer set search_path = '' as $$
  -- Supabase refuses a delete without a "where" from the API, so this one names every row.
  with taken as (delete from public.push_notices n where n.id is not null returning n.*)
  select t.kind, t.from_name, p.endpoint, p.p256dh, p.auth
  from taken t join public.notice_phones p
    on p.user_id = t.to_id and private.notice_switch(t.kind) = any (p.wants)
  where t.created_at > now() - interval '1 day'
  order by t.id;
$$;
