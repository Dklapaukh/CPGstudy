/*
 * The job-notices Edge Function (feature 41, docs/notifications.md): sends the notifications about
 * shared jobs and debriefs. The database calls it as one is put in line
 * (private.wake_notice_sender in supabase/schema.sql), with the project's secret key on the apikey
 * header; anyone else is turned away. The work is in notices.js. Secrets: VAPID_PRIVATE_KEY, the
 * same as the reminder's. Deployed with verify_jwt off, since the secret key is not a JWT.
 */
import { sendNotices } from './notices.js';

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
  const counts = await sendNotices({
    supabaseUrl: Deno.env.get('SUPABASE_URL'),
    secretKey: key,
    privateKey,
    now: Date.now(),
    fetchFn: fetch,
  });
  return Response.json(counts);
});
