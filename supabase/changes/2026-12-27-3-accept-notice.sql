-- Accepting a job from its notification (feature 55, NT-G), cut from supabase/schema.sql, which holds the same. Run after
-- 2026-12-27-2-no-nhi.sql (it does not need it), then deploy job-notices again. Adds two columns to push_notices,
-- which holds a notification for a moment only, and changes three functions; no other saved row changes. The app and
-- the sender from before go on working. To take it back: 2026-12-27-3-accept-notice-undo.sql.
begin;

-- The shared job a 'job' or 'simulation' is about, so it can be accepted from the notification, and whether
-- it says they supervised, which accepting confirms (NT-G, 27 Dec 2026).
alter table public.push_notices add column if not exists job uuid;
alter table public.push_notices add column if not exists supervising boolean not null default false;

-- Puts a notification in line for `person`, about something `who` did, if a phone of theirs wants it.
-- At most 30 an hour come from one person (NT-F), and 10 about their shift colour, counted apart so
-- neither uses up the other; past that the app still shows it.
-- `about` is the shared job, and `is_supervising` whether it says `person` supervised (NT-G).
drop function if exists private.add_notice(uuid, text, uuid);
create or replace function private.add_notice(
  person uuid, notice text, who uuid, about uuid default null, is_supervising boolean default false)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('notice ' || who, 0)); -- two at once count each other
  delete from private.notice_sends n where n.sender = who and n.sent_at < now() - interval '1 hour';
  if (select count(*) from private.notice_sends n where n.sender = who
      and n.is_shift = (notice = 'shift')) >= (case when notice = 'shift' then 10 else 30 end) then
    return;
  end if;
  insert into public.push_notices (to_id, kind, from_name, job, supervising)
  select person, notice, coalesce((select p.name from public.profiles p where p.id = who), ''),
    about, is_supervising
  where exists (select 1 from public.notice_phones n
    where n.user_id = person and coalesce(private.notice_switch(notice) = any (n.wants), true));
  if found then
    insert into private.notice_sends (sender, is_shift) values (who, notice = 'shift');
    perform private.wake_notice_sender();
  end if;
end;
$$;

-- True when an offered job says its reader supervised someone: place 0 in its people is the reader
-- (src/skillPeople.js, packPeople), and an older app gave only the level.
create or replace function private.says_you_supervised(job jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_path_exists(job, '$.skills[*].doers[*][1] ? (@ == 0)')
    or jsonb_path_exists(job, '$.skills[*].level ? (@ == "supervisor")'), false);
$$;

-- A job offered to someone tells them; "Not mine" tells its writer.
create or replace function private.notice_of_shared_job() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'waiting' and (tg_op = 'INSERT' or new.to_id <> old.to_id) then
    perform private.add_notice(new.to_id,
      case when new.body ->> 'type' = 'sim' then 'simulation' else 'job' end, new.from_id,
      new.id, private.says_you_supervised(new.body));
  elsif tg_op = 'UPDATE' and new.status = 'declined' and old.status <> 'declined' then
    perform private.add_notice(new.from_id, 'declined', new.to_id);
  end if;
  return null;
end;
$$;

-- For the job-notices Edge Function only (its secret key): takes what waits, once, with each phone
-- to send it to. Anything over a day old is dropped, and so is what the hourly limit no longer needs.
drop function if exists public.take_notices(); -- it may be here with fewer columns
create or replace function public.take_notices()
returns table (kind text, from_name text, endpoint text, p256dh text, auth text, job uuid,
  supervising boolean)
language sql security definer set search_path = '' as $$
  delete from private.notice_sends s where s.sent_at < now() - interval '1 hour';
  -- Supabase refuses a delete without a "where" from the API, so this one names every row.
  with taken as (delete from public.push_notices n where n.id is not null returning n.*)
  select t.kind, t.from_name, p.endpoint, p.p256dh, p.auth, t.job, t.supervising
  from taken t join public.notice_phones p
    on p.user_id = t.to_id and coalesce(private.notice_switch(t.kind) = any (p.wants), true)
  where t.created_at > now() - interval '1 day'
  order by t.id;
$$;

revoke execute on function public.take_notices() from public, anon, authenticated;
revoke execute on function private.add_notice(uuid, text, uuid, uuid, boolean),
  private.says_you_supervised(jsonb), private.notice_of_shared_job() from public, anon, authenticated;

commit;
