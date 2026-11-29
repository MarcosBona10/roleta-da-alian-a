create or replace function public.admin_redefinir_historico(_slug text, _pin text) returns void
language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin _id := _check_pin(_slug, _pin);
  delete from historico where alianca_id = _id;
end $$;
revoke all on function public.admin_redefinir_historico(text,text) from public;
grant execute on function public.admin_redefinir_historico(text,text) to anon, authenticated;