alter table public.alianca_secrets add column if not exists room_hash text, add column if not exists master_hash text;
alter table public.aliancas add column if not exists inscricoes_abertas boolean not null default true;
alter table public.historico add column if not exists vip text;

create or replace function public._check_room(_slug text, _senha text) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare _id uuid;
begin
  select a.id into _id from aliancas a join alianca_secrets s on s.alianca_id = a.id
   where a.slug = _slug and coalesce(s.room_hash, s.pin_hash) = extensions.crypt(coalesce(_senha,''), coalesce(s.room_hash, s.pin_hash));
  if _id is null then raise exception 'Senha da sala inválida'; end if;
  return _id;
end $$;
revoke all on function public._check_room(text,text) from public, anon, authenticated;

create or replace function public._check_master(_slug text, _mestra text) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare _id uuid;
begin
  select a.id into _id from aliancas a join alianca_secrets s on s.alianca_id = a.id
   where a.slug = _slug and s.master_hash is not null and s.master_hash = extensions.crypt(coalesce(_mestra,''), s.master_hash);
  if _id is null then raise exception 'Chave mestra R5 inválida'; end if;
  return _id;
end $$;
revoke all on function public._check_master(text,text) from public, anon, authenticated;

create or replace function public._inserir_nick(_id uuid, _nick text) returns void
language plpgsql security definer set search_path = public as $$
begin
  _nick := btrim(coalesce(_nick,''));
  if length(_nick) < 2 or length(_nick) > 24 then raise exception 'Nickname deve ter 2 a 24 caracteres'; end if;
  perform 1 from aliancas where id = _id for update;
  if exists (select 1 from participantes where alianca_id = _id and lower(nickname) = lower(_nick)) then
    raise exception 'Esse nickname já está inscrito'; end if;
  if (select count(*) from participantes where alianca_id = _id) >= 100 then raise exception 'A roleta está cheia (máximo 100 nicknames)'; end if;
  insert into participantes (alianca_id, nickname) values (_id, _nick);
end $$;
revoke all on function public._inserir_nick(uuid,text) from public, anon, authenticated;

create or replace function public.criar_sala(_nome text, _slug text, _senha text, _pin text, _mestra text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare _id uuid;
begin
  _nome := btrim(coalesce(_nome,'')); _slug := lower(btrim(coalesce(_slug,'')));
  if length(_nome) < 2 or length(_nome) > 40 then raise exception 'Nome inválido'; end if;
  if _slug !~ '^[a-z0-9-]{2,40}$' then raise exception 'Código inválido'; end if;
  if coalesce(_senha,'') !~ '^\S{6}$' then raise exception 'A senha da sala deve ter exatamente 6 caracteres, sem espaços'; end if;
  if coalesce(_pin,'') !~ '^[0-9]{6}$' then raise exception 'O PIN R4/R5 deve ter exatamente 6 números'; end if;
  if coalesce(_mestra,'') !~ '^\S{6,32}$' then raise exception 'A chave mestra R5 deve ter 6 a 32 caracteres, sem espaços'; end if;
  if _senha = _pin or _mestra = _pin or _mestra = _senha then raise exception 'As três credenciais devem ser diferentes'; end if;
  if exists (select 1 from aliancas where slug = _slug) then raise exception 'Já existe uma sala com esse código'; end if;
  insert into aliancas (nome, slug) values (_nome, _slug) returning id into _id;
  insert into alianca_secrets (alianca_id, pin_hash, room_hash, master_hash) values (_id,
    extensions.crypt(_pin, extensions.gen_salt('bf')), extensions.crypt(_senha, extensions.gen_salt('bf')), extensions.crypt(_mestra, extensions.gen_salt('bf')));
  return _slug;
end $$;

create or replace function public.sala_info(_slug text) returns table(nome text)
language sql stable security definer set search_path = public as $$
  select a.nome from public.aliancas a where a.slug = lower(_slug);
$$;

create or replace function public.listar_salas() returns table(nome text, slug text)
language sql stable security definer set search_path = public as $$
  select null::text, null::text where false;
$$;

create or replace function public.acessar_sala(_slug text, _pin text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare _id uuid; _result jsonb;
begin
  if length(coalesce(_slug,'')) > 40 or length(coalesce(_pin,'')) > 32 then raise exception 'Senha da sala inválida'; end if;
  _id := public._check_room(_slug, _pin);
  select jsonb_build_object(
    'alianca', jsonb_build_object('id', a.id, 'nome', a.nome, 'slug', a.slug, 'spin_id', a.spin_id, 'spin_at', a.spin_at,
       'spin_count', a.spin_count, 'spin_index', a.spin_index, 'spin_winner', a.spin_winner, 'inscricoes_abertas', a.inscricoes_abertas),
    'participantes', coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'nickname',p.nickname,'created_at',p.created_at) order by p.created_at,p.id) from public.participantes p where p.alianca_id=_id), '[]'::jsonb),
    'historico', coalesce((select jsonb_agg(jsonb_build_object('id',h.id,'nickname',h.nickname,'sorteado_em',h.sorteado_em,'vip',h.vip) order by h.sorteado_em desc,h.id) from (select * from public.historico where alianca_id=_id order by sorteado_em desc,id limit 100) h), '[]'::jsonb)
  ) into _result from public.aliancas a where a.id=_id;
  return _result;
