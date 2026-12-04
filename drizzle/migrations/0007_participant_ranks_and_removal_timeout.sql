ALTER TABLE public.participantes ADD COLUMN patente text CHECK (patente IN ('R1','R2','R3','R4','R5'));
ALTER TABLE public.historico ADD COLUMN patente text CHECK (patente IN ('R1','R2','R3','R4','R5'));
CREATE TABLE public.participante_bloqueios (
 alianca_id uuid NOT NULL REFERENCES public.aliancas(id) ON DELETE CASCADE,
 nickname_key text NOT NULL,
 bloqueado_ate timestamptz NOT NULL,
 PRIMARY KEY (alianca_id, nickname_key)
);
GRANT ALL ON public.participante_bloqueios TO service_role;
ALTER TABLE public.participante_bloqueios ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public._inserir_nick(_id uuid, _nick text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 _nick := btrim(coalesce(_nick,''));
 IF length(_nick)<2 OR length(_nick)>24 THEN RAISE EXCEPTION 'Nickname deve ter 2 a 24 caracteres'; END IF;
 PERFORM 1 FROM public.aliancas WHERE id=_id FOR UPDATE;
 IF EXISTS (SELECT 1 FROM public.participante_bloqueios WHERE alianca_id=_id AND nickname_key=lower(_nick) AND bloqueado_ate>now()) THEN RAISE EXCEPTION 'Reinscrição temporariamente indisponível. Procure o R4/R5.'; END IF;
 IF EXISTS (SELECT 1 FROM public.participantes WHERE alianca_id=_id AND lower(nickname)=lower(_nick)) THEN RAISE EXCEPTION 'Esse nickname já está inscrito'; END IF;
 IF (SELECT count(*) FROM public.participantes WHERE alianca_id=_id)>=100 THEN RAISE EXCEPTION 'A roleta está cheia (máximo 100 nicknames)'; END IF;
 INSERT INTO public.participantes(alianca_id,nickname) VALUES (_id,_nick);
END $$;
CREATE OR REPLACE FUNCTION public.participar_com_patente(_slug text,_senha text,_nick text,_patente text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _id uuid;
BEGIN
 _id := public._check_room(_slug,_senha);
 PERFORM 1 FROM public.aliancas WHERE id=_id FOR UPDATE;
 IF _patente IS NULL OR _patente NOT IN ('R1','R2','R3','R4','R5') THEN RAISE EXCEPTION 'Selecione uma patente de R1 a R5'; END IF;
 IF NOT (SELECT inscricoes_abertas FROM public.aliancas WHERE id=_id) THEN RAISE EXCEPTION 'As inscrições estão fechadas'; END IF;
 PERFORM public._inserir_nick(_id,_nick);
 UPDATE public.participantes SET patente=_patente WHERE alianca_id=_id AND lower(nickname)=lower(btrim(_nick));
END $$;
CREATE OR REPLACE FUNCTION public.admin_adicionar(_slug text,_pin text,_nick text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _id uuid;
BEGIN
 _id := public._check_pin(_slug,_pin);
 PERFORM 1 FROM public.aliancas WHERE id=_id FOR UPDATE;
 DELETE FROM public.participante_bloqueios WHERE alianca_id=_id AND nickname_key=lower(btrim(_nick));
 PERFORM public._inserir_nick(_id,_nick);
END $$;
CREATE OR REPLACE FUNCTION public.admin_adicionar_com_patente(_slug text,_pin text,_nick text,_patente text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _id uuid;
BEGIN
 _id := public._check_pin(_slug,_pin);
 IF _patente IS NULL OR _patente NOT IN ('R1','R2','R3','R4','R5') THEN RAISE EXCEPTION 'Selecione uma patente de R1 a R5'; END IF;
 PERFORM public.admin_adicionar(_slug,_pin,_nick);
 UPDATE public.participantes SET patente=_patente WHERE alianca_id=_id AND lower(nickname)=lower(btrim(_nick));
END $$;
CREATE OR REPLACE FUNCTION public.admin_remover(_slug text,_pin text,_participante uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _id uuid;
BEGIN
 _id := public._check_pin(_slug,_pin);
 PERFORM 1 FROM public.aliancas WHERE id=_id FOR UPDATE;
 INSERT INTO public.participante_bloqueios(alianca_id,nickname_key,bloqueado_ate)
 SELECT _id,lower(nickname),now()+interval '1 hour' FROM public.participantes WHERE id=_participante AND alianca_id=_id
 ON CONFLICT (alianca_id,nickname_key) DO UPDATE SET bloqueado_ate=excluded.bloqueado_ate;
 DELETE FROM public.participantes WHERE id=_participante AND alianca_id=_id;
END $$;
CREATE OR REPLACE FUNCTION public.admin_limpar(_slug text,_pin text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _id uuid;
BEGIN
 _id := public._check_pin(_slug,_pin);
 PERFORM 1 FROM public.aliancas WHERE id=_id FOR UPDATE;
 INSERT INTO public.participante_bloqueios(alianca_id,nickname_key,bloqueado_ate)
 SELECT _id,lower(nickname),now()+interval '1 hour' FROM public.participantes WHERE alianca_id=_id
 ON CONFLICT (alianca_id,nickname_key) DO UPDATE SET bloqueado_ate=excluded.bloqueado_ate;
 DELETE FROM public.participantes WHERE alianca_id=_id;
END $$;
CREATE OR REPLACE FUNCTION public.acessar_sala(_slug text,_pin text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _id uuid; _result jsonb;
BEGIN
 IF length(coalesce(_slug,''))>40 OR length(coalesce(_pin,''))>32 THEN RAISE EXCEPTION 'Senha da sala inválida'; END IF;
 _id := public._check_room(_slug,_pin);
 SELECT jsonb_build_object(
 'alianca',jsonb_build_object('id',a.id,'nome',a.nome,'slug',a.slug,'spin_id',a.spin_id,'spin_at',a.spin_at,'spin_count',a.spin_count,'spin_index',a.spin_index,'spin_winner',a.spin_winner,'inscricoes_abertas',a.inscricoes_abertas),
 'participantes',coalesce((SELECT jsonb_agg(jsonb_build_object('id',p.id,'nickname',p.nickname,'patente',p.patente,'created_at',p.created_at) ORDER BY p.created_at,p.id) FROM public.participantes p WHERE p.alianca_id=_id),'[]'::jsonb),
 'historico',coalesce((SELECT jsonb_agg(jsonb_build_object('id',h.id,'nickname',h.nickname,'patente',h.patente,'sorteado_em',h.sorteado_em,'vip',h.vip) ORDER BY h.sorteado_em DESC,h.id) FROM (SELECT * FROM public.historico WHERE alianca_id=_id ORDER BY sorteado_em DESC,id LIMIT 100) h),'[]'::jsonb)) INTO _result FROM public.aliancas a WHERE a.id=_id;
 RETURN _result;
END $$;
CREATE OR REPLACE FUNCTION public.admin_girar(_slug text,_pin text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _id uuid; _n int; _idx int; _winner text; _patente text;
BEGIN
 _id := public._check_pin(_slug,_pin);
 PERFORM 1 FROM public.aliancas WHERE id=_id FOR UPDATE;
 SELECT count(*) INTO _n FROM public.participantes WHERE alianca_id=_id;
 IF _n<2 THEN RAISE EXCEPTION 'São necessários ao menos 2 inscritos'; END IF;
 SELECT x.rn-1,x.nickname,x.patente INTO _idx,_winner,_patente FROM (
 SELECT p.nickname,p.patente,row_number() OVER (ORDER BY p.created_at,p.id) AS rn,
 EXISTS (SELECT 1 FROM public.historico h WHERE h.alianca_id=_id AND lower(h.nickname)=lower(p.nickname) AND public._sorteio_em_cooldown(h.sorteado_em,now())) AS em_cooldown
 FROM public.participantes p WHERE p.alianca_id=_id) x WHERE NOT x.em_cooldown ORDER BY random() LIMIT 1;
 IF _winner IS NULL THEN RAISE EXCEPTION 'Sorteio temporariamente indisponível. Tente novamente mais tarde.'; END IF;
 UPDATE public.aliancas SET spin_id=gen_random_uuid(),spin_winner=_winner,spin_index=_idx,spin_count=_n,spin_at=now() WHERE id=_id;
 INSERT INTO public.historico(alianca_id,nickname,patente) VALUES (_id,_winner,_patente);
 RETURN _winner;
END $$;
REVOKE EXECUTE ON FUNCTION public._inserir_nick(uuid,text) FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.participar(text,text) FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.participar_com_patente(text,text,text,text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.admin_adicionar_com_patente(text,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.participar_com_patente(text,text,text,text),public.admin_adicionar_com_patente(text,text,text,text) TO anon,authenticated,service_role;