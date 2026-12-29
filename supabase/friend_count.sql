-- Sumay: how many coffee friends someone has, shown on their profile. Run once in the SQL Editor of the Sumay project.
-- Only the number, and only if you are allowed to see that profile.
create or replace function public.friend_count(p_id uuid)
returns bigint
language sql security definer set search_path = public stable as $$
  select (select count(*) from public.cafeteros c
          where c.estado = 'aceptada' and (c.solicitante_id = p.id or c.destinatario_id = p.id))
  from public.profiles p
  where p.id = p_id
    and (p.visibilidad = 'public' or p.id = auth.uid()
         or exists (select 1 from public.cafeteros c
                    where c.estado = 'aceptada'
                      and ((c.solicitante_id = auth.uid() and c.destinatario_id = p.id)
                        or (c.destinatario_id = auth.uid() and c.solicitante_id = p.id))))
$$;
revoke all on function public.friend_count(uuid) from public, anon;
grant execute on function public.friend_count(uuid) to authenticated;
