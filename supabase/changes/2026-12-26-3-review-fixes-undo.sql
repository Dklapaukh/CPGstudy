-- Put the app from before it back first: the new manager page and Download my data need its tables.
-- Takes back 2026-12-26-3-review-fixes.sql: the functions as they were before it, and its tables,
-- triggers and functions gone. Which shift colours were confirmed, and who was found by email, go with them. What a
-- shared job lost (notes, or all of one that was "Not mine") does not come back.
begin;

drop trigger if exists note_shift on public.entries;
drop trigger if exists note_shift_gone on public.entries;
drop trigger if exists trim_shared_job on public.shared_jobs;
drop trigger if exists refuse_ended_sign_in on public.push_subscriptions;

-- The people the second-person search lists by name (SK-AS): your mentors and mentees, your
-- manager or the people you manage, and everyone on your own shift colour (a team by colour that
-- keeps itself up to date). The owner is everyone's manager here: they find everyone, and everyone
-- finds them (F6, owner 23 Dec 2026). Anyone else only by their whole email (below).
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
    or private.shift_of(p.id) = private.shift_of(auth.uid())
    or exists (select 1 from public.roles r
      where r.role = 'owner' and r.user_id in (auth.uid(), p.id)))
  order by lower(p.name);
$$;

-- The account with exactly this email (any letter case), other than your own: its id and name.
create or replace function public.crew_person_by_email(address text)
returns table (person uuid, name text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.name from auth.users u join public.profiles p on p.id = u.id
  where auth.uid() is not null and u.id <> auth.uid()
    and lower(u.email) = lower(trim(address))
  limit 1;
$$;

-- Offers your entry's Job to `person`, or brings the offer in line when it is saved again: a
-- waiting offer takes the new copy, one already added too, as a new version to offer them (SK-BX);
-- a new person gets a new offer; one they said was not theirs stays as it was.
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
      when s.status = 'added' and s.body <> excluded.body then s.from_version + 1
      else s.from_version end,
    to_version = case when s.to_id <> excluded.to_id then 0 else s.to_version end,
    from_seen = case when s.to_id <> excluded.to_id then 0 else s.from_seen end,
    to_seen = case when s.to_id <> excluded.to_id then 0 else s.to_seen end,
    to_body = case when s.to_id <> excluded.to_id then null else s.to_body end,
    status = case when s.to_id <> excluded.to_id then 'waiting' else s.status end,
    to_id = excluded.to_id,
    updated_at = now();
end;
$$;

drop function if exists public.keep_shared_job(uuid, jsonb, boolean, jsonb);
-- Keeps your version of a job someone offered you (SK-BX): when you add it, and whenever you change
-- it after. `copy` is it as the writer would keep it, so theirs can be compared with it; `is_change`
-- says it differs from what the writer has, so it is offered to them as a new version.
create or replace function public.keep_shared_job(job uuid, copy jsonb, is_change boolean)
returns void
language sql security definer set search_path = '' as $$
  update public.shared_jobs s set status = 'added', to_body = copy,
    to_version = s.to_version + case when is_change and s.to_body is distinct from copy then 1 else 0 end,
    updated_at = now()
  where s.id = job and s.to_id = auth.uid();
$$;

drop function if exists public.linked_jobs(timestamptz);
-- The jobs you share with someone who has added theirs, either way round, changed since `since`:
-- the other person's version as you would keep it (null from an app before SK-BX), its number and
-- the newest you have dealt with. entry_id is your entry's for a job you wrote, else ''.
create or replace function public.linked_jobs(since timestamptz default '-infinity')
returns table (id uuid, entry_id text, other_id uuid, other_name text, their_body jsonb,
  their_version int, seen int, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select j.id, case when mine then j.entry_id else '' end, p.id, p.name,
    case when mine then j.to_body else j.body end,
    case when mine then j.to_version else j.from_version end,
    case when mine then j.from_seen else j.to_seen end,
    j.updated_at
  from public.shared_jobs j
  cross join lateral (select j.from_id = auth.uid() as mine) side
  join public.profiles p on p.id = case when mine then j.to_id else j.from_id end
  where auth.uid() in (j.from_id, j.to_id) and j.status = 'added' and j.updated_at >= since
  order by j.updated_at desc
  limit 300;
$$;

drop function if exists public.see_linked_job(uuid, int, jsonb);
-- You have dealt with the other person's version `version` of a job: yours is up to date with it, or stays as it is.
create or replace function public.see_linked_job(job uuid, version int) returns void
language sql security definer set search_path = '' as $$
  update public.shared_jobs s set
    from_seen = case when s.from_id = auth.uid()
      then greatest(s.from_seen, least(version, s.to_version)) else s.from_seen end,
    to_seen = case when s.to_id = auth.uid()
      then greatest(s.to_seen, least(version, s.from_version)) else s.to_seen end,
    updated_at = now()
  where s.id = job and auth.uid() in (s.from_id, s.to_id);
$$;

-- No emails are sent, so a forgotten password is reset by the owner (role 'owner' in roles) on
-- the manager page. Sets the new password, marks the email as confirmed (so an account made
-- while "Confirm email" was on can sign in) and signs the account out everywhere. Returns false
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
  return true;
end;
$$;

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

-- The switch in Settings a kind of notification belongs to (NT-D).
create or replace function private.notice_switch(notice text) returns text
language sql immutable set search_path = '' as $$
  select case when notice in ('job', 'simulation') then 'jobs'
    when notice in ('debrief', 'mentor_debrief') then 'debriefs' else notice end;
$$;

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

drop function if exists private.note_shift(),
  public.shifts_to_confirm(),
  public.confirm_shift(uuid, text, boolean),
  public.confirm_on_my_shift(text),
  private.only_fields(jsonb, text[]),
  private.only_fields_of_each(jsonb, text[]),
  private.job_facts(jsonb),
  private.kept_part(jsonb),
  private.trim_shared_job(),
  private.is_sign_in_open(),
  private.refuse_ended_sign_in();
revoke execute on function public.keep_shared_job(uuid, jsonb, boolean),
  public.linked_jobs(timestamptz), public.see_linked_job(uuid, int) from public, anon;
grant execute on function public.keep_shared_job(uuid, jsonb, boolean),
  public.linked_jobs(timestamptz), public.see_linked_job(uuid, int) to authenticated;
alter table public.shared_jobs drop column if exists from_taken, drop column if exists to_taken;
drop table if exists public.shift_colours, public.found_people, private.notice_sends, private.shift_refusals;
delete from public.push_notices where kind = 'shift';
alter table public.push_notices drop constraint if exists push_notices_kind_check;
alter table public.push_notices add constraint push_notices_kind_check
  check (kind in ('job', 'simulation', 'declined', 'debrief', 'mentor_debrief'));

commit;
