-- Clears the text left in shared jobs from the app before SK-CO, which said none was sent on: notes, quotes and
-- debriefs sent after a job was added, and everything in one that was "Not mine". Run after 2026-12-26-3-review-fixes.sql, with the owner's
-- yes: what it clears can't be brought back (there are no backups), but nobody's own log changes, so each
-- person still has what they wrote. Run the count first; it reads no job's words out, and after the clearing it gives 0 and 0.

-- 1. The count.
select
  count(*) filter (where status = 'added'
    and (body <> '{}' and body <> private.kept_part(body) or to_body <> private.kept_part(to_body)))
    as added_with_text,
  count(*) filter (where status = 'declined' and (body <> '{}' or to_body is not null))
    as not_mine_with_content
from public.shared_jobs;

-- 2. The clearing: saving each row again has trim_shared_job empty it. updated_at stays, so no phone
-- is told of a change.
update public.shared_jobs set status = status where status in ('added', 'declined');
