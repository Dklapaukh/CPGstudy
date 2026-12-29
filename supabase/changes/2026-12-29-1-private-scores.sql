-- Scores are private (feature 59, MV-T): nobody but the person can read their quiz scores or scenario ratings.
-- Run it at the start of the release that needs it, just before the app is published: until then the old
-- manager page shows no quizzes done and empty charts. It deletes no scores. Undo: 2026-12-29-1-private-scores-undo.sql.
begin;

-- The entries of everyone the signed-in person may see (not their own), for the manager page and
-- the mentoring space: what they have done, never how they scored (MV-T). Notes are left out except
-- the date a guideline was marked, when a guideline quiz was last played, flashcard timings, and
-- the number and times of scenario runs (no ratings, struggled guidelines or debrief words).
create or replace function public.viewer_entries()
returns table (user_id uuid, name text, id text, s text, n text, t bigint)
language sql stable security definer set search_path = '' as $$
  select e.user_id, p.name, e.id, e.s,
    case
      when e.id like 'quiz-order-%' then coalesce((
        select jsonb_build_object('lastAt', q.last_at)::text from private.quiz_last(e.n) q
      ), '')
      when e.id like 'marked-%' or (e.id like 'quiz-%' and e.id <> 'quiz-settings')
        or e.id in ('review-queue', 'recommended-scenarios') then e.n
      when e.id like 'scenario-run-%' then coalesce((
        select jsonb_build_object(
          'count', saved -> 'count',
          'runs', coalesce((
            select jsonb_agg(jsonb_build_object('at', run -> 'at'))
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

-- The history of everyone the signed-in person may see (not their own), for the manager page's
-- charts. A quiz play or scenario run is there with its time but not its score (MV-T).
create or replace function public.viewer_history()
returns table (row_id bigint, user_id uuid, entry_id text, value text, at bigint, source text)
language sql stable security definer set search_path = '' as $$
  select h.row_id, h.user_id, h.entry_id,
    case when h.entry_id like 'quiz-order-%' or h.entry_id like 'scenario-run-%' then '' else h.value end,
    h.at, h.source
  from public.history h
  where h.user_id <> auth.uid() and private.can_view(h.user_id);
$$;

revoke execute on function public.viewer_history() from public, anon;
grant execute on function public.viewer_history() to authenticated;

drop policy if exists "read history you may see" on public.history;
drop policy if exists "read your own history" on public.history;
create policy "read your own history" on public.history
  for select to authenticated using (user_id = auth.uid());

-- Scores already written on a pair's Timeline ("Ran Netball ankle together, 80%") lose the score only.
update public.mentoring_items
set body = jsonb_set(body, '{text}', to_jsonb(regexp_replace(body ->> 'text', ', [0-9]+%$', '')))
where kind = 'session' and body ->> 'text' ~ '^Ran .+ together, [0-9]+%$';

commit;
