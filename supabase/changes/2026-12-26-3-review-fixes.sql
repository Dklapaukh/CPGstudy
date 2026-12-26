-- The fixes from the independent reviews (plan 8.9, SK-CL to SK-CN, NT-E, NT-F), cut from supabase/schema.sql,
-- which holds the same. Run after 2026-12-26-2-notice-kinds.sql. Adds four tables, four triggers and their
-- functions, and changes eleven functions; deletes no data by itself, but a shared job loses what is not a fact of it the
-- next time its row is saved. The app from before it goes on working.
-- To take it back: 2026-12-26-3-review-fixes-undo.sql.
begin;

-- What each last took in, or turned down, of the other's version, as short codes the app makes (SK-CO): it tells
-- what either changed since, on any of their phones.
alter table public.shared_jobs
  add column if not exists from_taken jsonb check (length(from_taken::text) <= 20000),
  add column if not exists to_taken jsonb check (length(to_taken::text) <= 20000);

-- 'shift' came with the confirming of shift colours (SK-CL).
alter table public.push_notices drop constraint if exists push_notices_kind_check;
alter table public.push_notices add constraint push_notices_kind_check
  check (kind in ('job', 'simulation', 'declined', 'debrief', 'mentor_debrief', 'shift'));
-- When each person's doings last put a notification in line, for the hourly limit (NT-F).
create table if not exists private.notice_sends (
  sender uuid not null references public.profiles (id) on delete cascade,
  sent_at timestamptz not null default now()
);
-- Those about a shift colour are counted apart (SK-CN).
alter table private.notice_sends add column if not exists is_shift boolean not null default false;
create index if not exists notice_sends_sender on private.notice_sends (sender, sent_at);

-- The shift colour (4 on, 4 off) each person chose, kept in step with their roster by the trigger
-- below. It lists them for others on it only once the owner, their manager or a colleague confirmed on it
-- says it is right (SK-CL, SK-CN, 26 Dec 2026).
create table if not exists public.shift_colours (
  person uuid primary key references public.profiles (id) on delete cascade,
  shift text not null check (shift in ('green', 'red', 'brown', 'blue')),
  status text not null default 'waiting' check (status in ('waiting', 'confirmed', 'declined')),
  asked_at timestamptz not null default now(),
  confirmed_by uuid references public.profiles (id) on delete set null
);
alter table public.shift_colours add column if not exists
  confirmed_by uuid references public.profiles (id) on delete set null;
create index if not exists shift_colours_shift on public.shift_colours (shift);
-- The colours the owner or a manager said are not someone's. Kept apart from shift_colours, so choosing another
-- and coming back does not lose the no, which only they can end (SK-CN).
create table if not exists private.shift_refusals (
  person uuid not null references public.profiles (id) on delete cascade,
  shift text not null,
  primary key (person, shift)
);
-- The people each person has found by their whole email: they stay in that person's list (SK-CL).
create table if not exists public.found_people (
  finder uuid not null references public.profiles (id) on delete cascade,
  person uuid not null references public.profiles (id) on delete cascade,
  found_at timestamptz not null default now(),
  primary key (finder, person)
);
create index if not exists found_people_person on public.found_people (person);

-- Keeps shift_colours in step with someone's saved roster. A new colour waits to be confirmed, and
-- the owner and their own managers are told; saving the same one again changes nothing, and one already
-- said not to be theirs stays so.
create or replace function private.note_shift() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  who uuid := case when tg_op = 'DELETE' then old.user_id else new.user_id end;
  colour text := private.shift_of(who);
  is_refused boolean;
