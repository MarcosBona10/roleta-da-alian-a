ALTER TABLE public.aliancas ADD COLUMN IF NOT EXISTS brasao text;
CREATE OR REPLACE FUNCTION public.admin_brasao(_slug text, _pin text, _img text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
declare _id uuid;
begin
  _id := _check_pin(_slug, _pin);
  _img := nullif(_img, '');
  if _img is not null and (length(_img) > 400000 or _img !~ '^data:image/(webp|png|jpeg);base64,') then raise exception 'Imagem inválida ou muito grande'; end if;
  update aliancas set brasao = _img where id = _id;
end $$;
CREATE OR REPLACE FUNCTION public.sala_brasao(_slug text, _senha text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
declare _id uuid; _b text;
begin
  _id := _check_room(_slug, _senha);
  select brasao into _b from aliancas where id = _id;
  return _b;
end $$;
REVOKE ALL ON FUNCTION public.admin_brasao(text,text,text) FROM public;
REVOKE ALL ON FUNCTION public.sala_brasao(text,text) FROM public;
GRANT EXECUTE ON FUNCTION public.admin_brasao(text,text,text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sala_brasao(text,text) TO anon, authenticated;