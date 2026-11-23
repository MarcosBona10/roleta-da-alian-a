create extension if not exists pgcrypto with schema extensions;

create table public.aliancas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nome text not null,
  spin_id uuid,
  spin_winner text,
  spin_index int,
  spin_count int,
  spin_at timestamptz,
  created_at timestamptz not null default now()
);
grant select on public.aliancas to anon, authenticated;
grant all on public.aliancas to service_role;
alter table public.aliancas enable row level security;
create policy "public read aliancas" on public.aliancas for select to anon, authenticated using (true);

create table public.alianca_secrets (
  alianca_id uuid primary key references public.aliancas(id) on delete cascade,
  pin_hash text not null
);
grant all on public.alianca_secrets to service_role;
alter table public.alianca_secrets enable row level security;

create table public.participantes (
  id uuid primary key default gen_random_uuid(),
  alianca_id uuid not null references public.aliancas(id) on delete cascade,
  nickname text not null,
  created_at timestamptz not null default now()
);
create unique index participantes_unique_nick on public.participantes (alianca_id, lower(nickname));
grant select on public.participantes to anon, authenticated;
grant all on public.participantes to service_role;
alter table public.participantes enable row level security;
create policy "public read participantes" on public.participantes for select to anon, authenticated using (true);

create table public.historico (
  id uuid primary key default gen_random_uuid(),
  alianca_id uuid not null references public.aliancas(id) on delete cascade,
  nickname text not null,
  sorteado_em timestamptz not null default now()
);
create index historico_alianca_idx on public.historico (alianca_id, sorteado_em desc);
grant select on public.historico to anon, authenticated;
grant all on public.historico to service_role;
alter table public.historico enable row level security;
create policy "public read historico" on public.historico for select to anon, authenticated using (true);

alter table public.participantes replica identity full;
alter publication supabase_realtime add table public.aliancas, public.participantes, public.historico;

create or replace function public._check_pin(_slug text, _pin text) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare _id uuid;
begin
  select a.id into _id from aliancas a join alianca_secrets s on s.alianca_id = a.id
   where a.slug = _slug and s.pin_hash = extensions.crypt(_pin, s.pin_hash);
  if _id is null then raise exception 'PIN inválido'; end if;
  return _id;
end $$;
revoke all on function public._check_pin(text, text) from public, anon, authenticated;

create or replace function public.criar_alianca(_nome text, _slug text, _pin text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare _id uuid;
begin
  _nome := btrim(_nome); _slug := lower(btrim(_slug));
  if length(_nome) < 2 or length(_nome) > 40 then raise exception 'Nome inválido'; end if;
  if _slug !~ '^[a-z0-9-]{2,40}$' then raise exception 'Código inválido'; end if;
  if length(coalesce(_pin,'')) < 4 or length(_pin) > 32 then raise exception 'PIN deve ter 4 a 32 caracteres'; end if;
  if exists (select 1 from aliancas where slug = _slug) then raise exception 'Já existe uma sala com esse código'; end if;
  insert into aliancas (nome, slug) values (_nome, _slug) returning id into _id;
  insert into alianca_secrets values (_id, extensions.crypt(_pin, extensions.gen_salt('bf')));
  return _slug;
end $$;

create or replace function public.participar(_slug text, _nick text) returns void
language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin
  _nick := btrim(_nick);
  if length(_nick) < 2 or length(_nick) > 24 then raise exception 'Nickname deve ter 2 a 24 caracteres'; end if;
  select id into _id from aliancas where slug = _slug;
  if _id is null then raise exception 'Sala não encontrada'; end if;
  if exists (select 1 from participantes where alianca_id = _id and lower(nickname) = lower(_nick)) then
    raise exception 'Esse nickname já está inscrito'; end if;
  if (select count(*) from participantes where alianca_id = _id) >= 200 then raise exception 'Limite de inscritos atingido'; end if;
  insert into participantes (alianca_id, nickname) values (_id, _nick);
end $$;

create or replace function public.admin_verificar(_slug text, _pin text) returns boolean
language plpgsql security definer set search_path = public as $$
begin perform _check_pin(_slug, _pin); return true; end $$;

create or replace function public.admin_adicionar(_slug text, _pin text, _nick text) returns void
language plpgsql security definer set search_path = public as $$
begin perform _check_pin(_slug, _pin); perform participar(_slug, _nick); end $$;

create or replace function public.admin_remover(_slug text, _pin text, _participante uuid) returns void
language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin _id := _check_pin(_slug, _pin);
  delete from participantes where id = _participante and alianca_id = _id; end $$;

create or replace function public.admin_limpar(_slug text, _pin text) returns void
language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin _id := _check_pin(_slug, _pin);
  delete from participantes where alianca_id = _id; end $$;

create or replace function public.admin_girar(_slug text, _pin text) returns text
language plpgsql security definer set search_path = public as $$
declare _id uuid; _n int; _idx int; _winner text;
begin _id := _check_pin(_slug, _pin);
  select count(*) into _n from participantes where alianca_id = _id;
  if _n < 2 then raise exception 'São necessários ao menos 2 inscritos'; end if;
  _idx := floor(random() * _n)::int;
  select nickname into _winner from participantes where alianca_id = _id
    order by created_at, id offset _idx limit 1;
  update aliancas set spin_id = gen_random_uuid(), spin_winner = _winner, spin_index = _idx,
    spin_count = _n, spin_at = now() where id = _id;
  insert into historico (alianca_id, nickname) values (_id, _winner);
  return _winner;
end $$;

grant execute on function public.criar_alianca(text,text,text), public.participar(text,text),
  public.admin_verificar(text,text), public.admin_adicionar(text,text,text),
  public.admin_remover(text,text,uuid), public.admin_limpar(text,text), public.admin_girar(text,text)
  to anon, authenticated;