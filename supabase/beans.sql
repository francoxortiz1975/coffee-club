-- Sumay: one bean per visit, at most one per café per day. Run once in the SQL Editor of the Sumay project.
-- `visitas` still says which cafés you have been to; `bean_drops` counts the beans.
create table if not exists public.bean_drops (
  user_id uuid not null references auth.users on delete cascade,
  cafe_id text not null,
  day date not null default ((now() at time zone 'Europe/Paris')::date),
  primary key (user_id, cafe_id, day)
);
alter table public.bean_drops enable row level security;
drop policy if exists "beans: read mine" on public.bean_drops;
create policy "beans: read mine" on public.bean_drops for select to authenticated using (user_id = auth.uid());
drop policy if exists "beans: add today" on public.bean_drops;
create policy "beans: add today" on public.bean_drops for insert to authenticated
  with check (user_id = auth.uid()
              and exists (select 1 from public.visitas v where v.user_id = auth.uid() and v.cafe_id::text = bean_drops.cafe_id));
-- the day cannot be chosen: only these two columns can be written
revoke all on public.bean_drops from anon, authenticated;
grant select on public.bean_drops to authenticated;
grant insert (user_id, cafe_id) on public.bean_drops to authenticated;

-- marking a café gives its first bean; unmarking it takes its beans back
create or replace function public.visit_beans() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.bean_drops (user_id, cafe_id) values (new.user_id, new.cafe_id::text) on conflict do nothing;
    return new;
  end if;
  delete from public.bean_drops where user_id = old.user_id and cafe_id = old.cafe_id::text;
  return old;
end $$;
drop trigger if exists visit_beans on public.visitas;
create trigger visit_beans after insert or delete on public.visitas for each row execute function public.visit_beans();

-- the visits people already have
insert into public.bean_drops (user_id, cafe_id)
select v.user_id, v.cafe_id::text from public.visitas v
where not exists (select 1 from public.bean_drops d where d.user_id = v.user_id and d.cafe_id = v.cafe_id::text);

-- friends and public profiles count beans, not cafés
create or replace function public.bean_counts(ids uuid[])
returns table (user_id uuid, beans bigint)
language sql security definer set search_path = public stable as $$
  select d.user_id, count(*)::bigint
  from public.bean_drops d
  join public.profiles p on p.id = d.user_id
  where d.user_id = any(ids)
    and (p.visibilidad = 'public' or p.id = auth.uid()
         or exists (select 1 from public.cafeteros c
                    where c.estado = 'aceptada'
                      and ((c.solicitante_id = auth.uid() and c.destinatario_id = p.id)
                        or (c.destinatario_id = auth.uid() and c.solicitante_id = p.id))))
  group by d.user_id
$$;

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
         case when v.ok then (select count(*) from public.bean_drops x where x.user_id = p.id) end,
         v.ok, rel.friend
  from p, rel, me,
       lateral (select (p.visibilidad = 'public' or rel.friend or p.id = me.uid) as ok) v
$$;