begin
  if colour is null or colour not in ('green', 'red', 'brown', 'blue') then
    delete from public.shift_colours c where c.person = who;
    return null;
  end if;
  is_refused := exists (select 1 from private.shift_refusals r
    where r.person = who and r.shift = colour);
  insert into public.shift_colours as c (person, shift, status)
  values (who, colour, case when is_refused then 'declined' else 'waiting' end)
  on conflict (person) do update
    set shift = excluded.shift, status = excluded.status, asked_at = now(), confirmed_by = null
    where c.shift <> excluded.shift;
  if found and not is_refused then
    perform private.add_notice(staff.id, 'shift', who) from (
      select r.user_id as id from public.roles r where r.role = 'owner'
      union
      select tm.manager_id from public.team_members tm
      join public.roles r on r.user_id = tm.manager_id and r.role = 'manager'
      where tm.member_id = who
    ) staff where staff.id <> who;
  end if;
  return null;
end;
$$;
drop trigger if exists note_shift on public.entries;
drop trigger if exists note_shift_gone on public.entries;
create trigger note_shift after insert or update on public.entries
  for each row when (new.id = 'study-days-off') execute function private.note_shift();
create trigger note_shift_gone after delete on public.entries
  for each row when (old.id = 'study-days-off') execute function private.note_shift();


