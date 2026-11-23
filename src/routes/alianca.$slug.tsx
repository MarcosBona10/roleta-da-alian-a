import { createFileRoute, notFound } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, History, Lock, LogOut, Plus, RotateCw, Trash2, Users, Volume2, VolumeX, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Header } from "@/components/roleta/Header";
import { Footer } from "@/components/roleta/Credits";
import { Mascot, type MascotState } from "@/components/roleta/Mascot";
import { Wheel, type SpinRequest } from "@/components/roleta/Wheel";
import { WinnerModal } from "@/components/roleta/WinnerModal";
import { errMsg } from "@/lib/slug";

async function fetchAlianca(slug: string) {
  const { data, error } = await supabase.from("aliancas").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data;
}

export const Route = createFileRoute("/alianca/$slug")({
  loader: async ({ params }) => {
    const a = await fetchAlianca(params.slug);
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
  component: Sala,
});

const fmtData = (d: string) => new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const fmtHora = (d: string) => new Date(d).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

function Sala() {
  const { slug } = Route.useParams();
  const qc = useQueryClient();
  const { data: alianca } = useQuery({ queryKey: ["alianca", slug], queryFn: () => fetchAlianca(slug) });
  const aid = alianca?.id;

  const { data: participantes = [] } = useQuery({
    queryKey: ["participantes", aid],
    enabled: !!aid,
    queryFn: async () => {
      const { data, error } = await supabase.from("participantes").select("id,nickname,created_at").eq("alianca_id", aid!).order("created_at").order("id");
      if (error) throw error;
      return data;
    },
  });
  const { data: historico = [] } = useQuery({
    queryKey: ["historico", aid],
    enabled: !!aid,
    queryFn: async () => {
      const { data, error } = await supabase.from("historico").select("id,nickname,sorteado_em").eq("alianca_id", aid!).order("sorteado_em", { ascending: false }).limit(100);
      if (error) throw error;
      return data;
    },
  });

  const [pin, setPin] = useState<string | null>(null);
  const [pinOpen, setPinOpen] = useState(false);
  const [spin, setSpin] = useState<SpinRequest | null>(null);
  const [mascot, setMascot] = useState<MascotState>("idle");
  const [winner, setWinner] = useState<string | null>(null);
  const [sound, setSound] = useState(true);
  const [frozenHist, setFrozenHist] = useState<typeof historico | null>(null);
  const seenSpin = useRef<string | null | undefined>(undefined);
  const partsRef = useRef(participantes);
  partsRef.current = participantes;
  const histRef = useRef(historico);
  histRef.current = historico;

  useEffect(() => {
    const p = sessionStorage.getItem(`pin:${slug}`);
    if (p) setPin(p);
  }, [slug]);

  // Start a spin whenever the room's spin_id changes (realtime), only if recent.
  useEffect(() => {
    if (!alianca) return;
    if (seenSpin.current === undefined) { seenSpin.current = alianca.spin_id; return; }
    if (!alianca.spin_id || alianca.spin_id === seenSpin.current) return;
    seenSpin.current = alianca.spin_id;
    const recent = alianca.spin_at && Date.now() - new Date(alianca.spin_at).getTime() < 20000;
    const names = partsRef.current.map((p) => p.nickname);
    if (!recent || names.length !== alianca.spin_count || names[alianca.spin_index ?? -1] !== alianca.spin_winner) {
      // Fallback: list out of sync — rebuild names so the winner slice matches.
      names.splice(0, names.length, ...Array.from({ length: alianca.spin_count ?? 1 }, (_, i) => partsRef.current[i]?.nickname ?? "?"));
      names[alianca.spin_index ?? 0] = alianca.spin_winner ?? "?";
    }
    if (!recent) return;
    setFrozenHist(histRef.current);
    setMascot("spinning");
    setSpin({ id: alianca.spin_id, index: alianca.spin_index ?? 0, names });
  }, [alianca]);

  const onDone = useCallback((w: string) => {
    setMascot("winner");
    setWinner(w);
    setFrozenHist(null);
  }, []);

  useEffect(() => {
    if (!aid) return;
    const tag = Math.random().toString(36).slice(2);
    const ch = supabase
      .channel(`sala-${aid}-${tag}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "participantes", filter: `alianca_id=eq.${aid}` }, () => qc.invalidateQueries({ queryKey: ["participantes", aid] }))
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "historico", filter: `alianca_id=eq.${aid}` }, () => qc.invalidateQueries({ queryKey: ["historico", aid] }))
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "aliancas", filter: `id=eq.${aid}` }, (payload) => qc.setQueryData(["alianca", slug], payload.new))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [aid, qc, slug]);

  const [nick, setNick] = useState("");
  async function participar(e: FormEvent) {
    e.preventDefault();
    const n = nick.trim();
    if (n.length < 2) return void toast.error("Digite seu nickname (mín. 2 caracteres)");
    if (participantes.some((p) => p.nickname.toLowerCase() === n.toLowerCase())) return void toast.error("Esse nickname já está inscrito");
    const { error } = pin
      ? await supabase.rpc("admin_adicionar", { _slug: slug, _pin: pin, _nick: n })
      : await supabase.rpc("participar", { _slug: slug, _nick: n });
    if (error) return void toast.error(errMsg(error));
    toast.success(`${n} inscrito!`);
    setNick("");
    qc.invalidateQueries({ queryKey: ["participantes", aid] });
  }

  async function adminCall(fn: "admin_girar" | "admin_limpar", msg?: string) {
    if (!pin) return;
    const { error } = await supabase.rpc(fn, { _slug: slug, _pin: pin });
    if (error) return void toast.error(errMsg(error));
    if (msg) toast.success(msg);
  }
  async function remover(id: string) {
    if (!pin) return;
    const { error } = await supabase.rpc("admin_remover", { _slug: slug, _pin: pin, _participante: id });
    if (error) toast.error(errMsg(error));
  }

  const spinning = mascot === "spinning";
  const histShown = frozenHist ?? historico;
  const link = typeof window !== "undefined" ? window.location.href : `/alianca/${slug}`;

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        right={
          pin ? (
            <Button variant="neon" size="sm" onClick={() => { sessionStorage.removeItem(`pin:${slug}`); setPin(null); }}>
              <LogOut /> Sair ADM
            </Button>
          ) : (
            <Button variant="hero" size="sm" onClick={() => setPinOpen(true)}><Lock /> Painel R4/R5</Button>
          )
        }
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-widest text-muted-foreground">Sala da aliança</p>
            <h1 className="font-display text-2xl font-black uppercase text-gradient sm:text-4xl">{alianca?.nome ?? "…"}</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="neon" size="sm" onClick={() => { navigator.clipboard.writeText(link); toast.success("Link copiado!"); }}><Copy /> Copiar link</Button>
            <Button variant="neon" size="icon" aria-label="Som" onClick={() => setSound((s) => !s)}>{sound ? <Volume2 /> : <VolumeX />}</Button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="border-gradient relative rounded-2xl p-4 sm:p-6">
            <div className="flex items-end justify-center gap-2">
              <div className="hidden shrink-0 sm:block"><Mascot state={mascot} /></div>
              <div className="w-full max-w-[420px]">
                <Wheel names={participantes.map((p) => p.nickname)} spin={spin} sound={sound} onDone={onDone} />
              </div>
            </div>
            <div className="mt-2 flex justify-center sm:hidden"><Mascot state={mascot} /></div>
            {pin && (
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <Button variant="hero" size="xl" disabled={spinning || participantes.length < 2} onClick={() => adminCall("admin_girar")}>
                  <RotateCw className={spinning ? "animate-spin" : ""} /> Girar roleta
                </Button>
                <Button variant="outline" size="xl" disabled={spinning || participantes.length === 0}
                  onClick={() => { if (confirm("Limpar a lista atual? O histórico será mantido.")) adminCall("admin_limpar", "Lista limpa"); }}>
                  <Trash2 /> Limpar lista
                </Button>
              </div>
            )}
            {!pin && <p className="mt-4 text-center text-sm text-muted-foreground">Somente R4/R5 podem girar. Todos assistem ao vivo.</p>}
          </section>

          <aside className="flex flex-col gap-6">
            <form onSubmit={participar} className="border-gradient rounded-2xl p-5 shadow-glow-orange">
              <label className="font-display text-sm font-bold uppercase">{pin ? "Adicionar nickname" : "Nickname no Jogo"}</label>
              <div className="mt-3 flex gap-2">
                <Input value={nick} onChange={(e) => setNick(e.target.value)} maxLength={24} placeholder="Seu nick" className="h-12 text-base" />
                <Button type="submit" variant="hero" className="h-12">{pin ? <Plus /> : "Participar"}</Button>
              </div>
            </form>

            <div className="rounded-2xl border border-border bg-card/70 p-5">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase"><Users className="size-4 text-primary" /> Inscritos <span className="ml-auto rounded-full bg-primary/20 px-2 text-primary">{participantes.length}</span></h2>
              <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto pr-1">
                {participantes.length === 0 && <li className="text-sm text-muted-foreground">Ninguém inscrito ainda.</li>}
                {participantes.map((p, i) => (
                  <li key={p.id} className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-1.5 text-base font-semibold">
                    <span className={`size-2 rounded-full ${i % 2 ? "bg-accent" : "bg-primary"}`} />
                    <span className="truncate">{p.nickname}</span>
                    {pin && !spinning && (
                      <button className="ml-auto text-muted-foreground hover:text-destructive" aria-label={`Remover ${p.nickname}`} onClick={() => remover(p.id)}><X className="size-4" /></button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <section className="mt-8 rounded-2xl border border-border bg-card/70 p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase"><History className="text-accent" /> Histórico de Condutores</h2>
          {histShown.length === 0 ? (
            <p className="mt-3 text-muted-foreground">Nenhum sorteio realizado ainda.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left">
                <thead className="text-sm uppercase text-muted-foreground"><tr><th className="py-2">Condutor</th><th>Data</th><th>Hora</th></tr></thead>
                <tbody>
                  {histShown.map((h, i) => (
                    <tr key={h.id} className="border-t border-border/60">
                      <td className={`py-2 font-bold ${i === 0 ? "text-accent" : ""}`}>{i === 0 && "👑 "}{h.nickname}</td>
                      <td>{fmtData(h.sorteado_em)}</td>
                      <td>{fmtHora(h.sorteado_em)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      <Footer />

      <PinDialog open={pinOpen} onOpenChange={setPinOpen} slug={slug} onOk={(p) => { setPin(p); sessionStorage.setItem(`pin:${slug}`, p); }} />
      <WinnerModal winner={winner} onClose={() => { setWinner(null); setMascot("idle"); setSpin(null); }} />
    </div>
  );
}

function PinDialog({ open, onOpenChange, slug, onOk }: { open: boolean; onOpenChange: (o: boolean) => void; slug: string; onOk: (p: string) => void }) {
  const [v, setV] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    const { error } = await supabase.rpc("admin_verificar", { _slug: slug, _pin: v });
    if (error) return void toast.error("PIN incorreto");
    onOk(v);
    setV("");
    onOpenChange(false);
    toast.success("Modo administrador ativado");
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-gradient">
        <DialogHeader><DialogTitle className="font-display uppercase">Painel R4/R5</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Input type="password" autoFocus value={v} onChange={(e) => setV(e.target.value)} placeholder="Senha/PIN da sala" className="h-12 text-base" />
          <Button type="submit" variant="hero" size="xl" className="w-full">Liberar</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
