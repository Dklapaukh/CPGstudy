-- Jobs that stay linked once added (SK-BX) and debriefs kept when a mentor link goes (SK-BY), cut from
-- supabase/schema.sql, which holds the same. Adds columns, a table and functions; deletes nothing.
-- share_job is the one function the app released on 24 Dec 2026 also uses: it does what it did, but a
-- job already added takes the writer's change too, which only a newer app reads.

-- Once added, the job stays linked (SK-BX, 25 Dec 2026): body is the writer's version, as the other
-- person keeps it, and to_body the other person's, as the writer keeps it. Each side's version
-- number goes up when it changes; *_seen is the newest of the other's that this side has dealt with.
alter table public.shared_jobs
  add column if not exists to_body jsonb check (length(to_body::text) <= 20000),
  add column if not exists from_version int not null default 0,
  add column if not exists to_version int not null default 0,
  add column if not exists from_seen int not null default 0,
  add column if not exists to_seen int not null default 0;

-- The debriefs of a mentor link just removed (SK-BY, 25 Dec 2026), for each of its two people, so one
-- whose phone had not read them yet still gets the job in their Skills. Their app deletes each
-- once it has it; any left go after a year.
create table if not exists public.kept_debriefs (
  person uuid not null references public.profiles (id) on delete cascade,
  item_id uuid not null,
  item jsonb not null,
  other_name text not null default '',
  delete_after timestamptz not null default now() + interval '1 year',
  primary key (person, item_id)
);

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

-- Keeps the debriefs of a link about to go for both its people (SK-BY), with the other's name. One
-- whose account is being deleted has no profile by now, so gets none; keep_farewell_copies has
-- already kept them, with that person's name, for the other.
create or replace function private.keep_debriefs(mentor uuid, mentee uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.kept_debriefs where delete_after < now();
  insert into public.kept_debriefs (person, item_id, item, other_name)
  select p.id, i.id, to_jsonb(i),
    coalesce((select o.name from public.profiles o
      where o.id = case when p.id = i.mentor_id then i.mentee_id else i.mentor_id end), '')
  from public.mentoring_items i
  join public.profiles p on p.id in (i.mentor_id, i.mentee_id)
  where i.mentor_id = mentor and i.mentee_id = mentee and i.kind = 'debrief'
  on conflict do nothing;
$$;

create or replace function private.keep_debriefs_of_link() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.keep_debriefs(old.mentor_id, old.mentee_id);
  return old;
end;
$$;
drop trigger if exists keep_debriefs_of_link on public.mentor_links;
create trigger keep_debriefs_of_link before delete on public.mentor_links
  for each row execute function private.keep_debriefs_of_link();

-- Copies each mentoring space of someone about to go to its other person. A mentor's own notes go
-- only to that mentor. A space with nothing in it is not copied.
create or replace function private.keep_farewell_copies(leaver uuid) returns void
language sql security definer set search_path = '' as $$
  select private.keep_debriefs(l.mentor_id, l.mentee_id) from public.mentor_links l
  where leaver in (l.mentor_id, l.mentee_id);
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

alter table public.kept_debriefs enable row level security;
drop policy if exists "read your kept debriefs" on public.kept_debriefs;
create policy "read your kept debriefs" on public.kept_debriefs
  for select to authenticated using (person = auth.uid());
drop policy if exists "delete your kept debriefs" on public.kept_debriefs;
create policy "delete your kept debriefs" on public.kept_debriefs
  for delete to authenticated using (person = auth.uid());
revoke all on public.kept_debriefs from anon;
revoke insert, update on public.kept_debriefs from authenticated;

revoke execute on function public.keep_shared_job(uuid, jsonb, boolean), public.linked_jobs(timestamptz),
  public.see_linked_job(uuid, int) from public, anon;
grant execute on function public.keep_shared_job(uuid, jsonb, boolean), public.linked_jobs(timestamptz),
  public.see_linked_job(uuid, int) to authenticated;
revoke execute on function private.keep_debriefs(uuid, uuid), private.keep_debriefs_of_link(),
  private.keep_farewell_copies(uuid) from public, anon, authenticated;

-- Those nobody came for go after a year (as delete-farewell-copies does for its own).
select cron.schedule('delete-kept-debriefs', '27 15 * * *',
  $$delete from public.kept_debriefs where delete_after < now()$$);
