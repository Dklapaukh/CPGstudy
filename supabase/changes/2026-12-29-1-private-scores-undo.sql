-- Takes back 2026-12-29-1-private-scores.sql, so managers and mentors can read scores again. Publish the app
-- from before feature 59 first: this one needs viewer_history. Scores taken off Timelines are not put back.
begin;

-- The entries of everyone the signed-in person may see (not their own), for the manager page's
-- numbers. Notes are left out except the numbers in them: the date a guideline was marked, quiz
-- scores and flashcard timings, and each scenario run's time and ratings (no debrief words).
create or replace function public.viewer_entries()
returns table (user_id uuid, name text, id text, s text, n text, t bigint)
language sql stable security definer set search_path = '' as $$
  select e.user_id, p.name, e.id, e.s,
    case
      when e.id like 'marked-%' or (e.id like 'quiz-%' and e.id <> 'quiz-settings')
        or e.id in ('review-queue', 'recommended-scenarios') then e.n
      when e.id like 'scenario-run-%' then coalesce((
        select jsonb_build_object(
          'count', saved -> 'count',
          'runs', coalesce((
            select jsonb_agg(jsonb_build_object(
              'at', run -> 'at',
              'rated', run -> 'rated',
              'ratings', run -> 'ratings',
              'struggled', run -> 'struggled'
            ))
            from jsonb_array_elements(
              case when jsonb_typeof(saved -> 'runs') = 'array' then saved -> 'runs' else '[]' end
            ) as runs (run)
          ), '[]'::jsonb)
        )::text
        from (select private.try_json(e.n) as saved) parsed
        where jsonb_typeof(saved) = 'object'
      ), '')
      else ''
    end,
    e.t
  from public.entries e
  join public.profiles p on p.id = e.user_id
  where e.user_id <> auth.uid() and private.can_view(e.user_id) and e.id not like 'skill-log-%'
  union all
  -- Nothing of the Skill tracker but when it was last used, so "Last active" stays right (F20).
  select e.user_id, max(p.name), 'last-active', 'i', '', max(e.t)
  from public.entries e
  join public.profiles p on p.id = e.user_id
  where e.user_id <> auth.uid() and private.can_view(e.user_id) and e.id like 'skill-log-%'
  group by e.user_id;
$$;

drop function if exists public.viewer_history();
drop policy if exists "read your own history" on public.history;
drop policy if exists "read history you may see" on public.history;
create policy "read history you may see" on public.history
  for select to authenticated using (private.can_view(user_id));

commit;
