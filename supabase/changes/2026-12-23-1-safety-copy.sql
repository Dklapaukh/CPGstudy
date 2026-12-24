-- A locked copy of every table of the app, made before the database changes of 23 Dec 2026.
-- Only the project's owner can read it, in the Supabase dashboard: the app and its users cannot.
-- Sign-ins (emails and passwords) are not copied, as the changes do not touch them.
-- Delete it a month after the release (plan 8.4):  drop schema safety_2026_12_23 cascade;
create schema safety_2026_12_23;
revoke all on schema safety_2026_12_23 from public, anon, authenticated;
do $$
declare
  copied record;
begin
  for copied in select tablename from pg_tables where schemaname = 'public' loop
    execute format('create table safety_2026_12_23.%1$I as table public.%1$I', copied.tablename);
    execute format('alter table safety_2026_12_23.%I enable row level security', copied.tablename);
    execute format('revoke all on safety_2026_12_23.%I from public, anon, authenticated',
      copied.tablename);
  end loop;
end;
$$;