end $$;

create or replace function public.participar_sala(_slug text, _senha text, _nick text) returns void
language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin
  _id := _check_room(_slug, _senha);
  if not (select inscricoes_abertas from aliancas where id = _id) then raise exception 'As inscrições estão fechadas'; end if;
  perform _inserir_nick(_id, _nick);
end $$;

create or replace function public.admin_adicionar(_slug text, _pin text, _nick text) returns void
language plpgsql security definer set search_path = public as $$
begin perform _inserir_nick(_check_pin(_slug, _pin), _nick); end $$;

create or replace function public.admin_inscricoes(_slug text, _pin text, _abertas boolean) returns void
language plpgsql security definer set search_path = public as $$
begin update aliancas set inscricoes_abertas = coalesce(_abertas, false) where id = _check_pin(_slug, _pin); end $$;

create or replace function public.admin_vip(_slug text, _pin text, _historico uuid, _vip text) returns void
language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin
  _id := _check_pin(_slug, _pin);
  _vip := nullif(btrim(coalesce(_vip,'')), '');
  if _vip is not null and length(_vip) > 24 then raise exception 'Nickname VIP muito longo'; end if;
  update historico set vip = _vip where id = _historico and alianca_id = _id;
  if not found then raise exception 'Sorteio não encontrado'; end if;
end $$;

create or replace function public.r5_trocar_pin(_slug text, _mestra text, _novo_pin text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare _id uuid;
begin
  _id := _check_master(_slug, _mestra);
  if coalesce(_novo_pin,'') !~ '^[0-9]{6}$' then raise exception 'O PIN R4/R5 deve ter exatamente 6 números'; end if;
  update alianca_secrets set pin_hash = extensions.crypt(_novo_pin, extensions.gen_salt('bf')) where alianca_id = _id;
end $$;

create or replace function public.r5_apagar(_slug text, _mestra text) returns void
language plpgsql security definer set search_path = public as $$
begin delete from aliancas where id = _check_master(_slug, _mestra); end $$;

revoke all on function public.criar_sala(text,text,text,text,text), public.sala_info(text), public.participar_sala(text,text,text),
  public.admin_inscricoes(text,text,boolean), public.admin_vip(text,text,uuid,text), public.r5_trocar_pin(text,text,text), public.r5_apagar(text,text) from public;
grant execute on function public.criar_sala(text,text,text,text,text), public.sala_info(text), public.participar_sala(text,text,text),
  public.admin_inscricoes(text,text,boolean), public.admin_vip(text,text,uuid,text), public.r5_trocar_pin(text,text,text), public.r5_apagar(text,text) to anon, authenticated;
revoke execute on function public.admin_apagar(text,text), public.criar_alianca(text,text,text) from public, anon, authenticated;