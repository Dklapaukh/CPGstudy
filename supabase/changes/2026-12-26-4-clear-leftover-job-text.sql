-- Clears the text left in shared jobs from before SK-CK: notes, quotes and debriefs sent after a job was
-- added, and everything in one that was "Not mine". Run after 2026-12-26-3-review-fixes.sql, with the owner's
-- yes and once the private copy is made: what it clears can't be brought back from here. Nobody's own log
-- changes. Run the count first; it reads no job's words out, and after the clearing it gives 0 and 0.

-- 1. The count.
select
  count(*) filter (where status = 'added'
    and (body <> '{}' and body <> private.job_facts(body) or to_body <> private.job_facts(to_body)))
    as added_with_text,
  count(*) filter (where status = 'declined' and (body <> '{}' or to_body is not null))
    as not_mine_with_content
from public.shared_jobs;

-- 2. The clearing: saving each row again has trim_shared_job empty it. updated_at stays, so no phone
-- is told of a change.
update public.shared_jobs set status = status where status in ('added', 'declined');
