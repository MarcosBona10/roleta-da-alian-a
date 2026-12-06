import { useLocale } from "@/lib/i18n/LocaleProvider";
import { HelpDialog } from "@/components/roleta/HelpDialog";
import { RoomClock } from "@/components/roleta/RoomClock";
import { StatusPanel } from "@/components/roleta/StatusPanel";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleHelp, Copy, History, ImagePlus, KeyRound, Lock, LockOpen, LogOut, Plus, RotateCcw, RotateCw, Shield, ShieldOff, Star, Trash2, Users, Volume2, VolumeX, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Header } from "@/components/roleta/Header";
import { Footer } from "@/components/roleta/Credits";
import { Mascot, type MascotState } from "@/components/roleta/Mascot";
import { Wheel, type SpinRequest } from "@/components/roleta/Wheel";
import { WinnerModal } from "@/components/roleta/WinnerModal";
import { errMsg } from "@/lib/slug";
import { accessRoom, addParticipant, patentes, type Patente, changeAdminPin, deleteRoom, isAdminPin, joinRoom, MAX_PARTICIPANTES, roomInfo, roomCrest, setRoomCrest, fileToCrest, setRegistrations, setVip, verifyAdmin } from "@/lib/rooms";

export const Route = createFileRoute("/alianca/$slug")({
  loader: async ({ params }) => {
    const a = await roomInfo(params.slug);
    if (!a) throw notFound();
    return { nome: a.nome };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.nome} — Roleta da Aliança` : "Sala não encontrada — Roleta da Aliança" },
      { name: "description", content: loaderData ? `Participe do sorteio da aliança ${loaderData.nome}. Roleta ao vivo e histórico transparente.` : "Sala de sorteio" },
      { property: "og:title", content: loaderData ? `Sorteio ${loaderData.nome}` : "Roleta da Aliança" },
      { property: "og:description", content: "Digite seu nickname, participe e acompanhe a roleta ao vivo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoomGate,
});

const fmtData = (d: string, l: string) => new Date(d).toLocaleDateString(l, { day: "2-digit", month: "2-digit", year: "numeric" });
const fmtHora = (d: string, l: string) => new Date(d).toLocaleTimeString(l, { hour: "2-digit", minute: "2-digit" });

function RoomGate() {
  const { slug } = Route.useParams();
  const { nome } = Route.useLoaderData();
  const [validatedPin, setValidatedPin] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const { t } = useLocale();
  const [crest, setCrest] = useState<string | null>(null);
  useEffect(() => { if (!validatedPin) setCrest(localStorage.getItem(`brasao:${slug}`)); }, [slug, validatedPin]);
  useEffect(() => {
    let active = true;
    const saved = sessionStorage.getItem(`sala:${slug}`);
    setValidatedPin(null);
    async function restore() {
      try {
        if (saved) { await accessRoom(slug, saved); if (active) setValidatedPin(saved); }
      } catch { sessionStorage.removeItem(`sala:${slug}`); }
      finally { if (active) setChecking(false); }
    }
    void restore();
    return () => { active = false; };
  }, [slug]);
  async function unlock(e: FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      await accessRoom(slug, value);
      sessionStorage.setItem(`sala:${slug}`, value);
      setValidatedPin(value); setValue("");
    } catch { toast.error(t("Senha da sala incorreta")); }
    finally { setBusy(false); }
  }
  if (validatedPin) return <Sala key={slug} pin={validatedPin} onExit={() => {
    sessionStorage.removeItem(`sala:${slug}`); sessionStorage.removeItem(`admin:${slug}`); setValidatedPin(null);
  }} />;
  return <div className="flex min-h-screen flex-col"><Header /><main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center px-4 py-8">
    <Mascot state="idle" src={crest} expandable /><h1 className="mt-4 break-words text-center font-display text-xl font-bold">{nome}</h1>
    {checking ? <p className="mt-6 text-muted-foreground">{t("Validando acesso…")}</p> : <form onSubmit={unlock} className="mt-6 w-full space-y-4">
      <label htmlFor="room-pin" className="flex items-center gap-2 font-semibold"><Lock className="size-4" /> {t("Senha da Sala")}</label>
      <Input id="room-pin" type="password" required maxLength={32} autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} placeholder={t("6 caracteres")} className="h-12" />
      <p className="text-sm text-muted-foreground">{t("Peça a senha da sala ao R4/R5 da sua aliança.")}</p>
      <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>{busy ? t("Validando…") : t("Entrar na sala")}</Button>
    </form>}
  </main><Footer /></div>;
}

function Sala({ pin, onExit }: { pin: string; onExit: () => void }) {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { t, locale } = useLocale();
  const [helpOpen, setHelpOpen] = useState(false);
  const roomKey = ["sala", slug, pin];
  const { data: snapshot, error } = useQuery({
    queryKey: roomKey, queryFn: () => accessRoom(slug, pin), refetchInterval: 2000, retry: false,
  });
  const { data: brasao } = useQuery({ queryKey: ["brasao", slug, pin], queryFn: () => roomCrest(slug, pin), staleTime: 60000, refetchInterval: 60000 });
  useEffect(() => {
    if (brasao === undefined) return;
    if (brasao) localStorage.setItem(`brasao:${slug}`, brasao); else localStorage.removeItem(`brasao:${slug}`);
  }, [brasao, slug]);
  async function trocarBrasao(file: File | null) {
    if (!adminPin) return;
    try {
      await setRoomCrest(slug, adminPin, file ? await fileToCrest(file) : null);
      void qc.invalidateQueries({ queryKey: ["brasao", slug] });
      toast.success(file ? t("Brasão atualizado") : t("Brasão padrão restaurado"));
    } catch (err) { toast.error(t(errMsg(err))); }
  }
  const alianca = snapshot?.alianca;
  const participantes = snapshot?.participantes ?? [];
  const historico = snapshot?.historico ?? [];
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [adminPin, setAdminPin] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminInput, setAdminInput] = useState("");
  const [mestra, setMestra] = useState("");
  const [novoPin, setNovoPin] = useState("");
  const [vipDraft, setVipDraft] = useState<Record<string, string>>({});
  const abertas = alianca?.inscricoes_abertas ?? true;
  useEffect(() => {
    const saved = sessionStorage.getItem(`admin:${slug}`);
    if (saved) verifyAdmin(slug, saved).then(() => setAdminPin(saved)).catch(() => sessionStorage.removeItem(`admin:${slug}`));
  }, [slug]);
  async function entrarAdmin(e: FormEvent) {
    e.preventDefault();
    if (!isAdminPin(adminInput)) return void toast.error(t("O PIN R4/R5 tem 6 números"));
    try {
      await verifyAdmin(slug, adminInput);
      sessionStorage.setItem(`admin:${slug}`, adminInput);
      setAdminPin(adminInput); setAdminInput(""); setAdminOpen(false);
      toast.success(t("Modo R5/R4 liberado"));
    } catch { toast.error(t("PIN R4/R5 incorreto")); }
  }
  function sairAdmin() { sessionStorage.removeItem(`admin:${slug}`); setAdminPin(null); }
  async function trocarPin(e: FormEvent) {
    e.preventDefault();
    if (!isAdminPin(novoPin)) return void toast.error(t("O novo PIN deve ter exatamente 6 números"));
    try {
      await changeAdminPin(slug, mestra, novoPin);
      sessionStorage.setItem(`admin:${slug}`, novoPin); setAdminPin(novoPin);
      setNovoPin(""); toast.success(t("PIN R4/R5 alterado. Informe o novo PIN aos R4."));
    } catch (err) { toast.error(t(errMsg(err))); }
  }
  async function toggleInscricoes(v: boolean) {
    if (!adminPin) return;
    try { await setRegistrations(slug, adminPin, v); void qc.invalidateQueries({ queryKey: roomKey }); toast.success(v ? t("Inscrições abertas") : t("Inscrições fechadas")); }
    catch (err) { toast.error(t(errMsg(err))); }
  }
  async function salvarVip(id: string) {
    if (!adminPin) return;
    try { await setVip(slug, adminPin, id, vipDraft[id] ?? ""); void qc.invalidateQueries({ queryKey: roomKey }); toast.success(t("Convidado VIP registrado")); }
    catch (err) { toast.error(t(errMsg(err))); }
  }
  useEffect(() => { if (error) { toast.error(t("Sala indisponível. Valide o acesso novamente.")); onExit(); } }, [error, onExit]);
  async function apagar() {
    setDeleting(true);
    try {
      await deleteRoom(slug, mestra);
      sessionStorage.removeItem(`sala:${slug}`); sessionStorage.removeItem(`admin:${slug}`);
      qc.removeQueries({ queryKey: ["sala", slug] });
      await qc.invalidateQueries({ queryKey: ["salas"] });
      toast.success(t("Sala apagada"));
      await navigate({ to: "/" });
    } catch (e) { toast.error(t(errMsg(e))); }
    finally { setDeleting(false); }
  }
  const [spin, setSpin] = useState<SpinRequest | null>(null);
  const [mascot, setMascot] = useState<MascotState>("idle");
  const [winnerRank, setWinnerRank] = useState<string | null>(null);
  const [winner, setWinner] = useState<string | null>(null);
  const [sound, setSound] = useState(true);
  const [revealed, setRevealed] = useState<string | null | undefined>(undefined);
  const seenSpin = useRef<string | null | undefined>(undefined);
  const partsRef = useRef(participantes);
  partsRef.current = participantes;
  const histRef = useRef(historico);
  histRef.current = historico;

  // Start a spin whenever the room's spin_id changes (realtime), only if recent.
  useEffect(() => {
    if (!alianca) return;
    if (seenSpin.current === undefined) { seenSpin.current = alianca.spin_id; setRevealed(alianca.spin_id); return; }
    if (!alianca.spin_id || alianca.spin_id === seenSpin.current) return;
    seenSpin.current = alianca.spin_id;
    const recent = alianca.spin_at && Date.now() - new Date(alianca.spin_at).getTime() < 20000;
    const names = partsRef.current.map((p) => p.nickname);
    if (!recent || names.length !== alianca.spin_count || names[alianca.spin_index ?? -1] !== alianca.spin_winner) {
      // Fallback: list out of sync — rebuild names so the winner slice matches.
      names.splice(0, names.length, ...Array.from({ length: alianca.spin_count ?? 1 }, (_, i) => partsRef.current[i]?.nickname ?? "?"));
      names[alianca.spin_index ?? 0] = alianca.spin_winner ?? "?";
    }
    if (!recent) { setRevealed(alianca.spin_id); return; }
    setMascot("spinning");
    const ranks = names.map((name) => partsRef.current.find((p) => p.nickname === name)?.patente ?? histRef.current.find((h) => h.nickname === name)?.patente ?? null);
    setSpin({ id: alianca.spin_id, index: alianca.spin_index ?? 0, names, ranks });
  }, [alianca]);

  const onDone = useCallback((w: string) => {
    setMascot("winner");
    setWinner(w);
    setWinnerRank(partsRef.current.find((p) => p.nickname === w)?.patente ?? histRef.current.find((h) => h.nickname === w)?.patente ?? null);
    setRevealed(seenSpin.current);
  }, []);

  const [nick, setNick] = useState("");
  const [patente, setPatente] = useState<Patente | "">("");
  async function participar(e: FormEvent) {
    e.preventDefault();
    const n = nick.trim();
    if (!patente) return void toast.error(t("Selecione sua patente"));
    if (n.length < 2) return void toast.error(t("Digite seu nickname (mín. 2 caracteres)"));
    if (participantes.some((p) => p.nickname.toLowerCase() === n.toLowerCase())) return void toast.error(t("Esse nickname já está inscrito"));
    if (participantes.length >= MAX_PARTICIPANTES) return void toast.error(t("A roleta está cheia (máximo 100 nicknames)"));
    if (!adminPin && !abertas) return void toast.error(t("As inscrições estão fechadas"));
    try {
      if (adminPin) {
        await addParticipant(slug, adminPin, n, patente);
      } else await joinRoom(slug, pin, n, patente);
    } catch (err) { return void toast.error(t(errMsg(err))); }
    toast.success(t("{nick} inscrito!", { nick: n }));
    setNick(""); setPatente("");
    qc.invalidateQueries({ queryKey: roomKey });
  }

  async function adminCall(fn: "admin_girar" | "admin_limpar", msg?: string) {
    if (!adminPin) return;
    if (fn === "admin_girar" && historico[0] && new Date(historico[0].sorteado_em).toDateString() === new Date().toDateString()
      && !confirm(t("{nick} já é o condutor de hoje. Sortear outro condutor (somente se ele não ficou online)?", { nick: historico[0].nickname }))) return;
    const { error } = await supabase.rpc(fn, { _slug: slug, _pin: adminPin });
    if (error) return void toast.error(t(errMsg(error)));
    void qc.invalidateQueries({ queryKey: roomKey });
    if (msg) toast.success(msg);
  }
  async function redefinirHistorico() {
    if (!adminPin || !confirm(t("Redefinir todo o Histórico de Condutores? Isso não pode ser desfeito."))) return;
    const { error } = await supabase.rpc("admin_redefinir_historico", { _slug: slug, _pin: adminPin });
    if (error) return void toast.error(t(errMsg(error)));
    void qc.invalidateQueries({ queryKey: roomKey });
    toast.success(t("Histórico redefinido"));
  }
  async function remover(id: string) {
    if (!adminPin) return;
    const { error } = await supabase.rpc("admin_remover", { _slug: slug, _pin: adminPin, _participante: id });
    if (error) toast.error(t(errMsg(error)));
    else void qc.invalidateQueries({ queryKey: roomKey });
  }

  const spinning = mascot === "spinning";
  const pending = !!alianca?.spin_id && alianca.spin_id !== revealed;
  const cutoff = pending && alianca?.spin_at ? new Date(alianca.spin_at).getTime() - 3000 : Infinity;
  const histShown = alianca?.spin_id && revealed === undefined ? [] : historico.filter((h) => new Date(h.sorteado_em).getTime() < cutoff);


  return (
    <div className="flex min-h-screen flex-col">
      <Header right={<Button variant="neon" size="sm" onClick={() => { qc.removeQueries({ queryKey: ["sala", slug] }); onExit(); }}><LogOut /> {t("Sair da sala")}</Button>} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-3">
            <div className="min-w-0">
              <p className="text-sm uppercase text-muted-foreground">{t("Sala da aliança")}</p>
              <h1 className="break-words font-display text-2xl font-black uppercase text-gradient sm:text-4xl">{alianca?.nome ?? "…"}</h1>
            </div>
            <RoomClock />
          </div>
          <div className="flex flex-wrap gap-2">
            {adminPin
              ? <Button variant="hero" size="sm" onClick={sairAdmin}><ShieldOff /> {t("Sair do modo R5/R4")}</Button>
              : <Button variant="hero" size="sm" onClick={() => setAdminOpen(true)}><Shield /> R5/R4</Button>}
            <Button variant="neon" size="sm" onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success(t("Link copiado!")); }}><Copy /> {t("Copiar link")}</Button>
            <Button variant="neon" size="sm" className={helpOpen ? "" : "neon-pulse"} onClick={() => setHelpOpen(true)}><CircleHelp /> {t("Como funciona")}</Button>
            <Button variant="neon" size="icon" aria-label={t("Som")} onClick={() => setSound((s) => !s)}>{sound ? <Volume2 /> : <VolumeX />}</Button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="border-gradient relative rounded-2xl p-4 sm:p-6">
            <div className="flex items-end justify-center gap-2">
              <div className="hidden shrink-0 sm:block"><Mascot state={mascot} src={brasao} expandable /></div>
              <div className="w-full max-w-[420px]">
                <Wheel names={participantes.map((p) => p.nickname)} ranks={participantes.map((p) => p.patente)} spin={spin} sound={sound} onDone={onDone} />
              </div>
            </div>
            <div className="mt-2 flex justify-center sm:hidden"><Mascot state={mascot} src={brasao} expandable /></div>
            {adminPin && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <Button variant="hero" size="xl" className={!spinning && participantes.length >= 2 ? "neon-pulse" : ""} disabled={spinning || participantes.length < 2} onClick={() => adminCall("admin_girar")}>
                  <RotateCw className={spinning ? "animate-spin" : ""} /> {t("Girar roleta")}
                </Button>
                <Button variant="outline" size="xl" disabled={spinning || participantes.length === 0}
                  onClick={() => { if (confirm(t("Limpar a lista atual? O histórico será mantido."))) adminCall("admin_limpar", t("Lista limpa")); }}>
                  <Trash2 /> {t("Limpar lista")}
                </Button>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 font-semibold">
                  <ImagePlus className="size-4 text-primary" /> {t("Trocar brasão")}
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { void trocarBrasao(e.target.files?.[0] ?? null); e.target.value = ""; }} />
                </label>
                {brasao && <Button variant="ghost" size="sm" onClick={() => trocarBrasao(null)}>{t("Restaurar padrão")}</Button>}
                <label className={`flex items-center gap-2 rounded-lg border border-border px-3 py-2 font-semibold ${abertas && !spinning ? "neon-pulse-blue" : ""}`}>
                  <Switch checked={abertas} onCheckedChange={toggleInscricoes} disabled={spinning} />
                  {abertas ? <><LockOpen className="size-4 text-primary" /> {t("Inscrições abertas")}</> : <><Lock className="size-4 text-accent" /> {t("Inscrições fechadas")}</>}
                </label>
              </div>
            )}
            {!adminPin && <p className="mt-4 text-center text-sm text-muted-foreground">{t("Somente R4/R5 podem girar. Todos assistem ao vivo.")}</p>}
          </section>

          <aside className="flex flex-col gap-6">
            <form onSubmit={participar} className="border-gradient rounded-2xl p-5 shadow-glow-orange">
              <label className="font-display text-sm font-bold uppercase">{adminPin ? t("Adicionar nickname") : t("Nickname no Jogo")}</label>
              {!abertas && <p className="mt-2 flex items-center gap-1 text-sm text-accent"><Lock className="size-4" /> {adminPin ? t("Inscrições fechadas para membros") : t("Inscrições fechadas")}</p>}
              {participantes.length >= MAX_PARTICIPANTES && <p className="mt-2 text-sm text-accent">{t("Roleta cheia: {count} nicknames.", { count: MAX_PARTICIPANTES })}</p>}
              <label className="mt-3 block text-sm text-muted-foreground" htmlFor="participant-rank">{t("Patente")}</label>
              <Select value={patente} onValueChange={(value) => { const rank = patentes.find((r) => r === value); if (rank) setPatente(rank); }} disabled={!adminPin && !abertas}>
                <SelectTrigger id="participant-rank" className="mt-1 h-11" aria-label={t("Patente")}><SelectValue placeholder={t("Selecione sua patente")} /></SelectTrigger>
                <SelectContent>{patentes.map((rank) => <SelectItem key={rank} value={rank}>{rank}</SelectItem>)}</SelectContent>
              </Select>
              <div className="mt-3 flex gap-2">
                <Input aria-label={t("Nickname no Jogo")} value={nick} onChange={(e) => setNick(e.target.value)} maxLength={24} placeholder={t("Seu nick")} disabled={!adminPin && !abertas} className="h-12 text-base" />
                <Button type="submit" variant="hero" className="h-12" disabled={(!adminPin && !abertas) || participantes.length >= MAX_PARTICIPANTES}>{adminPin ? <Plus /> : t("Participar")}</Button>
              </div>
            </form>
            <StatusPanel ranks={participantes.map((p) => p.patente)} max={MAX_PARTICIPANTES} open={abertas} />
          </aside>
        </div>

        <section className="mt-8 rounded-2xl border border-border bg-card/70 p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase"><History className="text-accent" /> {t("Histórico de Condutores")}
            {adminPin && <Button variant="outline" size="sm" className="ml-auto" disabled={spinning || historico.length === 0} onClick={redefinirHistorico}><RotateCcw /> {t("Redefinição")}</Button>}</h2>
          {histShown.length === 0 ? (
            <p className="mt-3 text-muted-foreground">{t("Nenhum sorteio realizado ainda.")}</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left">
                <thead className="text-sm uppercase text-muted-foreground"><tr><th className="py-2">{t("Condutor")}</th><th>{t("Convidado VIP")}</th><th>{t("Data")}</th><th>{t("Hora")}</th></tr></thead>
                <tbody>
                  {histShown.map((h, i) => (
                    <tr key={h.id} className="border-t border-border/60">
                      <td className={`py-2 font-bold ${i === 0 ? "text-accent" : ""}`}>{i === 0 && "👑 "}{h.nickname}<span className="block text-xs text-muted-foreground">{h.patente ?? "—"}</span></td>
                      <td className="py-2">{adminPin ? (
                        <form className="flex min-w-44 gap-1" onSubmit={(e) => { e.preventDefault(); void salvarVip(h.id); }}>
                          <Input value={vipDraft[h.id] ?? h.vip ?? ""} onChange={(e) => setVipDraft((d) => ({ ...d, [h.id]: e.target.value }))} maxLength={24} placeholder={t("Nick do VIP")} className="h-9" />
                          <Button type="submit" size="icon" variant="neon" className="size-9 shrink-0" aria-label={t("Salvar VIP")}><Star className="size-4" /></Button>
                        </form>
                      ) : h.vip ? <span className="font-semibold text-primary">⭐ {h.vip}</span> : <span className="text-muted-foreground">—</span>}</td>
                      <td>{fmtData(h.sorteado_em, locale)}</td>
                      <td>{fmtHora(h.sorteado_em, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <div className="mt-8">
            <div className="rounded-2xl border border-border bg-card/70 p-5">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase"><Users className="size-4 text-primary" /> {t("Inscritos")} <span className="ml-auto rounded-full bg-primary/20 px-2 text-primary">{participantes.length}/{MAX_PARTICIPANTES}</span></h2>
              <ul className="mt-3 max-h-96 grid gap-1 sm:grid-cols-2 lg:grid-cols-3 space-y-0 space-y-1 overflow-y-auto pr-1">
                {participantes.length === 0 && <li className="text-sm text-muted-foreground">{t("Ninguém inscrito ainda.")}</li>}
                {participantes.map((p, i) => (
                  <li key={p.id} className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-1.5 text-base font-semibold">
                    <span className={`size-2 rounded-full ${i % 2 ? "bg-accent" : "bg-primary"}`} />
                    <span className="min-w-0"><span className="block truncate">{p.nickname}</span><span className="block text-xs text-muted-foreground">{p.patente ?? "—"}</span></span>
                    {adminPin && !spinning && (
                      <Button type="button" variant="ghost" size="icon" className="ml-auto size-7 text-muted-foreground hover:text-destructive" aria-label={t("Remover {nick}", { nick: p.nickname })} onClick={() => remover(p.id)}><X className="size-4" /></Button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
        </div>
        {adminPin && (
          <section className="mt-8 rounded-2xl border border-destructive/40 bg-card/70 p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase"><KeyRound className="text-accent" /> {t("Área exclusiva R5")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("Exige a Chave Mestra R5 definida na criação da sala.")}</p>
            <form onSubmit={trocarPin} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <Input type="password" value={mestra} onChange={(e) => setMestra(e.target.value)} maxLength={32} autoComplete="off" placeholder={t("Chave Mestra R5")} className="h-11" />
              <Input type="password" inputMode="numeric" value={novoPin} onChange={(e) => setNovoPin(e.target.value.replace(/\D/g, ""))} maxLength={6} autoComplete="new-password" placeholder={t("Novo PIN R4/R5 (6 números)")} className="h-11" />
              <Button type="submit" variant="neon" className="h-11">{t("Alterar PIN")}</Button>
            </form>
            <Button variant="destructive" className="mt-4" disabled={!mestra} onClick={() => setDeleteOpen(true)}><Trash2 /> {t("Apagar Sala")}</Button>
          </section>
        )}
      </main>
      <Footer />

      <Dialog open={adminOpen} onOpenChange={setAdminOpen}>
        <DialogContent><DialogHeader><DialogTitle>{t("Painel R5/R4")}</DialogTitle></DialogHeader>
          <form onSubmit={entrarAdmin} className="space-y-4">
            <Input type="password" inputMode="numeric" autoFocus value={adminInput} onChange={(e) => setAdminInput(e.target.value.replace(/\D/g, ""))} maxLength={6} autoComplete="off" placeholder={t("PIN de 6 números")} className="h-12 text-base" />
            <Button type="submit" variant="hero" className="w-full"><Shield /> {t("Liberar modo administrador")}</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent><DialogHeader><DialogTitle>{t("Apagar Sala?")}</DialogTitle></DialogHeader>
          <p>{t("A sala “{name}”, todos os inscritos e o histórico serão apagados permanentemente.", { name: alianca?.nome ?? "" })}</p>
          <div className="flex flex-wrap justify-end gap-2"><Button variant="outline" disabled={deleting} onClick={() => setDeleteOpen(false)}>{t("Cancelar")}</Button>
          <Button variant="destructive" disabled={deleting} onClick={apagar}><Trash2 />{deleting ? t("Apagando…") : t("Apagar definitivamente")}</Button></div>
        </DialogContent>
      </Dialog>
      <HelpDialog open={helpOpen} onOpenChange={setHelpOpen} />
      <WinnerModal winner={winner} rank={winnerRank} onClose={() => { setWinner(null); setMascot("idle"); setSpin(null); }} />
    </div>
  );
}
