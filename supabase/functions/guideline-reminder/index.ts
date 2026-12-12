/*
 * The Guideline of the day reminder Edge Function (feature 33, GD-E). pg_cron calls it every
 * 15 minutes (supabase/reminder-schedule.sql) with the project's secret key on the apikey header;
 * anyone else is turned away. The work is in reminders.js. Secrets: VAPID_PRIVATE_KEY (set by the
 * owner, plan 8.4); SUPABASE_URL and SUPABASE_SECRET_KEYS are given to every function.
 * Deployed with verify_jwt off, since the new secret keys are not JWTs.
 */
import { runReminders, restDatabase } from './reminders.js';

/** The project's default secret key, or the legacy service role key. */
function secretKey(): string {
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (keys) return JSON.parse(keys).default;
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

Deno.serve(async (request: Request) => {
  const key = secretKey();
  if (!key || request.headers.get('apikey') !== key) {
    return new Response('Not allowed', { status: 401 });
  }
  const privateKey = Deno.env.get('VAPID_PRIVATE_KEY');
  if (!privateKey) return new Response('VAPID_PRIVATE_KEY is not set', { status: 500 });
  const database = restDatabase(Deno.env.get('SUPABASE_URL'), key, fetch);
  const counts = await runReminders({ database, privateKey, now: Date.now(), fetchFn: fetch });
  return Response.json(counts);
});
