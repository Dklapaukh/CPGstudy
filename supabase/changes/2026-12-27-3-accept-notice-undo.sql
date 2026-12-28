-- Takes back 2026-12-27-3-accept-notice.sql: the functions go back to how they were, and the two columns go.
-- The sender made for it goes on working without them.
begin;

drop function if exists private.add_notice(uuid, text, uuid, uuid, boolean);
drop function if exists public.take_notices();
-- Puts a notification in line for `person`, about something `who` did, if a phone of theirs wants it.
-- At most 30 an hour come from one person (NT-F), and 10 about their shift colour, counted apart so
-- neither uses up the other; past that the app still shows it.
create or replace function private.add_notice(person uuid, notice text, who uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('notice ' || who, 0)); -- two at once count each other
  delete from private.notice_sends n where n.sender = who and n.sent_at < now() - interval '1 hour';
  if (select count(*) from private.notice_sends n where n.sender = who
      and n.is_shift = (notice = 'shift')) >= (case when notice = 'shift' then 10 else 30 end) then
    return;
  end if;
  insert into public.push_notices (to_id, kind, from_name)
  select person, notice, coalesce((select p.name from public.profiles p where p.id = who), '')
  where exists (select 1 from public.notice_phones n
    where n.user_id = person and coalesce(private.notice_switch(notice) = any (n.wants), true));
  if found then
    insert into private.notice_sends (sender, is_shift) values (who, notice = 'shift');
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

-- For the job-notices Edge Function only (its secret key): takes what waits, once, with each phone
-- to send it to. Anything over a day old is dropped, and so is what the hourly limit no longer needs.
create or replace function public.take_notices()
returns table (kind text, from_name text, endpoint text, p256dh text, auth text)
language sql security definer set search_path = '' as $$
  delete from private.notice_sends s where s.sent_at < now() - interval '1 hour';
  -- Supabase refuses a delete without a "where" from the API, so this one names every row.
  with taken as (delete from public.push_notices n where n.id is not null returning n.*)
  select t.kind, t.from_name, p.endpoint, p.p256dh, p.auth
  from taken t join public.notice_phones p
    on p.user_id = t.to_id and coalesce(private.notice_switch(t.kind) = any (p.wants), true)
  where t.created_at > now() - interval '1 day'
  order by t.id;
$$;

drop function if exists private.says_you_supervised(jsonb);
alter table public.push_notices drop column if exists job;
alter table public.push_notices drop column if exists supervising;
revoke execute on function public.take_notices() from public, anon, authenticated;
revoke execute on function private.add_notice(uuid, text, uuid), private.notice_of_shared_job()
  from public, anon, authenticated;

commit;
