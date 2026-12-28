-- Takes back 2026-12-28-1-crew-for-job.sql. Publish the app from before feature 57 first: this one's search
-- for people on a job needs the function.
begin;
drop function if exists public.crew_for_job(text);
commit;
