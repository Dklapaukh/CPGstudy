-- Notifications about jobs and debriefs (feature 41), cut from supabase/schema.sql, which holds the same.
-- Adds two tables, their functions and two triggers; deletes nothing. The triggers do nothing until a
-- phone is in notice_phones, which only an app newer than 24 Dec 2026 puts there.

-- Notifications about jobs and debriefs (feature 41, 25 Dec 2026). notice_phones: each phone that
-- gets them, as the browser gave it; apart from push_subscriptions, whose phones may run an app
-- that shows every push as the guideline reminder. push_notices: those waiting for the job-notices
-- Edge Function, which takes them within seconds; the names only, nothing of the job.
create table if not exists public.notice_phones (
  endpoint text primary key check (endpoint ~ '^https://' and char_length(endpoint) <= 1000),
  user_id uuid not null references public.profiles (id) on delete cascade,
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100),
  created_at timestamptz not null default now()
);
create index if not exists notice_phones_user on public.notice_phones (user_id);
create table if not exists public.push_notices (
  id bigint generated always as identity primary key,
  to_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('job', 'simulation', 'declined', 'debrief')),
  from_name text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists push_notices_to on public.push_notices (to_id);

-- This phone gets notifications for whoever is signed in on it now. A phone someone else used
-- before changes hands: only it knows its own address. The oldest beyond ten is forgotten.
create or replace function public.set_notice_phone(address text, p256dh_key text, auth_key text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  insert into public.notice_phones as n (endpoint, user_id, p256dh, auth)
  values (address, auth.uid(), p256dh_key, auth_key)
  on conflict (endpoint) do update set
    user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
  delete from public.notice_phones n where n.user_id = auth.uid() and n.endpoint in (
    select o.endpoint from public.notice_phones o where o.user_id = auth.uid()
    order by (o.endpoint = address) desc, o.created_at desc offset 10);
end;
$$;

-- Calls the job-notices Edge Function, as the reminder's schedule calls its own (the same key in
-- Vault). Never stops the save that led to it: at worst the notification waits for the next one.
create or replace function private.wake_notice_sender() returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(
    url := 'https://ntivdqtfkczabisjbzeh.supabase.co/functions/v1/job-notices',
    headers := jsonb_build_object('Content-Type', 'application/json', 'apikey',
      (select decrypted_secret from vault.decrypted_secrets where name = 'reminder_secret_key')),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000
  );
exception when others then
  raise warning 'The notification could not be sent on: %', sqlerrm;
end;
$$;

-- Puts a notification in line for `person`, about something `who` did, if a phone of theirs gets them.
create or replace function private.add_notice(person uuid, notice text, who uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.push_notices (to_id, kind, from_name)
  select person, notice, coalesce((select p.name from public.profiles p where p.id = who), '')
  where exists (select 1 from public.notice_phones n where n.user_id = person);
  if found then
    perform private.wake_notice_sender();
  end if;
end;
$$;

-- A job offered to someone tells them; "Not mine" tells its writer.
create or replace function private.notice_of_shared_job() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'waiting' and (tg_op = 'INSERT' or new.to_id <> old.to_id) then
    perform private.add_notice(new.to_id,
      case when new.body ->> 'type' = 'sim' then 'simulation' else 'job' end, new.from_id);
  elsif tg_op = 'UPDATE' and new.status = 'declined' and old.status <> 'declined' then
    perform private.add_notice(new.from_id, 'declined', new.to_id);
  end if;
  return null;
end;
$$;
drop trigger if exists notice_of_shared_job on public.shared_jobs;
create trigger notice_of_shared_job after insert or update on public.shared_jobs
  for each row execute function private.notice_of_shared_job();

-- A debrief a mentee wrote, or changed after it was confirmed, tells the mentor to confirm it.
create or replace function private.notice_of_debrief() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.kind = 'debrief' and not new.done and new.updated_by = new.mentee_id
    and (tg_op = 'INSERT' or old.done) then
    perform private.add_notice(new.mentor_id, 'debrief', new.mentee_id);
  end if;
  return null;
end;
$$;
drop trigger if exists notice_of_debrief on public.mentoring_items;
create trigger notice_of_debrief after insert or update on public.mentoring_items
  for each row execute function private.notice_of_debrief();

-- For the job-notices Edge Function only (its secret key): takes what waits, once, with each phone
-- to send it to. Anything over a day old is dropped.
create or replace function public.take_notices()
returns table (kind text, from_name text, endpoint text, p256dh text, auth text)
language sql security definer set search_path = '' as $$
  -- Supabase refuses a delete without a "where" from the API, so this one names every row.
  with taken as (delete from public.push_notices n where n.id is not null returning n.*)
  select t.kind, t.from_name, p.endpoint, p.p256dh, p.auth
  from taken t join public.notice_phones p on p.user_id = t.to_id
  where t.created_at > now() - interval '1 day'
  order by t.id;
$$;

alter table public.notice_phones enable row level security;
alter table public.push_notices enable row level security;
drop policy if exists "read your notice phones" on public.notice_phones;
create policy "read your notice phones" on public.notice_phones
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "remove your notice phones" on public.notice_phones;
create policy "remove your notice phones" on public.notice_phones
  for delete to authenticated using (user_id = auth.uid());
revoke all on public.push_notices from anon, authenticated;
revoke all on public.notice_phones from anon;
revoke insert, update on public.notice_phones from authenticated;

revoke execute on function public.set_notice_phone(text, text, text) from public, anon;
grant execute on function public.set_notice_phone(text, text, text) to authenticated;
revoke execute on function public.take_notices() from public, anon, authenticated;
revoke execute on function private.wake_notice_sender(), private.add_notice(uuid, text, uuid),
  private.notice_of_shared_job(), private.notice_of_debrief() from public, anon, authenticated;
