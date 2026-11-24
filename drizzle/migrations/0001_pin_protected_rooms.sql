revoke select on public.aliancas, public.participantes, public.historico from anon, authenticated;
drop policy "public read aliancas" on public.aliancas;
drop policy "public read participantes" on public.participantes;
drop policy "public read historico" on public.historico;
revoke execute on function public.participar(text,text) from public, anon, authenticated;
create or replace function public.listar_salas() returns table(nome text, slug text)
language sql stable security definer set search_path = public as $$
 select a.nome, a.slug from public.aliancas a order by a.created_at desc, a.id;
$$;
revoke all on function public.listar_salas() from public;
grant execute on function public.listar_salas() to anon, authenticated;
create or replace function public.acessar_sala(_slug text, _pin text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare _id uuid; _result jsonb;
begin
 if length(coalesce(_slug,'')) > 40 or length(coalesce(_pin,'')) not between 4 and 32 then raise exception 'PIN inválido'; end if;
 _id := public._check_pin(_slug, _pin);
 select jsonb_build_object('alianca', to_jsonb(a),
 'participantes', coalesce((select jsonb_agg(to_jsonb(p) order by p.created_at,p.id) from public.participantes p where p.alianca_id=_id), '[]'::jsonb),
 'historico', coalesce((select jsonb_agg(to_jsonb(h) order by h.sorteado_em desc,h.id) from (select * from public.historico where alianca_id=_id order by sorteado_em desc,id limit 100) h), '[]'::jsonb)) into _result
 from public.aliancas a where a.id=_id;
 return _result;
end $$;
revoke all on function public.acessar_sala(text,text) from public;
grant execute on function public.acessar_sala(text,text) to anon, authenticated;
create or replace function public.admin_apagar(_slug text, _pin text) returns void
language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin
 _id := public._check_pin(_slug, _pin);
 delete from public.aliancas where id=_id;
end $$;
revoke all on function public.admin_apagar(text,text) from public;
grant execute on function public.admin_apagar(text,text) to anon, authenticated;