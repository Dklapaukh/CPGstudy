-- Guideline of the day reminders (feature 33, GD-E): runs the guideline-reminder Edge Function
-- every 15 minutes. Run once in Supabase's SQL editor after the function is deployed and its
-- VAPID_PRIVATE_KEY secret is set (plan 8.4). Running it again replaces the schedule.
-- Before running: Project Settings > API Keys > Secret keys, copy the "default" secret key and
-- put it in place of PASTE-SECRET-KEY below. It is stored in Vault, never in a file.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select vault.create_secret('PASTE-SECRET-KEY', 'reminder_secret_key')
where not exists (select 1 from vault.secrets where name = 'reminder_secret_key');

select cron.unschedule('guideline-reminder')
where exists (select 1 from cron.job where jobname = 'guideline-reminder');

select cron.schedule(
  'guideline-reminder',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := 'https://ntivdqtfkczabisjbzeh.supabase.co/functions/v1/guideline-reminder',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', (select decrypted_secret from vault.decrypted_secrets
                 where name = 'reminder_secret_key')
    ),
    body := '{}'::jsonb
  );
  $$
);
