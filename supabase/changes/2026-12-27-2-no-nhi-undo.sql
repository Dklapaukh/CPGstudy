-- Takes back 2026-12-27-2-no-nhi.sql: its triggers and functions go. No saved row is touched.
begin;

drop trigger if exists refuse_nhi on public.entries;
drop trigger if exists refuse_nhi on public.shared_jobs;
drop trigger if exists refuse_nhi on public.mentoring_items;
drop trigger if exists refuse_nhi on public.custom_scenarios;
drop function if exists private.refuse_nhi();
drop function if exists private.has_nhi_in(jsonb);
drop function if exists private.has_nhi(text);

commit;
