-- Sumay: what each member answered in the welcome questions. Run once in the SQL Editor of the Sumay project.
create table if not exists public.onboarding_answers (
  user_id uuid primary key references auth.users on delete cascade,
  answers jsonb not null,
  updated_at timestamptz not null default now(),
  check (pg_column_size(answers) < 4000)
);
alter table public.onboarding_answers enable row level security;
drop policy if exists "answers: mine" on public.onboarding_answers;
create policy "answers: mine" on public.onboarding_answers for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.onboarding_answers to authenticated;
