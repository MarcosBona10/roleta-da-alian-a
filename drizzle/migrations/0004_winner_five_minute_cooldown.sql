create or replace function public._sorteio_em_cooldown(_sorteado_em timestamptz, _agora timestamptz)
returns boolean
language sql
immutable
set search_path = public
as $$
  select _sorteado_em > _agora - interval '5 minutes'
$$;

revoke all on function public._sorteio_em_cooldown(timestamptz,timestamptz) from public;
grant execute on function public._sorteio_em_cooldown(timestamptz,timestamptz) to anon, authenticated;

create or replace function public.admin_girar(_slug text, _pin text) returns text
language plpgsql security definer set search_path = public as $$
declare _id uuid; _n int; _elig int; _idx int; _winner text;
begin _id := _check_pin(_slug, _pin);
  select count(*) into _n from participantes where alianca_id = _id;
  if _n < 2 then raise exception 'São necessários ao menos 2 inscritos'; end if;
  select count(*) into _elig from participantes p where p.alianca_id = _id
    and not exists (
      select 1 from historico h
      where h.alianca_id = _id
        and lower(h.nickname) = lower(p.nickname)
        and public._sorteio_em_cooldown(h.sorteado_em, now())
    );
  if _elig = 0 then raise exception 'Todos os inscritos foram sorteados nos últimos 5 minutos. Aguarde para sortear novamente'; end if;
  select x.rn - 1, x.nickname into _idx, _winner from (
    select p.nickname, row_number() over (order by p.created_at, p.id) as rn,
      exists (
        select 1 from historico h
        where h.alianca_id = _id
          and lower(h.nickname) = lower(p.nickname)
          and public._sorteio_em_cooldown(h.sorteado_em, now())
      ) as em_cooldown
    from participantes p where p.alianca_id = _id) x
  where not x.em_cooldown order by random() limit 1;
  update aliancas set spin_id = gen_random_uuid(), spin_winner = _winner, spin_index = _idx,
    spin_count = _n, spin_at = now() where id = _id;
  insert into historico (alianca_id, nickname) values (_id, _winner);
  return _winner;
end $$;

revoke all on function public.admin_girar(text,text) from public;
grant execute on function public.admin_girar(text,text) to anon, authenticated;