drop function if exists public.shifts_to_confirm();
create or replace function public.shifts_to_confirm()
returns table (person uuid, name text, email text, shift text, status text, confirmed_by text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (private.has_role('owner') or private.has_role('manager')) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return query
    select c.person, p.name, case when private.has_role('owner') then u.email::text end,
      c.shift, c.status, coalesce((
        select case when v.id = auth.uid() then 'you' else coalesce(nullif(trim(v.name), ''), 'someone')
          || case when private.has_role('owner') then ' (' || vu.email || ')' else '' end end
        from public.profiles v join auth.users vu on vu.id = v.id where v.id = c.confirmed_by), '')
    from public.shift_colours c
    join public.profiles p on p.id = c.person
    join auth.users u on u.id = c.person
    where c.person <> auth.uid() and private.manages(c.person)
    order by c.status <> 'waiting', lower(p.name);
end;
$$;

-- The owner, or someone's own manager, says whether their shift colour is right. `colour` is the one
-- they were shown: false when the person has chosen another since. A no lasts, and whoever that person
-- had confirmed on the colour, and they in turn, wait to be confirmed again (SK-CN).
create or replace function public.confirm_shift(person uuid, colour text, is_right boolean)
returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or confirm_shift.person = auth.uid()
    or not private.manages(confirm_shift.person) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  update public.shift_colours c
  set status = case when is_right then 'confirmed' else 'declined' end,
    confirmed_by = case when is_right then auth.uid() end
  where c.person = confirm_shift.person and c.shift = colour;
  if not found then
    return false;
  end if;
  if is_right then
    delete from private.shift_refusals r
    where r.person = confirm_shift.person and r.shift = colour;
    return true;
  end if;
  insert into private.shift_refusals values (confirm_shift.person, colour) on conflict do nothing;
  with recursive theirs as (
    select c.person from public.shift_colours c
    where c.confirmed_by = confirm_shift.person and c.shift = colour and c.status = 'confirmed'
    union
    select c.person from public.shift_colours c join theirs t on c.confirmed_by = t.person
    where c.shift = colour and c.status = 'confirmed'
  )
  update public.shift_colours c set status = 'waiting', confirmed_by = null
  where c.person in (select t.person from theirs t) and c.person <> confirm_shift.person;
  return true;
end;
$$;

-- Someone confirmed on a shift colour confirms a colleague who chose the same one, by the whole email of
-- their account (SK-CN). Says 'confirmed', 'no-account', or 'not-yet' when they chose another colour or
-- none, or the owner or their manager said no, which stands.
create or replace function public.confirm_on_my_shift(address text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  colour text;
  colleague uuid;
begin
  select c.shift into colour from public.shift_colours c
  where c.person = auth.uid() and c.status = 'confirmed';
  if colour is null then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  select u.id into colleague from auth.users u
  where lower(u.email) = lower(trim(address)) and u.id <> auth.uid();
  if colleague is null then
    return 'no-account';
  end if;
  update public.shift_colours c set status = 'confirmed', confirmed_by = auth.uid()
  where c.person = colleague and c.shift = colour and c.status = 'waiting';
  if found or exists (select 1 from public.shift_colours c
    where c.person = colleague and c.shift = colour and c.status = 'confirmed') then
    return 'confirmed';
  end if;
  return 'not-yet';
end;
$$;

-- The people the second-person search lists by name (SK-AS): your mentors and mentees, your
-- manager or the people you manage, everyone on your own shift colour once both of you are confirmed on
-- it, and anyone you have found by email before (SK-CL). The owner is everyone's manager here: they
-- find everyone, and everyone finds them (F6, owner 23 Dec 2026). Anyone else only by their whole email (below).
create or replace function public.crew_people()
returns table (person uuid, name text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.name from public.profiles p
  where auth.uid() is not null and p.id <> auth.uid() and (
    exists (select 1 from public.mentor_links ml
      where (ml.mentor_id = auth.uid() and ml.mentee_id = p.id)
         or (ml.mentee_id = auth.uid() and ml.mentor_id = p.id))
    or exists (select 1 from public.team_members tm
      where (tm.manager_id = auth.uid() and tm.member_id = p.id)
         or (tm.member_id = auth.uid() and tm.manager_id = p.id))
    or exists (select 1 from public.shift_colours mine
      join public.shift_colours theirs on theirs.shift = mine.shift
      where mine.person = auth.uid() and mine.status = 'confirmed'
        and theirs.person = p.id and theirs.status = 'confirmed')
    or exists (select 1 from public.found_people f
      where f.finder = auth.uid() and f.person = p.id)
    or exists (select 1 from public.roles r
      where r.role = 'owner' and r.user_id in (auth.uid(), p.id)))
  order by lower(p.name);
$$;

-- The account with exactly this email (any letter case), other than your own: its id and name. Whoever
-- is found stays in the finder's list from then on (SK-CL).
create or replace function public.crew_person_by_email(address text)
returns table (person uuid, name text)
language sql volatile security definer set search_path = '' as $$
  with one as (
    select p.id, p.name from auth.users u join public.profiles p on p.id = u.id
    where auth.uid() is not null and u.id <> auth.uid()
      and lower(u.email) = lower(trim(address))
    limit 1
  ), kept as (
    insert into public.found_people (finder, person) select auth.uid(), one.id from one
    on conflict do nothing
  )
  select one.id, one.name from one;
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

-- Each part of a shared job's list with only the fields named, in the same order.
create or replace function private.only_fields_of_each(list jsonb, fields text[]) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(private.only_fields(part.value, fields) order by part.place), '[]')
  from jsonb_array_elements(case when jsonb_typeof(list) = 'array' then list else '[]' end)
    with ordinality part (value, place);
$$;

-- The facts of a shared job from an app before SK-CO: when, where, who was there,
-- who did what and how it went, and the medicines. Never notes, quotes, a debrief, the lesson,
-- guidelines or what to learn, which are each person's own (SK-CM).
create or replace function private.job_facts(job jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select case when job is null then null else
    private.only_fields(job, '{v,type,at,setting}')
    || jsonb_build_object(
      'people', private.only_fields_of_each(job -> 'people', '{id,name,from,first}'),
      'skills', (select coalesce(jsonb_agg(skill.value || '{"complication": ""}' order by skill.place), '[]')
        from jsonb_array_elements(private.only_fields_of_each(job -> 'skills',
          '{id,name,level,by,attempts,success,doers,witnesses}')) with ordinality skill (value, place)),
      'meds', private.only_fields_of_each(job -> 'meds',
        '{card,medicineId,medicine,indication,guideline}'),
      'guidelines', '[]'::jsonb)
    -- An app from before several people could be on a job names the other person here.
    || case when jsonb_typeof(job -> 'partner') = 'object' then jsonb_build_object('partner',
      private.only_fields(job -> 'partner', '{id,name,from,first}')) else '{}' end
  end;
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

-- However a shared job is saved: private notes are never in it, once added it holds only what both people
-- share (kept_part), both ways, and one that is not theirs holds nothing.
create or replace function private.trim_shared_job() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'waiting' then
    new.body := new.body - 'privateNotes';
  elsif new.status = 'added' then
    new.body := case when new.body = '{}' then new.body else private.kept_part(new.body) end;
    new.to_body := private.kept_part(new.to_body);
  elsif new.status = 'declined' then
    new.body := '{}';
    new.to_body := null;
    new.from_taken := null;
    new.to_taken := null;
  end if;
  return new;
end;
$$;
drop trigger if exists trim_shared_job on public.shared_jobs;
create trigger trim_shared_job before insert or update on public.shared_jobs
  for each row execute function private.trim_shared_job();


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

drop function if exists public.keep_shared_job(uuid, jsonb, boolean);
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

drop function if exists public.linked_jobs(timestamptz);
create or replace function public.linked_jobs(since timestamptz default '-infinity')
returns table (id uuid, entry_id text, other_id uuid, other_name text, their_body jsonb,
  their_version int, seen int, updated_at timestamptz, taken jsonb, their_taken jsonb,
  mine_seen boolean)
language sql stable security definer set search_path = '' as $$
  select j.id, case when mine then j.entry_id else '' end, p.id, p.name,
    case when mine then j.to_body else j.body end,
    case when mine then j.to_version else j.from_version end,
    case when mine then j.from_seen else j.to_seen end,
    j.updated_at,
    case when mine then j.from_taken else j.to_taken end,
    case when mine then j.to_taken else j.from_taken end,
    case when mine then j.to_seen >= j.from_version else j.from_seen >= j.to_version end
  from public.shared_jobs j
  cross join lateral (select j.from_id = auth.uid() as mine) side
  join public.profiles p on p.id = case when mine then j.to_id else j.from_id end
  where auth.uid() in (j.from_id, j.to_id) and j.status = 'added' and j.updated_at >= since
  order by j.updated_at desc
  limit 300;
$$;

drop function if exists public.see_linked_job(uuid, int);
create or replace function public.see_linked_job(job uuid, version int, taken jsonb default null)
returns void
language sql security definer set search_path = '' as $$
  update public.shared_jobs s set
    from_seen = case when s.from_id = auth.uid()
      then greatest(s.from_seen, least(version, s.to_version)) else s.from_seen end,
    to_seen = case when s.to_id = auth.uid()
      then greatest(s.to_seen, least(version, s.from_version)) else s.to_seen end,
    from_taken = case when s.from_id = auth.uid() and version >= s.from_seen
      then coalesce(taken, s.from_taken) else s.from_taken end,
    to_taken = case when s.to_id = auth.uid() and version >= s.to_seen
      then coalesce(taken, s.to_taken) else s.to_taken end,
    updated_at = now()
  where s.id = job and auth.uid() in (s.from_id, s.to_id);
$$;

-- No emails are sent, so a forgotten password is reset by the owner (role 'owner' in roles) on
-- the manager page. Sets the new password, marks the email as confirmed (so an account made
-- while "Confirm email" was on can sign in), signs the account out everywhere and forgets its phones, so
-- none goes on getting its notifications (NT-E): each comes back when it signs in. Returns false
-- when no account has that email.
create or replace function public.reset_password(account_email text, new_password text)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  found_id uuid;
begin
  if not private.has_role('owner') then
    raise exception 'Only the owner can reset passwords';
  end if;
  if char_length(coalesce(new_password, '')) < 8 then
    raise exception 'The new password must be at least 8 characters';
  end if;
  update auth.users u
  set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')),
    email_confirmed_at = coalesce(u.email_confirmed_at, now()),
    updated_at = now()
  where lower(u.email) = lower(trim(account_email))
  returning u.id into found_id;
  if found_id is null then
    return false;
  end if;
  delete from auth.sessions s where s.user_id = found_id;
  delete from public.notice_phones n where n.user_id = found_id;
  delete from public.push_subscriptions s where s.user_id = found_id;
  return true;
end;
$$;

-- False when the sign-in making this request has been ended (signed out, or a password reset): its token
-- goes on working for up to an hour, which must not register a phone again.
create or replace function private.is_sign_in_open() returns boolean
language sql stable security definer set search_path = '' as $$
  select claim.id is null or exists (select 1 from auth.sessions s where s.id::text = claim.id)
  from (select nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'session_id' as id) claim;
$$;

-- The reminder's phones are added by the app itself, so the same check is a trigger there. Its sender, which
-- has no sign-in, is let through.
create or replace function private.refuse_ended_sign_in() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_sign_in_open() then
    raise exception 'Not signed in';
  end if;
  return new;
end;
$$;
drop trigger if exists refuse_ended_sign_in on public.push_subscriptions;
create trigger refuse_ended_sign_in before insert or update on public.push_subscriptions
  for each row execute function private.refuse_ended_sign_in();


create or replace function public.set_notice_phone(
  address text, p256dh_key text, auth_key text, kinds text[] default null)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not private.is_sign_in_open() then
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

-- The switch in Settings a kind of notification belongs to (NT-D). One about a shift colour, which only
-- the owner and managers get, has none: it comes to any phone with some kind on.
create or replace function private.notice_switch(notice text) returns text
language sql immutable set search_path = '' as $$
  select case when notice in ('job', 'simulation') then 'jobs'
    when notice in ('debrief', 'mentor_debrief') then 'debriefs'
    when notice = 'shift' then null else notice end;
$$;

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

-- Everyone who had a colour before this waits too, without a notification for each.
insert into public.shift_colours (person, shift)
select e.user_id, private.shift_of(e.user_id) from public.entries e
where e.id = 'study-days-off' and private.shift_of(e.user_id) in ('green', 'red', 'brown', 'blue')
on conflict do nothing;

drop trigger if exists limit_found_people on public.found_people;
create trigger limit_found_people after insert on public.found_people
  referencing new table as added
  for each statement execute function private.limit_rows('finder', '1000');

alter table public.shift_colours enable row level security;
alter table public.found_people enable row level security;
alter table private.notice_sends enable row level security;
alter table private.shift_refusals enable row level security;

-- Shift colours and the people found by email: read your own, and take someone off your list; only the
-- functions change them otherwise.
drop policy if exists "read your shift colour" on public.shift_colours;
create policy "read your shift colour" on public.shift_colours
  for select to authenticated using (person = auth.uid());
drop policy if exists "read who you found" on public.found_people;
create policy "read who you found" on public.found_people
  for select to authenticated using (finder = auth.uid());
drop policy if exists "forget who you found" on public.found_people;
create policy "forget who you found" on public.found_people
  for delete to authenticated using (finder = auth.uid());

revoke all on public.shift_colours, public.found_people from anon;
revoke all on private.notice_sends, private.shift_refusals from public, anon, authenticated;
revoke insert, update, delete on public.shift_colours from authenticated;
revoke insert, update on public.found_people from authenticated;
revoke execute on function public.shifts_to_confirm(), public.confirm_shift(uuid, text, boolean),
  public.confirm_on_my_shift(text)
  from public, anon;
grant execute on function public.shifts_to_confirm(), public.confirm_shift(uuid, text, boolean),
  public.confirm_on_my_shift(text)
  to authenticated;
revoke execute on function public.keep_shared_job(uuid, jsonb, boolean, jsonb),
  public.linked_jobs(timestamptz), public.see_linked_job(uuid, int, jsonb) from public, anon;
grant execute on function public.keep_shared_job(uuid, jsonb, boolean, jsonb),
  public.linked_jobs(timestamptz), public.see_linked_job(uuid, int, jsonb) to authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.has_role(text), private.can_view(uuid) to authenticated;

commit;
