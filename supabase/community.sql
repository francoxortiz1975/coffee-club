-- Sumay: suggestions, café reviews and "add a café". Run once in the SQL Editor of the Sumay project.
-- Read what comes in under Table Editor (suggestions, reviews, new_cafes) and Storage (bucket new-cafes).

-- 1) Suggestions: anyone can send one, nobody can read them from the app.
create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid default auth.uid(),
  message text not null check (char_length(message) between 3 and 1000)
);
alter table public.suggestions enable row level security;
drop policy if exists "suggestions: send" on public.suggestions;
create policy "suggestions: send" on public.suggestions for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

-- 2) Reviews: one note per person per café, public to read, only yours to write or delete.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  cafe_id text not null,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  author text,
  body text not null check (char_length(body) between 3 and 280),
  unique (cafe_id, user_id)
);
alter table public.reviews enable row level security;
drop policy if exists "reviews: read" on public.reviews;
drop policy if exists "reviews: write mine" on public.reviews;
drop policy if exists "reviews: edit mine" on public.reviews;
drop policy if exists "reviews: delete mine" on public.reviews;
create policy "reviews: read" on public.reviews for select to anon, authenticated using (true);
create policy "reviews: write mine" on public.reviews for insert to authenticated with check (user_id = auth.uid());
create policy "reviews: edit mine" on public.reviews for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "reviews: delete mine" on public.reviews for delete to authenticated using (user_id = auth.uid());

-- The name on a note comes from the profile, never from what the app sends.
create or replace function public.review_author() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.author := (select coalesce(nullif(nombre, ''), username) from public.profiles where id = new.user_id);
  return new;
end $$;
drop trigger if exists review_author on public.reviews;
create trigger review_author before insert or update on public.reviews
  for each row execute function public.review_author();

-- 3) Cafés proposed by members, waiting for you to look at them.
create table if not exists public.new_cafes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  location text not null check (char_length(location) between 3 and 200),
  review text not null check (char_length(review) between 3 and 600),
  tags text[] not null default '{}',
  photos text[] not null default '{}',
  status text not null default 'pending'
);
alter table public.new_cafes enable row level security;
drop policy if exists "new_cafes: propose" on public.new_cafes;
drop policy if exists "new_cafes: read mine" on public.new_cafes;
create policy "new_cafes: propose" on public.new_cafes for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
create policy "new_cafes: read mine" on public.new_cafes for select to authenticated using (user_id = auth.uid());

-- Their photos: private bucket, each person writes only inside their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('new-cafes', 'new-cafes', false, 5242880, array['image/jpeg'])
on conflict (id) do nothing;
drop policy if exists "new-cafes: upload mine" on storage.objects;
create policy "new-cafes: upload mine" on storage.objects for insert to authenticated
  with check (bucket_id = 'new-cafes' and (storage.foldername(name))[1] = auth.uid()::text);

-- 4) Table permissions (this project does not grant them by itself to new tables). RLS above still decides which rows.
grant insert on public.suggestions to anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant select, insert on public.new_cafes to authenticated;
