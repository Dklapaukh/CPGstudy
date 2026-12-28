-- Takes back 2026-12-29-2-run-offers.sql. Publish the app from before run requests first: this one needs these
-- functions. Any run still waiting for an answer is deleted; those already added stay in people's records.
begin;

drop function if exists public.send_run_offer(uuid, uuid, text, text, jsonb), public.my_run_offers(),
  public.withdraw_run_offer(uuid), public.answer_run_offer(uuid, boolean);
drop table if exists public.run_offers, private.answered_run_offers;
drop function if exists private.is_run_to_send(jsonb), private.clear_old_run_offers();

delete from public.push_notices where kind = 'run';
alter table public.push_notices drop constraint if exists push_notices_kind_check;
alter table public.push_notices add constraint push_notices_kind_check
  check (kind in ('job', 'simulation', 'declined', 'debrief', 'mentor_debrief', 'shift'));
create or replace function private.notice_switch(notice text) returns text
language sql immutable set search_path = '' as $$
  select case when notice in ('job', 'simulation') then 'jobs'
    when notice in ('debrief', 'mentor_debrief') then 'debriefs'
    when notice = 'shift' then null else notice end;
$$;

update public.notice_phones set wants = array_remove(wants, 'runs') where 'runs' = any (wants);
alter table public.notice_phones drop constraint if exists notice_phones_wants_check;
alter table public.notice_phones add constraint notice_phones_wants_check
  check (wants <@ '{jobs,debriefs,declined}'::text[]);

commit;
