-- Sumay: remember who on the waitlist already got the early-access email, and let the server (never the app)
-- read the list to send it. Run once in the SQL Editor of the Sumay project.
alter table public.waitlist add column if not exists access_sent_at timestamptz;
grant select, update on public.waitlist to service_role;
