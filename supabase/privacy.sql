-- Sumay: who can see whom. Run in the Supabase SQL Editor of the Sumay project, in this order.
-- Nothing here lists people: you reach a profile only by its exact @username (find_profile) or by being connected to it.

-- 1) Privacy switch: 'friends' (default) or 'public'.
alter table public.profiles
  add column if not exists visibilidad text not null default 'friends'
  check (visibilidad in ('public','friends'));

-- 2) Exact lookup by @username. Name and photo always; beans and favourites only if public, a friend, or yourself.
create or replace function public.find_profile(p_username text)
returns table (id uuid, username text, nombre text, foto_url text, cafe_favorito text,
               cafeteria_favorita_id text, visibilidad text, beans bigint, visible boolean, is_friend boolean)
language sql security definer set search_path = public stable as $$
  with me as (select auth.uid() as uid),
  p as (select * from public.profiles where lower(username) = lower(p_username) limit 1),
  rel as (
    select exists (
      select 1 from public.cafeteros c, p, me
      where c.estado = 'aceptada'
        and ((c.solicitante_id = me.uid and c.destinatario_id = p.id)
          or (c.destinatario_id = me.uid and c.solicitante_id = p.id))
    ) as friend
  )
  select p.id, p.username, p.nombre, p.foto_url,
         case when v.ok then p.cafe_favorito end,
         case when v.ok then p.cafeteria_favorita_id end,
         p.visibilidad,
         case when v.ok then (select count(*) from public.visitas x where x.user_id = p.id) end,
         v.ok, rel.friend
  from p, rel, me,
       lateral (select (p.visibilidad = 'public' or rel.friend or p.id = me.uid) as ok) v
$$;

-- 3) Bean counts for a list of people, only for those you are allowed to see. Never which cafés.
create or replace function public.bean_counts(ids uuid[])
returns table (user_id uuid, beans bigint)
language sql security definer set search_path = public stable as $$
  select v.user_id, count(*)::bigint
  from public.visitas v
  join public.profiles p on p.id = v.user_id
  where v.user_id = any(ids)
    and (p.visibilidad = 'public' or p.id = auth.uid()
         or exists (select 1 from public.cafeteros c
                    where c.estado = 'aceptada'
                      and ((c.solicitante_id = auth.uid() and c.destinatario_id = p.id)
                        or (c.destinatario_id = auth.uid() and c.solicitante_id = p.id))))
  group by v.user_id
$$;

revoke all on function public.find_profile(text), public.bean_counts(uuid[]) from public;
grant execute on function public.find_profile(text), public.bean_counts(uuid[]) to authenticated;

-- 4) Close the profiles table: nobody can read the whole table any more.
--    You can read: yourself, people you have a coffee-friend link with (accepted or pending), and people who sent you an invitation.
--    First look at what is there today (and send me the result if any policy shows cmd = ALL):
--      select policyname, cmd, roles, qual from pg_policies where schemaname = 'public' and tablename = 'profiles' order by cmd, policyname;
do $$
declare r record;
begin
  for r in select policyname from pg_policies where schemaname = 'public' and tablename = 'profiles' and cmd = 'SELECT'
  loop
    execute format('drop policy %I on public.profiles', r.policyname);
  end loop;
end $$;

alter table public.profiles enable row level security;

create policy "profiles: me and the people I am connected with"
on public.profiles for select to authenticated
using (
  id = auth.uid()
  or exists (
    select 1 from public.cafeteros c
    where c.estado in ('aceptada', 'pendiente')
      and ((c.solicitante_id = auth.uid() and c.destinatario_id = profiles.id)
        or (c.destinatario_id = auth.uid() and c.solicitante_id = profiles.id))
  )
  or exists (
    select 1 from public.invitaciones i
    where i.receptor_id = auth.uid() and i.emisor_id = profiles.id
  )
);

-- To undo step 4 (open again to signed-in people):
--   drop policy "profiles: me and the people I am connected with" on public.profiles;
--   create policy "profiles open" on public.profiles for select to authenticated using (true);
